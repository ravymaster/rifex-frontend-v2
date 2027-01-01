import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const SRC = readFileSync('src/pages/warp-rent.jsx', 'utf8');
const PSCG = readFileSync('src/lib/publicSurfaceClassification.js', 'utf8');

test('WARP RENT 1: página indexable registrada en PSCG (2026-12-28)', () => {
  assert.match(SRC, /canonicalPath=\{CANONICAL_PATH\}>/);
  assert.doesNotMatch(SRC, /canonicalPath=\{CANONICAL_PATH\} noindex/);
  assert.match(PSCG, /path: "\/warp-rent",\n\s*file: "src\/pages\/warp-rent\.jsx",\n\s*category: PSCG_CATEGORY\.PUBLIC_INDEXABLE,/);
});

test('WARP RENT 2: tema y core gratis, multisector, sin cobro en Rifex, sin credenciales y con demo AndesRent', () => {
  assert.match(SRC, /import \{ LICENCIA \} from '@\/lib\/licenciaWarp';/);
  assert.doesNotMatch(SRC, /PRECIO_PUNTOS|Comprar desde WordPress|Activa las licencias/);
  assert.match(SRC, /Tema y core gratis\./);
  assert.match(SRC, /Arriendo de vehículos/);
  assert.match(SRC, /Arriendo de maquinaria/);
  assert.match(SRC, /Contratos Universales · opcional/);
  assert.doesNotMatch(SRC, /paypal\.com|checkout/i);
  assert.doesNotMatch(SRC, /password|contraseña:|wp-admin/i);
  assert.match(SRC, /DEMO_URL = 'https:\/\/planar-antiquewhite-cassowary-94\.hostingersite\.com\/'/);
  assert.doesNotMatch(SRC, /cute-dodgerblue-trout-77/);
});

test('WARP RENT 4: instalación en 6 pasos; elegir rubro y Contratos como paso opcional', () => {
  const titles = [...SRC.slice(SRC.indexOf('INSTALL_STEPS')).matchAll(/title: '([^']+)'/g)].slice(0, 6).map((m) => m[1]);
  assert.deepEqual(titles, ['Instala WooCommerce', 'Sube el tema y el core', 'Elige tu rubro', 'Configura el correo', 'Carga tu catálogo', 'Opcional: Contratos Universales']);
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
