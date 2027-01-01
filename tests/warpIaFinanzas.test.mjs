// tests/warpIaFinanzas.test.mjs
// /ia — recargas con captura PayPal (bruto, comisión, neto, estado) y vista
// interna «Finanzas». Ejemplos tomados del contrato del Notebook
// (warp-renacar-exchange/CONTRATO_RECARGAS_WARP_PARA_RIFEX.md, 04-12-2026).
// Un dato ausente es «No disponible», nunca 0; el saldo sin consumir no se
// cuenta como ganancia. Sin red.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (p) => fs.readFileSync(p, 'utf8');
const { fetchWarpIaView, normalizeFinance, SITE_ID_RE } = await import('../src/lib/warpIaPanel.js');
const { formatCell, NO_DISPONIBLE } = await import('../src/lib/warpIaFormat.js');

const ENV = { WARP_IA_SOURCE_MODE: 'selector', WARP_BILLING_API_URL: 'https://warp.invalid', WARP_BILLING_READ_TOKEN: 'lectura' };
const cell = (row, field, kind, pending) => formatCell(row, [field, '', kind, pending]);

function fakeWarp(routes) {
  const calls = [];
  const impl = async (url, init) => {
    calls.push({ url, init });
    const body = routes[new URL(url).pathname];
    if (!body) return new Response('{"error":{"code":"not_found"}}', { status: 404 });
    return new Response(JSON.stringify(body), { status: 200 });
  };
  return { impl, calls };
}

// Contrato §2: recarga recién creada (sin datos de captura todavía).
const RECARGA_CONTRATO = {
  topupId: 'tp_contrato', siteId: 'site_paypal_sbx2_dev', provider: 'paypal', currency: 'USD',
  requestedAmount: 10, creditExpected: { currency: 'USD', amount: 10 },
  status: 'pending', paymentConfirmed: false, balanceCredited: false, createdAt: 1796369890552, creditedAt: null,
  reversedAmount: null, grossPaid: null, providerFee: null, netReceived: null, feeStatus: 'n/a',
};
// Captura acreditada con la comisión real ya conocida por Warp.
const RECARGA_CONOCIDA = {
  ...RECARGA_CONTRATO, topupId: 'tp_ok', requestedAmount: 5, creditExpected: { currency: 'USD', amount: 5 },
  status: 'credited', paymentConfirmed: true, balanceCredited: true, creditedAt: 1796369990552,
  grossPaid: { currency: 'USD', amount: 5 }, providerFee: { currency: 'USD', amount: 0.57 }, netReceived: { currency: 'USD', amount: 4.43 }, feeStatus: 'known',
  providerPaymentId: 'CAPTURA-SECRETA', providerOrderId: 'ORDEN-SECRETA',
};
// Contrato «vista interna»: /finance.
const FINANCE_CONTRATO = {
  ok: true,
  finance: {
    asOf: '2026-12-04T07:41:49Z',
    sites: [{
      siteId: 'site_paypal_sbx2_dev', siteName: 'Sandbox 2', currency: 'USD',
      grossCollectedUsd: 5, paymentsCredited: 1, reversedUsd: 0,
      providerFeeUsd: null, providerFeePendingPayments: 1,
      netReceivedUsd: null, netReceivedPendingPayments: 1,
      unconsumedBalanceUsd: 5, chargedConsumptionUsd: 0, aiCostUsd: 0, consumptionMarginUsd: 0, markup: 1.25,
    }],
    totals: { grossCollectedUsd: 5, providerFeeUsd: null, netReceivedUsd: null, unconsumedBalanceUsd: 5, chargedConsumptionUsd: 0, aiCostUsd: 0, consumptionMarginUsd: 0 },
    notes: '…',
  },
};

test('FIN 1: recargas — estado del pago y captura PayPal (bruto, comisión real, neto) por separado', async () => {
  const w = fakeWarp({ '/api/v1/admin/billing/recharges': { ok: true, unmatchedPayments: 0, recharges: [RECARGA_CONTRATO, RECARGA_CONOCIDA] } });
  const r = await fetchWarpIaView('recargas', { env: ENV, fetchImpl: w.impl });
  const [nueva, ok] = r.items;
  // Sin captura todavía: todo «No disponible», nunca US$0.
  for (const k of ['gross_paid', 'provider_fee', 'net_received', 'reversed_amount']) assert.equal(cell(nueva, k, 'money'), NO_DISPONIBLE, k);
  assert.equal(cell(nueva, 'status', 'rstatus'), 'Pendiente');
  assert.equal(cell(nueva, 'fee_status', 'fee_status'), 'No aplica');
  assert.equal(cell(nueva, 'credit_expected', 'money'), 'US$10,00');
  // Captura con comisión conocida.
  assert.equal(cell(ok, 'gross_paid', 'money'), 'US$5,00');
  assert.equal(cell(ok, 'provider_fee', 'money'), 'US$0,57');
  assert.equal(cell(ok, 'net_received', 'money'), 'US$4,43');
  assert.equal(cell(ok, 'credit_expected', 'money'), 'US$5,00', 'se abona íntegro: la comisión no reduce el saldo del cliente');
  assert.equal(cell(ok, 'status', 'rstatus'), 'Acreditada');
  assert.equal(cell(ok, 'fee_status', 'fee_status'), 'Conocida');
  assert.equal(cell({ status: 'confirmed_not_credited' }, 'status', 'rstatus'), 'Pago confirmado, sin abono');
  assert.doesNotMatch(JSON.stringify(r), /SECRETA/, 'ids de captura y orden no salen del servidor');
});

test('FIN 2: historial por sitio — ?sitio= se reenvía como siteId solo si es válido', async () => {
  const w = fakeWarp({ '/api/v1/admin/billing/recharges': { ok: true, recharges: [] }, '/api/v1/admin/billing/finance': FINANCE_CONTRATO });
  await fetchWarpIaView('recargas', { env: ENV, fetchImpl: w.impl, siteId: 'site_paypal_sbx2_dev' });
  assert.match(w.calls[0].url, /\/recharges\?siteId=site_paypal_sbx2_dev&limit=500$/);
  await fetchWarpIaView('finanzas', { env: ENV, fetchImpl: w.impl, siteId: 'site_paypal_sbx2_dev' });
  assert.match(w.calls[1].url, /\/finance\?siteId=site_paypal_sbx2_dev$/);
  await fetchWarpIaView('recargas', { env: ENV, fetchImpl: w.impl, siteId: 'x&limit=1' });
  assert.match(w.calls[2].url, /\/recharges\?limit=500$/, 'un id inválido no se reenvía');
  assert.equal(SITE_ID_RE.test('../admin'), false);
  assert.equal(SITE_ID_RE.test('site_paypal_sbx2_dev'), true);
});

test('FIN 3: finanzas (contrato) — comisión/neto pendientes «No disponible (n pagos sin dato)»; saldo sin consumir aparte', async () => {
  const w = fakeWarp({ '/api/v1/admin/billing/finance': FINANCE_CONTRATO });
  const r = await fetchWarpIaView('finanzas', { env: ENV, fetchImpl: w.impl });
  assert.equal(w.calls[0].url, 'https://warp.invalid/api/v1/admin/billing/finance');
  assert.equal(w.calls[0].init.method, 'GET');
  assert.equal(r.available, true);
  const s = r.items[0];
  assert.equal(cell(s, 'gross_collected', 'money'), 'US$5,00');
  assert.equal(cell(s, 'provider_fee', 'money', 'provider_fee_pending'), 'No disponible (1 pago sin dato)');
  assert.equal(cell(s, 'net_received', 'money', 'net_received_pending'), 'No disponible (1 pago sin dato)');
  assert.equal(cell(s, 'charged_consumption', 'money'), 'US$0,00', 'cero real de Warp se respeta');
  assert.equal(cell(s, 'ai_cost', 'money'), 'US$0,00');
  assert.equal(cell(s, 'consumption_margin', 'money'), 'US$0,00');
  assert.equal(cell(s, 'unconsumed_balance', 'money'), 'US$5,00');
  assert.equal(cell(s, 'markup', 'markup'), '1,25× sobre el costo de IA');
  // El margen es el que calcula Warp (cobrado − costo IA); el saldo sin consumir no entra.
  assert.notEqual(s.consumption_margin.amount, s.unconsumed_balance.amount);
  const t = r.meta.totals;
  assert.equal(t.site_name, 'Total');
  assert.equal(cell(t, 'provider_fee', 'money'), NO_DISPONIBLE, 'total pendiente: no disponible');
  assert.equal(cell(t, 'gross_collected', 'money'), 'US$5,00');
  assert.equal(r.meta.as_of, '2026-12-04T07:41:49Z');
});

test('FIN 4: finanzas con campos faltantes → «No disponible», nunca 0; formato raro → no disponible', async () => {
  const vacio = normalizeFinance({ siteId: 's', siteName: 'S' });
  for (const k of ['gross_collected', 'reversed', 'provider_fee', 'net_received', 'charged_consumption', 'ai_cost', 'consumption_margin', 'unconsumed_balance']) {
    assert.equal(vacio[k], null, k);
    assert.equal(cell(vacio, k, 'money'), NO_DISPONIBLE, k);
  }
  assert.equal(cell(vacio, 'payments_credited', 'int'), NO_DISPONIBLE);
  assert.equal(cell(vacio, 'markup', 'markup'), NO_DISPONIBLE);
  assert.equal(cell(vacio, 'provider_fee', 'money', 'provider_fee_pending'), NO_DISPONIBLE, 'sin conteo de pendientes: solo «No disponible»');
  const raro = await fetchWarpIaView('finanzas', { env: ENV, fetchImpl: fakeWarp({ '/api/v1/admin/billing/finance': { ok: true, finance: {} } }).impl });
  assert.equal(raro.available, false);
  assert.equal(raro.reason, 'formato_no_reconocido');
  const caido = await fetchWarpIaView('finanzas', { env: ENV, fetchImpl: async () => new Response('', { status: 503 }) });
  assert.equal(caido.reason, 'warp_no_responde');
});

test('FIN 5: permisos — página y API solo admin; ?sitio= validado; finanzas no expone ids de pago', () => {
  const api = read('src/pages/api/ia/[vista].js');
  const authAt = api.indexOf('const auth = await resolveAdmin(req);');
  assert.ok(authAt > 0);
  assert.ok(api.indexOf('fetchWarpIaView(') > authAt, 'Warp se consulta solo después de validar admin');
  assert.ok(api.indexOf('sitio_invalido') > authAt);
  assert.match(api, /if \(!auth\.ok\) return res\.status\(auth\.status\)/);
  assert.match(api, /req\.method !== 'GET'/);
  const page = read('src/pages/admin/ia.jsx');
  assert.match(page, /user\.app_metadata\?\.role !== 'admin'/);
  assert.match(page, /destination: '\/login\?next=\/admin\/ia'/);
  assert.doesNotMatch(page, /WARP_BILLING|warpIaPanel|<button|method: 'POST'/);
  assert.match(page, /es un pasivo, no ganancia/);
  for (const l of ['Bruto cobrado', 'Comisión real de PayPal', 'Neto PayPal', 'Consumo cobrado', 'Costo de IA', 'Saldo sin consumir (del cliente)', 'Estado de la recarga']) assert.ok(page.includes(l), l);
  const lib = read('src/lib/warpIaPanel.js');
  assert.doesNotMatch(lib, /method: '(POST|PUT|PATCH|DELETE)'|ADMIN_TOKEN|NEXT_PUBLIC_WARP/);
  assert.match(lib, /finance: '\/api\/v1\/admin\/billing\/finance'/);
});

// Forma real de /recharges en Warp DEV (04-12) para la recarga de Sandbox de
// US$5 del sitio site_ccb28ef4a2e592a8; Warp aún no informa paymentEnvironment.
const RECARGA_DEV = {
  topupId: 'tp_74e932a75e37c1da563803fc', siteId: 'site_ccb28ef4a2e592a8', siteName: 'lavender-camel-381310.hostingersite.com',
  provider: 'paypal', currency: 'USD', requestedAmount: 5, creditExpected: { currency: 'USD', amount: 5 },
  creditExpectedClp: null, fxClpPerUsd: null, createdAt: 1796423608082, status: 'credited', reversedAmount: null, failureCode: null,
  providerStatus: 'COMPLETED', paymentConfirmed: true, confirmedAt: 1796423637073, balanceCredited: true, creditedAt: 1796423637073, note: null,
  grossPaid: { currency: 'USD', amount: 5 }, providerFee: { currency: 'USD', amount: 0.57 }, netReceived: { currency: 'USD', amount: 4.43 }, feeStatus: 'known',
};

test('FIN 6: recarga de Sandbox bajo su sitio — acreditada, US$5 / US$0,57 / US$4,43; entorno solo si Warp lo informa', async () => {
  const w = fakeWarp({ '/api/v1/admin/billing/recharges': { ok: true, recharges: [RECARGA_DEV] } });
  const r = await fetchWarpIaView('recargas', { env: ENV, fetchImpl: w.impl, siteId: 'site_ccb28ef4a2e592a8' });
  assert.match(w.calls[0].url, /siteId=site_ccb28ef4a2e592a8/);
  const x = r.items[0];
  assert.equal(x.topup_id, 'tp_74e932a75e37c1da563803fc');
  assert.equal(x.site_id, 'site_ccb28ef4a2e592a8');
  assert.equal(cell(x, 'status', 'rstatus'), 'Acreditada');
  assert.equal(cell(x, 'gross_paid', 'money'), 'US$5,00');
  assert.equal(cell(x, 'provider_fee', 'money'), 'US$0,57');
  assert.equal(cell(x, 'net_received', 'money'), 'US$4,43');
  assert.equal(cell(x, 'fee_status', 'fee_status'), 'Conocida');
  // Sin el campo en Warp no se adivina el entorno.
  assert.equal(cell(x, 'payment_environment', 'payenv'), 'Sin identificar');
  assert.equal(x.payment_env, 'unknown');
  const w2 = fakeWarp({ '/api/v1/admin/billing/recharges': { ok: true, recharges: [{ ...RECARGA_DEV, paymentEnvironment: 'sandbox' }, { ...RECARGA_DEV, paymentEnvironment: 'live' }] } });
  const r2 = await fetchWarpIaView('recargas', { env: ENV, fetchImpl: w2.impl });
  assert.equal(cell(r2.items[0], 'payment_environment', 'payenv'), 'Sandbox');
  assert.equal(cell(r2.items[1], 'payment_environment', 'payenv'), 'Live');
  const page = read('src/pages/admin/ia.jsx');
  assert.match(page, /\['payment_environment', 'Entorno del pago', 'payenv'\]/);
  assert.match(page, /\['topup_id', 'ID de recarga'\]/);
  // El valor «Sandbox» no queda fijo en el código: viene de Warp.
  assert.doesNotMatch(page + read('src/lib/warpIaPanel.js'), /tp_74e932|site_ccb28ef4/);
});

test('FIN 7: casos de prueba de paymentEnvironment (Notebook) — Live, Sandbox y Sin identificar por separado; intentos sin cobro no suman', async () => {
  const { formatTotal } = await import('../src/lib/warpIaFormat.js');
  const casos = JSON.parse(read('tests/fixtures/warp-payment-environment-cases.json'));
  const w = fakeWarp({ '/api/v1/admin/billing/recharges': { ok: true, recharges: casos.recharges } });
  const r = await fetchWarpIaView('recargas', { env: ENV, fetchImpl: w.impl });
  assert.equal(r.items.length, casos.recharges.length, 'todo el historial se muestra, también los intentos');
  const t = r.meta.payment_totals;
  const map = { live: 'live', sandbox: 'sandbox', sin_identificar: 'unknown' };
  for (const [k, env] of Object.entries(map)) {
    const e = casos.esperado_en_rifex[k];
    const g = t[env];
    assert.equal(g.collected, e.cobros, `${k} cobros`);
    assert.equal(g.not_collected, e.intentos_sin_cobro, `${k} intentos`);
    assert.equal(formatTotal(g.gross_paid, g.missing.gross_paid, g.collected), e.bruto, `${k} bruto`);
    assert.equal(formatTotal(g.provider_fee, g.missing.provider_fee, g.collected), e.comision, `${k} comisión`);
    assert.equal(formatTotal(g.net_received, g.missing.net_received, g.collected), e.neto, `${k} neto`);
  }
  // Un valor desconocido («LIVE » con espacio) nunca entra en Live.
  const raro = r.items.find((x) => x.topup_id === 'tp_caso_valor_raro');
  assert.equal(raro.payment_env, 'unknown');
  assert.equal(cell(raro, 'payment_environment', 'payenv'), 'Sin identificar (LIVE )');
  const pend = r.items.find((x) => x.topup_id === 'tp_caso_sandbox_pendiente');
  assert.equal(pend.counts_as_payment, false);
  assert.equal(cell(pend, 'payment_environment', 'payenv'), 'Sandbox');
  // Sin cobros en un entorno: «Sin cobros», no US$0.
  assert.equal(formatTotal([], 0, 0), 'Sin cobros');
});

test('FIN 8: aceptación lavender — recarga acreditada en el total «Sin identificar» hasta que Warp informe el entorno; consumo aparte', async () => {
  const pend = { ...RECARGA_DEV, topupId: 'tp_pend', status: 'pending', paymentConfirmed: false, balanceCredited: false, grossPaid: null, providerFee: null, netReceived: null, feeStatus: 'n/a' };
  const w = fakeWarp({ '/api/v1/admin/billing/recharges': { ok: true, recharges: [RECARGA_DEV, pend, { ...pend, topupId: 'tp_pend2' }] } });
  const r = await fetchWarpIaView('recargas', { env: ENV, fetchImpl: w.impl, siteId: 'site_ccb28ef4a2e592a8' });
  const t = r.meta.payment_totals;
  assert.equal(t.live.collected, 0, 'nada entra en Live sin entorno identificado');
  assert.equal(t.sandbox.collected, 0);
  assert.equal(t.unknown.collected, 1);
  assert.equal(t.unknown.not_collected, 2, 'los dos intentos pendientes siguen en el historial pero no suman');
  assert.deepEqual(t.unknown.gross_paid, [{ currency: 'USD', amount: 5 }]);
  assert.deepEqual(t.unknown.provider_fee, [{ currency: 'USD', amount: 0.57 }]);
  assert.deepEqual(t.unknown.net_received, [{ currency: 'USD', amount: 4.43 }]);
  // Cuando Warp entregue paymentEnvironment: 'sandbox', pasa a Sandbox.
  const w2 = fakeWarp({ '/api/v1/admin/billing/recharges': { ok: true, recharges: [{ ...RECARGA_DEV, paymentEnvironment: 'sandbox' }] } });
  const r2 = await fetchWarpIaView('recargas', { env: ENV, fetchImpl: w2.impl });
  assert.equal(r2.meta.payment_totals.sandbox.collected, 1);
  assert.equal(r2.meta.payment_totals.live.collected, 0);
  // Consumo (forma real de Warp DEV, 04-12): cobrado US$0,0208, costo de IA US$0,0166; Día y Mes por separado.
  const site = { siteId: 'site_ccb28ef4a2e592a8', name: 'lavender-camel-381310.hostingersite.com', walletCurrency: 'USD' };
  const cons = { siteId: site.siteId, source: 'wallet', walletBilling: true, walletCurrency: 'USD',
    months: [{ month: '2026-12', openaiCostUsd: 0.016619, charged: { currency: 'USD', amount: 0.020774 } }],
    days: [{ day: '2026-12-04', openaiCostUsd: 0.016619, charged: { currency: 'USD', amount: 0.020774 } }] };
  const w3 = fakeWarp({ '/api/v1/admin/billing/sites': { ok: true, sites: [site] }, '/api/v1/admin/billing/consumption': { ok: true, consumption: cons } });
  const c = await fetchWarpIaView('consumo', { env: ENV, fetchImpl: w3.impl });
  assert.deepEqual(c.items.map((x) => x.kind), ['Mes', 'Día']);
  for (const x of c.items) {
    assert.equal(cell(x, 'charged', 'money'), 'US$0,0208');
    assert.equal(cell(x, 'openai_cost_usd', 'usd'), 'US$0,0166');
  }
  assert.match(read('src/pages/admin/ia.jsx'), /Día y Mes no se suman entre sí/);
});

test('FIN 9: sin accesos alternativos — /ia y su API no tienen atajos por variable de entorno; neto no se presenta como ganancia', () => {
  const page = read('src/pages/admin/ia.jsx');
  const api = read('src/pages/api/ia/[vista].js');
  for (const src of [page, api]) {
    assert.doesNotMatch(src, /RIFEX_IA_LOCAL_PREVIEW|NODE_ENV|process\.env\.[A-Z_]*(PREVIEW|BYPASS|SKIP)/);
  }
  // Producción: sin puerta DEV. /ia solo acepta la sesión con rol admin.
  assert.equal(fs.existsSync('src/lib/devAdminDoor.js'), false, 'la puerta DEV no existe en producción');
  for (const src of [page, api, read('src/lib/adminAuth.js')]) assert.doesNotMatch(src, /devAdminDoor|DevDoor/);
  assert.match(page, /if \(!user\) return \{ redirect: \{ destination: '\/login\?next=\/admin\/ia'/);
  assert.match(page, /no es saldo bancario/);
  assert.match(page, /ni ganancia/);
  assert.doesNotMatch(page, /<button|<form|method: 'POST'|retirar|transferir/i);
});
