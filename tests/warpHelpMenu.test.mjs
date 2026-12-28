// tests/warpHelpMenu.test.mjs
// `rifex.help.read` (Nivel 1) — RIFEX 2027 (2026-12-28): guía de los productos
// vigentes, Mi cuenta y el menú de la cuenta, por tema cerrado. Inventario atado
// al código real (siteNav.js, clientPanel.js y las páginas públicas), contrato
// cerrado, enlaces por ambiente y límites: nunca datos de la persona, nunca
// acciones, nunca administración ni módulos retirados.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRifexConnector } from '../src/lib/warp/rifexConnector.js';
import { readHelp, HELP_TOPICS, HELP_TOPIC_PATHS, HELP_FIELDS } from '../src/lib/warp/rifexHelp.js';
import { accountMenuItems } from '../src/lib/siteNav.js';
import { PANEL_SECTIONS } from '../src/lib/clientPanel.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const code = (p) => read(p).split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
const pageExists = (route) => ['.js', '.jsx', '/index.js', '/index.jsx'].some((s) => fs.existsSync(path.join(ROOT, `src/pages${route}${s}`)));

const withBaseUrl = (value, fn) => {
  const prev = process.env.NEXT_PUBLIC_BASE_URL;
  process.env.NEXT_PUBLIC_BASE_URL = value;
  try {
    return fn();
  } finally {
    if (prev === undefined) delete process.env.NEXT_PUBLIC_BASE_URL;
    else process.env.NEXT_PUBLIC_BASE_URL = prev;
  }
};

const connector = createRifexConnector();
const cap = connector.getManifest().capabilities.find((c) => c.id === 'rifex.help.read');
const http = connector.createCapabilityRouteHandler();
const call = async (qs) => {
  const res = await http(new Request(`http://x/api/warp/capabilities/rifex.help.read${qs}`), { params: { capabilityId: 'rifex.help.read' } });
  return { status: res.status, body: await res.json() };
};
const DEV = 'https://rifex-frontend-main.vercel.app';
const getTopic = (topic) => withBaseUrl(DEV, () => readHelp({ topic }));
const RETIRED_TOPICS = ['account-panel', 'profile', 'profile-edit', 'profile-fields', 'banks-payments', 'mp-connect', 'collect-vs-pay', 'payment-methods', 'payment-security', 'mp-required', 'mp-not-required', 'events', 'campaigns', 'registrations', 'qr-meter', 'promotion'];

test('AYUDA 1: el inventario coincide con el menú de la cuenta y las secciones reales de Mi cuenta', () => {
  // Menú de cuenta vigente (interruptor por defecto): «Mi cuenta» + «Cerrar sesión» (Layout.jsx).
  assert.deepEqual(accountMenuItems(), [{ label: 'Mi cuenta', href: '/mi-cuenta' }]);
  assert.equal(HELP_TOPIC_PATHS['mi-cuenta'], '/mi-cuenta');
  assert.ok((read('src/components/Layout.jsx').match(/Cerrar sesión/g) || []).length >= 2);
  assert.ok(HELP_TOPICS.includes('logout'));
  // Las secciones que nombra el tema «mi-cuenta» son las de clientPanel.js.
  const summary = readHelp({ topic: 'mi-cuenta' }).summary;
  for (const s of PANEL_SECTIONS) assert.ok(summary.includes(s.title), `Mi cuenta nombra «${s.title}»`);
  // «Mis solicitudes» vive en la sección Integraciones de Mi cuenta.
  const integ = PANEL_SECTIONS.find((s) => s.id === 'integraciones');
  assert.ok(integ.links.some((l) => l.label === 'Mis solicitudes' && l.href === HELP_TOPIC_PATHS['warp-requests']));
  for (const p of Object.values(HELP_TOPIC_PATHS).filter(Boolean)) assert.ok(pageExists(p), `existe ${p}`);
});

test('AYUDA 2: temas cerrados Rifex 2027; sin administración, módulos retirados, tokens ni rutas privadas', () => {
  assert.deepEqual([...HELP_TOPICS], ['elegir-producto', 'instalar-warp-rent', 'licencias-y-pagos', 'saldo-ia', 'hosting-requisitos', 'integraciones', 'mi-cuenta', 'warp-requests', 'support', 'logout']);
  for (const t of RETIRED_TOPICS) assert.equal(readHelp({ topic: t }), null, `tema retirado ${t}`);
  assert.deepEqual(cap.inputSchema, { type: 'object', properties: { topic: { type: 'string', enum: [...HELP_TOPICS], description: 'Tema exacto del menú, de la lista cerrada.' } }, required: ['topic'], additionalProperties: false });
  const all = JSON.stringify(HELP_TOPIC_PATHS) + JSON.stringify(HELP_TOPICS.map((t) => readHelp({ topic: t })));
  assert.doesNotMatch(all, /\badmin\b|\/admin|\/panel"|rifa|raffle|token|webhook|\[id\]|\/api\//i);
  assert.doesNotMatch(all, /Mercado Pago|Bancos & Pagos|Mis iniciativas|Perfil|Eventos|Campañas|Inscripciones|Medidor QR|Difusión|comisión de lanzamiento/);
  assert.equal(readHelp({ topic: '/panel/bancos' }), null);
  assert.equal(readHelp({ topic: '__proto__' }), null);
  assert.equal(readHelp({}), null);
});

test('AYUDA 3: contrato de lectura pública con salida cerrada a los campos autorizados', async () => {
  assert.equal(cap.operationType, 'read');
  assert.equal(cap.sideEffects, false);
  assert.equal(cap.authentication, 'public');
  assert.equal(cap.risk, 'low');
  assert.equal(cap.invocation.method, 'GET');
  assert.equal(cap.outputSchema.additionalProperties, false);
  assert.deepEqual(Object.keys(cap.outputSchema.properties), [...HELP_FIELDS]);
  for (const topic of HELP_TOPICS) {
    const r = await call(`?topic=${topic}`);
    assert.equal(r.status, 200, topic);
    for (const k of Object.keys(r.body.data)) assert.ok(HELP_FIELDS.includes(k), `${topic}: ${k}`);
    assert.ok(r.body.data.steps.length >= 1, topic);
    assert.equal(typeof r.body.data.requires_session, 'boolean');
  }
  assert.equal((await call('?topic=support')).body.data.requires_session, false);
  assert.equal((await call('?topic=elegir-producto')).body.data.requires_session, false);
  assert.equal((await call('?topic=mi-cuenta')).body.data.requires_session, true);
  assert.equal((await call('?topic=logout')).body.data.url, undefined, 'cerrar sesión no tiene enlace');
});

test('AYUDA 4: argumentos fuera de la lista, rutas libres o extra → 400', async () => {
  for (const qs of ['', '?topic=', '?topic=Mi-cuenta', '?topic=%2Fpanel%2Fbancos', '?topic=https%3A%2F%2Fevil.example', '?topic=admin', '?topic=raffles', '?topic=mp-connect', '?topic=mi-cuenta&userId=1', '?path=%2Fmi-cuenta']) {
    const r = await call(qs);
    assert.equal(r.status, 400, qs);
    assert.equal(r.body.error.code, 'INVALID_ARGUMENTS', qs);
  }
});

test('AYUDA 5: enlaces según el ambiente configurado (DEV y simulación PROD)', () => {
  withBaseUrl(DEV, () => {
    assert.equal(readHelp({ topic: 'mi-cuenta' }).url, `${DEV}/mi-cuenta`);
    assert.equal(readHelp({ topic: 'instalar-warp-rent' }).url, `${DEV}/documentacion/warp-rent`);
    assert.equal(readHelp({ topic: 'elegir-producto' }).url, `${DEV}/plugins`);
  });
  withBaseUrl('https://rifex.pro', () => {
    assert.equal(readHelp({ topic: 'hosting-requisitos' }).url, 'https://rifex.pro/hosting');
    assert.equal(readHelp({ topic: 'support' }).url, 'https://rifex.pro/contacto');
  });
});

test('AYUDA 6: límites de Nivel 1: no ve datos, no actúa, protege credenciales', () => {
  assert.match(cap.description, /no ve ni puede afirmar/);
  assert.match(cap.description, /no actúa por ella, no cierra sesión\s+y no muestra datos de otras cuentas/);
  assert.match(cap.description, /dónde revisarlo la propia persona/);
  assert.match(readHelp({ topic: 'logout' }).summary, /no puede cerrar tu sesión/);
  assert.match(readHelp({ topic: 'mi-cuenta' }).safety_notice, /no puede ver tus datos/);
  for (const t of ['licencias-y-pagos', 'saldo-ia', 'support']) assert.match(readHelp({ topic: t }).safety_notice, /Nunca envíes contraseñas/, t);
  const src = code('src/lib/warp/rifexHelp.js');
  assert.doesNotMatch(src, /supabase|getSession|getUser|fetch\(|from\(|\.rpc\(|insert|update\(|delete|cookie|localStorage|process\.env/i);
  assert.doesNotMatch(JSON.stringify(HELP_TOPICS.map((t) => readHelp({ topic: t }))), /\d{6,}|@[a-z]/i, 'sin números largos ni correos');
  for (const t of HELP_TOPICS) assert.doesNotMatch(JSON.stringify(getTopic(t)), /tu saldo es|tu licencia (vence|está)|tienes \d/i, t);
});

test('AYUDA 7: cada afirmación comercial está respaldada por las páginas públicas', () => {
  const warpRent = read('src/pages/warp-rent.jsx');
  assert.match(warpRent, /id="descarga"/);
  assert.match(warpRent, /Vehículos y Maquinaria/);
  assert.match(getTopic('instalar-warp-rent').summary, /WordPress y WooCommerce/);
  const guide = read('src/lib/docs/warpRentGuide.js');
  for (const slug of ['instalar-wordpress-y-woocommerce', 'instalar-tema-y-core']) assert.ok(guide.includes(`'${slug}'`), slug);
  assert.match(getTopic('licencias-y-pagos').summary, /US\$12,90 al año por sitio/);
  assert.match(read('src/pages/contratos.jsx') + read('src/lib/licenciaWarp.js'), /12,90/);
  assert.match(getTopic('integraciones').summary, /\$29\.990 CLP/);
  assert.match(read('src/lib/rifexCatalog.js'), /\$29\.990 CLP/);
  assert.match(getTopic('hosting-requisitos').summary, /Rifex no vende hosting/);
  assert.match(getTopic('saldo-ia').summary, /no gastan saldo/);
  const out = getTopic('logout');
  assert.equal(out.url, null);
  assert.doesNotMatch(JSON.stringify(out), /\/logout|\/signout|signOut|\/api\//i);
  for (const t of HELP_TOPICS) assert.doesNotMatch(String(getTopic(t).url || ''), /logout|signout|\/api\/|callback|oauth|\?/i, t);
});
