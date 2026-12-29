// tests/warpIaPanel.test.mjs
// Panel «Warp IA» (/ia): privado (solo admin), independiente de /admin, lee la
// API de billing de Warp DEV solo desde el servidor con la credencial de
// lectura, no duplica saldos ni cobra, y muestra «No disponible» en vez de
// ceros inventados. Sin red: ejemplos del contrato del Note (2026-11-27).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

process.env.NEXT_PUBLIC_SUPABASE_URL ||= 'http://localhost.invalid';
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||= 'prueba';

const read = (p) => fs.readFileSync(p, 'utf8');
const { WARP_IA_VIEWS, fetchWarpIaView, warpIaConfigured } = await import('../src/lib/warpIaPanel.js');
const { formatCell, NO_DISPONIBLE, SIN_TOPE } = await import('../src/lib/warpIaFormat.js');

const ENV = { WARP_IA_SOURCE_MODE: 'selector', WARP_BILLING_API_URL: 'https://warp.invalid/', WARP_BILLING_READ_TOKEN: 'lectura' };
const SITE = {
  siteId: 'site_donapaz_dev', name: 'Huevos Doña Paz DEV', billingEnabled: false, currency: 'CLP', balanceClp: 0, reservedClp: 0,
  dayConsumptionClp: 55, monthConsumptionClp: 55, dailyCapClp: 238, monthlyCapClp: 1900, minBalanceClp: 100, providers: [],
  estado: 'sin_facturacion', detalle: { sinSaldo: false },
};
const RECHARGE = {
  topupId: 'tp_1', siteId: 'site_x', siteName: 'X', provider: 'paypal', currency: 'USD', requestedAmount: 20, creditExpectedClp: 19000,
  fxClpPerUsd: 950, createdAt: 1795000000000, providerPaymentId: 'CAPTURA-SECRETA', providerOrderId: 'ORDEN-SECRETA', providerStatus: 'COMPLETED',
  paymentConfirmed: true, confirmedAt: 1795000100000, balanceCredited: false, creditedAt: null, note: 'monto_no_coincide',
};

function fakeWarp(routes) {
  const calls = [];
  const impl = async (url, init) => {
    calls.push({ url, init });
    const u = new URL(url);
    const body = routes[u.pathname];
    if (typeof body === 'function') return body(u);
    if (!body) return new Response('{"error":{"code":"not_found"}}', { status: 404 });
    return new Response(JSON.stringify(body), { status: 200 });
  };
  return { impl, calls };
}

test('IA 1: vistas exactas', () => {
  assert.deepEqual(Object.keys(WARP_IA_VIEWS), ['clientes', 'recargas', 'consumo', 'finanzas', 'ganancias', 'instalaciones']);
  assert.deepEqual(Object.values(WARP_IA_VIEWS).map((v) => v.title), ['Clientes y sitios', 'Recargas', 'Consumo', 'Finanzas (interno)', 'Ganancias (interno)', 'Instalaciones']);
});

test('IA 2: sin variables → no disponible y sin llamadas a la red', async () => {
  const w = fakeWarp({});
  const r = await fetchWarpIaView('consumo', { env: { WARP_IA_SOURCE_MODE: 'selector' }, fetchImpl: w.impl });
  assert.equal(r.available, false);
  assert.equal(r.reason, 'api_no_configurada');
  const p = await fetchWarpIaView('consumo', { env: {}, fetchImpl: w.impl });
  assert.deepEqual([p.available, p.reason, p.source], [false, 'prod_no_configurado', 'prod'], 'sin modo → solo PROD, falla cerrado');
  assert.equal(w.calls.length, 0);
  assert.equal(warpIaConfigured({ WARP_BILLING_API_URL: 'https://x' }), false);
});

test('IA 3: Clientes y sitios — GET /api/v1/admin/billing/sites con Bearer de lectura; lista blanca', async () => {
  const w = fakeWarp({ '/api/v1/admin/billing/sites': { ok: true, sites: [SITE] } });
  const r = await fetchWarpIaView('clientes', { env: ENV, fetchImpl: w.impl });
  assert.equal(w.calls[0].url, 'https://warp.invalid/api/v1/admin/billing/sites');
  assert.equal(w.calls[0].init.method, 'GET');
  assert.equal(w.calls[0].init.headers.Authorization, 'Bearer lectura');
  assert.equal(r.available, true);
  const s = r.items[0];
  assert.equal(s.site_name, 'Huevos Doña Paz DEV');
  assert.deepEqual(s.balance, { currency: 'CLP', amount: 0 }, 'el cero real de Warp se respeta');
  assert.equal(s.wallet_currency, 'CLP');
  assert.equal(formatCell(s, ['balance', '', 'money']), '$0 CLP');
  assert.equal(formatCell(s, ['daily_cap', '', 'money']), '$238 CLP', 'billetera CLP: se conserva el tope en pesos');
  assert.equal(formatCell(s, ['month_consumption', '', 'money']), '$55 CLP');
  assert.equal(s.estado, 'sin_facturacion');
  assert.equal(s.providers, 'Ninguno configurado');
  assert.ok(!('detalle' in s));
});

test('IA 4: Recargas — pago confirmado y saldo acreditado por separado; ids del proveedor descartados', async () => {
  const w = fakeWarp({ '/api/v1/admin/billing/recharges': { ok: true, unmatchedPayments: 2, recharges: [RECHARGE] } });
  const r = await fetchWarpIaView('recargas', { env: ENV, fetchImpl: w.impl });
  assert.match(w.calls[0].url, /\/api\/v1\/admin\/billing\/recharges\?limit=500$/);
  const x = r.items[0];
  assert.equal(x.payment_confirmed, true);
  assert.equal(x.balance_credited, false);
  assert.equal(x.credited_at, null);
  assert.deepEqual(x.requested_amount, { currency: 'USD', amount: 20 });
  assert.deepEqual(x.credit_expected, { currency: 'CLP', amount: 19000 }, 'recarga histórica a billetera CLP');
  assert.equal(r.meta.unmatched_payments, 2);
  assert.doesNotMatch(JSON.stringify(r), /SECRETA/);
  assert.equal(formatCell(x, ['credited_at', '', 'date']), NO_DISPONIBLE);
  assert.equal(formatCell(x, ['note', '', 'note']), 'Monto no coincide');
});

test('IA 5: Consumo — sitios y luego consumo por siteId; OpenAI (USD) y descontado (CLP) separados', async () => {
  const w = fakeWarp({
    '/api/v1/admin/billing/sites': { ok: true, sites: [SITE, { ...SITE, siteId: 'site_b', name: 'B' }] },
    '/api/v1/admin/billing/consumption': (u) => {
      const id = u.searchParams.get('siteId');
      const c = id === 'site_b'
        ? { siteId: id, source: 'wallet', walletBilling: true, months: [{ month: '2026-11', chargedClp: 120, openaiCostUsd: 0.12 }], days: [{ day: '2026-11-27', chargedClp: 40, openaiCostUsd: 0.04 }] }
        : { siteId: id, source: 'governor_only', walletBilling: false, days: [], months: [], observedByGovernor: { month: '2026-11', monthSpentUsd: 0.0575 } };
      return new Response(JSON.stringify({ ok: true, consumption: c }));
    },
  });
  const r = await fetchWarpIaView('consumo', { env: ENV, fetchImpl: w.impl });
  const consumptionCalls = w.calls.filter((c) => c.url.includes('/consumption'));
  assert.equal(consumptionCalls.length, 2);
  assert.ok(consumptionCalls.every((c) => /siteId=site_[a-z_]+&days=30$/.test(c.url)));
  const gov = r.items.find((i) => i.site_id === 'site_donapaz_dev');
  assert.equal(gov.openai_cost_usd, 0.0575);
  assert.equal(gov.charged, null, 'sin billetera: descontado no disponible, no cero');
  const wallet = r.items.filter((i) => i.site_id === 'site_b');
  assert.deepEqual(wallet.map((i) => [i.kind, i.openai_cost_usd, formatCell(i, ['charged', '', 'money'])]), [['Mes', 0.12, '$120 CLP'], ['Día', 0.04, '$40 CLP']]);
});

test('IA 6: errores de Warp → no disponible (credencial rechazada, caída, formato)', async () => {
  const mk = (status, body = '{}') => async () => new Response(body, { status });
  assert.equal((await fetchWarpIaView('clientes', { env: ENV, fetchImpl: mk(401) })).reason, 'warp_rechaza_credencial');
  assert.equal((await fetchWarpIaView('clientes', { env: ENV, fetchImpl: mk(503) })).reason, 'warp_no_responde');
  assert.equal((await fetchWarpIaView('clientes', { env: ENV, fetchImpl: async () => { throw new Error('red'); } })).reason, 'warp_no_responde');
  assert.equal((await fetchWarpIaView('clientes', { env: ENV, fetchImpl: mk(200, '{"ok":true}') })).reason, 'formato_no_reconocido');
});

test('IA 7: formato — ausente es «No disponible», cero real se respeta', () => {
  assert.equal(formatCell({}, ['balance_clp', '', 'clp']), NO_DISPONIBLE);
  assert.equal(formatCell({ balance_clp: 0 }, ['balance_clp', '', 'clp']), '$0 CLP');
  assert.equal(formatCell({ openai_cost_usd: 0.0575 }, ['openai_cost_usd', '', 'usd']), 'US$0,0575');
  assert.equal(formatCell({ x: false }, ['x', '', 'bool']), 'No');
  assert.equal(formatCell({ created_at: 'nope' }, ['created_at', '', 'date']), NO_DISPONIBLE);
});

test('IA 8: frontera — solo GET de lectura, sin token admin ni ruta de resumen; página y API exigen admin; /admin solo enlaza', () => {
  const lib = read('src/lib/warpIaPanel.js');
  assert.doesNotMatch(lib, /method: '(POST|PUT|PATCH|DELETE)'|ADMIN_TOKEN|billing\/summary|\/api\/v1\/billing\/|NEXT_PUBLIC_WARP/);
  assert.match(lib, /process\.env|env\.WARP_BILLING_READ_TOKEN/);
  const page = read('src/pages/admin/ia.jsx');
  assert.match(page, /destination: '\/login\?next=\/admin\/ia'/);
  assert.match(page, /user\.app_metadata\?\.role !== 'admin'/);
  assert.match(page, /<AdminShell /);
  assert.match(read('src/components/admin/AdminShell.jsx'), /noindex, nofollow/);
  assert.doesNotMatch(page, /WARP_BILLING|warpIaPanel/, 'la página no toca la API de Warp');
  assert.doesNotMatch(page, /<button|method: 'POST'/, 'sin controles para cambiar la facturación');
  for (const label of ['Pago confirmado', 'Saldo acreditado', 'Costo de IA (OpenAI)', 'Consumo cobrado al cliente']) assert.ok(page.includes(label), label);
  const api = read('src/pages/api/ia/[vista].js');
  assert.match(api, /const auth = await resolveAdmin\(req\);\n\s*if \(!auth\.ok\) return res\.status\(auth\.status\)/);
  assert.match(api, /req\.method !== 'GET'/);
  const admin = read('src/pages/admin/index.jsx');
  assert.equal((admin.match(/href="\/admin\/ia"/g) || []).length, 1, 'un solo enlace en /admin (el panel vive en /admin/ia)');
  assert.doesNotMatch(admin, /api\/ia|warpIaPanel/);
  assert.match(read('public/robots.txt'), /Disallow: \/admin\n/); // el panel vive en /admin/ia; /ia es la entrada pública
});

// ── Billeteras USD (contrato del 28-11): montos con moneda, sin convertir ──
const SITE_USD = {
  siteId: 'site_paypal_test_dev', name: 'PayPal Sandbox TEST (aislado)', billingEnabled: true, walletCurrency: 'USD',
  balance: { currency: 'USD', amount: 10 }, reserved: { currency: 'USD', amount: 0 },
  dayConsumption: { currency: 'USD', amount: 0.0163 }, monthConsumption: { currency: 'USD', amount: 0.0163 },
  dailyCapUsd: 0.25, monthlyCapUsd: 2, minBalance: { currency: 'USD', amount: 0.1 },
  currency: 'USD', balanceUsd: 10, balanceClp: null, reservedClp: null, dayConsumptionClp: null, monthConsumptionClp: null,
  dailyCapClp: 238, monthlyCapClp: 1900, minBalanceClp: 95, providers: ['paypal'], estado: 'ok',
};

test('IA 9: sitio USD — saldo, consumo y topes en USD; nunca topes ni montos en CLP', async () => {
  const w = fakeWarp({ '/api/v1/admin/billing/sites': { ok: true, sites: [SITE_USD] } });
  const r = await fetchWarpIaView('clientes', { env: ENV, fetchImpl: w.impl });
  const s = r.items[0];
  assert.equal(s.wallet_currency, 'USD');
  const f = (k) => formatCell(s, [k, '', 'money']);
  assert.equal(f('balance'), 'US$10,00');
  assert.equal(f('reserved'), 'US$0,00');
  assert.equal(f('day_consumption'), 'US$0,0163');
  assert.equal(f('daily_cap'), 'US$0,25');
  assert.equal(f('monthly_cap'), 'US$2,00');
  assert.equal(f('min_balance'), 'US$0,10');
  assert.doesNotMatch(JSON.stringify(s), /CLP|238|1900|"amount":95/, 'la referencia en pesos de Warp no se muestra');
  // Tope null explícito = sin tope; tope ausente = no disponible.
  const sinTope = (await fetchWarpIaView('clientes', { env: ENV, fetchImpl: fakeWarp({ '/api/v1/admin/billing/sites': { ok: true, sites: [{ ...SITE_USD, dailyCapUsd: null }] } }).impl })).items[0];
  assert.equal(sinTope.daily_cap, SIN_TOPE);
  assert.equal(formatCell(sinTope, ['daily_cap', '', 'money']), 'Sin tope');
  const { monthlyCapUsd, ...sinCampo } = SITE_USD;
  const ausente = (await fetchWarpIaView('clientes', { env: ENV, fetchImpl: fakeWarp({ '/api/v1/admin/billing/sites': { ok: true, sites: [sinCampo] } }).impl })).items[0];
  assert.equal(formatCell(ausente, ['monthly_cap', '', 'money']), NO_DISPONIBLE, 'sin el campo: no disponible, no CLP');
});

test('IA 10: sitio USD sin objetos de monto → «No disponible», no cero ni pesos', async () => {
  const bare = { siteId: 'site_usd_vacio', name: 'USD vacío', walletCurrency: 'USD', balanceClp: 5000, reservedClp: 0, dayConsumptionClp: 12, monthConsumptionClp: 0, minBalanceClp: 100, dailyCapClp: 238 };
  const r = await fetchWarpIaView('clientes', { env: ENV, fetchImpl: fakeWarp({ '/api/v1/admin/billing/sites': { ok: true, sites: [bare] } }).impl });
  const s = r.items[0];
  for (const k of ['balance', 'reserved', 'day_consumption', 'month_consumption', 'min_balance', 'daily_cap', 'monthly_cap']) {
    assert.equal(s[k], null, k);
    assert.equal(formatCell(s, [k, '', 'money']), NO_DISPONIBLE, k);
  }
  // Objeto con moneda pero sin monto numérico → no disponible.
  assert.equal(formatCell({ balance: { currency: 'USD', amount: null } }, ['balance', '', 'money']), NO_DISPONIBLE);
});

test('IA 11: recarga PayPal USD — crédito esperado US$5 exacto; sin crédito informado → «No disponible»', async () => {
  const usd = { ...RECHARGE, topupId: 'tp_usd', currency: 'USD', requestedAmount: 5, creditExpected: { currency: 'USD', amount: 5 }, creditExpectedClp: null, fxClpPerUsd: null, balanceCredited: true, creditedAt: 1795000101000, note: null };
  const sinCredito = { ...usd, topupId: 'tp_sin', creditExpected: undefined };
  const mp = { ...RECHARGE, topupId: 'tp_mp', provider: 'mercadopago', currency: 'CLP', requestedAmount: 5000, creditExpectedClp: 5000, fxClpPerUsd: null };
  const r = await fetchWarpIaView('recargas', { env: ENV, fetchImpl: fakeWarp({ '/api/v1/admin/billing/recharges': { ok: true, unmatchedPayments: 0, recharges: [usd, sinCredito, mp] } }).impl });
  const [a, b, c] = r.items;
  assert.equal(formatCell(a, ['requested_amount', '', 'money']), 'US$5,00');
  assert.equal(formatCell(a, ['credit_expected', '', 'money']), 'US$5,00', 'se acredita lo pagado, sin conversión');
  assert.equal(formatCell(b, ['credit_expected', '', 'money']), NO_DISPONIBLE);
  assert.equal(formatCell(c, ['requested_amount', '', 'money']), '$5.000 CLP', 'Mercado Pago CLP se conserva');
  assert.equal(formatCell(c, ['credit_expected', '', 'money']), '$5.000 CLP');
  assert.ok(!('fx_clp_per_usd' in a), 'el panel no usa tipo de cambio');
});

test('IA 12: consumo USD — cobrado en USD y costo de OpenAI por separado; sin `charged` → «No disponible»', async () => {
  const w = fakeWarp({
    '/api/v1/admin/billing/sites': { ok: true, sites: [SITE_USD] },
    '/api/v1/admin/billing/consumption': () => new Response(JSON.stringify({ ok: true, consumption: {
      siteId: 'site_paypal_test_dev', walletCurrency: 'USD', currency: 'USD', source: 'wallet', walletBilling: true,
      months: [{ month: '2026-12', charged: { currency: 'USD', amount: 0.0204 }, chargedClp: null, openaiCostUsd: 0.0163 }],
      days: [{ day: '2026-12-04', chargedClp: 19, openaiCostUsd: 0.0163 }],
    } })),
  });
  const r = await fetchWarpIaView('consumo', { env: ENV, fetchImpl: w.impl });
  const [mes, dia] = r.items;
  assert.equal(formatCell(mes, ['charged', '', 'money']), 'US$0,0204');
  assert.equal(formatCell(mes, ['openai_cost_usd', '', 'usd']), 'US$0,0163');
  assert.equal(dia.charged, null, 'billetera USD: chargedClp se ignora');
  assert.equal(formatCell(dia, ['charged', '', 'money']), NO_DISPONIBLE);
});

test('IA 13: la página usa montos con moneda; no quedan columnas en pesos fijos', () => {
  const page = read('src/pages/admin/ia.jsx');
  assert.doesNotMatch(page, /_clp'|'clp'\]/);
  for (const k of ["['balance', 'Saldo disponible', 'money']", "['credit_expected', 'Crédito al saldo del cliente', 'money']", "['charged', 'Consumo cobrado al cliente (descontado del saldo)', 'money']", "['daily_cap', 'Tope diario', 'money']"]) assert.ok(page.includes(k), k);
});
