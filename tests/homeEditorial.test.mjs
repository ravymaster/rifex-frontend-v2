// tests/homeEditorial.test.mjs
// HOME EDITORIAL (2026-12-09) — reemplaza a homeHero2026 y
// portadaTarjetasEnlaces: la portada ya no usa la foto grande del Hero ni la
// grilla de tarjetas oscuras. Certifica el diseño editorial, el encabezado
// claro SOLO en la portada, las cuatro áreas, que todo enlace apunte a una
// ruta existente, que Rifas siga fuera y que SEO/PSCG no cambien.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { layoutWithNav } from './helpers/layoutNav.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { PSCG_CATEGORY, findPscgEntry } from '../src/lib/publicSurfaceClassification.js';
// 2026-12-27: el sitemap ya no es estático; "all" = configuración de reversa (igual al archivo anterior).
import { sitemapXml } from '../src/lib/sitemapRoutes.js';

const ROOT = process.cwd();
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(ROOT, p));
const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');

const HOME_SRC = read('src/pages/index.js');
const CATALOG_SRC = read('src/lib/rifexCatalog.js');
const HOME_CSS = read('src/styles/index.module.css');
const LAYOUT = layoutWithNav();

// Resuelve una ruta interna a su archivo en src/pages (sin ancla ni query).
function pageExists(href) {
  const p = href.split('#')[0].split('?')[0];
  if (p === '/' || p === '') return exists('src/pages/index.js');
  return ['.js', '.jsx'].some((ext) => exists(`src/pages${p}${ext}`) || exists(`src/pages${p}/index${ext}`));
}

test('EDITORIAL 1: la foto grande del Hero ya no está en la portada', () => {
  assert.doesNotMatch(HOME_SRC, /hero-rifex-(desktop|mobile)|<picture>/);
  assert.doesNotMatch(HOME_CSS, /heroPictureWrap|heroImg/);
});

test('EDITORIAL 2: primera pantalla de software: texto aprobado, botón «Explorar productos» al directorio, sin ticket ni columna derecha', () => {
  // NUEVA ETAPA (2026-12-28): slogan de Rodrigo desde src/lib/rifexCatalog.js; el antiguo ya no aparece.
  assert.match(HOME_SRC, /export const HERO_TITLE = SLOGAN\.title;/);
  assert.match(HOME_SRC, /export const HERO_LEAD = SLOGAN\.lead;/);
  assert.match(CATALOG_SRC, /title: 'Si lo puedes imaginar, lo podemos programar\.'/);
  assert.match(CATALOG_SRC, /signature: 'Rifex — De tu idea a la realidad\.'/);
  assert.match(HOME_SRC, /\{SLOGAN\.titleLines\[0\]\}/);
  assert.doesNotMatch(HOME_SRC + LAYOUT, /Tecnología que trabaja/);
  // HOME RIFEX 2027 (2026-12-31): «Explorar productos» lleva a la vitrina (#productos), o al directorio si vuelven los módulos anteriores.
  assert.match(HOME_SRC, /<a href=\{legacy \? '#directorio' : '#productos'\} className=\{styles\.btnPrimary\}>\s*Explorar productos/);
  assert.doesNotMatch(HOME_SRC, /TicketSample|entrada-ejemplo-qr|heroVisual|heroGrid/);
  assert.equal(exists('public/images/home/entrada-ejemplo-qr.svg'), false);
  assert.match(HOME_CSS, /\.hero \{\s*background: var\(--ink\);\s*color: #fff;/);
  assert.match(HOME_CSS, /\.btnPrimary \{[\s\S]*?background: var\(--orange\);/);
});

test('EDITORIAL 2b: directorio de dos columnas (filas en móvil) con las cuatro áreas en orden, sin números decorativos', () => {
  assert.match(HOME_SRC, /<section id="directorio" className=\{styles\.directory\}/);
  assert.match(HOME_CSS, /\.dirList \{[\s\S]*?grid-template-columns: repeat\(2, minmax\(0, 1fr\)\);/);
  assert.match(HOME_CSS, /@media \(max-width: 720px\) \{[\s\S]*\.dirList \{ grid-template-columns: minmax\(0, 1fr\); \}/);
  const ids = [...HOME_SRC.matchAll(/\n    id: '([a-z]+)',\n(?:    [a-z]+: '[^']*',\n)*    title: '([^']+)'/g)].map((m) => [m[1], m[2]]);
  assert.deepEqual(ids, [
    ['recaudacion', 'Recaudación y eventos'],
    ['inteligencia', 'Inteligencia comercial'],
    ['asistente', 'Asistente IA'],
    ['integraciones', 'WordPress e integraciones'],
  ]);
  assert.match(HOME_SRC, /<a href=\{`#\$\{a\.id\}`\} className=\{styles\.dirLink\}>/);
  assert.doesNotMatch(HOME_SRC, /number: '|areaNumber|indexNumber/);
  assert.doesNotMatch(HOME_CSS, /areaNumber|indexNumber/);
});

test('EDITORIAL 3: sin brillos, gradientes, gráficos flotantes ni fondos oscuros en la portada', () => {
  // HOME RIFEX 2027 (2026-12-31): la única capa degradada permitida es la que oscurece la foto de la primera pantalla (.heroShade).
  const css = stripComments(HOME_CSS).replace(/\.heroShade \{[^}]*\}/g, '');
  assert.doesNotMatch(css, /gradient|box-shadow|backdrop-filter|filter:\s*blur|animation|@keyframes/);
  assert.doesNotMatch(css, /capCard|capGrid|homeNavy/);
  assert.match(css, /\.page \{[\s\S]*?background: #fff;/);
});

test('EDITORIAL 4: Recaudación agrupa Colectas, Eventos e Inscripciones; control de acceso y reportes son funciones de Eventos', () => {
  const area = HOME_SRC.slice(HOME_SRC.indexOf("id: 'recaudacion'"), HOME_SRC.indexOf("id: 'inteligencia'"));
  const keys = [...area.matchAll(/key: '([^']+)'/g)].map((m) => m[1]);
  assert.deepEqual(keys, ['colectas', 'eventos', 'inscripciones']);
  const eventos = area.slice(area.indexOf("key: 'eventos'"), area.indexOf("key: 'inscripciones'"));
  assert.match(eventos, /features: \[[\s\S]*title: 'Control de acceso'[\s\S]*title: 'Reportes'/);
});

test('EDITORIAL 5: Inteligencia comercial muestra solo Medidor QR como disponible', () => {
  const area = HOME_SRC.slice(HOME_SRC.indexOf("id: 'inteligencia'"), HOME_SRC.indexOf("id: 'asistente'"));
  assert.deepEqual([...area.matchAll(/key: '([^']+)'/g)].map((m) => m[1]), ['medidor-qr']);
  assert.match(area, /status: 'Gratis · 10\/mes'/);
});

test('EDITORIAL 6: Asistente IA usa el nombre público «Asistente de IA», menciona Warp y lleva a /warp-conversacional', () => {
  const area = HOME_SRC.slice(HOME_SRC.indexOf("id: 'asistente'"), HOME_SRC.indexOf("id: 'integraciones'"));
  assert.match(area, /title: 'Asistente de IA',[\s\S]{0,400}href: '\/warp-conversacional'/);
  assert.match(area, /Funciona con Warp\./);
  // Vista del asistente: reproduce el widget real (mismo saludo) y rotula la conversación como ejemplo.
  assert.match(HOME_SRC, /¡Hola! Soy el asistente de IA\. ¿En qué puedo ayudarte\?/);
  assert.match(HOME_SRC, /Conversación de ejemplo/);
  assert.match(HOME_SRC, /tone: 'ink',/);
});

test('EDITORIAL 7: Integraciones: WordPress disponible, sin Contratos en producción, embebidos según disponibilidad real', () => {
  const area = HOME_SRC.slice(HOME_SRC.indexOf("id: 'integraciones'"), HOME_SRC.indexOf('export const FEATURED'));
  assert.match(area, /label: 'Instalar en WordPress', href: '\/wordpress#instalacion'/);
  // Contratos Universales publicado en PROD (2026-12-10): tarjeta entre el plugin de WordPress y «Otros sitios web».
  const keys = [...area.matchAll(/key: '([^']+)'/g)].map((m) => m[1]);
  assert.deepEqual(keys, ['warprent', 'wordpress', 'contratos', 'embebidos']);
  // Warp Rent (2026-12-25): tarjeta ancha destacada que lleva a /warp-rent.
  assert.match(area, /\{ label: 'Ver Warp Rent', href: '\/warp-rent', primary: true \}/);
  assert.match(area, /title: 'Gestión de contratos y arriendos',\n\s*status: 'US\$12,90 al año',/);
  assert.match(area, /available: 'Arriendo de vehículos'/);
  assert.match(area, /\{ label: 'Descargar plugin para WordPress', href: '\/contratos#descarga', primary: true \}/);
  // Desarrollo a medida: un solo número (fuente oficial src/lib/contactoOficial.js, 2026-12-15) y mensaje precargado.
  const contacto = read('src/lib/contactoAMedida.js');
  const oficial = read('src/lib/contactoOficial.js');
  assert.match(oficial, /export const WHATSAPP_NUMBER = '56961324873';/);
  assert.equal((oficial.match(/export const WHATSAPP_NUMBER =/g) || []).length, 1);
  assert.match(contacto, /import \{ WHATSAPP_NUMBER \} from '\.\/contactoOficial\.js';/);
  assert.doesNotMatch(contacto, /\d{11}/);
  assert.doesNotMatch(HOME_SRC, /56961324873|56959904311/);
  assert.match(HOME_SRC, /import \{ WHATSAPP_URL \} from '@\/lib\/contactoAMedida';/);
  assert.match(contacto, /Hola, vi en Rifex que desarrollan software a medida\. Quiero conversar sobre un proyecto\./);
  assert.match(HOME_SRC, />Cuéntanos tu proyecto por WhatsApp</);
  assert.match(area, /todavía no están disponibles/);
  assert.match(HOME_SRC, /\.filter\(\(it\) => \(dev \|\| !it\.devOnly\) && \(!it\.module \|\| visible\(it\.module\)\)\)/);
  assert.match(HOME_SRC, /return \{ props: \{ dev: isDevStage\(\) \} \};/);
});

test('EDITORIAL 8: todo enlace interno de la portada apunta a una página que existe y ningún destino es Rifas, admin o panel', () => {
  const hrefs = [...HOME_SRC.matchAll(/href[:=] ?['"](\/[^'"]*)['"]/g)].map((m) => m[1]);
  assert.ok(hrefs.length >= 15, `pocos enlaces: ${hrefs.length}`);
  for (const h of hrefs) {
    assert.ok(pageExists(h), `ruta inexistente: ${h}`);
    assert.doesNotMatch(h, /rifa|sorteo|\/admin|\/panel|\/login/i, h);
  }
  const anchors = [...HOME_SRC.matchAll(/href: '\/([a-z-]+)#([a-z-]+)'/g)];
  for (const [, page, id] of anchors) {
    const file = ['.jsx', '.js'].map((e) => `src/pages/${page}${e}`).find(exists);
    assert.ok(file && read(file).includes(`id="${id}"`), `ancla inexistente: /${page}#${id}`);
  }
});

test('EDITORIAL 9: sin Rifas en ningún texto de la portada (comentarios excluidos)', () => {
  const code = stripComments(HOME_SRC);
  assert.doesNotMatch(code, /\brifas?\b|\bsorteos?\b|\bpremios?\b/i);
});

test('HEADER 1: Layout aplica el encabezado editorial solo con headerVariant="editorial"; las demás páginas siguen con el de siempre', () => {
  assert.match(LAYOUT, /headerVariant = 'default',/);
  assert.match(LAYOUT, /const shownNavItems = editorial \? homeAreaItems : navItems;/);
  assert.match(HOME_SRC, /headerVariant="editorial"/);
  const pages = fs.readdirSync(path.join(ROOT, 'src/pages'), { recursive: true }).filter((f) => /\.jsx?$/.test(f) && f !== 'index.js');
  for (const f of pages) assert.doesNotMatch(read(`src/pages/${f}`), /headerVariant/, f);
  for (const item of ["{ label: 'Eventos', href: '/eventos' }", "{ label: 'Asistente de IA', href: '/warp-conversacional' }"]) {
    assert.ok(LAYOUT.includes(item), item);
  }
});

test('HEADER 2: el menú de la portada son las cuatro áreas como anclas y sigue sin Rifas', () => {
  const block = LAYOUT.slice(LAYOUT.indexOf('const homeAreaItems'), LAYOUT.indexOf('const shownNavItems'));
  assert.deepEqual([...block.matchAll(/href: '([^']+)'/g)].map((m) => m[1]), ['/#recaudacion', '/#inteligencia', '/#asistente', '/#integraciones']);
  assert.doesNotMatch(block, /rifa/i);
  for (const id of ['recaudacion', 'inteligencia', 'asistente', 'integraciones']) assert.match(HOME_SRC, new RegExp(`id: '${id}'`));
});

test('HEADER 3: menú de cuenta (solo con sesión), menú móvil y preferencias de cookies siguen en Layout; el widget global sigue en _app', () => {
  // Centro de operaciones (2026-12-29): la web pública ya no muestra «Ingresar».
  assert.doesNotMatch(LAYOUT, />Ingresar</);
  assert.match(LAYOUT, /accountItems\.map/);
  assert.match(LAYOUT, /rifex:open-cookie-preferences/);
  const app = read('src/pages/_app.js');
  assert.match(app, /<WarpAssistantGlobal \/>/);
  assert.match(app, /ConsentBanner/);
});

test('SEO 1: Home PUBLIC_INDEXABLE con sitemap, robots, canonical y JSON-LD sin cambios; title, description y pie con el mensaje aprobado', () => {
  const entry = findPscgEntry('/');
  assert.equal(entry.category, PSCG_CATEGORY.PUBLIC_INDEXABLE);
  assert.match(sitemapXml("all"), /<loc>https:\/\/rifex\.pro\/<\/loc>/);
  assert.doesNotMatch(read('public/robots.txt'), /Disallow: \/$/m);
  assert.match(HOME_SRC, /title="Rifex — Si lo puedes imaginar, lo podemos programar\."/);
  assert.match(HOME_SRC, /description="Temas, plugins, inteligencia artificial, automatización y módulos para integrar en tu propia web\. Rifex — De tu idea a la realidad\."/);
  assert.match(CATALOG_SRC, /META_DESCRIPTION = 'Temas, plugins, inteligencia artificial, automatización y módulos para integrar en tu propia web\. Rifex — De tu idea a la realidad\.'/);
  assert.match(LAYOUT, /<p className="rf-foot__slogan">\{SLOGAN\.title\}<\/p>/);
  assert.match(HOME_SRC, /canonicalPath="\/"/);
  assert.match(HOME_SRC, /ld-organization/);
  assert.match(HOME_SRC, /ld-website/);
  assert.doesNotMatch(HOME_SRC, /noindex/);
});

test('SEO 2: DEV banner sigue siendo infraestructura de _app.js', () => {
  assert.match(read('src/pages/_app.js'), /DevBanner|entorno de desarrollo/i);
  assert.doesNotMatch(HOME_SRC, /entorno de desarrollo/i);
});
