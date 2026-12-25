import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const SRC = readFileSync('src/pages/warp-rent.jsx', 'utf8');
const PSCG = readFileSync('src/lib/publicSurfaceClassification.js', 'utf8');

test('WARP RENT 1: página noindex registrada en PSCG', () => {
  assert.match(SRC, /canonicalPath=\{CANONICAL_PATH\} noindex/);
  assert.match(PSCG, /path: "\/warp-rent",\n\s*file: "src\/pages\/warp-rent\.jsx",\n\s*category: PSCG_CATEGORY\.PUBLIC_NOINDEX,/);
});

test('WARP RENT 2: sin descargas, precios ni credenciales mientras está en prueba', () => {
  assert.doesNotMatch(SRC, /\.zip|download=|US\$|\$\d{2}\.\d{3} CLP/);
  assert.doesNotMatch(SRC, /password|contraseña:|wp-admin/i);
  assert.match(SRC, /DEMO_URL = 'https:\/\/cute-dodgerblue-trout-77\.hostingersite\.com\/'/);
});

test('WARP RENT 3: IA en modo guía sin tokens y Contratos aparte', () => {
  assert.match(SRC, /0 tokens/);
  assert.match(SRC, /saldo prepago/);
  assert.match(SRC, /href="\/contratos"/);
  assert.doesNotMatch(SRC, /\d{11}/);
});
