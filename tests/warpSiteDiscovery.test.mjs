// tests/warpSiteDiscovery.test.mjs
// Warp Discovery (@warp-ai/discovery 0.1.0, modo serve) sobre el Connector
// 0.4.0 de Rifex: site.navigation.list y site.content.read con el mapa
// aprobado. Sin IA, sin red y sin base de datos: se llama al mismo handler
// HTTP que sirve /api/warp/capabilities/[capabilityId].
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRifexConnector, CAPABILITY_IDS, SITE_DISCOVERY_IDS, SITE_MAP_ORIGIN } from '../src/lib/warp/rifexConnector.js';
import { readHelp } from '../src/lib/warp/rifexHelp.js';
import { PAGE_CONTEXTS } from '../src/lib/warp/pageContexts.js';

const ORIGIN = 'https://rifex-frontend-main.vercel.app';
const MAP_PATH = 'src/lib/warp/site-map.json';
const siteMap = JSON.parse(readFileSync(MAP_PATH, 'utf8'));

// Fuente ficticia solo para las 9 de Rifex (no se usan aquí salvo help.read).
const fake = { readHelp };
const connector = createRifexConnector(fake);
const http = connector.createCapabilityRouteHandler();
const call = async (id, qs = '', headers = {}) => {
  const res = await http(new Request(`http://x/api/warp/capabilities/${id}${qs}`, { headers }), { params: { capabilityId: id } });
  return { status: res.status, body: await res.json() };
};
const nav = (qs) => call('site.navigation.list', qs);
const doc = (qs) => call('site.content.read', qs);

test('SITE 0: mapa aprobado del rescan de cierre Rifex 2027 (2026-12-29, sin cuenta pública) sin editar (huella del build de warp-discover), 49 de navegación y 14 documentos', () => {
  const sha = createHash('sha256').update(readFileSync(MAP_PATH)).digest('hex');
  assert.equal(sha, '3c63ab619d7ec8827a65795ebb3cf7decbaa6870f093892dd1eebaff6996d624');
  assert.equal(siteMap.mapHash, '6ff9ece2f4b4b4254b07a348ebb0224ff51d2ff49da23b83ee51baacb815f864');
  assert.equal(siteMap.origin, ORIGIN);
  // Rescan Rifex 2027: Temas, Plugins, Warp Rent (+ guía y 17 pasos), Contratos, WordPress, Hosting,
  // Integraciones, Documentación (+ 6 guías de Referencia y prompts) y Soporte; fuera Mi cuenta, Ingresar, Crear cuenta, Eventos, Campañas, Inscripciones, Medidor QR,
  // Mis iniciativas y las políticas de Eventos y Campañas.
  assert.equal(siteMap.navigation.length, 49);
  assert.equal(siteMap.content.length, 14);
  assert.ok([...siteMap.navigation, ...siteMap.content].every((e) => e.status === 'published'));
  // El mapa vive fuera de public/ y el origen es fijo.
  assert.ok(!MAP_PATH.startsWith('public/'));
  assert.equal(SITE_MAP_ORIGIN, ORIGIN);
});

test('SITE 1: Discovery con exactamente 5 capacidades; las 2 nuevas son Nivel 1, públicas, de lectura, riesgo bajo y sin confirmación', () => {
  const m = connector.getManifest();
  assert.deepEqual(m.capabilities.map((c) => c.id), [...CAPABILITY_IDS, ...SITE_DISCOVERY_IDS]);
  assert.equal(m.capabilities.length, 5);
  for (const id of SITE_DISCOVERY_IDS) {
    const c = m.capabilities.find((x) => x.id === id);
    assert.deepEqual(
      [c.operationType, c.sideEffects, c.confirmationRequired, c.authentication, c.risk, c.invocation.method],
      ['read', false, false, 'public', 'low', 'GET'],
      id
    );
  }
});

test('SITE 2 (FAQ): action=read&area=support incluye /preguntas-frecuentes y su contenido se lee por id', async () => {
  const r = await nav('?action=read&area=support');
  assert.equal(r.status, 200);
  const faq = r.body.data.items.find((i) => i.id === 'support-preguntas-frecuentes');
  assert.equal(faq.url, `${ORIGIN}/preguntas-frecuentes`);
  assert.equal(faq.content_id, 'content-preguntas-frecuentes');
  assert.equal(faq.requires_session, false);
  const d = await doc('?id=content-preguntas-frecuentes');
  assert.equal(d.status, 200);
  assert.equal(d.body.data.url, `${ORIGIN}/preguntas-frecuentes`);
  assert.ok(d.body.data.sections.length > 0);
});

test('SITE 3 (Términos): enlace /terminos', async () => {
  const r = await nav('?id=legal-terminos');
  assert.deepEqual(r.body.data.items.map((i) => i.url), [`${ORIGIN}/terminos`]);
});

test('SITE 4 (contenido de Términos): lectura por id con título, URL, updated_at y secciones paginadas', async () => {
  const d = (await doc('?id=content-terminos')).body.data;
  assert.equal(d.title, 'Términos y Condiciones');
  assert.equal(d.url, `${ORIGIN}/terminos`);
  assert.match(d.updated_at, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(d.sections.length >= 1 && d.sections.length <= 6);
  assert.equal(d.page, 1);
  assert.ok(d.pages >= 2);
  const p2 = (await doc('?id=content-terminos&page=2')).body.data;
  assert.equal(p2.page, 2);
});

test('SITE 5 (mayoría de edad): citas textuales verificadas en Términos, Privacidad y Seguridad, con aviso de no asesoría legal', async () => {
  for (const id of ['content-terminos', 'content-privacidad', 'content-seguridad']) {
    let found = 0;
    const first = (await doc(`?id=${id}`)).body.data;
    assert.match(first.notice, /no constituye asesoría legal/);
    for (const f of first.key_facts || []) {
      assert.match(f.quote, /mayor de 18 años/i);
      found++;
    }
    assert.ok(found >= 1, id);
    // La cita existe literalmente en la sección declarada del mapa.
    const entry = siteMap.content.find((c) => c.id === id);
    for (const k of entry.keyFacts) {
      const sec = entry.sections.find((s) => s.id === k.sectionId);
      assert.ok(sec && sec.text.includes(k.quote), `${id} ${k.id}`);
    }
  }
});

test('SITE 6 (cierre 2026-12-29): la web pública no ofrece Ingresar ni Crear cuenta', async () => {
  assert.deepEqual((await nav('?action=sign_in')).body.data.items, []);
  assert.deepEqual((await nav('?action=register')).body.data.items, []);
  for (const h of ['/login', '/register', '/mi-cuenta']) assert.ok(![...siteMap.navigation, ...siteMap.content].some((e) => e.href === h), h);
});

test('SITE 7 (recuperación): no hay ruta aprobada en el mapa → items vacío y una nota', async () => {
  const r = (await nav('?action=recover_account')).body.data;
  assert.deepEqual(r.items, []);
  assert.ok(typeof r.note === 'string' && r.note.length > 0);
  assert.ok(!siteMap.navigation.some((e) => e.href === '/reset-password'));
  // Pendiente: no se publica en el mapa v2 ni aparece en ninguna respuesta.
  assert.doesNotMatch(JSON.stringify(siteMap), /reset-password/);
  assert.doesNotMatch(JSON.stringify((await nav('')).body), /reset-password/);
});

test('SITE 8 (cierre 2026-12-29): Mi cuenta y Mis iniciativas ya no están en el mapa; Soporte sí, público', async () => {
  assert.equal((await nav('?id=account-mi-cuenta')).status, 400);
  assert.equal((await nav('?id=account-mis-iniciativas')).status, 400);
  const [item] = (await nav('?id=support-soporte')).body.data.items;
  assert.equal(item.url, `${ORIGIN}/soporte`);
  assert.equal(item.requires_session, false);
});

test('SITE 9 (cierre 2026-12-29): rifex.help.read sin Mi cuenta; documentación pública sin sesión', async () => {
  assert.equal((await call('rifex.help.read', '?topic=mi-cuenta')).status, 400);
  const r = await call('rifex.help.read', '?topic=documentacion');
  assert.equal(r.status, 200);
  const expected = JSON.parse(JSON.stringify(readHelp({ topic: 'documentacion' })));
  assert.equal(r.body.data.title, expected.title);
  assert.equal(r.body.data.summary, expected.summary);
  assert.deepEqual(r.body.data.steps, expected.steps);
  assert.match(r.body.data.url, /\/documentacion$/);
  assert.equal(r.body.data.requires_session, false);
});

test('SITE 10 (duplicado): /soluciones/eventos no aparece en el mapa ni en ninguna respuesta', async () => {
  const all = JSON.stringify(siteMap);
  assert.doesNotMatch(all, /soluciones\/eventos/);
  const actions = ['browse', 'read', 'sign_in', 'register', 'recover_account', 'create', 'configure', 'contact', 'logout'];
  for (const a of actions) assert.doesNotMatch(JSON.stringify((await nav(`?action=${a}`)).body), /soluciones/);
  assert.doesNotMatch(JSON.stringify((await nav('')).body), /soluciones/);
  for (const c of siteMap.content) assert.doesNotMatch(JSON.stringify((await doc(`?id=${c.id}`)).body), /soluciones\/eventos/);
});

test('SITE 11 (Rifex 2027): productos vigentes una sola vez; módulos retirados fuera del mapa y de las respuestas', async () => {
  const hrefs = siteMap.navigation.map((e) => e.href);
  assert.equal(new Set(hrefs).size, hrefs.length);
  for (const h of ['/', '/temas', '/plugins', '/warp-rent', '/contratos', '/wordpress', '/warp-conversacional', '/hosting', '/integraciones', '/planes', '/documentacion', '/documentacion/warp-rent', '/documentacion/asistente-ia', '/documentacion/contratos-universales', '/documentacion/maquinaria', '/documentacion/imagenes-y-fotos', '/documentacion/importar-csv', '/documentacion/licencias', '/documentacion/solucion-de-problemas', '/documentacion/hazlo-con-tu-ia', '/soporte', '/contacto']) {
    assert.equal(hrefs.filter((x) => x === h).length, 1, h);
  }
  assert.equal(hrefs.filter((h) => h.startsWith('/documentacion/warp-rent/')).length, 17, '17 pasos de la guía');
  const RETIRED = /\/(eventos|campanas|inscripciones|medidor-qr|mis-iniciativas|perfil|difusion|wizard|politica-eventos|politica-campanas)\b|\/panel\/bancos|\/soluciones\//;
  for (const e of [...siteMap.navigation, ...siteMap.content]) assert.doesNotMatch(e.href, RETIRED, e.href);
  // Sin filtros el paquete entrega como máximo 40 ítems (MAX_ITEMS de @warp-ai/discovery);
  // el resto sale al filtrar por área, acción o id (p. ej. soporte).
  const all = (await nav('')).body.data.items;
  assert.equal(all.length, 40);
  const support = (await nav('?area=support')).body.data.items.map((i) => i.url);
  for (const u of ['/preguntas-frecuentes', '/reportar', '/seguridad']) assert.ok(support.includes(`${ORIGIN}${u}`), u);
  assert.ok(!all.some((i) => RETIRED.test(i.url)));
  const browse = (await nav('?action=browse')).body.data.items;
  assert.ok(browse.some((i) => i.url === `${ORIGIN}/warp-rent`));
  assert.ok(browse.filter((i) => i.area === 'commercial').every((i) => i.requires_session === false));
});

test('SITE 12 (Reembolsos): solo lectura e informativo; no existe acción de devolución', async () => {
  const [item] = (await nav('?id=legal-reembolsos')).body.data.items;
  assert.equal(item.action, 'read');
  assert.equal(item.content_id, 'content-reembolsos');
  const d = (await doc('?id=content-reembolsos')).body.data;
  assert.equal(d.url, `${ORIGIN}/reembolsos`);
  const m = connector.getManifest();
  assert.ok(m.capabilities.every((c) => c.operationType === 'read' && c.sideEffects === false));
  assert.ok(!m.capabilities.some((c) => /refund|reembols|devoluc/i.test(c.id)));
});

test('SITE 13 (URL arbitraria): site.content.read rechaza URLs, ids desconocidos y argumentos extra con 400', async () => {
  for (const qs of ['?id=https://evil.example', '?id=/terminos', '?id=content-admin', '?url=https://evil.example', '?id=content-terminos&href=/admin', '']) {
    const r = await doc(qs);
    assert.equal(r.status, 400, qs);
    assert.equal(r.body.success, false);
    assert.equal(r.body.error.code, 'INVALID_ARGUMENTS', qs);
  }
  for (const qs of ['?action=delete', '?area=administrative', '?id=nav-admin']) {
    assert.equal((await nav(qs)).status, 400, qs);
  }
  // Solo GET: la ruta de Next (pagesRoute) responde 405 a cualquier otro método.
  process.env.NEXT_PUBLIC_SUPABASE_URL ||= 'http://localhost.invalid';
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||= 'prueba';
  const { createPagesRoute } = await import('../src/lib/warp/pagesRoute.js');
  const route = createPagesRoute(() => http, { scope: 't', rateLimit: async () => ({ allowed: true, retryAfterSeconds: 1 }) });
  for (const method of ['POST', 'PUT', 'DELETE']) {
    const res = { statusCode: 200, headers: {} };
    res.setHeader = (k, v) => { res.headers[k.toLowerCase()] = v; };
    res.status = (s) => { res.statusCode = s; return res; };
    res.json = () => res;
    res.send = () => res;
    await route({ method, url: '/api/warp/capabilities/site.content.read?id=content-terminos', query: { capabilityId: 'site.content.read' }, headers: {}, socket: {} }, res);
    assert.equal(res.statusCode, 405, method);
  }
});

test('SITE 14: ninguna ruta del mapa ni de las respuestas expone admin, Rifas, pagos privados, órdenes, callbacks, tokens o datos personales', async () => {
  const FORBIDDEN = /\/admin|\/panel(?!\/bancos|\/warp)|\/rifas?\b|\/checkout|\/auth\/callback|\/api\/|token|\/orders?\b|\/pago|@[a-z0-9-]+\.[a-z]{2,}/i;
  for (const e of [...siteMap.navigation, ...siteMap.content]) assert.doesNotMatch(e.href, FORBIDDEN, e.href);
  assert.ok(siteMap.navigation.every((e) => e.access !== 'administrative' && e.area !== 'administrative'));
  const body = JSON.stringify((await nav('')).body);
  for (const u of body.match(/https?:\/\/[^"]+/g) || []) {
    assert.ok(u.startsWith(`${ORIGIN}/`), u);
    assert.doesNotMatch(u, FORBIDDEN, u);
  }
  // Solo la cuenta propia requiere sesión; ninguna ruta concede permisos.
  // v3: Mis solicitudes de Warp también es de cuenta (solo el enlace, sin contenido privado).
  // Cierre 2026-12-29: sin rutas de cuenta en el mapa; todo es público.
  assert.deepEqual(siteMap.navigation.filter((e) => e.access !== 'public').map((e) => e.href), []);
});

test('SITE 15: el origen de los enlaces es fijo, nunca el Host de la petición', async () => {
  const r = await nav('?id=support-soporte', { host: 'evil.example', 'x-forwarded-host': 'evil.example' });
  assert.deepEqual(r.body.data.items.map((i) => i.url), [`${ORIGIN}/soporte`]);
});

test('SITE 16: los 5 contextos de página Rifex 2027', () => {
  assert.deepEqual(Object.keys(PAGE_CONTEXTS), ['/', '/contacto', '/login', '/register', '/mi-cuenta']);
});

test('SITE 17: solo se importa el modo serve (sin crawler ni red) y el mapa no está en public/', () => {
  const src = readFileSync('src/lib/warp/rifexConnector.js', 'utf8');
  assert.match(src, /from '@warp-ai\/discovery\/serve'/);
  assert.doesNotMatch(src, /from '@warp-ai\/discovery'(?!\/)/);
  assert.match(src, /import approvedSiteMap from '\.\/site-map\.json' with \{ type: 'json' \};/);
  assert.throws(() => readFileSync('public/site-map.json'));
});
