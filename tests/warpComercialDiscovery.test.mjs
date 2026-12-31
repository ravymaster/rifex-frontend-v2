// tests/warpComercialDiscovery.test.mjs
// Warp Conversacional — Sprint 2: contrato conversacional en Discovery de
// Rifex DEV (catálogo rifex.services.list, ayuda warp-requests y mapa).
// Sin red ni modelo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

process.env.NEXT_PUBLIC_SUPABASE_URL ||= 'http://localhost.invalid';
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||= 'prueba';

const ROOT = process.cwd();
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const { listServices, SERVICES_VERSION } = await import('../src/lib/warp/rifexServices.js');
const { readHelp, HELP_TOPICS } = await import('../src/lib/warp/rifexHelp.js');
const { createRifexConnector } = await import('../src/lib/warp/rifexConnector.js');
const siteMap = JSON.parse(read('src/lib/warp/site-map.json'));

function withOrigin(origin, fn) {
  const prev = process.env.NEXT_PUBLIC_BASE_URL;
  process.env.NEXT_PUBLIC_BASE_URL = origin;
  try {
    return fn();
  } finally {
    if (prev === undefined) delete process.env.NEXT_PUBLIC_BASE_URL;
    else process.env.NEXT_PUBLIC_BASE_URL = prev;
  }
}
const warp = () => listServices().items.find((i) => i.service === 'warp_conversational');

test('CONTRATO 1: Asistente de IA (alias Warp Conversacional) está una sola vez en el catálogo público de servicios', () => {
  const s = listServices();
  assert.equal(SERVICES_VERSION, '2026-12-25');
  assert.ok(warp(), 'existe');
  assert.equal(warp().name, 'Asistente de IA');
  assert.deepEqual(warp().aliases, ['Warp Conversacional']);
  assert.equal(s.items.filter((i) => i.service === 'warp_conversational' || /asistente de ia|warp/i.test(i.name)).length, 1, 'sin ficha duplicada');
  assert.equal(s.items.length, 8); // + Contratos Universales (2026-12-09) + Desarrollo a medida (2026-12-10) + Asistente IA para WordPress (2026-12-15)
});

test('CONTRATO 1b: Asistente IA para WordPress con el mismo texto que /wordpress', async () => {
  const w = listServices().items.find((i) => i.service === 'wordpress_assistant');
  assert.ok(w, 'existe');
  assert.equal(w.name, 'Asistente IA para WordPress');
  const page = fs.readFileSync('src/pages/wordpress.jsx', 'utf8');
  assert.match(page, /La descarga del plugin es gratuita\. El consumo de inteligencia artificial se paga con saldo prepago/);
  assert.match(w.pricing, /^La descarga del plugin es gratuita\. El consumo de inteligencia artificial se paga con saldo prepago/);
  assert.match(page, /Plugins › Añadir nuevo › Subir plugin/);
  assert.match(w.organizer_receives, /Plugins › Añadir nuevo › Subir plugin/);
  assert.match(page, /id="descarga"/);
  assert.equal(w.requires_mercado_pago, false);
});

test('CONTRATO 2: respuestas obligatorias presentes y textuales', () => {
  const w = warp();
  const all = JSON.stringify(w);
  for (const fact of [
    'descarga el plugin gratis y usa la IA con saldo prepago', '$29.990 CLP en un único pago', 'El uso de IA se paga con saldo prepago',
    'corresponden solo a la instalación asistida', 'WhatsApp oficial de Rifex', 'el uso de IA se paga aparte',
    '«Descargar plugin para WordPress»', '«Solicitar instalación por WhatsApp»',
    'modo de solo lectura', 'no compra, no reserva ni modifica datos', 'verificación del dominio', 'Next.js/React',
    'PHP y sitios tradicionales', 'plataformas personalizadas se evalúan caso a caso', 'se define la información autorizada',
  ]) assert.ok(all.includes(fact), fact);
  // Sin la oferta anterior (piloto $79.990 + mensualidad).
  assert.doesNotMatch(all, /79[.\s]?990|mensualidad|mensual|permanencia|piloto|precio de lanzamiento|cuenta de Rifex|Enviar la solicitud/i);
});

// OFERTA 2026-12-16: plugin gratis para WordPress + instalación asistida
// $29.990 CLP pago único por WhatsApp + IA con saldo prepago. La ficha repite
// textualmente los textos de las dos opciones y los botones de la landing.
test('CONTRATO 3: precio y condiciones de la ficha coinciden con la landing (sin divergencias)', () => {
  const page = read('src/pages/warp-conversacional.jsx');
  const w = warp();
  const field = (name) => {
    const m = page.match(new RegExp(`${name}: \\{[\\s\\S]*?text: '([^']+)',[\\s\\S]*?cta: '([^']+)'`));
    assert.ok(m, `opción ${name} en la landing`);
    return { text: m[1], cta: m[2] };
  };
  const wp = field('wordpress');
  const asis = field('assisted');
  assert.ok(w.pricing.startsWith(`${wp.text} ${asis.text}`), 'la ficha empieza con los textos de ambas opciones de la landing');
  assert.ok(w.organizer_receives.includes(`«${wp.cta}»`) && w.organizer_receives.includes(`«${asis.cta}»`), 'nombra los mismos botones');
  assert.ok(page.includes("price: '$29.990 CLP'") && w.pricing.includes('$29.990 CLP en un único pago'));
  for (const s of ['Comienza en modo de solo lectura: informa, orienta y deriva.', 'La activación queda sujeta a la verificación del dominio.']) {
    assert.ok(page.includes(s), `landing: ${s}`);
  }
  assert.match(w.summary, /Comienza en modo de solo lectura: informa, orienta y deriva/);
  assert.match(w.when_to_use, /La activación queda sujeta a la verificación del dominio\./);
  assert.match(w.url, /\/warp-conversacional$/);
  assert.match(w.create_url, /\/warp-conversacional#solicitar$/);
  assert.ok(page.includes('id="solicitar"'), 'create_path llega a la sección con ambos botones');
});

test('CONTRATO 4: no inventa descuentos, prueba gratis, plazos, instalación automática, garantías ni acciones', () => {
  const all = JSON.stringify(warp()).toLowerCase();
  // «gratis» solo para la descarga del plugin de WordPress (oferta 2026-12-16).
  const gratis = (all.match(/gratis|gratuit/g) || []).length;
  assert.ok(gratis > 0 && gratis === (all.match(/plugin (gratis|gratuito)/g) || []).length, 'gratis solo para el plugin');
  assert.match(all, /descarga el plugin gratis/);
  for (const bad of [/descuento/, /prueba gratis|prueba gratuita|gratis por|meses? gratis/, /prueba sin costo/, /\b\d+\s*(días|horas|semanas)\b/, /instalación automática|se instala sola/, /garantizad/, /compatibilidad total/, /reserva por ti|compra por ti|envía (el formulario|la solicitud) por ti/]) {
    assert.doesNotMatch(all, bad, String(bad));
  }
  const desc = createRifexConnector().getManifest().capabilities.find((c) => c.id === 'rifex.services.list').description;
  assert.match(desc, /sin inventar descuentos, prueba gratuita, plazos, instalación automática ni compatibilidad garantizada/);
  assert.match(desc, /el asistente nunca lo envía ni crea solicitudes/);
});

test('ENLACES 1: enlaces del origen configurado (DEV), exclusivos a /warp-conversacional#solicitar; sin localhost, Railway, Supabase, PROD ni /admin', () => {
  const w = withOrigin('https://rifex-frontend-main.vercel.app', () => warp());
  assert.equal(w.url, 'https://rifex-frontend-main.vercel.app/warp-conversacional');
  assert.equal(w.create_url, 'https://rifex-frontend-main.vercel.app/warp-conversacional#solicitar');
  const all = JSON.stringify(withOrigin('https://rifex-frontend-main.vercel.app', () => listServices()));
  assert.doesNotMatch(all, /localhost|railway|supabase\.co|rifex\.pro|\/admin|\/panel\/warp/);
  assert.match(read('src/lib/warp/rifexServices.js'), /import \{ publicOrigin \} from '\.\/publicOrigin\.js';/);
});

test('PRIVACIDAD 1: el catálogo no expone solicitudes, notas, correos, teléfonos, ids, Supabase, variables ni Token Guard', async () => {
  // Única excepción autorizada (GO de Rodrigo, 2026-12-10): el WhatsApp comercial público de
  // «Desarrollo de software a medida», el mismo del botón de la portada.
  const { WHATSAPP_URL } = await import('../src/lib/contactoAMedida.js');
  const all = JSON.stringify(listServices()).split(WHATSAPP_URL).join('');
  assert.doesNotMatch(all, /internal_notes|warp_pilot|@[a-z0-9-]+\.[a-z]{2,}|\+?56\s?9|[0-9a-f]{8}-[0-9a-f]{4}-|SUPABASE|_SECRET|WARP_AI|token guard|umbral/i);
});

test('AYUDA 1: tema warp-requests orienta a Mis solicitudes del Asistente de IA (con sesión) sin ver ni tocar solicitudes', () => {
  assert.ok(HELP_TOPICS.includes('warp-requests'));
  const h = withOrigin('https://rifex-frontend-main.vercel.app', () => readHelp({ topic: 'warp-requests' }));
  assert.equal(h.title, 'Mis solicitudes del Asistente de IA');
  assert.ok(h.steps.includes('Toca «Mis solicitudes del Asistente de IA».'), 'mismo texto que el botón de Mis iniciativas');
  assert.equal(h.url, 'https://rifex-frontend-main.vercel.app/panel/warp');
  assert.equal(h.requires_session, true);
  assert.match(h.safety_notice, /no puede ver tus solicitudes ni crearlas, cambiarlas o cancelarlas/);
  assert.doesNotMatch(JSON.stringify(h), /internal_notes|admin|52A2|renacar/i);
  const desc = createRifexConnector().getManifest().capabilities.find((c) => c.id === 'rifex.help.read').description;
  assert.match(desc, /warp-requests \(Mis solicitudes del Asistente de IA/);
});

test('CAPACIDADES 1: siguen siendo exactamente 11, todas de lectura pública y sin efectos', () => {
  const caps = createRifexConnector().getManifest().capabilities;
  assert.equal(caps.length, 11);
  for (const c of caps) {
    assert.deepEqual([c.operationType, c.sideEffects, c.confirmationRequired, c.authentication, c.invocation.method], ['read', false, false, 'public', 'GET'], c.id);
  }
  assert.ok(!caps.some((c) => /pilot|solicitud|request\.create|warp_pilot/i.test(c.id)), 'sin capacidad para crear solicitudes');
});

test('MAPA 1: si incluye Warp, solo la landing pública y el enlace de cuenta, sin rutas admin ni contenido privado', () => {
  const entries = [...siteMap.navigation, ...siteMap.content];
  const warpEntries = entries.filter((e) => /warp/.test(e.href || ''));
  for (const e of warpEntries) {
    // Rifex 2027: también Warp Rent (tema público) y su documentación.
    assert.ok(['/warp-conversacional', '/panel/warp'].includes(e.href) || /^\/(warp-rent|documentacion\/warp-rent)(\/|$)/.test(e.href), e.href);
    if (/warp-rent/.test(e.href)) assert.equal(e.access, 'public');
    if (e.href === '/panel/warp') assert.equal(e.access, 'account');
    if (e.href === '/warp-conversacional') assert.equal(e.access, 'public');
  }
  assert.ok(!entries.some((e) => /\/admin|\/api\/|piloto-warp/.test(e.href || '')), 'sin rutas admin, API ni piloto');
  assert.doesNotMatch(JSON.stringify(siteMap), /internal_notes|warp_pilot_requests|52A21745/);
  assert.ok(siteMap.navigation.every((e) => !/^https?:/.test(e.href)), 'rutas relativas (el origen lo pone Rifex)');
});

test('ENTREGA 1: la capacidad existente rifex.services.list devuelve la ficha del Asistente de IA (precios, descripción y enlace) por HTTP', async () => {
  const prev = process.env.NEXT_PUBLIC_BASE_URL;
  process.env.NEXT_PUBLIC_BASE_URL = 'https://rifex-frontend-main.vercel.app';
  let res;
  try {
    const http = createRifexConnector().createCapabilityRouteHandler();
    const r = await http(new Request('http://x/api/warp/capabilities/rifex.services.list'), { params: { capabilityId: 'rifex.services.list' } });
    res = { status: r.status, body: await r.json() };
  } finally {
    if (prev === undefined) delete process.env.NEXT_PUBLIC_BASE_URL;
    else process.env.NEXT_PUBLIC_BASE_URL = prev;
  }
  assert.equal(res.status, 200);
  const items = res.body.data?.items || res.body.result?.items || res.body.items;
  assert.ok(Array.isArray(items), 'items en la respuesta');
  const fichas = items.filter((i) => i.service === 'warp_conversational');
  assert.equal(fichas.length, 1, 'una sola ficha');
  const f = fichas[0];
  assert.equal(f.name, 'Asistente de IA');
  assert.deepEqual(f.aliases, ['Warp Conversacional']);
  assert.match(f.summary, /^Asistente de inteligencia artificial para sitios web/);
  assert.match(f.pricing, /^Si usas WordPress, descarga el plugin gratis y usa la IA con saldo prepago\. Si tu sitio usa otra tecnología, solicita la instalación asistida por \$29\.990 CLP en un único pago\./);
  assert.doesNotMatch(JSON.stringify(f), /79\.990|mensualidad|piloto/i);
  assert.equal(f.create_url, 'https://rifex-frontend-main.vercel.app/warp-conversacional#solicitar');
});
