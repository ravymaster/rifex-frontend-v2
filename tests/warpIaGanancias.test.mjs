// tests/warpIaGanancias.test.mjs
// /ia — vista «Ganancias» (interna, solo admin). Casos del contrato de Warp
// (warp-renacar-exchange/CONTRATO_RECARGAS_WARP_PARA_RIFEX.md y
// EJEMPLO_RECARGA_WARP_PARA_RIFEX.json, 04-12-2026) y la decisión de Doris del
// 2026-12-05 (opción 2: paymentPurpose de Warp). Sin red.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const { computeEarnings, siteConsumption, siteShortfall, siteAbsorbed, isValidPeriod, paymentSegment, PERIOD_ALL, LEDGER_LIMIT } = await import('../src/lib/warpIaEarnings.js');
const { fetchWarpIaView, normalizeRecharge } = await import('../src/lib/warpIaPanel.js');

const read = (p) => fs.readFileSync(p, 'utf8');
const ENV = { WARP_IA_SOURCE_MODE: 'selector', WARP_BILLING_API_URL: 'https://warp.invalid', WARP_BILLING_READ_TOKEN: 'lectura' };
const DIC = Date.UTC(2026, 11, 4, 12); // 2026-12
const NOV = Date.UTC(2026, 10, 20, 12); // 2026-11
const usd = (amount) => ({ currency: 'USD', amount });

// Recarga Live con propósito informado por Warp (por defecto «commercial»).
function recharge(over) {
  return normalizeRecharge({
    topupId: 'tp', siteId: 'site_a', provider: 'paypal', currency: 'USD', requestedAmount: 5,
    status: 'credited', paymentConfirmed: true, balanceCredited: true, createdAt: DIC, confirmedAt: DIC, creditedAt: DIC,
    grossPaid: usd(5), providerFee: usd(0.57), netReceived: usd(4.43), feeStatus: 'known',
    paymentEnvironment: 'live', paymentPurpose: 'commercial',
    ...over,
  });
}
// Recarga tal como la entrega Warp hoy: sin la clave paymentPurpose.
function legacy(over) {
  const r = recharge(over);
  return normalizeRecharge({
    topupId: r.topup_id, siteId: r.site_id, provider: 'paypal', currency: 'USD', requestedAmount: 5,
    status: r.status, paymentConfirmed: r.payment_confirmed, confirmedAt: r.confirmed_at, createdAt: r.created_at,
    grossPaid: r.gross_paid, providerFee: r.provider_fee, netReceived: r.net_received, paymentEnvironment: r.payment_environment,
  });
}
const seg = (out, key) => out.segments.find((g) => g.key === key);
const site = (out, id) => out.sites.find((s) => s.site_id === id);

test('GAN 1: clasificación de cada cobro según entorno y propósito de Warp', () => {
  const k = (env, purpose) => paymentSegment({ payment_environment: env, payment_purpose: purpose });
  assert.equal(k('live', 'commercial'), 'live_commercial');
  assert.equal(k('live', 'test'), 'live_test');
  assert.equal(k('live', null), 'live_unclassified');
  assert.equal(k('live', 'COMMERCIAL'), 'live_unclassified', 'valor desconocido = sin clasificar');
  assert.equal(k('sandbox', 'commercial'), 'sandbox');
  assert.equal(k('sandbox', null), 'sandbox');
  assert.equal(k(null, 'commercial'), 'unknown');
  assert.equal(k('LIVE ', 'commercial'), 'unknown');
});

test('GAN 2: mientras Warp no exponga paymentPurpose, Live comercial y pruebas Live son «no disponible» y Live va a «sin clasificar»', () => {
  const out = computeEarnings({ period: '2026-12', recharges: [legacy({ topupId: 'a' }), legacy({ topupId: 'b', paymentEnvironment: 'sandbox' })] });
  assert.equal(out.purpose_reported, false);
  for (const key of ['live_commercial', 'live_test']) {
    assert.equal(seg(out, key).available, false, key);
    assert.equal(seg(out, key).gross, undefined, `${key}: sin cifras`);
  }
  assert.equal(seg(out, 'live_unclassified').payments, 1);
  assert.equal(seg(out, 'live_unclassified').gross.usd, 5, 'se muestra el total Live sin clasificar');
  assert.equal(seg(out, 'sandbox').payments, 1);
});

test('GAN 3: con paymentPurpose, se separan los cinco segmentos; pendientes y fallidas no suman; el reverso va aparte', () => {
  const out = computeEarnings({
    period: '2026-12',
    recharges: [
      recharge({ topupId: 'c1', siteId: 'site_c' }),
      recharge({ topupId: 't1', siteId: 'site_t', paymentPurpose: 'test' }),
      recharge({ topupId: 'u1', siteId: 'site_u', paymentPurpose: null }),
      recharge({ topupId: 's1', siteId: 'site_s', paymentEnvironment: 'sandbox' }),
      recharge({ topupId: 'n1', siteId: 'site_n', paymentEnvironment: null }),
      recharge({ topupId: 'p1', siteId: 'site_c', status: 'pending', paymentConfirmed: false }),
      recharge({ topupId: 'f1', siteId: 'site_c', status: 'failed', paymentConfirmed: false }),
      recharge({ topupId: 'r1', siteId: 'site_c', status: 'reversed', reversedAmount: usd(1) }),
    ],
  });
  assert.equal(out.purpose_reported, true);
  assert.deepEqual(out.segments.map((g) => [g.key, g.payments]), [
    ['live_commercial', 2], ['live_test', 1], ['live_unclassified', 1], ['sandbox', 1], ['unknown', 1],
  ]);
  const g = seg(out, 'live_commercial');
  assert.equal(g.gross.usd, 10, 'el reverso parcial sigue en el bruto, como en /finance');
  assert.equal(g.reversed.usd, 1);
  assert.equal(g.net.usd, 8.86);
  // Revertida sin monto informado → reversos «no disponible».
  const sin = computeEarnings({ period: '2026-12', recharges: [recharge({ status: 'reversed', reversedAmount: null })] });
  assert.deepEqual(seg(sin, 'live_commercial').reversed, { usd: null, known: 0, missing: 1 });
});

test('GAN 4: referencia lavender del contrato — bruto, comisión, neto, consumo, costo y margen', () => {
  const out = computeEarnings({
    period: '2026-12',
    sites: [{ site_id: 'site_ccb28ef4a2e592a8', site_name: 'lavender', balance: usd(4.979226) }],
    recharges: [recharge({ topupId: 'tp_74e932a75e37c1da563803fc', siteId: 'site_ccb28ef4a2e592a8', paymentEnvironment: 'sandbox', paymentPurpose: null })],
    consumption: { site_ccb28ef4a2e592a8: { ok: true, wallet_billing: true, months: [{ month: '2026-12', charged_usd: 0.020774, ai_cost_usd: 0.016619 }] } },
    ledgers: { site_ccb28ef4a2e592a8: [{ type: 'credit', at: DIC }, { type: 'debit', at: DIC, shortfallUsd: null }] },
    unconsumed: { site_ccb28ef4a2e592a8: 4.979226 },
  });
  const g = seg(out, 'sandbox');
  assert.equal(g.gross.usd, 5);
  assert.equal(g.fee.usd, 0.57);
  assert.equal(g.net.usd, 4.43);
  assert.equal(g.charged.usd, 0.020774);
  assert.equal(g.ai_cost.usd, 0.016619);
  assert.equal(g.margin.usd, 0.004155, 'margen = cobrado − costo de IA');
  assert.equal(g.unconsumed_balance.usd, 4.979226, 'saldo actual');
  assert.equal(g.shortfall.usd, 0);
});

test('GAN 5: costo absorbido una sola vez — shortfallUsd se informa aparte y no se resta', () => {
  // Ejemplo del contrato: costo 1,00, cobrado 0,30, faltante 0,95.
  const out = computeEarnings({
    period: '2026-12',
    sites: [{ site_id: 'site_a', site_name: 'A', balance: usd(0) }],
    recharges: [recharge({})],
    consumption: { site_a: { ok: true, wallet_billing: true, months: [{ month: '2026-12', charged_usd: 0.3, ai_cost_usd: 1.0 }] } },
    ledgers: { site_a: [{ type: 'debit', at: DIC, shortfallUsd: 0.95 }] },
  });
  assert.equal(site(out, 'site_a').margin, -0.7, '0,30 − 1,00; no −0,70 − 0,95');
  assert.equal(site(out, 'site_a').shortfall, 0.95);
  assert.equal(seg(out, 'live_commercial').margin.usd, -0.7);
  assert.equal(seg(out, 'live_commercial').shortfall.usd, 0.95);
});

test('GAN 6: comisiones históricas faltantes — sin total, con la parte del período que tiene dato', () => {
  const out = computeEarnings({
    period: '2026-12',
    recharges: [recharge({ topupId: 'a' }), recharge({ topupId: 'b' }), recharge({ topupId: 'c', providerFee: null, netReceived: null, feeStatus: 'pending' })],
  });
  const g = seg(out, 'live_commercial');
  assert.deepEqual(g.gross, { usd: 15, known: 3, missing: 0 });
  assert.deepEqual(g.fee, { usd: null, known: 2, missing: 1 }, 'nunca 0 ni suma parcial como total');
  assert.deepEqual(g.net, { usd: null, known: 2, missing: 1 });
  const page = read('src/pages/ia/index.jsx');
  assert.match(page, /con dato \$\{t\.known\} de \$\{payments\} pago/);
});

test('GAN 7: período — mes UTC por fecha de confirmación; sin confirmación solo cuenta en «todo»', () => {
  const recs = [
    recharge({ topupId: 'nov', createdAt: DIC, confirmedAt: NOV }),
    recharge({ topupId: 'dic' }),
    recharge({ topupId: 'sinfecha', confirmedAt: null, createdAt: NOV }),
  ];
  const cons = { site_a: { ok: true, wallet_billing: true, months: [{ month: '2026-11', charged_usd: 1, ai_cost_usd: 0.8 }, { month: '2026-12', charged_usd: 2, ai_cost_usd: 1.6 }] } };
  const nov = computeEarnings({ period: '2026-11', recharges: recs, consumption: cons, absorbed: { site_a: 0 } });
  const all = computeEarnings({ period: PERIOD_ALL, recharges: recs, consumption: cons, absorbed: { site_a: 0 } });
  assert.equal(seg(nov, 'live_commercial').payments, 1, 'se ubica por confirmación, no por creación');
  assert.equal(seg(all, 'live_commercial').payments, 3);
  assert.equal(all.undated_payments, 1);
  assert.equal(site(nov, 'site_a').margin, 0.2);
  assert.equal(site(all, 'site_a').margin, 0.6);
  assert.deepEqual(all.periods, ['2026-12', '2026-11']);
  // 23:30 del 30-11 en Chile = 02:30 UTC del 1-12 → diciembre.
  const borde = computeEarnings({ period: '2026-12', recharges: [recharge({ confirmedAt: Date.UTC(2026, 11, 1, 2, 30) })] });
  assert.equal(seg(borde, 'live_commercial').payments, 1);
  assert.ok(isValidPeriod('2026-12') && isValidPeriod('todo'));
  for (const p of ['2026-13', '2026-1', 'dic', '', null]) assert.equal(isValidPeriod(p), false, String(p));
});

test('GAN 8: sitio que mezcla comercial y prueba, o sin evidencia → «Mixto / sin atribución» en el resumen; valores en su fila', () => {
  const out = computeEarnings({
    period: '2026-12',
    sites: [{ site_id: 'site_mix', balance: usd(3) }, { site_id: 'site_vacio', balance: usd(1) }, { site_id: 'site_solo' }],
    recharges: [
      recharge({ topupId: 'm1', siteId: 'site_mix' }),
      recharge({ topupId: 'm2', siteId: 'site_mix', paymentPurpose: 'test' }),
      recharge({ topupId: 's1', siteId: 'site_solo' }),
    ],
    consumption: {
      site_mix: { ok: true, wallet_billing: true, months: [{ month: '2026-12', charged_usd: 1, ai_cost_usd: 0.5 }] },
      site_vacio: { ok: true, wallet_billing: true, months: [] },
      site_solo: { ok: true, wallet_billing: true, months: [{ month: '2026-12', charged_usd: 2, ai_cost_usd: 1 }] },
    },
    absorbed: { site_mix: 0, site_vacio: 0, site_solo: 0 },
  });
  assert.equal(site(out, 'site_mix').segment, 'mixed');
  assert.equal(site(out, 'site_mix').segment_reason, 'segmentos_mezclados');
  assert.equal(site(out, 'site_mix').margin, 0.5, 'la fila del sitio conserva sus valores');
  assert.equal(site(out, 'site_vacio').segment_reason, 'sin_evidencia');
  assert.equal(out.mixed.label, 'Mixto / sin atribución');
  assert.equal(out.mixed.sites, 2);
  assert.equal(out.mixed.margin.usd, 0.5);
  assert.equal(out.mixed.unconsumed_balance.usd, 4);
  assert.equal(seg(out, 'live_commercial').margin.usd, 1, 'solo el sitio atribuible');
  assert.equal(seg(out, 'live_commercial').payments, 2, 'los cobros sí se clasifican pago por pago');
  assert.equal(seg(out, 'live_test').payments, 1);
});

test('GAN 9: sitio sin billetera — US$0 cobrado y costo observado solo en los meses que Warp informa', () => {
  const c = { ok: true, wallet_billing: false, months: [], observed: { month: '2026-12', spent_usd: 0.0575 } };
  assert.deepEqual(siteConsumption(c, '2026-12'), { charged: 0, ai_cost: 0.0575 });
  assert.deepEqual(siteConsumption(c, '2026-11'), { charged: 0, ai_cost: null });
  assert.deepEqual(siteConsumption(c, PERIOD_ALL), { charged: 0, ai_cost: null });
  assert.deepEqual(siteConsumption({ ok: false }, '2026-12'), { charged: null, ai_cost: null }, 'Warp no respondió');
  const out = computeEarnings({ period: '2026-12', sites: [{ site_id: 'site_g' }], consumption: { site_g: c } });
  assert.equal(site(out, 'site_g').charged, 0);
  assert.equal(site(out, 'site_g').margin, -0.0575);
  assert.equal(site(out, 'site_g').unconsumed_balance, null);
  assert.deepEqual(out.mixed.unconsumed_balance, { usd: null, known: 0, missing: 1 });
});

test('GAN 10: shortfallUsd desde el libro — aviso de dato parcial', () => {
  const full = Array.from({ length: LEDGER_LIMIT }, (_, i) => ({ type: 'debit', at: DIC + i, shortfallUsd: i === 0 ? 0.1 : null }));
  assert.deepEqual(siteShortfall(full, '2026-12'), { shortfall: 0.1, partial: true });
  assert.deepEqual(siteShortfall(full, '2026-11'), { shortfall: 0, partial: true }, 'pudo haber movimientos de noviembre sin leer');
  assert.deepEqual(siteShortfall(full, '2027-01'), { shortfall: 0, partial: false });
  assert.deepEqual(siteShortfall(full.slice(0, 3), '2026-12'), { shortfall: 0.1, partial: false });
  assert.deepEqual(siteShortfall(null, '2026-12'), { shortfall: null, partial: false });
  const out = computeEarnings({ period: '2026-12', sites: [{ site_id: 'site_a' }], recharges: [recharge({})], ledgers: { site_a: full } });
  assert.equal(seg(out, 'live_commercial').shortfall_partial, true);
  assert.match(read('src/pages/ia/index.jsx'), /dato parcial: solo los últimos 50 movimientos por sitio/);
});

test('GAN 11: fetchWarpIaView(ganancias) — solo GET con la credencial de lectura; sin ids de pago en la salida', async () => {
  const calls = [];
  const routes = {
    '/api/v1/admin/billing/sites': (u) => (u.searchParams.get('siteId')
      ? { ok: true, site: { siteId: 'site_a', ledger: [{ type: 'debit', at: DIC, shortfallUsd: 0.05, ref: 'paypal:SECRETO' }] } }
      : { ok: true, sites: [{ siteId: 'site_a', name: 'A', walletCurrency: 'USD', balance: usd(3) }] }),
    '/api/v1/admin/billing/recharges': () => ({ ok: true, recharges: [{ topupId: 'tp1', siteId: 'site_a', provider: 'paypal', currency: 'USD', requestedAmount: 5, status: 'credited', paymentConfirmed: true, confirmedAt: DIC, grossPaid: usd(5), providerFee: usd(0.57), netReceived: usd(4.43), paymentEnvironment: 'live', paymentPurpose: 'commercial', providerPaymentId: 'CAPTURA-SECRETA' }] }),
    '/api/v1/admin/billing/consumption': () => ({ ok: true, consumption: { siteId: 'site_a', walletCurrency: 'USD', walletBilling: true, months: [{ month: '2026-12', charged: usd(1.25), openaiCostUsd: 1 }] } }),
    '/api/v1/admin/billing/finance': () => ({ ok: true, finance: { asOf: '2026-12-05T00:00:00Z', sites: [{ siteId: 'site_a', unconsumedBalanceUsd: 2.5 }] } }),
  };
  const fetchImpl = async (url, init) => {
    calls.push({ url, init });
    const u = new URL(url);
    const h = routes[u.pathname];
    return new Response(JSON.stringify(h ? h(u) : {}), { status: h ? 200 : 404 });
  };
  const r = await fetchWarpIaView('ganancias', { env: ENV, fetchImpl, period: '2026-12' });
  assert.equal(r.available, true);
  for (const c of calls) {
    assert.equal(c.init.method, 'GET');
    assert.equal(c.init.headers.Authorization, 'Bearer lectura');
  }
  assert.ok(calls.some((c) => c.url.includes('/consumption?siteId=site_a')));
  assert.ok(calls.some((c) => c.url.includes('/sites?siteId=site_a')));
  const s = r.items[0];
  assert.equal(s.unconsumed_balance, 2.5, 'saldo actual de /finance');
  assert.equal(s.margin, 0.25);
  assert.equal(s.shortfall, 0.05);
  assert.equal(r.meta.purpose_reported, true);
  assert.equal(r.meta.segments.find((g) => g.key === 'live_commercial').net.usd, 4.43);
  assert.doesNotMatch(JSON.stringify(r), /SECRETO|lectura/);
  const sinEnv = await fetchWarpIaView('ganancias', { env: { WARP_IA_SOURCE_MODE: 'selector' }, fetchImpl });
  assert.equal(sinEnv.reason, 'api_no_configurada');
});

test('GAN 12: acceso solo admin, período validado, rótulos y sin credenciales en el navegador', () => {
  const api = read('src/pages/api/ia/[vista].js');
  assert.ok(api.indexOf('resolveAdmin(req)') < api.indexOf('fetchWarpIaView(vista'), 'admin antes de leer Warp');
  assert.match(api, /periodo_invalido/);
  const page = read('src/pages/ia/index.jsx');
  assert.match(page, /user\.app_metadata\?\.role !== 'admin'/);
  assert.match(page, /key: 'ganancias'/);
  assert.match(page, /'Saldo actual'/);
  assert.match(page, /Warp no registra un propósito comercial explícito/);
  assert.match(page, /if \(!sites\) return 'Sin sitios atribuidos';/, 'un segmento sin sitios no muestra US$0');
  assert.match(page, /Margen del servicio antes de comisiones/);
  assert.match(page, /Comisiones de PayPal \(aparte\)/);
  assert.doesNotMatch(page, /WARP_BILLING|NEXT_PUBLIC_WARP|WARP_IA_LIVE_TEST_SITE_IDS/);
  assert.doesNotMatch(read('src/lib/warpIaPanel.js') + read('src/lib/warpIaEarnings.js'), /WARP_IA_LIVE_TEST_SITE_IDS|testSiteIds/);
});

test('GAN 13: costo absorbido por Warp — entra una sola vez en el costo real de IA; margen = marginAfterAbsorbedUsd', () => {
  // Total del historial desde /finance.
  assert.deepEqual(siteAbsorbed(null, 0.3, PERIOD_ALL), { absorbed: 0.3, partial: false });
  // Cero en /finance = cero en cualquier mes, sin mirar el libro.
  assert.deepEqual(siteAbsorbed(null, 0, '2026-11'), { absorbed: 0, partial: false });
  // Un mes: movimientos `absorbed` del libro, si el libro cubre el mes.
  const libro = [{ type: 'absorbed', at: DIC, openaiCostUsd: 0.3 }, { type: 'absorbed', at: NOV, openaiCostUsd: 0.2 }, { type: 'debit', at: DIC, openaiCostUsd: 9 }];
  assert.deepEqual(siteAbsorbed(libro, 0.5, '2026-12'), { absorbed: 0.3, partial: false });
  const lleno = Array.from({ length: LEDGER_LIMIT }, (_, i) => ({ type: 'absorbed', at: DIC + i, openaiCostUsd: 0.01 }));
  assert.deepEqual(siteAbsorbed(lleno, 5, '2026-12'), { absorbed: null, partial: true }, 'libro incompleto: no se adivina');
  assert.deepEqual(siteAbsorbed(null, null, '2026-12'), { absorbed: null, partial: false });

  const out = computeEarnings({
    period: PERIOD_ALL,
    sites: [{ site_id: 'site_a' }],
    recharges: [recharge({})],
    consumption: { site_a: { ok: true, wallet_billing: true, months: [{ month: '2026-12', charged_usd: 1, ai_cost_usd: 0.8 }] } },
    absorbed: { site_a: 0.3 },
  });
  const s = site(out, 'site_a');
  assert.equal(s.ai_cost_billed, 0.8);
  assert.equal(s.absorbed, 0.3);
  assert.equal(s.ai_cost, 1.1, 'costo real = cobrado + absorbido, una vez');
  assert.equal(s.margin, -0.1, '= consumptionMargin 0,2 − absorbido 0,3');
  // Sitio sin billetera: el costo observado ya es el total; no se suma absorbido.
  const g = computeEarnings({ period: '2026-12', sites: [{ site_id: 'site_g' }], consumption: { site_g: { ok: true, wallet_billing: false, observed: { month: '2026-12', spent_usd: 0.05 } } }, absorbed: { site_g: 9 } });
  assert.equal(site(g, 'site_g').ai_cost, 0.05);
});

test('GAN 14: ejemplos v2 del Notebook (anonimizados) — /recharges y /finance', () => {
  const fx = (f) => JSON.parse(read(`tests/fixtures/warpGanancias/${f}`)).respuesta;
  const rec = fx('ejemplo_recargas.json').recharges.map(normalizeRecharge);
  const fin = fx('ejemplo_finanzas.json').finance;
  const unconsumed = Object.fromEntries(fin.sites.map((x) => [x.siteId, x.unconsumedBalanceUsd]));
  const absorbed = Object.fromEntries(fin.sites.map((x) => [x.siteId, x.absorbedAiCostUsd]));
  const financeService = Object.fromEntries(fin.sites.map((x) => [x.siteId, { charged: x.chargedConsumptionUsd, ai_cost: x.aiCostUsd }]));
  const out = computeEarnings({ period: PERIOD_ALL, recharges: rec, unconsumed, absorbed, financeService });
  // v2: la clave paymentPurpose viene en todas las filas; solo emite "test" o null.
  assert.equal(out.purpose_reported, true);
  assert.equal(out.commercial_reported, false);
  assert.equal(seg(out, 'live_test').available, true);
  assert.equal(seg(out, 'live_test').payments, 1, 'fila sintética live + test');
  assert.equal(seg(out, 'live_unclassified').payments, 1, 'live + null se conserva en «Live sin clasificar»');
  assert.equal(seg(out, 'live_unclassified').net.usd, 4.43);
  assert.equal(seg(out, 'live_commercial').available, false, 'sin valor comercial explícito, no se inventa');
  assert.equal(seg(out, 'live_commercial').reason, 'comercial_no_registrado');
  const sin = seg(out, 'unknown');
  assert.equal(sin.payments, 3, 'dos acreditadas y una revertida parcial; la pendiente no suma');
  assert.equal(sin.gross.usd, 20);
  assert.equal(sin.reversed.usd, 1);
  assert.deepEqual(sin.fee, { usd: null, known: 1, missing: 2 }, 'comisiones pendientes: sin total, con cobertura');
  // Por sitio, el margen coincide con marginAfterAbsorbedUsd de Warp.
  for (const x of fin.sites) assert.equal(site(out, x.siteId).margin, x.marginAfterAbsorbedUsd, x.siteId);
  assert.equal(site(out, 'site_ejemplo_01').unconsumed_balance, 8.9);
  assert.equal(site(out, 'site_ejemplo_02').segment, 'mixed');
});

test('GAN 15: respuesta del Notebook al PR #56 — absorbido una sola vez (ejemplo 0,15 / 0,10 / 0,03 → 0,02)', () => {
  // Mes: /consumption trae solo turnos cobrados; el absorbido sale del libro.
  const mes = computeEarnings({
    period: '2026-12',
    sites: [{ site_id: 'site_a' }],
    consumption: { site_a: { ok: true, wallet_billing: true, months: [{ month: '2026-12', charged_usd: 0.15, ai_cost_usd: 0.1 }] } },
    ledgers: { site_a: [
      { type: 'debit', at: DIC, openaiCostUsd: 0.04 }, { type: 'debit', at: DIC, openaiCostUsd: 0.06 },
      { type: 'absorbed', at: DIC, openaiCostUsd: 0.03 },
    ] },
    absorbed: { site_a: 0.03 },
  });
  const m = site(mes, 'site_a');
  assert.equal(m.ai_cost_billed, 0.1, 'los débitos del libro no se vuelven a sumar');
  assert.equal(m.absorbed, 0.03);
  assert.equal(m.ai_cost, 0.13);
  assert.equal(m.margin, 0.02);
  assert.notEqual(m.margin, -0.01, 'error típico: absorbido contado dos veces');
  // Todo el historial: acumulados de /finance (opción A), sin sumar meses.
  const todo = computeEarnings({
    period: PERIOD_ALL,
    sites: [{ site_id: 'site_a' }],
    consumption: { site_a: { ok: true, wallet_billing: true, months: [{ month: '2026-12', charged_usd: 0.15, ai_cost_usd: 0.1 }] } },
    financeService: { site_a: { charged: 0.15, ai_cost: 0.1 } },
    absorbed: { site_a: 0.03 },
  });
  assert.equal(site(todo, 'site_a').margin, 0.02);
  // aiCostUsd null en /finance (débitos antiguos sin costo) → no disponible, nunca 0.
  const pend = computeEarnings({ period: PERIOD_ALL, sites: [{ site_id: 'site_a' }], financeService: { site_a: { charged: 0.15, ai_cost: null } }, absorbed: { site_a: 0 } });
  assert.equal(site(pend, 'site_a').margin, null);
});
