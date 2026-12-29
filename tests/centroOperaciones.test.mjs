// Centro de operaciones Rifex 2027 (2026-12-29): cruce de instalaciones, finanzas sin doble conteo,
// contador de descargas, bandeja de soporte, navegación pública y fronteras de seguridad.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { normalizeOrigin, normalizeLicensingInstallations, normalizeEnrollmentSites, crossInstallations, installationCountersOps, licenseCounters, toIso } from '../src/lib/ops/installations.js';
import { mergeLicensePayments, summarizeLicenses, summarizeIa, consolidate, brutoHint } from '../src/lib/ops/finance.js';
import { channelOf, warpRentProductOf, isValidCount, aggregateDownloads, PRODUCT_KEYS, dayRange } from '../src/lib/ops/downloads.js';
import { validateTicketInput, canTransition, nextStatuses, newTicketCode, countByStatus, replyEmail, validateReply, STATUS_KEYS } from '../src/lib/ops/support.js';
import { ADMIN_SECTIONS, ADMIN_ARCHIVE, isSectionActive } from '../src/lib/ops/adminNav.js';
import { readWarp, clearOpsCache, loadInstallations, loadSiteDetail, ROUTES, opsWarpEnv } from '../src/lib/ops/server.js';
import { isAdminPath } from '../src/lib/adminPath.js';
import { shouldMountAssistant } from '../src/lib/warp/assistantGlobal.js';
import { ipFingerprint } from '../src/lib/ops/supportServer.js';
import { normalizeLicenses } from '../src/lib/warpLicensingPanel.js';
import { publicNavItems, accountMenuItems } from '../src/lib/siteNav.js';
import { sitemapPaths } from '../src/lib/sitemapRoutes.js';
import { findPscgEntry, PSCG_CATEGORY } from '../src/lib/publicSurfaceClassification.js';

const read = (p) => readFileSync(p, 'utf8');
const NOW = new Date('2026-12-29T12:00:00Z');

// Formato real de GET /api/v1/admin/licensing (verificado por Notebook el 25-12).
const LICENSING = { ok: true, licenses: [
  { installationId: 'inst_a1', siteUrl: 'https://Demo.Example', siteName: 'Demo', createdAt: '2026-12-01T00:00:00Z', email: 'x@y.z',
    modules: { 'warp-rent': { state: 'active', paidUntil: '2027-12-01T00:00:00Z', expiresAt: '2027-12-01T00:00:00Z', trial: null }, 'arriendo-vehiculos': { state: 'trial', expiresAt: '2026-12-20T00:00:00Z', trial: { endsAt: '2026-12-20T00:00:00Z' } } },
    payments: [{ module: 'warp-rent', paymentRef: 'paypal:AAA111', amountUsd: 12.9, confirmedAt: '2026-12-02T00:00:00Z', rifex: 'delivered' }] },
  { installationId: 'inst_b2', siteUrl: 'https://solo.example', siteName: 'Solo', modules: { 'warp-rent': { state: 'none' } }, payments: [] },
  { installationId: 'inst_c3', siteUrl: 'https://dos.example', modules: {}, payments: [] },
  { installationId: 'inst_c4', siteUrl: 'https://dos.example/', modules: {}, payments: [] },
] };
const ENROLLMENT = { ok: true, sites: [
  { siteId: 'site_1', name: 'Demo', origin: 'https://demo.example', status: 'connected', chatEnabled: true, pluginVersion: '1.18.7', connectedAt: 1766000000000 },
  { siteId: 'site_2', name: 'Otro', origin: 'https://otro.example', status: 'connected', chatEnabled: false },
  { siteId: 'site_3', name: 'Dos', origin: 'https://dos.example', status: 'connected' },
  { siteId: 'site_4', name: 'Sin', origin: 'http://inseguro.example', status: 'connected' },
] };

test('OPS 1: origen normalizado como el motor (https, minúsculas, sin ruta, con puerto, sin quitar www)', () => {
  assert.equal(normalizeOrigin('https://Demo.Example/tienda?x=1'), 'https://demo.example');
  assert.equal(normalizeOrigin('demo.example'), 'https://demo.example');
  assert.equal(normalizeOrigin('https://demo.example:8443'), 'https://demo.example:8443');
  assert.notEqual(normalizeOrigin('https://www.demo.example'), normalizeOrigin('https://demo.example'));
  assert.equal(normalizeOrigin('http://demo.example'), null);
  assert.equal(normalizeOrigin('https://user:pass@demo.example'), null);
  assert.equal(normalizeOrigin(''), null);
  assert.equal(toIso(1766000000), new Date(1766000000 * 1000).toISOString());
  assert.equal(toIso('no-fecha'), null);
});

test('OPS 2: licencias con módulos como mapa: estado explícito, prueba vencida y sin datos personales', () => {
  const inst = normalizeLicensingInstallations(LICENSING, NOW);
  assert.equal(inst.length, 4);
  assert.equal(inst[0].origin, 'https://demo.example');
  assert.deepEqual(inst[0].modules.map((m) => [m.module, m.status]), [['warp-rent', 'active'], ['arriendo-vehiculos', 'expired']]);
  assert.equal(inst[0].payments[0].payment_ref, 'paypal:AAA111');
  assert.doesNotMatch(JSON.stringify(inst), /x@y\.z|email/);
  const c = licenseCounters(inst);
  assert.equal(c.active, 1);
  assert.equal(c.expired, 1);
  assert.equal(c.none, 1);
  // El lector de /admin/temas también entiende el mapa (antes mostraba «Sin módulo»).
  const rows = normalizeLicenses(LICENSING, NOW);
  assert.deepEqual(rows.filter((r) => r.installation_id === 'inst_a1').map((r) => [r.module, r.status]), [['warp-rent', 'active'], ['arriendo-vehiculos', 'expired']]);
});

test('OPS 3: cruce solo si es inequívoco; ambiguos y sin origen quedan por separado', () => {
  const rows = crossInstallations({
    licensing: normalizeLicensingInstallations(LICENSING, NOW),
    enrollment: normalizeEnrollmentSites(ENROLLMENT),
    billing: [{ site_id: 'site_1', estado: 'ok', balance: { currency: 'USD', amount: 4.5 } }],
  });
  const byMatch = (m) => rows.filter((r) => r.match === m);
  assert.equal(byMatch('ambos').length, 1);
  assert.equal(byMatch('ambos')[0].licensing.installation_id, 'inst_a1');
  assert.equal(byMatch('ambos')[0].assistant.site_id, 'site_1');
  assert.equal(byMatch('ambos')[0].assistant.billing.balance.amount, 4.5);
  assert.deepEqual(byMatch('solo_licencias').map((r) => r.licensing.installation_id), ['inst_b2']);
  assert.deepEqual(byMatch('solo_asistente').map((r) => r.assistant.site_id), ['site_2']);
  assert.equal(byMatch('ambiguo').length, 3, 'dos instalaciones de licencias + un sitio con el mismo origen: no se adivina');
  assert.deepEqual(byMatch('sin_origen').map((r) => r.assistant.site_id), ['site_4'], 'http no se cruza');
  const c = installationCountersOps(rows);
  assert.equal(c.total, rows.length);
  assert.equal(c.chat_activo, 1);
});

test('OPS 4: pagos de licencias unidos por referencia: cada pago cuenta una vez y se marcan discrepancias', () => {
  const merged = mergeLicensePayments(
    [{ payment_ref: 'paypal:AAA111', amount_usd: 12.9, confirmed_at: '2026-12-02T00:00:00Z' }, { payment_ref: 'paypal:BBB222', amount_usd: 12.9 }],
    [{ payment_ref: 'PAYPAL:aaa111', amount_usd: '12.90', site_url: 'https://demo.example' }, { payment_ref: 'paypal:CCC333', amount_usd: 12.9 }, { payment_ref: 'paypal:BBB222', amount_usd: 9.9 }],
  );
  assert.equal(merged.length, 3);
  const sum = summarizeLicenses(merged);
  assert.equal(sum.pagos, 3);
  assert.deepEqual(sum.bruto, [{ currency: 'USD', amount: 38.7 }]);
  assert.equal(sum.en_ambas_fuentes, 2);
  assert.equal(sum.solo_aviso, 1);
  assert.equal(sum.discrepancias, 1);
});

test('OPS 5: consolidado — solo cobros reales suman; comisiones conocidas restan; lo demás es «No disponible»', () => {
  const recharges = [
    { payment_environment: 'live', payment_env: 'live', payment_confirmed: true, status: 'credited', gross_paid: { currency: 'USD', amount: 10 }, provider_fee: { currency: 'USD', amount: 0.8 }, net_received: { currency: 'USD', amount: 9.2 } },
    { payment_environment: 'sandbox', payment_env: 'sandbox', payment_confirmed: true, status: 'credited', gross_paid: { currency: 'USD', amount: 50 }, provider_fee: { currency: 'USD', amount: 2 }, net_received: { currency: 'USD', amount: 48 } },
    { payment_env: 'unknown', payment_confirmed: true, gross_paid: { currency: 'USD', amount: 7 } },
  ];
  const ia = summarizeIa(recharges, { ai_cost: { currency: 'USD', amount: 3 }, unconsumed_balance: { currency: 'USD', amount: 20 } });
  const lic = summarizeLicenses(mergeLicensePayments([{ payment_ref: 'paypal:AAA111', amount_usd: 12.9 }], []));
  const c = consolidate({ licenses: lic, ia, assistedRequests: 2 });
  assert.deepEqual(c.bruto, [{ currency: 'USD', amount: 22.9 }], 'sandbox y sin identificar no suman');
  assert.deepEqual(c.neto, [{ currency: 'USD', amount: 22.1 }], 'solo se restan comisiones de esos cobros');
  assert.ok(c.costos.some((x) => x.key === 'ia_costo' && x.en_neto === false), 'el costo de IA se informa sin restarlo');
  assert.equal(c.neto_parcial, true);
  for (const k of ['comision_licencias', 'instalacion_asistida', 'desarrollo']) assert.ok(c.no_disponible.some((x) => x.key === k), k);
  assert.ok(!JSON.stringify(c).includes('"amount":20'), 'el saldo sin consumir no es ingreso');
  const none = consolidate({ licenses: null, ia: null });
  assert.deepEqual(none.bruto, []);
  assert.ok(none.no_disponible.some((x) => x.key === 'licencias') && none.no_disponible.some((x) => x.key === 'ia'));
});

test('OPS 6: contador de descargas sin identificación: canal por agente, producto y versión válidos', () => {
  assert.equal(channelOf('WordPress/6.7; https://cliente.example'), 'actualizacion');
  assert.equal(channelOf('Mozilla/5.0'), 'web');
  assert.equal(channelOf(undefined), 'web');
  assert.equal(warpRentProductOf('warp-rent-theme-0.2.17.zip'), 'warp-rent-theme');
  assert.equal(warpRentProductOf('warp-rent-core-0.2.19.zip'), 'warp-rent-core');
  assert.equal(warpRentProductOf('otro.zip'), null);
  assert.ok(isValidCount({ product: 'warp-assistant', version: '1.18.7', channel: 'web' }));
  assert.ok(!isValidCount({ product: 'warp-assistant', version: '../x', channel: 'web' }));
  assert.ok(!isValidCount({ product: 'rifas', version: '1.0.0', channel: 'web' }));
  assert.deepEqual(PRODUCT_KEYS, ['warp-rent-theme', 'warp-rent-core', 'warp-assistant', 'contratos-universales']);
  const range = dayRange(3, NOW);
  const agg = aggregateDownloads([
    { product: 'warp-assistant', version: '1.18.7', day: range[2], channel: 'actualizacion', count: 4 },
    { product: 'warp-assistant', version: '1.18.6', day: range[0], channel: 'web', count: 1 },
    { product: 'warp-rent-theme', version: '0.2.17', day: '2026-01-01', channel: 'web', count: 2 },
  ], { days: 3, now: NOW });
  assert.equal(agg.total, 7);
  assert.equal(agg.periodo, 5);
  assert.deepEqual(agg.serie.map((p) => p.count), [1, 0, 4]);
  const wa = agg.productos.find((p) => p.key === 'warp-assistant');
  assert.equal(wa.actualizacion, 4);
  assert.deepEqual(wa.versiones[0], { version: '1.18.7', count: 4 });
  // Las tres rutas de descarga cuentan solo tras entregar el ZIP (200) y sin guardar quién descarga.
  for (const f of ['src/pages/api/warp-plugin/package.js', 'src/pages/api/contratos-universales/package.js', 'src/pages/api/warp-rent/descarga.js']) {
    const src = read(f);
    assert.match(src, /if \(r\.status === 200[^)]*\) await countDownload\(/, f);
  }
  const cd = read('src/lib/ops/countDownload.js');
  assert.match(cd, /rpc\('increment_download', \{ p_product: product, p_version: version, p_channel: channel \}\)/);
  assert.doesNotMatch(cd, /x-forwarded|remoteAddress|resolveClientIp/);
  const sql = read('db/migrations/2026-12-29a_centro_operaciones.sql');
  const table = sql.slice(sql.indexOf('create table if not exists public.download_counts'), sql.indexOf(');', sql.indexOf('public.download_counts')));
  assert.doesNotMatch(table, /\bip\b|user_agent|site|email|user_id/i, 'la tabla no guarda datos de quien descarga');
  assert.match(sql, /revoke all on table public\.download_counts from anon, authenticated/);
  assert.match(sql, /grant execute on function public\.increment_download\(text, text, text\) to service_role/);
});

test('OPS 7: bandeja de soporte — validación sin cuenta, estados y transiciones', () => {
  const ok = validateTicketInput({ name: ' Ana ', email: 'ANA@Example.com', category: 'hosting', subject: 'Hola', message: 'Consulta', site_url: 'tusitio.cl' });
  assert.equal(ok.ok, true);
  assert.equal(ok.value.email, 'ana@example.com');
  assert.equal(ok.value.site_url, 'https://tusitio.cl');
  assert.equal(validateTicketInput({ name: 'A', email: 'mal', subject: 'x', message: 'y' }).error, 'invalid_email');
  assert.equal(validateTicketInput({ email: 'a@b.cl' }).error, 'missing_fields');
  assert.equal(validateTicketInput({ name: 'A', email: 'a@b.cl', subject: 'x', message: 'y', category: 'rifas' }).value.category, 'otro');
  assert.deepEqual(STATUS_KEYS, ['nuevo', 'asignado', 'en_atencion', 'resuelto']);
  assert.ok(canTransition('nuevo', 'asignado') && canTransition('asignado', 'en_atencion') && canTransition('en_atencion', 'resuelto'));
  assert.ok(canTransition('resuelto', 'en_atencion'), 'se puede reabrir');
  assert.ok(!canTransition('resuelto', 'nuevo'));
  assert.deepEqual(nextStatuses('resuelto'), ['en_atencion']);
  assert.match(newTicketCode(() => Buffer.from([0, 1, 2, 3, 4, 31])), /^S-[A-Z2-9]{6}$/);
  assert.equal(countByStatus([{ status: 'nuevo' }, { status: 'resuelto' }, { status: 'en_atencion' }]).abiertos, 2);
  assert.equal(validateReply(' ').ok, false);
  const mail = replyEmail({ ticket: { code: 'S-ABC234', subject: 'Hola', name: '<b>Ana</b>' }, body: 'Listo <script>' });
  assert.match(mail.subject, /^\[Rifex Soporte S-ABC234\]/);
  assert.doesNotMatch(mail.html, /<script>|<b>Ana/);
  const sql = read('db/migrations/2026-12-29a_centro_operaciones.sql');
  assert.match(sql, /status in \('nuevo', 'asignado', 'en_atencion', 'resuelto'\)/);
  assert.match(sql, /support_ticket_events es solo de agregado/);
  assert.match(sql, /alter table public\.support_tickets enable row level security/);
});

test('OPS 8: API pública de soporte sin cuenta y con límite; el contacto también entra a la bandeja', () => {
  const api = read('src/pages/api/soporte.js');
  assert.match(api, /enforceRateLimit\(req, res, \{ key: `soporte:\$\{ipFingerprint\('soporte', ip\)\}`, maxHits: 5, windowSeconds: 3600 \}\)/);
  assert.doesNotMatch(api, /getUser|resolveAdmin|auth\.uid|Authorization/);
  assert.match(api, /createTicket\(supabaseAdmin, v\.value, 'soporte'\)/);
  assert.match(read('src/pages/api/contacto.js'), /createTicket\(supabaseAdmin, v\.value, 'contacto'\)/);
  const page = read('src/pages/soporte.jsx');
  assert.match(page, /fetch\('\/api\/soporte'/);
  assert.doesNotMatch(page, /href="\/login"|href="\/register"|supabase/);
});

test('OPS 9: navegación pública sin Mi cuenta, Ingresar ni Registrarse; con Soporte; páginas y cuentas se conservan', () => {
  const labels = publicNavItems('').map((i) => i.label);
  assert.ok(labels.includes('Soporte'));
  for (const l of ['Mi cuenta', 'Ingresar', 'Registrarse', 'Crear cuenta']) assert.ok(!labels.includes(l), l);
  const layout = read('src/components/Layout.jsx');
  assert.doesNotMatch(layout, />Ingresar<|>Registrarse<|href="\/register"[^}]*>Crear/);
  assert.match(layout, /isAdmin && <Link href="\/admin"/, 'el admin con sesión llega al centro de operaciones');
  assert.deepEqual(accountMenuItems('').map((i) => i.href), ['/mi-cuenta'], 'el menú de cuenta solo aparece con sesión');
  for (const f of ['src/pages/login.jsx', 'src/pages/register.jsx', 'src/pages/mi-cuenta.jsx', 'src/pages/api/warp-rent/descarga.js']) assert.ok(existsSync(f), f);
  assert.ok(sitemapPaths('').includes('/soporte'));
  assert.equal(findPscgEntry('/soporte').category, PSCG_CATEGORY.PUBLIC_INDEXABLE);
});

test('OPS 10: menú lateral con las 10 secciones; histórico conservado; páginas existentes reutilizadas', () => {
  assert.deepEqual(ADMIN_SECTIONS.map((s) => s.label), ['Resumen general', 'Productos y versiones', 'Descargas', 'Instalaciones registradas', 'Licencias', 'Warp IA', 'Finanzas', 'Hosting', 'Solicitudes y soporte', 'Estado de servicios']);
  assert.ok(ADMIN_ARCHIVE.some((a) => a.href === '/admin/historico'));
  assert.ok(isSectionActive(ADMIN_SECTIONS[4], '/admin/contratos'));
  assert.ok(isSectionActive(ADMIN_SECTIONS[8], '/admin/warp'));
  assert.ok(!isSectionActive(ADMIN_SECTIONS[0], '/admin/ia'));
  for (const s of ADMIN_SECTIONS) {
    const file = s.href === '/admin' ? 'src/pages/admin/index.jsx' : `src/pages/admin/${s.href.split('/')[2]}.jsx`;
    const src = read(file);
    assert.match(src, /<AdminShell/, file);
    assert.match(src, /export async function getServerSideProps/, file);
    assert.match(src, /user\.app_metadata\?\.role !== 'admin'/, file);
    assert.doesNotMatch(src, /WARP_BILLING|process\.env\.WARP|READ_TOKEN/, `${file}: sin variables del motor en la página`);
    assert.equal(findPscgEntry(s.href).category, PSCG_CATEGORY.PRIVATE_AUTHENTICATED, s.href);
  }
  const hist = read('src/pages/admin/historico.jsx');
  assert.match(hist, /\/api\/admin\/overview/, 'el panel anterior sigue leyendo sus datos');
  for (const f of ['temas', 'contratos', 'warp']) assert.match(read(`src/pages/admin/${f}.jsx`), /<AdminShell/);
  const shell = read('src/components/admin/AdminShell.jsx');
  assert.match(shell, /noindex, nofollow/);
  const css = read('src/styles/admin.module.css');
  assert.match(css, /--ink: #0b1b3f/);
  assert.match(css, /--orange: #ff7a1a/);
});

test('OPS 11: APIs del centro de operaciones exigen admin; el token del motor queda en el servidor y solo se hace GET', () => {
  for (const f of ['resumen', 'productos', 'descargas', 'instalaciones', 'sitio', 'finanzas', 'estado', 'soporte/index', 'soporte/[id]']) {
    assert.match(read(`src/pages/api/admin/ops/${f}.js`), /adminRoute\(\[/, f);
  }
  const guard = read('src/lib/ops/apiGuard.js');
  assert.match(guard, /const auth = await resolveAdmin\(req\);\n\s*if \(!auth\.ok\) return res\.status\(auth\.status\)/);
  const server = read('src/lib/ops/server.js');
  assert.match(server, /method: 'GET'/);
  assert.doesNotMatch(server, /method: '(POST|PUT|PATCH|DELETE)'|ADMIN_TOKEN|NEXT_PUBLIC_WARP|enrollment\/(budget|chat|pace-fill|pilot)|mail-outbox/);
  assert.equal(ROUTES.consumption, '/api/v1/admin/billing/consumption');
  for (const f of ['src/components/admin/ui.jsx', 'src/components/admin/AdminShell.jsx']) assert.doesNotMatch(read(f), /WARP_BILLING|READ_TOKEN/);
});

test('OPS 12: lectura del motor con caché de 5 minutos, «Actualizar» la salta y el consumo se pide por sitio', async () => {
  clearOpsCache();
  const env = { WARP_IA_SOURCE_MODE: 'selector', WARP_BILLING_API_URL: 'https://motor.test/', WARP_BILLING_READ_TOKEN: 'tok' };
  const calls = [];
  const fetchImpl = async (url, opts) => {
    calls.push(url);
    assert.equal(opts.method, 'GET');
    assert.equal(opts.headers.Authorization, 'Bearer tok');
    if (url.includes('/licensing')) return { ok: true, status: 200, json: async () => LICENSING };
    if (url.includes('/enrollment/sites')) return { ok: true, status: 200, json: async () => ENROLLMENT };
    if (url.includes('/billing/consumption')) return { ok: true, status: 200, json: async () => ({ ok: true, consumption: { siteId: 'site_1', months: [{ month: '2026-12', openaiCostUsd: 0.5, charged: { currency: 'USD', amount: 1 } }] } }) };
    if (url.includes('/billing/recharges')) return { ok: true, status: 200, json: async () => ({ ok: true, recharges: [] }) };
    if (url.includes('/billing/sites')) return { ok: true, status: 200, json: async () => ({ ok: true, sites: [{ siteId: 'site_1', name: 'Demo', walletCurrency: 'USD', balance: { currency: 'USD', amount: 4 }, estado: 'ok' }] }) };
    return { ok: false, status: 404, json: async () => ({}) };
  };
  const a = await loadInstallations({ env, fetchImpl });
  assert.equal(a.counters.ambos, 1);
  assert.equal(calls.length, 3);
  assert.ok(!calls.some((u) => u.includes('consumption')), 'el listado no pide consumo en bucle');
  await loadInstallations({ env, fetchImpl });
  assert.equal(calls.length, 3, 'segunda lectura desde la caché');
  await loadInstallations({ env, fetchImpl, fresh: true });
  assert.equal(calls.length, 6, '«Actualizar» salta la caché');
  const det = await loadSiteDetail('site_1', { env, fetchImpl });
  assert.equal(det.consumption[0].period, '2026-12');
  assert.equal(calls.filter((u) => u.includes('consumption')).length, 1);
  assert.ok(calls.find((u) => u.includes('consumption')).includes('siteId=site_1'));
  assert.equal((await loadSiteDetail('../x', { env, fetchImpl })).error, 'sitio_invalido');
  const off = await readWarp(ROUTES.licensing, {}, { env: {}, fetchImpl });
  assert.equal(off.error, 'motor_no_configurado');
  clearOpsCache();
  const bad = await readWarp(ROUTES.licensing, {}, { env, fetchImpl: async () => ({ ok: false, status: 401, json: async () => ({}) }) });
  assert.equal(bad.error, 'motor_rechaza_token');
  assert.doesNotMatch(JSON.stringify(a), /tok/);
});

test('OPS 13: fuente del motor igual que /admin/ia — rifex.pro lee solo Warp PROD y nunca Warp DEV', () => {
  const dev = { WARP_BILLING_API_URL: 'https://dev.motor', WARP_BILLING_READ_TOKEN: 'tdev' };
  const prod = { WARP_PROD_BILLING_API_URL: 'https://prod.motor', WARP_PROD_BILLING_READ_TOKEN: 'tprod' };
  assert.deepEqual(opsWarpEnv({ ...dev, ...prod }), { WARP_BILLING_API_URL: 'https://prod.motor', WARP_BILLING_READ_TOKEN: 'tprod' });
  assert.equal(opsWarpEnv(dev), null, 'sin WARP_IA_SOURCE_MODE (PROD) no se cae a Warp DEV');
  assert.equal(opsWarpEnv({ ...dev, WARP_PROD_BILLING_API_URL: 'https://dev.motor/', WARP_PROD_BILLING_READ_TOKEN: 'x' }), null, 'PROD igual a DEV se rechaza');
  assert.deepEqual(opsWarpEnv({ ...dev, ...prod, WARP_IA_SOURCE_MODE: 'selector' }), { WARP_BILLING_API_URL: 'https://dev.motor', WARP_BILLING_READ_TOKEN: 'tdev' });
  assert.match(read('src/pages/api/admin/temas/licencias.js'), /const env = opsWarpEnv\(\);[\s\S]*fetchLicensing\(\{ env, now \}\)/);
});

test('OPS 14: /admin sin asistente flotante, sin Meta Pixel y sin aviso de cookies', () => {
  for (const p of ['/admin', '/admin/soporte', '/admin/ia']) {
    assert.ok(isAdminPath(p), p);
    assert.equal(shouldMountAssistant(p), false, p);
  }
  assert.ok(!isAdminPath('/administracion') && !isAdminPath('/soporte'));
  assert.equal(shouldMountAssistant('/soporte'), true);
  const app = read('src/pages/_app.js');
  assert.match(app, /if \(isAdminPath\(router\.pathname\)\) return;\n\s*initMetaPixel\(\);/);
  assert.match(app, /if \(!isAdminPath\(String\(url \|\| ''\)\.split\('\?'\)\[0\]\)\) trackPageView\(\);/);
  assert.match(app, /consent === null && !isAdminPath\(router\.pathname\) && <ConsentBanner/);
});

test('OPS 15: totales — sin fuente no hay cifra; el rótulo dice qué fuentes respaldan el bruto', () => {
  const lic = summarizeLicenses(mergeLicensePayments([], [{ payment_ref: 'paypal:AAA111', amount_usd: 12.9 }]));
  const c = consolidate({ licenses: lic, ia: null });
  assert.deepEqual(c.fuentes, { licencias: true, ia: false });
  assert.equal(brutoHint(c.fuentes), 'Solo licencias: las recargas de IA no están disponibles');
  assert.equal(brutoHint({ licencias: true, ia: true }), 'Licencias + recargas de IA reales, sin doble conteo');
  assert.match(brutoHint({ licencias: true, ia: true }, true), /pagos de prueba/);
  const fin = read('src/pages/admin/finanzas.jsx');
  assert.match(fin, /label="Comisiones conocidas" value=\{c\.fuentes\?\.ia \?/);
  assert.match(read('src/lib/ops/server.js'), /sort\(\(a, b\) => compareVersions\(b, a\)\)\[0\]/, 'Estado usa la versión publicada más alta');
  assert.match(read('src/pages/admin/licencias.jsx'), /MODULE_LABELS\[p\.module\]/);
});

test('OPS 16: privacidad cubre Soporte; la IP del limitador se guarda solo como huella', () => {
  const pr = read('src/pages/privacidad.js');
  assert.match(pr, /<h2>Soporte y contacto<\/h2>/);
  assert.match(pr, /Versión 1\.2/);
  assert.match(pr, /Resend/);
  const a = ipFingerprint('soporte', '1.2.3.4', { RIFEX_RATE_LIMIT_KEY_SECRET: 'k' });
  assert.match(a, /^[0-9a-f]{32}$/);
  assert.notEqual(a, ipFingerprint('soporte', '1.2.3.4', { RIFEX_RATE_LIMIT_KEY_SECRET: 'otra' }));
  for (const f of ['src/pages/api/soporte.js', 'src/pages/api/contacto.js']) {
    assert.match(read(f), /key: `(soporte|contacto):\$\{ipFingerprint\('(soporte|contacto)', ip\)\}`/, f);
  }
});
