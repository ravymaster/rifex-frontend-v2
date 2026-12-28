// tests/wordpressLanding.test.mjs
// ASISTENTE IA PARA WORDPRESS — card de la portada, pie «Soluciones»,
// landing /wordpress (SEO, secciones, enlaces), bloque de descarga y
// superficie pública (PSCG + sitemap). Sin red ni sesión.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { layoutWithNav } from './helpers/layoutNav.mjs';
import { readFileSync } from 'node:fs';
import { WORDPRESS_PLUGIN_DOWNLOAD, resolvePluginDownload } from '../src/lib/wordpressPlugin.js';
import { PSCG_REGISTRY, PSCG_CATEGORY } from '../src/lib/publicSurfaceClassification.js';
// 2026-12-27: el sitemap ya no es estático; "all" = configuración de reversa (igual al archivo anterior).
import { sitemapXml } from '../src/lib/sitemapRoutes.js';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const home = read('src/pages/index.js');
const layout = layoutWithNav();
const page = read('src/pages/wordpress.jsx');
const sitemap = sitemapXml("all");
const robots = read('public/robots.txt');

// HOME EDITORIAL (2026-12-09): el plugin abre el área «WordPress e
// integraciones», justo después del área «Asistente IA».
test('WP 1: el plugin va inmediatamente después de «Asistente de IA» y lleva a /wordpress', () => {
  const areas = home.slice(home.indexOf('export const AREAS'));
  const keys = [...areas.matchAll(/key: '([^']+)'/g)].map((m) => m[1]);
  // Warp Rent (2026-12-25) abre el área de integraciones, justo antes del plugin.
  assert.equal(keys.indexOf('warprent'), keys.indexOf('warp-conversacional') + 1);
  assert.equal(keys.indexOf('wordpress'), keys.indexOf('warp-conversacional') + 2);
  assert.match(areas, /title: 'Asistente de IA para WordPress',[\s\S]{0,400}\{ label: 'Instalar en WordPress', href: '\/wordpress#instalacion', primary: true \},\s*\{ label: 'Ver el plugin', href: '\/wordpress' \}/);
  assert.match(areas, /lleva al cliente al WhatsApp de tu equipo\./);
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

test('WP 6: descarga del ZIP oficial 1.18.7 desde el canal del propio entorno (ruta relativa)', () => {
  const url = '/api/warp-plugin/package?v=1.18.7';
  assert.equal(WORDPRESS_PLUGIN_DOWNLOAD.url, url);
  assert.equal(WORDPRESS_PLUGIN_DOWNLOAD.version, '1.18.7');
  assert.equal(WORDPRESS_PLUGIN_DOWNLOAD.sha256, '15f35886ab2767b87541d387eec701124fbc4d434f65f4830feec59bf799e9bc');
  assert.deepEqual(resolvePluginDownload(), { url, version: '1.18.7' });
  assert.equal(resolvePluginDownload({ url: '/api/warp-plugin/package?v=1.18.7-TEST' }), null);
  assert.equal(resolvePluginDownload({ url: '/otra/ruta?v=1.18.7' }), null);
  assert.equal(resolvePluginDownload({ url: '//otro.cl/api/warp-plugin/package?v=1.18.7' }), null);
  assert.match(page, />Descargar ZIP gratis</);
  assert.match(page, /Ver cómo se instala/);
  assert.match(page, /'Descarga gratuita próximamente'/); // respaldo si se retira la URL
  assert.doesNotMatch(page, /\.zip['"]/); // la URL vive solo en wordpressPlugin.js
  assert.doesNotMatch(page, /1\.0\.27/);
});

test('WP 7: solo un .zip https o el paquete del canal estable de rifex.pro habilitan la descarga', () => {
  assert.deepEqual(resolvePluginDownload({ url: 'https://rifex.pro/descargas/asistente.zip', version: '1.0.0' }), { url: 'https://rifex.pro/descargas/asistente.zip', version: '1.0.0' });
  assert.deepEqual(resolvePluginDownload({ url: 'https://rifex.pro/api/warp-plugin/package?v=1.0.33', version: '1.0.33' }), { url: 'https://rifex.pro/api/warp-plugin/package?v=1.0.33', version: '1.0.33' });
  for (const url of ['', '   ', 'http://rifex.pro/a.zip', 'https://rifex.pro/a.tgz', 'javascript:alert(1)', 'no-es-url', null, 42,
    'https://rifex.pro/api/warp-plugin/package', 'https://rifex.pro/api/warp-plugin/package?v=1.0.33-TEST', 'https://otro.cl/api/warp-plugin/package?v=1.0.33', 'http://rifex.pro/api/warp-plugin/package?v=1.0.33']) {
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
  // Rescan 2026-12-15 (aprobado por Rodrigo): /wordpress entra al mapa como entrada propia del pie.
  const wp = JSON.parse(read('src/lib/warp/site-map.json')).navigation.filter((e) => e.href === '/wordpress');
  assert.deepEqual(wp.map((e) => [e.id, e.access, e.action]), [['footer-wordpress', 'public', 'browse']]);
});

test('WP 10: guía de instalación verificada con capturas reales y sin datos internos', async () => {
  const { existsSync, readdirSync } = await import('node:fs');
  for (const t of ['Sube e instala el ZIP', 'Conecta tu sitio', 'Elige qué puede consultar', 'Prueba en privado', 'Configura WhatsApp y las acciones', 'Activa el chat']) {
    assert.match(page, new RegExp(`title: '${t}'`), t);
  }
  assert.match(page, /todo empieza apagado/);
  assert.match(page, /dirección https pública/);
  assert.match(page, /Captura real de una instalación de prueba/);
  const shots = [...page.matchAll(/\$\{SHOT\}\/([a-z-]+\.webp)/g)].map((m) => m[1]);
  assert.ok(shots.length >= 9);
  for (const f of shots) assert.ok(existsSync(new URL(`../public/images/wordpress/${f}`, import.meta.url)), f);
  assert.deepEqual(readdirSync(new URL('../public/images/wordpress/', import.meta.url)).sort(), [...new Set(shots)].sort());
  assert.doesNotMatch(page, /site_|sbx|siteId|apiKey/i);
});

test('WP 11: el panel distingue atendidas, acciones mostradas y clics; WhatsApp es derivación', () => {
  for (const t of ['Conversaciones atendidas', 'Acciones mostradas', 'Clics']) {
    assert.match(page, new RegExp(`title: '${t}'`), t);
  }
  assert.match(page, /Un clic en WhatsApp mide una derivación: no es una venta confirmada/);
  assert.match(page, /WhatsApp nunca aparece como «confirmada»/);
  assert.match(page, /una sola vez por tipo de acción/);
  assert.match(page, /pruebas como administrador se guardan aparte/);
});
