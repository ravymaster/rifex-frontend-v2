// tests/warpComercialNav.test.mjs
// Warp Conversacional descubrible desde la navegación pública de Rifex:
// menú superior (escritorio y móvil usan la misma lista navItems), pie
// «Soluciones» y tarjeta del catálogo de la portada. Sin sesión.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { layoutWithNav } from './helpers/layoutNav.mjs';
import fs from 'node:fs';

const layout = layoutWithNav();
const home = fs.readFileSync('src/pages/index.js', 'utf8');

test('NAV 1: menú superior público incluye Warp Conversacional después de Medidor QR', () => {
  const block = layout.match(/const navItems = \[[\s\S]*?\];/)[0];
  const labels = [...block.matchAll(/label: '([^']+)'/g)].map((m) => m[1]);
  assert.deepEqual(labels, ['Eventos', 'Campañas', 'Inscripciones', 'Medidor QR', 'Asistente de IA']);
  assert.match(block, /\{ label: 'Asistente de IA', href: '\/warp-conversacional' \}/);
});

test('NAV 2: pie «Soluciones» enlaza a Warp Conversacional sin requerir sesión', () => {
  assert.match(layout, /<Link href="\/medidor-qr">Cómo funciona Medidor QR<\/Link>\n\s*<Link href="\/warp-conversacional">Cómo funciona el Asistente de IA<\/Link>/);
  assert.doesNotMatch(layout, /\{user && <Link href="\/warp-conversacional"/);
});

// HOME EDITORIAL (2026-12-09): la tarjeta pasó al área «Asistente IA» de la
// portada, con acción concreta hacia la misma landing.
test('NAV 3: el Asistente de IA sigue en la portada con su acción', () => {
  assert.match(home, /href: '\/warp-conversacional'/);
  assert.match(home, /\{ label: 'Ver el asistente', href: '\/warp-conversacional', primary: true \}/);
});
