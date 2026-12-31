// tests/rifexLimpiezaComercial.test.mjs
// LIMPIEZA INTEGRAL Y CIERRE COMERCIAL (2026-12-28): el discurso público ya no ofrece Rifas, Campañas,
// Eventos, Inscripciones, Medidor QR ni «Mis iniciativas»; Warp Rent es gratis y multisector;
// Contratos Universales es el complemento de pago (Vehículos a la venta, Maquinaria en pruebas).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { defaultAccountPath } from '../src/lib/moduleVisibility.js';
import { CATEGORIES } from '../src/lib/rifexCatalog.js';
import { DEFAULT_OG_IMAGE } from '../src/lib/publicMetadata.js';
import { WORDPRESS_PLUGIN_DOWNLOAD } from '../src/lib/wordpressPlugin.js';
import { LICENCIA } from '../src/lib/licenciaWarp.js';

const read = (p) => readFileSync(p, 'utf8');
const OLD = /\b(rifas?|campañas?|colectas?|eventos?|inscripci(o|ó)n(es)?|medidor qr|iniciativas?)\b/i;

test('LIMPIEZA 1: login y registro hablan del catálogo vigente y llevan a /mi-cuenta', () => {
  for (const f of ['src/pages/login.jsx', 'src/pages/register.jsx']) {
    const src = read(f);
    const brand = src.match(/brandText="([^"]+)"/)[1];
    const sub = src.match(/formSub}>([^<]+)</)[1];
    assert.doesNotMatch(brand + sub, OLD, f);
    assert.match(src, /defaultAccountPath\(\)/, f);
  }
  assert.equal(defaultAccountPath(''), '/mi-cuenta');
  assert.equal(defaultAccountPath('all'), '/panel');
  for (const f of ['src/pages/auth/callback.js', 'src/lib/trustOnboardingClient.js', 'src/pages/registro/continuar.jsx']) {
    assert.match(read(f), /defaultAccountPath\(\)/, f);
  }
  assert.doesNotMatch(read('src/pages/registro/continuar.jsx'), /crear rifas, colectas o eventos|crear tu primera iniciativa|crear iniciativas/);
});

test('LIMPIEZA 2: catálogo — Warp Rent gratis y multisector; Contratos complemento de pago con Vehículos y Maquinaria (0.9.1)', () => {
  const items = CATEGORIES.flatMap((c) => c.items);
  const wr = items.find((i) => i.key === 'warp-rent');
  assert.match(wr.status, /^Gratis/);
  assert.equal(wr.available, 'Vehículos · Maquinaria');
  const cu = items.find((i) => i.key === 'contratos');
  assert.match(cu.status, /^Complemento de pago · US\$12,90/);
  assert.equal(cu.available, 'Vehículos · Maquinaria');
  assert.match(cu.text, /Arriendo de vehículos y Arriendo de maquinaria, cada uno con su propia licencia/);
  assert.doesNotMatch(cu.text, /en pruebas/);
  for (const i of items) assert.doesNotMatch(`${i.title} ${i.text}`, OLD, i.key);
});

test('LIMPIEZA 3: /planes y panel ya no cobran Warp Rent; la licencia solo aplica a Contratos', () => {
  const planes = read('src/pages/planes.js');
  assert.match(planes, /name: 'Warp Rent',\n\s*price: 'Gratis',/);
  assert.match(read('src/lib/clientPanel.js'), /Warp Rent \(tema y core\): gratis, sin licencia\./);
  assert.match(LICENCIA.alVencer, /para emitir contratos nuevos hay que renovarla/);
});

test('LIMPIEZA 4: textos legales actualizados sin los módulos de prueba anteriores (Rifex 2027)', () => {
  const t = read('src/pages/terminos.js');
  assert.match(t, /Última actualización: 30\/12\/2026/);
  for (const id of ['productos', 'ia', 'datos', 'pagos']) assert.match(t, new RegExp(`id="${id}"`));
  assert.doesNotMatch(t, /id="plataforma"|commission|Eventos|Campañas|Rifas|organizador|Mercado Pago/);
  assert.match(t, /Hoy, en Contratos Universales: \{CONTRATOS_MODULOS\.nombres\}, cada uno con su propia licencia\./);
  const OLD_PUBLIC = /Rifas|Campañas|Eventos|Inscripciones|Medidor QR|Mercado Pago|iniciativa|organizador|comisión de lanzamiento|\/cumplimiento/;
  for (const f of ['terminos', 'privacidad', 'reembolsos', 'seguridad', 'uso-aceptable', 'confianza', 'preguntas-frecuentes']) {
    const body = read(`src/pages/${f}.js`).split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
    assert.doesNotMatch(body, OLD_PUBLIC, f);
  }
  const p = read('src/pages/privacidad.js');
  assert.match(p, /Versión 1\.3 · Actualizada 30\/12\/2026/);
  assert.match(p, /Datos que quedan en tu sitio/);
  const r = read('src/pages/reembolsos.js');
  assert.match(r, /Licencias de software/);
  assert.doesNotMatch(r, /Módulos anteriores/);
  const faq = read('src/pages/preguntas-frecuentes.js');
  assert.match(faq, /¿Qué es gratis y qué se paga\?/);
  assert.doesNotMatch(faq, /Tus herramientas anteriores/);
  assert.doesNotMatch(faq, /href="\/crear-(evento|colecta)"/);
});

test('LIMPIEZA 5: Contratos y su guía solo anuncian Vehículos y Maquinaria (ambos a la venta)', () => {
  const page = read('src/pages/contratos.jsx');
  assert.doesNotMatch(page, /Próximamente|Equipos para eventos|Bodegas|Locales y oficinas/);
  const docs = read('src/lib/docs/docsContent.js');
  assert.doesNotMatch(docs, /id: 'equipos-eventos'|«Próximamente»/);
});

test('LIMPIEZA 6: demo AndesRent, descargas nuevas y asistente 1.18.8 desde el canal del propio entorno', () => {
  const wr = read('src/pages/warp-rent.jsx');
  assert.match(wr, /planar-antiquewhite-cassowary-94\.hostingersite\.com/);
  const guide = read('src/lib/docs/warpRentGuide.js');
  assert.match(guide, /warp-rent-theme-0\.2\.17\.zip/);
  assert.match(guide, /warp-rent-core-0\.2\.19\.zip/);
  assert.doesNotMatch(guide, /Licencia de Warp Rent\*\* \(tema \+ core\)/);
  assert.equal(WORDPRESS_PLUGIN_DOWNLOAD.version, '1.18.8');
  assert.ok(WORDPRESS_PLUGIN_DOWNLOAD.url.startsWith('/api/warp-plugin/package?v='));
  assert.doesNotMatch(read('src/pages/warp-rent.jsx') + guide, /cute-dodgerblue-trout-77|0\.1\.22|0\.1\.49/);
});

test('LIMPIEZA 7: SEO — imagen para compartir con el slogan vigente, /warp-rent en sitemap, /wizard retirado', async () => {
  assert.match(DEFAULT_OG_IMAGE, /\/images\/og\/rifex-og-2026-12-28b\.png$/);
  assert.ok(existsSync('public/images/og/rifex-og-2026-12-28b.png'));
  const { sitemapPaths } = await import('../src/lib/sitemapRoutes.js');
  assert.ok(sitemapPaths('').includes('/warp-rent'));
  assert.ok(sitemapPaths('').includes('/contratos'), '/contratos indexable desde la publicación');
  assert.ok(sitemapPaths('').includes('/documentacion/warp-rent/instalar-tema-y-core'), 'pasos de la guía en el sitemap');
  const mw = read('src/middleware.js');
  assert.match(mw, /if \(pathname === '\/wizard' \|\| pathname === '\/panel\/bancos' \|\| pathname === '\/perfil'\) \{\n\s*if \(anyLegacyVisible\(\)\) return NextResponse\.next\(\);/);
  assert.match(mw, /url\.pathname = pathname === '\/wizard' \? '\/' : '\/mi-cuenta';/);
  assert.match(mw, /'\/panel\/bancos',/);
  assert.match(mw, /'\/wizard',/);
});

test('LIMPIEZA 8: chat de Rifex sin sugerencias de módulos anteriores; motor y mapa intactos', async () => {
  const { SUGGESTED_QUESTIONS } = await import('../src/lib/warp/assistantPrefill.js');
  for (const q of SUGGESTED_QUESTIONS) assert.doesNotMatch(q, OLD, q);
  // Rifex 2027 (2026-12-28): el catálogo ya es el vigente, así que vuelve la pregunta de servicios.
  assert.ok(SUGGESTED_QUESTIONS.includes('¿Qué servicios ofrece Rifex?'));
  const { listServices } = await import('../src/lib/warp/rifexServices.js');
  assert.doesNotMatch(JSON.stringify(listServices().items), OLD);
});

test('LIMPIEZA 9: Bancos & Pagos y Perfil fuera de la interfaz del cliente; código y APIs conservados', async () => {
  const { accountMenuItems } = await import('../src/lib/siteNav.js');
  assert.deepEqual(accountMenuItems('').map((i) => i.href), ['/mi-cuenta']);
  assert.ok(accountMenuItems('all').some((i) => i.href === '/panel/bancos'), 'vuelven con los módulos anteriores visibles');
  const mw = read('src/middleware.js');
  assert.match(mw, /pathname === '\/wizard' \|\| pathname === '\/panel\/bancos' \|\| pathname === '\/perfil'/);
  assert.match(mw, /'\/perfil',\n/);
  for (const f of ['src/pages/panel/bancos.js', 'src/pages/perfil.js', 'src/components/rifex/ProfileView.jsx', 'src/pages/api/onboarding/trust/status.js', 'src/pages/api/profile/update.js']) assert.ok(existsSync(f), f);
  assert.match(read('src/pages/registro/continuar.jsx'), /mpState\?\.required && !readyForWelcome && anyLegacyVisible\(\)/);
});
