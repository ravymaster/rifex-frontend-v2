import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const SRC = readFileSync('src/pages/warp-rent.jsx', 'utf8');
const PSCG = readFileSync('src/lib/publicSurfaceClassification.js', 'utf8');

test('WARP RENT 1: página noindex registrada en PSCG', () => {
  assert.match(SRC, /canonicalPath=\{CANONICAL_PATH\} noindex/);
  assert.match(PSCG, /path: "\/warp-rent",\n\s*file: "src\/pages\/warp-rent\.jsx",\n\s*category: PSCG_CATEGORY\.PUBLIC_NOINDEX,/);
});

test('WARP RENT 2: precio US$12,90 sin cobro en Rifex y sin credenciales', () => {
  assert.match(SRC, /import \{ LICENCIA, PRECIO_PUNTOS \} from '@\/lib\/licenciaWarp';/);
  assert.doesNotMatch(SRC, /paypal\.com|checkout/i);
  assert.match(SRC, /Comprar desde WordPress/);
  assert.doesNotMatch(SRC, /password|contraseña:|wp-admin/i);
  assert.match(SRC, /DEMO_URL = 'https:\/\/cute-dodgerblue-trout-77\.hostingersite\.com\/'/);
});

test('WARP RENT 4: instalación en 6 pasos con licencias antes de cargar autos', () => {
  const titles = [...SRC.slice(SRC.indexOf('INSTALL_STEPS')).matchAll(/title: '([^']+)'/g)].slice(0, 6).map((m) => m[1]);
  assert.deepEqual(titles, ['Instala WooCommerce', 'Sube el tema y el core', 'Configura el correo', 'Instala Contratos Universales', 'Activa las licencias', 'Carga tus autos']);
});

test('WARP RENT 3: IA en modo guía sin tokens y Contratos aparte', () => {
  assert.match(SRC, /0 tokens/);
  assert.match(SRC, /saldo prepago/);
  assert.match(SRC, /href="\/contratos"/);
  assert.doesNotMatch(SRC, /\d{11}/);
});

test('WARP RENT 5: descargas desde la ruta API con la lista de warpRentDownloads', () => {
  assert.match(SRC, /import \{ DOWNLOADS, downloadUrl \} from '@\/lib\/warpRentDownloads';/);
  assert.match(SRC, /href=\{downloadUrl\(d\.file\)\}/);
  assert.doesNotMatch(SRC, /warp-license|\/descargas\//);
});
