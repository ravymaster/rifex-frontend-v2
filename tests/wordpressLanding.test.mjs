// tests/wordpressLanding.test.mjs
// ASISTENTE IA PARA WORDPRESS — card de la portada, pie «Soluciones»,
// landing /wordpress (SEO, secciones, enlaces), bloque de descarga y
// superficie pública (PSCG + sitemap). Sin red ni sesión.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { WORDPRESS_PLUGIN_DOWNLOAD, resolvePluginDownload } from '../src/lib/wordpressPlugin.js';
import { PSCG_REGISTRY, PSCG_CATEGORY } from '../src/lib/publicSurfaceClassification.js';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const home = read('src/pages/index.js');
const layout = read('src/components/Layout.jsx');
const page = read('src/pages/wordpress.jsx');
const sitemap = read('public/sitemap.xml');
const robots = read('public/robots.txt');

test('WP 1: la card va inmediatamente después de «Asistente de IA» y lleva a /wordpress', () => {
  const caps = home.slice(home.indexOf('const CAPABILITIES'));
  const keys = [...caps.matchAll(/key: '([^']+)'/g)].map((m) => m[1]);
  assert.equal(keys.indexOf('wordpress'), keys.indexOf('warp-conversacional') + 1);
  // 8 cards: en la grilla de 4 columnas queda en el 4.º espacio de la 2.ª fila.
  assert.equal(keys.length, 8);
  assert.equal(keys.indexOf('wordpress'), 7);
  assert.match(caps, /title: 'Asistente IA para WordPress',[\s\S]{0,400}cta: 'Conocer el plugin',\s*href: '\/wordpress'/);
  assert.match(caps, /text: 'Responde preguntas sobre tu negocio y tus productos\. Cuando un cliente quiera cotizar o comprar, guíalo al WhatsApp de tu equipo\.'/);
});

test('WP 2: pie «Soluciones» enlaza a /wordpress junto al Asistente de IA', () => {
  assert.match(layout, /<Link href="\/warp-conversacional">Cómo funciona el Asistente de IA<\/Link>\n\s*<Link href="\/wordpress">Asistente IA para WordPress<\/Link>/);
  assert.equal((layout.match(/href="\/wordpress"/g) || []).length, 1);
});

test('WP 3: SEO de /wordpress', () => {
  assert.match(page, /PAGE_TITLE = 'Asistente IA para WordPress y WooCommerce \| Rifex'/);
  assert.match(page, /PAGE_DESCRIPTION = 'Responde consultas sobre tu negocio, orienta a tus clientes en WooCommerce y derívalos a WhatsApp\. Conoce el plugin de Rifex y la instalación asistida\.'/);
  assert.match(page, /CANONICAL_PATH = '\/wordpress'/);
  assert.match(page, /canonicalPath=\{CANONICAL_PATH\}/);
  assert.doesNotMatch(page, /noindex/);
  assert.match(page, /title="Asistente IA para WordPress"/);
});

test('WP 4: secciones pedidas y CTAs reales', () => {
  for (const id of ['descarga', 'atencion', 'woocommerce', 'whatsapp', 'instalacion', 'instalacion-asistida', 'saldo']) {
    assert.match(page, new RegExp(`id="${id}"`), id);
  }
  assert.match(page, /Te ayudamos a instalarlo/);
  assert.match(page, /Recarga saldo con tu tarjeta/);
  assert.match(page, /Pago procesado por PayPal\./);
  assert.match(page, /CONTACT_HREF = '\/contacto'/);
  assert.match(page, /GUIDE_HREF = '#instalacion'/);
  assert.match(page, /label: 'Solicitar instalación asistida', href: CONTACT_HREF/);
  assert.match(page, /WooCommerce/);
});

test('WP 5: sin precio, sin flujo de pago, sin API ni recarga automática', () => {
  assert.doesNotMatch(page, /\$\s?\d|US\$|CLP/);
  assert.doesNotMatch(page, /fetch\(|\/api\/|paypal\.com|<form/i);
  assert.doesNotMatch(page, /recarga autom/i);
  assert.match(page, /no es una venta confirmada/);
});

test('WP 6: descarga «próximamente» mientras no haya ZIP oficial', () => {
  assert.equal(WORDPRESS_PLUGIN_DOWNLOAD.url, null);
  assert.equal(resolvePluginDownload(), null);
  assert.match(page, /'Descarga gratuita próximamente'/);
  assert.match(page, /Ver cómo se instala/);
  assert.match(page, />Descargar ZIP gratis</);
  assert.doesNotMatch(page, /\.zip['"]/);
  assert.doesNotMatch(page, /1\.0\.27/);
});

test('WP 7: solo una URL https terminada en .zip habilita la descarga', () => {
  assert.deepEqual(resolvePluginDownload({ url: 'https://rifex.pro/descargas/asistente.zip', version: '1.0.0' }), { url: 'https://rifex.pro/descargas/asistente.zip', version: '1.0.0' });
  for (const url of ['', '   ', 'http://rifex.pro/a.zip', 'https://rifex.pro/a.tgz', 'javascript:alert(1)', 'no-es-url', null, 42]) {
    assert.equal(resolvePluginDownload({ url }), null, String(url));
  }
});

test('WP 8: superficie pública: PUBLIC_INDEXABLE, en sitemap de producción y sin Disallow', () => {
  const entry = PSCG_REGISTRY.find((e) => e.path === '/wordpress');
  assert.ok(entry);
  assert.equal(entry.category, PSCG_CATEGORY.PUBLIC_INDEXABLE);
  assert.match(sitemap, /<loc>https:\/\/rifex\.pro\/wordpress<\/loc>/);
  assert.doesNotMatch(robots, /Disallow: \/wordpress/);
});

test('WP 9: no toca el Asistente de IA existente ni el mapa de Warp', () => {
  assert.match(home, /key: 'warp-conversacional',[\s\S]{0,500}href: '\/warp-conversacional'/);
  assert.doesNotMatch(read('src/lib/warp/site-map.json'), /\/wordpress/);
});
