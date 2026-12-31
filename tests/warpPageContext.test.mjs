// tests/warpPageContext.test.mjs
// Contexto de página del asistente (Assistant 0.7.5, Warp Nivel 1): tabla
// cerrada por plantilla de ruta, exclusiones justificadas, esquema del paquete,
// rechazo en la ruta de servidor y ausencia de URL, DOM o datos personales.
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { Readable } from 'stream';
import { fileURLToPath } from 'url';
import { createWarpChatRouteHandler, validatePageContextShape } from '@warp-ai/assistant';
import { PAGE_CONTEXTS, EXCLUDED_PAGE_CONTEXT_ROUTES, PAGE_CONTEXT_ALLOWLIST, pageContextFor } from '../src/lib/warp/pageContexts.js';
import { buildAssistantConfig } from '../src/lib/warp/assistantGlobal.js';

process.env.NEXT_PUBLIC_SUPABASE_URL ||= 'http://localhost.invalid';
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||= 'prueba';
process.env.RIFEX_RATE_LIMIT_KEY_SECRET ||= 'secreto-de-prueba-del-limitador-'.padEnd(64, 'x');
const { createPilotPostRoute } = await import('../src/lib/warp/assistantPilot.js');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const code = (p) => read(p).split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
const allow = async () => ({ allowed: true, retryAfterSeconds: 1 });

function pageRoutes() {
  const out = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
      const rel = `${dir}/${entry.name}`;
      if (entry.isDirectory()) {
        if (rel !== 'src/pages/api') walk(rel);
      } else if (/\.(js|jsx)$/.test(entry.name) && !entry.name.startsWith('_')) {
        out.push(rel.replace(/^src\/pages/, '').replace(/\.(js|jsx)$/, '').replace(/\/index$/, '') || '/');
      }
    }
  };
  walk('src/pages');
  return new Set(out);
}

test('CONTEXTO 1: cada contexto cumple el esquema cerrado del paquete y la tabla usa rutas reales', () => {
  const routes = pageRoutes();
  for (const [route, c] of Object.entries(PAGE_CONTEXTS)) {
    assert.ok(routes.has(route), `existe la página ${route}`);
    const shape = validatePageContextShape(c);
    assert.ok(shape.ok, `${route}: ${JSON.stringify(c)}`);
    assert.deepEqual(Object.keys(c), ['pageId', 'module', 'area', 'guidance']);
    assert.ok(['public', 'account'].includes(c.area), `${route}: sin área administrativa`);
  }
  const ids = Object.values(PAGE_CONTEXTS).map((c) => c.pageId);
  assert.equal(new Set(ids).size, ids.length, 'pageId únicos');
  assert.deepEqual(PAGE_CONTEXT_ALLOWLIST, Object.values(PAGE_CONTEXTS).map((c) => ({ ...c })));
  // Rifex 2027 (2026-12-28): 5 contextos (portada, Contacto, Ingresar, Crear cuenta y Mi cuenta).
  assert.equal(PAGE_CONTEXT_ALLOWLIST.length, 5);
});

test('CONTEXTO 2: pagos, scanner, administración, Rifas y datos privados quedan sin contexto', () => {
  const routes = pageRoutes();
  for (const [route, reason] of Object.entries(EXCLUDED_PAGE_CONTEXT_ROUTES)) {
    if (route === '/piloto-warp' && !routes.has(route)) continue; // página de comparación solo en DEV
    assert.ok(routes.has(route), `existe la página excluida ${route}`);
    assert.equal(pageContextFor(route), null, route);
    assert.ok(['payments', 'operations', 'administration', 'raffles', 'bank-data', 'private-data', 'third-party-respondent', 'account-recovery', 'technical', 'retired-module'].includes(reason), route);
  }
  for (const route of Object.keys(PAGE_CONTEXTS)) assert.ok(!(route in EXCLUDED_PAGE_CONTEXT_ROUTES), route);
  // /panel es el panel de Rifas: sin contexto. El inicio de la cuenta es /mi-cuenta,
  // con la combinación ya autorizada `account-panel`.
  assert.equal(EXCLUDED_PAGE_CONTEXT_ROUTES['/panel'], 'raffles');
  assert.equal(pageContextFor('/panel'), null);
  assert.deepEqual(pageContextFor('/mi-cuenta'), { pageId: 'account-panel', module: 'account', area: 'account', guidance: 'account-orientation' });
  assert.match(read('src/pages/panel/index.js'), /Crear rifa/);
  // Módulos retirados, Perfil, Difusión y Bancos & Pagos: sin contexto.
  for (const r of ['/eventos', '/eventos/[id]', '/crear-evento', '/campanas', '/colectas/[id]', '/crear-colecta', '/inscripciones', '/inscripcion/[id]', '/crear-inscripcion', '/medidor-qr', '/crear-medidor-qr', '/mis-iniciativas', '/perfil', '/panel/eventos', '/panel/inscripciones', '/panel/medidor-qr', '/difusion', '/panel/bancos']) {
    assert.equal(EXCLUDED_PAGE_CONTEXT_ROUTES[r], 'retired-module', r);
    assert.equal(pageContextFor(r), null, r);
  }
  const mapped = JSON.stringify(PAGE_CONTEXTS);
  assert.doesNotMatch(mapped, /admin|administrative|checkout|pago|scanner|raffle|rifa|token|order/i);
  assert.doesNotMatch(mapped, /payment|events|campaigns|registrations|qr-meter|profile|promotion/);
});

test('CONTEXTO 3: solo plantillas exactas; la URL real, query, hash o slugs nunca producen contexto', () => {
  assert.deepEqual(pageContextFor('/contacto'), { pageId: 'support-contact', module: 'support', area: 'public', guidance: 'get-help' });
  for (const bad of ['/eventos/noche-de-verano-rifex-live', '/contacto?ref=x', '/contacto#a', '/contacto/', 'contacto', '/CONTACTO', '__proto__', 'constructor', 'toString', '', null, undefined, 42]) {
    assert.equal(pageContextFor(bad), null, String(bad));
  }
  for (const c of PAGE_CONTEXT_ALLOWLIST) {
    assert.doesNotMatch(JSON.stringify(c), /\d|@|\/|\.|\?|#|=/, 'sin dígitos, correos, URL ni parámetros');
  }
});

test('CONTEXTO 4: el montaje global usa la plantilla de ruta, nunca la URL, el DOM ni la sesión', () => {
  const comp = code('src/components/warp/WarpAssistantGlobal.jsx');
  assert.match(comp, /const \{ pathname \} = useRouter\(\);/);
  // Sprint 1 comercial: la configuración se construye igual (plantilla de ruta)
  // y se entrega junto al cliente de chat del paquete, creado con esos mismos
  // valores y nada más (para dejar escrita una pregunta sugerida, nunca enviarla).
  assert.match(comp, /const config = buildAssistantConfig\(createAssistantFetch\(window\.fetch\.bind\(window\)\), pageContextFor\(pathnameRef\.current\)\);/);
  assert.match(comp, /const client = createWarpChatClient\(\{ endpoint: config\.endpoint, actionsEndpoint: config\.actionsEndpoint, fetchImpl: config\.fetchImpl, pageContext: config\.pageContext \}\);/);
  assert.match(comp, /widget\.init\(\{ \.\.\.config, client \}\);/);
  assert.match(comp, /widgetRef\.current\?\.setPageContext\?\.\(pageContextFor\(pathname\)\);/);
  assert.match(comp, /\}, \[pathname\]\);/);
  for (const p of ['src/components/warp/WarpAssistantGlobal.jsx', 'src/lib/warp/pageContexts.js', 'src/lib/warp/assistantGlobal.js']) {
    const src = code(p);
    assert.doesNotMatch(src, /asPath|router\.query|\.query\b|location\.|routeChangeComplete|document\.title|document\.cookie|localStorage|sessionStorage|getSession|getUser|app_metadata/, p);
  }
  const lib = code('src/lib/warp/pageContexts.js');
  assert.doesNotMatch(lib, /import /, 'tabla pura, sin dependencias');
  assert.equal(buildAssistantConfig(() => {}, PAGE_CONTEXTS['/contacto']).pageContext.pageId, 'support-contact');
});

// Ruta de servidor de Rifex con el handler de 0.7.5 y un Warp simulado.
function makeRoute() {
  const calls = [];
  const fake = `prueba-${crypto.randomBytes(6).toString('hex')}`;
  const route = createPilotPostRoute(
    (cfg) => createWarpChatRouteHandler({ ...cfg, fetchImpl: async (url, init) => { calls.push({ url, init }); return Response.json({ conversationId: 'c1', message: 'ok' }); } }),
    {},
    { rateLimit: allow, enabled: () => true, readConfig: () => ({ apiUrl: 'https://warp.example', apiKey: fake, usageIdentity: { secret: 'k'.repeat(64), trustedProxy: 'vercel', required: true } }) },
  );
  return { route, calls, fake };
}
async function post(route, body) {
  const req = Readable.from([Buffer.from(JSON.stringify(body))]);
  req.method = 'POST';
  req.headers = { 'content-type': 'application/json', cookie: 'sb-access-token=secreto', 'x-real-ip': '192.0.2.20' };
  const res = { headers: {}, setHeader(k, v) { this.headers[k.toLowerCase()] = v; }, status(s) { this.statusCode = s; return this; }, send(b) { this.body = b; return this; }, json(b) { this.body = JSON.stringify(b); return this; } };
  await route(req, res);
  return res;
}

test('CONTEXTO 5: la ruta de Rifex reenvía a Warp solo un contexto válido, junto al mensaje y la conversación', async () => {
  const { route, calls, fake } = makeRoute();
  const res = await post(route, { message: 'Ya estoy aquí, ¿qué hago?', conversationId: 'c1', pageContext: PAGE_CONTEXTS['/contacto'] });
  assert.equal(res.statusCode, 200);
  assert.equal(calls.length, 1);
  assert.deepEqual(JSON.parse(calls[0].init.body), { message: 'Ya estoy aquí, ¿qué hago?', conversationId: 'c1', pageContext: { pageId: 'support-contact', module: 'support', area: 'public', guidance: 'get-help' } });
  assert.deepEqual(Object.keys(calls[0].init.headers).sort(), ['authorization', 'content-type', 'x-warp-client-ref']);
  assert.doesNotMatch(JSON.stringify(calls[0]), /secreto|192\.0\.2\.20/);
  assert.ok(!String(res.body).includes(fake));
  const noCtx = await post(route, { message: 'hola' });
  assert.equal(noCtx.statusCode, 200);
  assert.deepEqual(JSON.parse(calls[1].init.body), { message: 'hola' });
});

test('CONTEXTO 6: contextos mal formados → 400 sin llamar a Warp', async () => {
  const { route, calls } = makeRoute();
  const base = PAGE_CONTEXTS['/medidor-qr'];
  const bad = [
    { ...base, extra: 'x' },
    { ...base, pageId: 'https://evil.example/x' },
    { ...base, guidance: '/medidor-qr?ref=1' },
    { ...base, pageId: 'rut-12345678-9' },
    { ...base, module: '0b1c2d3e-4f50-6172-8394-a5b6c7d8e9f0' },
    { ...base, guidance: 'persona@correo.cl' },
    { ...base, area: 'admin' },
    { pageId: 'home', module: 'home', area: 'public' },
    'home',
    ['home'],
    { ...base, pageId: 'Home' },
    { ...base, guidance: 'texto libre con espacios' },
  ];
  for (const pageContext of bad) {
    const res = await post(route, { message: 'hola', pageContext });
    assert.equal(res.statusCode, 400, JSON.stringify(pageContext));
    assert.match(String(res.body), /INVALID_INPUT/);
  }
  assert.equal(calls.length, 0, 'nunca llama a Warp con un contexto inválido');
});

test('CONTEXTO 7: Assistant 0.7.6 instalado desde el tgz verificado; 0.7.5 conservado para rollback; 0.7.4 retirado', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.dependencies['@warp-ai/assistant'], 'file:vendor/warp-sdk-lite/warp-ai-assistant-0.7.6-1d80866.tgz');
  const lock = JSON.parse(read('package-lock.json'));
  assert.equal(lock.packages['node_modules/@warp-ai/assistant'].version, '0.7.6');
  assert.equal(lock.packages['node_modules/@warp-ai/assistant'].integrity, 'sha512-HXXVMjYHqINAbiBtobtnSeGOA37HSo6Nf/RtGAp3RPFgSUjS7mSm+hdPRRW5PkaRZVXxwwVTm7CKh/SJ/uptGQ==');
  assert.equal(JSON.parse(read('node_modules/@warp-ai/assistant/package.json')).version, '0.7.6');
  const tgz = fs.readFileSync(path.join(ROOT, 'vendor/warp-sdk-lite/warp-ai-assistant-0.7.6-1d80866.tgz'));
  assert.equal(crypto.createHash('sha256').update(tgz).digest('hex'), '69ee9113df4de829adf420022fe81e132c7b34a3d83d99c03ff2536cf083fd9f');
  const prev = fs.readFileSync(path.join(ROOT, 'vendor/warp-sdk-lite/warp-ai-assistant-0.7.5-80db790.tgz'));
  assert.equal(crypto.createHash('sha256').update(prev).digest('hex'), 'e742afd79a1ee55e91b9b19173208dfd8c238eb51eaa86072cec9a00be62e692');
  assert.ok(!fs.existsSync(path.join(ROOT, 'vendor/warp-sdk-lite/warp-ai-assistant-0.7.4-430b5d8.tgz')));
});
