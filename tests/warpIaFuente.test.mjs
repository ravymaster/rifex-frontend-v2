// tests/warpIaFuente.test.mjs
// /ia → Ganancias con dos fuentes separadas: «Warp DEV» (predeterminada) y
// «Warp PROD · solo lectura». Cada fuente lee solo con sus variables privadas
// del servidor; nunca se muestran datos de DEV bajo el rótulo de PROD. Sin red.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const { fetchWarpIaView, resolveSourceEnv, isValidSource, sourceForView, WARP_IA_SOURCES, DEFAULT_SOURCE } = await import('../src/lib/warpIaPanel.js');
const { sourceModeOf } = await import('../src/lib/warpIaSourceMode.js');

const read = (p) => fs.readFileSync(p, 'utf8');
const DIC = Date.UTC(2026, 11, 5, 12);
const usd = (amount) => ({ currency: 'USD', amount });
const ENV = {
  WARP_IA_SOURCE_MODE: 'selector',
  WARP_BILLING_API_URL: 'https://warp-dev.invalid',
  WARP_BILLING_READ_TOKEN: 'lectura-dev',
  WARP_PROD_BILLING_API_URL: 'https://warp-prod.invalid/',
  WARP_PROD_BILLING_READ_TOKEN: 'lectura-prod',
};

// Motor simulado: cada host responde sus propios datos.
function engine(byHost) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url, init });
    const u = new URL(url);
    const routes = byHost[u.host] || {};
    const h = routes[u.pathname];
    return new Response(JSON.stringify(h ? h(u) : {}), { status: h ? 200 : 404 });
  };
  return { calls, fetchImpl };
}
const site = (id, name, ledger = []) => ({
  '/api/v1/admin/billing/sites': (u) => (u.searchParams.get('siteId') ? { ok: true, site: { siteId: id, ledger } } : { ok: true, sites: [{ siteId: id, name, walletCurrency: 'USD', balance: usd(1) }] }),
});
const DEV = {
  ...site('sitio_dev', 'Sitio DEV'),
  '/api/v1/admin/billing/recharges': () => ({ ok: true, recharges: [{ topupId: 'd1', siteId: 'sitio_dev', provider: 'paypal', currency: 'USD', status: 'credited', paymentConfirmed: true, confirmedAt: DIC, grossPaid: usd(99), providerFee: usd(3), netReceived: usd(96), paymentEnvironment: 'sandbox', paymentPurpose: null }] }),
  '/api/v1/admin/billing/consumption': () => ({ ok: true, consumption: { walletBilling: true, months: [{ month: '2026-12', charged: usd(7), openaiCostUsd: 6 }] } }),
  '/api/v1/admin/billing/finance': () => ({ ok: true, finance: { sites: [{ siteId: 'sitio_dev', unconsumedBalanceUsd: 89, absorbedAiCostUsd: 0 }] } }),
};
// Escenario de la prueba Renacar (datos sintéticos): recarga Live de US$5 marcada «test».
const PROD_RENACAR = {
  ...site('renacar', 'Renacar', [{ type: 'credit', at: DIC }, { type: 'debit', at: DIC, openaiCostUsd: 0.2 }]),
  '/api/v1/admin/billing/recharges': () => ({ ok: true, recharges: [{ topupId: 'p1', siteId: 'renacar', provider: 'paypal', currency: 'USD', status: 'credited', paymentConfirmed: true, confirmedAt: DIC, grossPaid: usd(5), providerFee: usd(0.57), netReceived: usd(4.43), paymentEnvironment: 'live', paymentPurpose: 'test' }] }),
  '/api/v1/admin/billing/consumption': () => ({ ok: true, consumption: { walletBilling: true, months: [{ month: '2026-12', charged: usd(0.2), openaiCostUsd: 0.2 }] } }),
  '/api/v1/admin/billing/finance': () => ({ ok: true, finance: { sites: [{ siteId: 'renacar', unconsumedBalanceUsd: 4.8, absorbedAiCostUsd: 0 }] } }),
};
const PROD_VACIO = {
  '/api/v1/admin/billing/sites': () => ({ ok: true, sites: [] }),
  '/api/v1/admin/billing/recharges': () => ({ ok: true, recharges: [] }),
  '/api/v1/admin/billing/finance': () => ({ ok: true, finance: { sites: [] } }),
};
const seg = (r, k) => r.meta.segments.find((g) => g.key === k);

test('FUE 1: lista cerrada de fuentes; DEV es la predeterminada; nunca se acepta una URL', () => {
  assert.deepEqual(Object.keys(WARP_IA_SOURCES), ['dev', 'prod']);
  assert.equal(DEFAULT_SOURCE, 'dev');
  assert.equal(WARP_IA_SOURCES.prod.label, 'Warp PROD · solo lectura');
  for (const bad of ['https://evil.example', '//evil.example', 'PROD', 'prod ', '', null, undefined, 'dev,prod', ['prod']]) assert.equal(isValidSource(bad), false, String(bad));
});

test('FUE 2: cada fuente usa solo sus variables; PROD sin respaldo a DEV', () => {
  assert.equal(resolveSourceEnv('dev', ENV).env.WARP_BILLING_READ_TOKEN, 'lectura-dev');
  const p = resolveSourceEnv('prod', ENV).env;
  assert.equal(p.WARP_BILLING_API_URL, 'https://warp-prod.invalid/');
  assert.equal(p.WARP_BILLING_READ_TOKEN, 'lectura-prod');
  const soloDev = { WARP_BILLING_API_URL: ENV.WARP_BILLING_API_URL, WARP_BILLING_READ_TOKEN: ENV.WARP_BILLING_READ_TOKEN };
  assert.equal(resolveSourceEnv('prod', soloDev).reason, 'prod_no_configurado');
  assert.equal(resolveSourceEnv('prod', { ...soloDev, WARP_PROD_BILLING_API_URL: 'https://x.invalid' }).reason, 'prod_no_configurado');
  assert.equal(resolveSourceEnv('prod', { ...ENV, WARP_PROD_BILLING_API_URL: 'http://warp-prod.invalid' }).reason, 'prod_no_configurado', 'solo https');
  assert.equal(resolveSourceEnv('prod', { ...ENV, WARP_PROD_BILLING_API_URL: 'https://WARP-DEV.invalid//' }).reason, 'prod_igual_a_dev');
  assert.equal(resolveSourceEnv('prod', { ...ENV, WARP_PROD_BILLING_READ_TOKEN: 'lectura-dev' }).reason, 'prod_igual_a_dev');
  assert.equal(resolveSourceEnv('https://evil.example', ENV).reason, 'fuente_desconocida');
});

test('FUE 3: Ganancias PROD lee solo el host de PROD con su credencial y rotula la fuente', async () => {
  const { calls, fetchImpl } = engine({ 'warp-dev.invalid': DEV, 'warp-prod.invalid': PROD_RENACAR });
  const r = await fetchWarpIaView('ganancias', { env: ENV, fetchImpl, period: '2026-12', source: 'prod' });
  assert.equal(r.available, true);
  assert.equal(r.source, 'prod');
  assert.equal(r.source_label, 'Warp PROD · solo lectura');
  assert.ok(calls.length > 0);
  for (const c of calls) {
    assert.equal(new URL(c.url).host, 'warp-prod.invalid');
    assert.equal(c.init.method, 'GET');
    assert.equal(c.init.headers.Authorization, 'Bearer lectura-prod');
  }
  assert.deepEqual(r.items.map((s) => s.site_id), ['renacar'], 'sin sitios de DEV');
  assert.doesNotMatch(JSON.stringify(r), /sitio_dev|lectura-|warp-prod\.invalid|warp-dev\.invalid/);
});

test('FUE 4: Ganancias DEV (predeterminada) lee solo DEV', async () => {
  const { calls, fetchImpl } = engine({ 'warp-dev.invalid': DEV, 'warp-prod.invalid': PROD_RENACAR });
  const r = await fetchWarpIaView('ganancias', { env: ENV, fetchImpl, period: '2026-12' });
  assert.equal(r.source, 'dev');
  for (const c of calls) {
    assert.equal(new URL(c.url).host, 'warp-dev.invalid');
    assert.equal(c.init.headers.Authorization, 'Bearer lectura-dev');
  }
  assert.deepEqual(r.items.map((s) => s.site_id), ['sitio_dev']);
});

test('FUE 5: prueba Renacar en PROD — US$5 en «Pruebas Live», saldo, consumo, costo y margen; Live + null sigue en «Live sin clasificar»', async () => {
  const { fetchImpl } = engine({ 'warp-prod.invalid': PROD_RENACAR });
  const r = await fetchWarpIaView('ganancias', { env: ENV, fetchImpl, period: '2026-12', source: 'prod' });
  const t = seg(r, 'live_test');
  assert.equal(t.available, true);
  assert.equal(t.payments, 1);
  assert.equal(t.gross.usd, 5);
  assert.equal(t.fee.usd, 0.57);
  assert.equal(t.net.usd, 4.43);
  const s = r.items[0];
  assert.equal(s.segment, 'live_test');
  assert.equal(s.unconsumed_balance, 4.8);
  assert.equal(s.charged, 0.2);
  assert.equal(s.ai_cost, 0.2);
  assert.equal(s.margin, 0);
  assert.equal(seg(r, 'live_unclassified').payments, 0);
  assert.equal(seg(r, 'live_commercial').available, false, '«Live comercial» No disponible');

  const conNull = engine({ 'warp-prod.invalid': { ...PROD_RENACAR, '/api/v1/admin/billing/recharges': () => ({ ok: true, recharges: [{ topupId: 'p2', siteId: 'renacar', provider: 'paypal', currency: 'USD', status: 'credited', paymentConfirmed: true, confirmedAt: DIC, grossPaid: usd(5), providerFee: usd(0.57), netReceived: usd(4.43), paymentEnvironment: 'live', paymentPurpose: null }] }) } });
  const r2 = await fetchWarpIaView('ganancias', { env: ENV, fetchImpl: conNull.fetchImpl, period: '2026-12', source: 'prod' });
  assert.equal(seg(r2, 'live_unclassified').gross.usd, 5);
  assert.equal(seg(r2, 'live_test').payments, 0);
  assert.equal(seg(r2, 'live_commercial').available, false);
});

test('FUE 6: PROD vacío (Renacar aún no existe) → disponible y sin sitios', async () => {
  const { fetchImpl } = engine({ 'warp-prod.invalid': PROD_VACIO });
  const r = await fetchWarpIaView('ganancias', { env: ENV, fetchImpl, period: '2026-12', source: 'prod' });
  assert.equal(r.available, true);
  assert.equal(r.source, 'prod');
  assert.deepEqual(r.items, []);
});

test('FUE 7: PROD sin configurar, igual a DEV o caído → «no disponible» y sin datos (nunca DEV)', async () => {
  const { calls, fetchImpl } = engine({ 'warp-dev.invalid': DEV });
  const soloDev = { WARP_BILLING_API_URL: ENV.WARP_BILLING_API_URL, WARP_BILLING_READ_TOKEN: ENV.WARP_BILLING_READ_TOKEN };
  const a = await fetchWarpIaView('ganancias', { env: soloDev, fetchImpl, source: 'prod' });
  assert.deepEqual([a.available, a.reason, a.source, a.items.length], [false, 'prod_no_configurado', 'prod', 0]);
  const b = await fetchWarpIaView('ganancias', { env: { ...ENV, WARP_PROD_BILLING_API_URL: ENV.WARP_BILLING_API_URL }, fetchImpl, source: 'prod' });
  assert.deepEqual([b.available, b.reason, b.items.length], [false, 'prod_igual_a_dev', 0]);
  assert.equal(calls.length, 0, 'ni siquiera se consulta DEV');
  const caido = engine({ 'warp-dev.invalid': DEV, 'warp-prod.invalid': { '/api/v1/admin/billing/sites': () => ({ ok: false }) } });
  const c = await fetchWarpIaView('ganancias', { env: ENV, fetchImpl: caido.fetchImpl, source: 'prod' });
  assert.deepEqual([c.available, c.source, c.items.length], [false, 'prod', 0]);
  assert.ok(caido.calls.every((x) => new URL(x.url).host === 'warp-prod.invalid'));
  const rechazo = engine({ 'warp-prod.invalid': {} });
  const fetch401 = async () => new Response('{}', { status: 401 });
  const d = await fetchWarpIaView('ganancias', { env: ENV, fetchImpl: fetch401, source: 'prod' });
  assert.equal(d.reason, 'warp_rechaza_credencial');
  assert.equal(rechazo.calls.length, 0);
});

test('FUE 8: fuente desconocida o PROD fuera de Ganancias → sin lectura', async () => {
  const { calls, fetchImpl } = engine({ 'warp-dev.invalid': DEV, 'warp-prod.invalid': PROD_RENACAR });
  const a = await fetchWarpIaView('ganancias', { env: ENV, fetchImpl, source: 'https://evil.example' });
  assert.deepEqual([a.available, a.reason], [false, 'fuente_desconocida']);
  const b = await fetchWarpIaView('recargas', { env: ENV, fetchImpl, source: 'prod' });
  assert.deepEqual([b.available, b.reason], [false, 'fuente_desconocida']);
  assert.equal(calls.length, 0);
});

test('FUE 9: API — admin antes de leer; `fuente` validada contra la lista cerrada; solo Ganancias', () => {
  const api = read('src/pages/api/ia/[vista].js');
  const authAt = api.indexOf('const auth = await resolveAdmin(req);');
  assert.ok(authAt > 0);
  assert.ok(authAt < api.indexOf('req.query.fuente'), 'admin antes de mirar la fuente');
  assert.ok(api.indexOf("error: 'fuente_invalida'") < api.indexOf('fetchWarpIaView(vista'));
  assert.match(api, /if \(sourceForView\(vista, fuente, mode\) === null\) return res\.status\(400\)/);
  assert.match(api, /const mode = sourceModeOf\(\);/);
  assert.doesNotMatch(api, /new URL\(|req\.query\.(url|base|host)/);
});

test('FUE 10: página — selector, rótulo del motor, «Warp PROD no disponible», estado vacío Renacar; sin variables ni URLs de Warp', () => {
  const page = read('src/pages/ia/index.jsx');
  for (const t of ['Warp DEV', 'Warp PROD · solo lectura', 'Warp PROD no disponible', 'data-testid="ia-fuente-selector"', 'data-testid="ia-ganancias-motor"', 'La prueba de Renacar', 'No se muestran datos de Warp DEV en su lugar']) assert.ok(page.includes(t), t);
  assert.match(page, /\(json\.source \|\| 'dev'\) !== fuente/, 'descarta una respuesta de otro motor');
  assert.match(page, /EARNINGS_SOURCES\.some\(\(x\) => x\.key === router\.query\.fuente\)/, 'el navegador solo elige una clave');
  assert.doesNotMatch(page, /WARP_PROD|WARP_BILLING|NEXT_PUBLIC_WARP|https:\/\/[^'"\s]*warp/i);
  const lib = read('src/lib/warpIaPanel.js');
  assert.doesNotMatch(lib, /NEXT_PUBLIC_WARP|console\.(log|info|error|warn)/);
});

// ── rifex.pro: Warp PROD es la única fuente de todas las pestañas ──
const ENV_PRO = { WARP_PROD_BILLING_API_URL: ENV.WARP_PROD_BILLING_API_URL, WARP_PROD_BILLING_READ_TOKEN: ENV.WARP_PROD_BILLING_READ_TOKEN };

test('FUE 11: modo — solo «selector» habilita DEV; ausente o cualquier otro valor = solo PROD', () => {
  assert.equal(sourceModeOf({ WARP_IA_SOURCE_MODE: 'selector' }), 'selector');
  for (const v of [undefined, '', 'SELECTOR', 'dev', 'dev,prod', 'on']) assert.equal(sourceModeOf({ WARP_IA_SOURCE_MODE: v }), 'prod', String(v));
  for (const v of ['clientes', 'recargas', 'consumo', 'finanzas', 'ganancias', 'instalaciones']) {
    assert.equal(sourceForView(v, null, 'prod'), 'prod', v);
    assert.equal(sourceForView(v, 'prod', 'prod'), 'prod', v);
    assert.equal(sourceForView(v, 'dev', 'prod'), null, `${v}: dev rechazado en rifex.pro`);
    assert.equal(sourceForView(v, 'https://evil.example', 'prod'), null);
  }
  assert.equal(sourceForView('ganancias', null, 'selector'), 'dev');
  assert.equal(sourceForView('ganancias', 'prod', 'selector'), 'prod');
  assert.equal(sourceForView('recargas', 'prod', 'selector'), null);
  assert.equal(sourceForView('recargas', null, 'selector'), 'dev');
});

test('FUE 12: rifex.pro — todas las pestañas leen solo el host de Warp PROD, aunque existan variables de DEV', async () => {
  const full = { ...PROD_RENACAR, '/api/v1/admin/billing/sites': (u) => (u.searchParams.get('siteId') ? { ok: true, site: { siteId: 'renacar', ledger: [] } } : { ok: true, sites: [{ siteId: 'renacar', name: 'Renacar', walletCurrency: 'USD', balance: usd(4.8) }] }) };
  for (const view of ['clientes', 'recargas', 'consumo', 'finanzas', 'ganancias', 'instalaciones']) {
    const { calls, fetchImpl } = engine({ 'warp-dev.invalid': DEV, 'warp-prod.invalid': full });
    const envConDev = { ...ENV }; delete envConDev.WARP_IA_SOURCE_MODE;
    const r = await fetchWarpIaView(view, { env: envConDev, fetchImpl, period: '2026-12' });
    assert.equal(r.source, 'prod', view);
    assert.equal(r.source_mode, 'prod', view);
    assert.ok(calls.length > 0, view);
    for (const c of calls) {
      assert.equal(new URL(c.url).host, 'warp-prod.invalid', view);
      assert.equal(c.init.headers.Authorization, 'Bearer lectura-prod', view);
    }
    assert.doesNotMatch(JSON.stringify(r), /sitio_dev/, view);
  }
});

test('FUE 13: rifex.pro — sin variables de PROD → «no disponible» en todas las pestañas, sin consultar nada; dev pedido → rechazado', async () => {
  const { calls, fetchImpl } = engine({ 'warp-dev.invalid': DEV });
  const soloDev = { WARP_BILLING_API_URL: ENV.WARP_BILLING_API_URL, WARP_BILLING_READ_TOKEN: ENV.WARP_BILLING_READ_TOKEN };
  for (const view of ['clientes', 'recargas', 'consumo', 'finanzas', 'ganancias', 'instalaciones']) {
    const r = await fetchWarpIaView(view, { env: soloDev, fetchImpl });
    assert.deepEqual([r.available, r.reason, r.source, r.items.length], [false, 'prod_no_configurado', 'prod', 0], view);
    const d = await fetchWarpIaView(view, { env: { ...ENV_PRO, ...soloDev }, fetchImpl, source: 'dev' });
    assert.deepEqual([d.available, d.reason], [false, 'fuente_desconocida'], view);
  }
  assert.equal(calls.length, 0);
});

test('FUE 14: página — rifex.pro sin selector y con «Warp PROD» en todas las pestañas; el modo llega desde el servidor', () => {
  const page = read('src/pages/ia/index.jsx');
  assert.match(page, /return \{ props: \{ sourceMode: sourceModeOf\(\) \} \}/);
  assert.match(page, /export default function WarpIaPanel\(\{ sourceMode = 'prod' \}\)/, 'por defecto, PROD');
  assert.match(page, /const fuente = !selector \? 'prod'/);
  assert.match(page, /\{selector && current\.key === 'ganancias' && state\.status !== 'denied' && <SourceSelector/);
  assert.match(page, /if \(selector && fuente !== 'dev'\) params\.set\('fuente', fuente\)/);
  const mode = read('src/lib/warpIaSourceMode.js');
  assert.doesNotMatch(mode, /TOKEN|API_URL|NEXT_PUBLIC/);
});
