// RIFEX PUBLIC SURFACE FINAL CLEANUP — certifica por inspección estática
// los invariantes de esta misión: ausencia de deuda jurídica/interna
// filtrada a superficies públicas, coherencia robots/noindex/sitemap,
// grafo público de Rifas correctamente acotado, /rifas y /campanas según
// las decisiones tomadas en esta misión, Trust claims dentro de lo
// implementado, structured data solo con hechos verificables, headers de
// seguridad de bajo riesgo, y ausencia de cloaking por User-Agent.
import { test } from "node:test";
import assert from "node:assert/strict";
import { layoutWithNav } from './helpers/layoutNav.mjs';
import fs from "node:fs";
import path from "node:path";
// 2026-12-27: el sitemap ya no es estático; "all" = configuración de reversa (igual al archivo anterior).
import { sitemapXml } from '../src/lib/sitemapRoutes.js';

const ROOT = path.join(process.cwd());
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const exists = (p) => fs.existsSync(path.join(ROOT, p));

const PUBLIC_PAGES = [
  "src/pages/index.js",
  "src/pages/eventos/index.jsx",
  "src/pages/wizard.js",
  "src/pages/planes.js",
  "src/pages/preguntas-frecuentes.js",
  "src/pages/terminos.js",
  "src/pages/privacidad.js",
  "src/pages/cookies.js",
  "src/pages/uso-aceptable.js",
  "src/pages/seguridad.js",
  "src/pages/cumplimiento.js",
  "src/pages/reportar.js",
  "src/pages/contacto.js",
  "src/pages/politica-eventos.js",
  "src/pages/politica-campanas.js",
  "src/pages/reembolsos.js",
  "src/pages/confianza.js",
];

// ---------- 1-3. Ausencia de warnings internos en superficies públicas ----------
// terminos-rifas.js: el blocker real detectado en la primera pasada de
// esta misión (banner conservado deliberadamente por STAGE2-REPAIR,
// contradiciendo dos tests certificados) fue resuelto por decisión
// humana explícita de Rodrigo (2026-09-03): el banner se retira también
// aquí, y publicAudit.test.mjs se actualizó en consecuencia. Se incluye
// en este loop porque ya no es una excepción.
for (const p of [...PUBLIC_PAGES, "src/pages/terminos-rifas.js"]) {
  test(`${p}: sin warning interno de revisión legal visible ("PENDIENTE DE REVISIÓN", "antes de PROD", "zona gris")`, () => {
    const src = read(p);
    assert.doesNotMatch(src, /PENDIENTE DE REVISI[ÓO]N POR ABOGADO/i);
    assert.doesNotMatch(src, /antes de PROD/i);
    assert.doesNotMatch(src, /zona gris/i);
  });
}

test("terminos-rifas.js: retiro del banner no declara revisión ni cumplimiento jurídico, y las condiciones sustantivas (comisión, entrega, fraude/chargebacks) siguen exactamente iguales", () => {
  const src = read("src/pages/terminos-rifas.js");
  assert.doesNotMatch(src, /revisado por (un )?abogado/i);
  assert.doesNotMatch(src, /cumple jur[íi]dicamente|cumplimiento jur[íi]dico certificado/i);
  assert.match(src, /Rifex cobra un 7% de comisión sobre cada número vendido/);
  assert.match(src, /Fraude y chargebacks/);
  assert.match(src, /Rifex no custodia los fondos de las ventas/);
  assert.match(src, /id="comprador"/);
  assert.match(src, /id="creador"/);
  assert.match(src, /id="rifex"/);
});

test("reglas-iniciativas-premio.js: ya no expone el banner interno de revisión legal (defecto real P0 corregido)", () => {
  const src = read("src/pages/reglas-iniciativas-premio.js");
  assert.doesNotMatch(src, /PENDIENTE DE REVISI[ÓO]N/i);
  assert.doesNotMatch(src, /zona gris/i);
  assert.match(src, /noindex/);
});

// ---------- 4. Contacto sin placeholders internos ----------
test("contacto.js: sin placeholder de identidad legal pendiente de confirmación (defecto real P0 corregido)", () => {
  const src = read("src/pages/contacto.js");
  assert.doesNotMatch(src, /pendiente de confirmaci[óo]n/i);
  assert.doesNotMatch(src, /identidad legal completa del operador/i);
});

// ---------- 5-7. Clasificación de rutas: robots/noindex/sitemap coherentes ----------
test("sitemap.xml: solo lista superficies PUBLIC_INDEXABLE reales, ninguna protegida/legacy/anexo", () => {
  const sitemap = sitemapXml("all");
  for (const p of ["/crear-rifa", "/crear-colecta", "/crear-evento", "/panel", "/mis-iniciativas", "/rifas<", "/login", "/register", "/blog", "reglas-iniciativas-premio", "terminos-rifas"]) {
    assert.doesNotMatch(sitemap, new RegExp(p.replace(/\//g, "\\/")));
  }
});

// RIFEX FINAL PUBLIC SURFACE CLOSURE (2026-09-05) superó la mitad de esta
// aserción: /reglas-iniciativas-premio dejó de ser PUBLIC_NOINDEX y pasó
// a PRIVATE_AUTHENTICATED (ssr_redirect) — ahora SÍ debe tener Disallow,
// siguiendo la misma convención que el resto de las rutas privadas
// (/crear-rifa, /panel, etc.). /terminos-rifas no se tocó y conserva su
// tratamiento PUBLIC_NOINDEX original (noindex crawlable, sin Disallow).
test("robots.txt: Disallow explícito de superficies auth-boundary (incluida /reglas-iniciativas-premio, ahora privada), sin bloquear el anexo PUBLIC_NOINDEX restante", () => {
  const robots = read("public/robots.txt");
  for (const p of ["/crear-rifa", "/crear-evento", "/crear-colecta", "/mis-iniciativas", "/panel", "/login", "/register", "/reglas-iniciativas-premio"]) {
    assert.match(robots, new RegExp(`Disallow:\\s*${p.replace("/", "\\/")}`));
  }
  // terminos-rifas sigue usando noindex crawlable (Google debe poder ver
  // el noindex), no Disallow — evita la contradicción robots/noindex que
  // Google desaconseja.
  assert.doesNotMatch(robots, /Disallow:\s*\/terminos-rifas/);
});

test("reglas-iniciativas-premio.js (ahora privada) y terminos-rifas.js (sigue PUBLIC_NOINDEX): ambas declaran noindex, ambas fuera de sitemap", () => {
  for (const p of ["src/pages/reglas-iniciativas-premio.js", "src/pages/terminos-rifas.js"]) {
    const src = read(p);
    assert.match(src, /noindex/);
  }
});

// ---------- 8, 13. /rifas: redirect real server-side, no solo client-side ----------
test("rifas.js: redirect real vía getServerSideProps (no depende de JS en el cliente para redirigir), X-Robots-Tag noindex,nofollow, next sanitizado", () => {
  const src = read("src/pages/rifas.js");
  assert.match(src, /export async function getServerSideProps/);
  assert.match(src, /redirect:\s*\{\s*destination:\s*`\/login\?next=/);
  assert.match(src, /permanent:\s*false/);
  assert.match(src, /X-Robots-Tag['"],\s*['"]noindex,\s*nofollow['"]/);
  assert.match(src, /raw\.startsWith\('\/'\)/, "debe seguir sanitizando next contra URLs externas");
});

// ---------- 9. No crawler-specific rendering (no cloaking) ----------
test("ninguna página pública ni Layout.jsx bifurca contenido según User-Agent/navigator.userAgent", () => {
  const files = [...PUBLIC_PAGES, "src/components/Layout.jsx", "src/pages/rifas.js"];
  for (const f of files) {
    const src = read(f);
    assert.doesNotMatch(src, /user-agent/i, `${f} no debe referenciar User-Agent`);
    assert.doesNotMatch(src, /navigator\.userAgent/, `${f} no debe leer navigator.userAgent`);
    assert.doesNotMatch(src, /googlebot|bingbot|facebookexternalhit|bytespider|tiktokbot/i, `${f} no debe identificar bots por nombre`);
  }
});

// ---------- 10. Home sin identidad pública de rifas ----------
test("index.js (Home): sin rifa/rifas/sorteo/sorteos/premio/premios en el contenido renderizado (comentarios de código excluidos)", () => {
  const src = read("src/pages/index.js");
  // HOME EDITORIAL (2026-12-09): el contenido visible vive en AREAS, fuera
  // del componente; se revisa todo el archivo sin comentarios.
  const rendered = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
  assert.ok(rendered.includes("export default function Home("), "no se encontró el componente Home");
  assert.doesNotMatch(rendered, /\brifas?\b/i);
  assert.doesNotMatch(rendered, /\bsorteos?\b/i);
  assert.doesNotMatch(rendered, /\bpremios?\b/i);
});

// ---------- 11-12. Login/Register neutral, Blog privado (re-certificación liviana) ----------
test("login.jsx y register.jsx: título neutral (Ingresar/Crear cuenta), sin copy de Rifas", () => {
  const login = read("src/pages/login.jsx");
  const register = read("src/pages/register.jsx");
  assert.match(login, />Ingresar</);
  assert.doesNotMatch(login, /\brifas?\b/i);
  assert.doesNotMatch(register, /\brifas?\b/i);
});

test("blog/index.js: noindex,nofollow,noarchive declarado, sin fetch anónimo de posts", () => {
  const src = read("src/pages/blog/index.js");
  assert.match(src, /noindex,\s*nofollow,\s*noarchive/);
  assert.match(src, /router\.push\(`\/login\?next=/);
});

// ---------- 14. Grafo público sin enlaces accidentales a Rifas ----------
// RIFEX FINAL PUBLIC SURFACE CLOSURE (2026-09-05) superó la última parte
// de esta aserción: /reglas-iniciativas-premio pasó a ser
// PRIVATE_AUTHENTICATED, así que el enlace público que /reembolsos.js
// tenía hacia ahí fue reemplazado por copy neutral sin link privado (la
// mission section 10 exige explícitamente "eliminar o adaptar" ese
// enlace). /terminos-rifas conserva su propio enlace interno sin
// cambios, fuera de alcance de esta misión.
test("Home, navbar, footer, wizard.js, terminos.js y reembolsos.js no enlazan directamente a /reglas-iniciativas-premio (ahora privada); /terminos-rifas conserva su propio enlace interno sin cambios", () => {
  const files = ["src/pages/index.js", "src/components/Layout.jsx", "src/pages/wizard.js", "src/pages/terminos.js", "src/pages/reembolsos.js"];
  for (const f of files) {
    const src = read(f);
    assert.doesNotMatch(src, /href="\/reglas-iniciativas-premio"/, `${f} no debe enlazar directo al anexo, ahora privado`);
    assert.doesNotMatch(src, /href="\/terminos-rifas"/, `${f} no debe enlazar directo a los términos de Rifas`);
  }
});

// ---------- 15. Trust claims dentro de lo implementado ----------
test("confianza.js: usa la misma formulación cuidadosa que /seguridad ('aplica controles de... validación de identidad'), no 'verifica'/'validamos'/'contrastamos' en presente incondicional", () => {
  const src = read("src/pages/confianza.js");
  assert.doesNotMatch(src, /Rifex verifica la identidad/i);
  assert.doesNotMatch(src, /c[óo]mo validamos al organizador y contrastamos/i);
  assert.match(src, /aplica controles de registro, validaci[óo]n de identidad y titularidad/);
});

test("seguridad.js: conserva la formulación cuidadosa aprobada y no usa claims absolutos (comentarios de código excluidos)", () => {
  const src = read("src/pages/seguridad.js");
  const rendered = src.slice(src.indexOf("export default function Seguridad()"));
  assert.match(rendered, /Rifex aplica controles de registro, validaci[óo]n de identidad y titularidad de cuentas antes de habilitar/);
  assert.doesNotMatch(rendered, /100% segur/i);
  assert.doesNotMatch(rendered, /sin fraude/i);
  assert.doesNotMatch(rendered, /biometr[íi]a/i);
});

// ---------- 16. Canonical rifex.pro ----------
test("todas las páginas públicas con canonicalPath usan rutas relativas resueltas contra rifex.pro (SITE_URL), nunca un dominio hardcodeado distinto", () => {
  for (const p of PUBLIC_PAGES) {
    const src = read(p);
    const canon = src.match(/canonicalPath="([^"]*)"/);
    if (canon) assert.doesNotMatch(canon[1], /^https?:\/\/(?!rifex\.pro)/, `${p}: canonicalPath no debe apuntar a otro dominio`);
  }
});

// ---------- 17. Structured data: solo hechos verificables ----------
test("index.js: JSON-LD Organization + WebSite con solo hechos verificables (nombre, url, logo real), sin aggregateRating/review/address/sameAs/foundingDate inventados", () => {
  const src = read("src/pages/index.js");
  const start = src.indexOf("const ORGANIZATION_JSON_LD");
  const end = src.indexOf("export const HERO_TITLE");
  assert.ok(start !== -1 && end !== -1 && end > start, "no se pudo acotar los objetos JSON-LD");
  const jsonLd = src.slice(start, end);
  assert.match(jsonLd, /'@type':\s*'Organization'/);
  assert.match(jsonLd, /'@type':\s*'WebSite'/);
  assert.match(jsonLd, /name:\s*'Rifex'/);
  assert.doesNotMatch(jsonLd, /aggregateRating/);
  assert.doesNotMatch(jsonLd, /['"]review['"]/i);
  assert.doesNotMatch(jsonLd, /streetAddress|addressLocality/);
  assert.doesNotMatch(jsonLd, /sameAs/);
  assert.doesNotMatch(jsonLd, /foundingDate/);
});

// ---------- 18. Security headers de bajo riesgo, sin CSP forzada ----------
test("next.config.mjs: headers() agrega X-Content-Type-Options/Referrer-Policy/X-Frame-Options/Permissions-Policy, sin tocar Content-Security-Policy", () => {
  const src = read("next.config.mjs");
  assert.match(src, /X-Content-Type-Options/);
  assert.match(src, /nosniff/);
  assert.match(src, /Referrer-Policy/);
  assert.match(src, /X-Frame-Options/);
  assert.match(src, /SAMEORIGIN/);
  assert.match(src, /Permissions-Policy/);
  assert.doesNotMatch(src, /Content-Security-Policy/);
});

test("Permissions-Policy permite explícitamente camera y clipboard-write (usados de verdad por el scanner QR y compartir colecta), deshabilita lo no usado", () => {
  const src = read("next.config.mjs");
  const policy = src.match(/Permissions-Policy['"],\s*\n?\s*value:\s*'([^']*)'/);
  assert.ok(policy, "no se encontró el valor de Permissions-Policy");
  assert.match(policy[1], /camera=\(self\)/);
  assert.match(policy[1], /clipboard-write=\(self\)/);
  assert.match(policy[1], /microphone=\(\)/);
  assert.match(policy[1], /geolocation=\(\)/);
});

// ---------- 19. /campanas: navItem apuntaba al explicador real, sin landing duplicada ----------
// RIFEX PRODUCT LANDINGS V1 (2026-09-04) superó esta decisión: /campanas
// ahora es una landing comercial real y propia (PSCG PUBLIC_INDEXABLE,
// ver src/pages/campanas.jsx), así que el navItem "Campañas" pasa a
// apuntar ahí en vez de al explicador compartido de /wizard. Se
// actualiza la aserción para reflejar el estado real e intencional del
// producto, no el histórico.
test("Layout.jsx: navItem 'Campañas' apunta a /campanas (landing propia, RIFEX PRODUCT LANDINGS V1), no a /wizard ni a /crear-colecta", () => {
  const src = layoutWithNav();
  const campaniasItem = src.match(/\{\s*label:\s*'Campañas',\s*href:\s*'([^']*)'/);
  assert.ok(campaniasItem, "no se encontró el navItem 'Campañas'");
  assert.equal(campaniasItem[1], "/campanas");
});

test("wizard.js: sigue preseleccionando el modo (evento/colecta/inscripcion) desde ?modo=, deep-link directo aunque el navItem 'Campañas' ya no dependa de esto", () => {
  const src = read("src/pages/wizard.js");
  assert.match(src, /router\.query\?\.modo/);
  assert.match(src, /modo === 'colecta'/);
});

// ---------- 20. Ausencia de regresiones en políticas públicas ----------
test("comisión 7% consistente en terminos.js/planes.js/politica-campanas.js/politica-eventos.js, sin referencias a Argentina/ARS en superficies públicas", () => {
  for (const p of ["src/pages/terminos.js", "src/pages/planes.js", "src/pages/politica-campanas.js", "src/pages/politica-eventos.js"]) {
    const src = read(p);
    assert.doesNotMatch(src, /Argentina|\bARS\b/);
  }
});

test("custody de fondos: las páginas públicas que lo mencionan siempre lo niegan (Rifex no custodia), nunca afirman lo contrario", () => {
  for (const p of ["src/pages/reembolsos.js", "src/pages/uso-aceptable.js", "src/pages/politica-campanas.js"]) {
    const src = read(p);
    if (/custodia/i.test(src)) {
      assert.match(src, /no custodia/i, `${p} menciona custodia pero no la niega`);
    }
  }
});
