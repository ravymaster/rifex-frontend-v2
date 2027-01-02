// tests/asistenteIaNombrePublico.test.mjs
// Nombre público «Asistente de IA» en la interfaz de Rifex DEV. El catálogo
// que consume el chat, la ayuda, el conector, la pregunta sugerida y el mapa
// Discovery quedan fijos en la versión entregada a Notebook (GO catálogo y
// Discovery «Asistente de IA», 2026-11-24, mapa aprobado por una persona).
// Cambiarlos exige un GO nuevo y volver a fijar
// tests/fixtures/asistente-ia-referencia.json. Sin red ni modelo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { layoutWithNav } from './helpers/layoutNav.mjs';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = process.cwd();
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, p))).digest('hex');

test('NOMBRE 1: menú, pie, tarjeta, encabezado y panel usan «Asistente de IA» con las mismas rutas', () => {
  const layout = layoutWithNav();
  assert.match(layout, /\{ label: 'Asistente de IA', href: '\/warp-conversacional' \}/);
  assert.match(layout, /<Link href="\/warp-conversacional">Cómo funciona el Asistente de IA<\/Link>/);
  assert.doesNotMatch(layout, /Warp Conversacional/);
  const home = read('src/pages/index.js');
  assert.match(home, /title: 'Asistente de IA',[\s\S]{0,400}href: '\/warp-conversacional'/);
  const landing = read('src/pages/warp-conversacional.jsx');
  assert.ok(landing.includes('title="Asistente de IA para tu sitio web"'));
  assert.ok(landing.includes('eyebrow="RIFEX · ASISTENTE DE IA"'));
  assert.ok(landing.includes("export const PAGE_TITLE = 'Asistente de IA para tu sitio web | Rifex';"));
  assert.ok(landing.includes("{ q: '¿Qué es el Asistente de IA?', a:"));
  assert.ok(landing.includes("buildServiceJsonLd({ name: 'Asistente de IA para tu sitio web',"));
  assert.ok(landing.includes('funciona con Warp'), 'referencia secundaria a la tecnología');
  assert.ok(landing.includes("price: 'Desde $150.000 CLP'") && landing.includes("price: 'Gratis'"));
  const panel = read('src/pages/panel/warp.jsx');
  assert.match(panel, /<h1 className=\{styles\.accountTitle\}>Mis solicitudes del Asistente de IA<\/h1>/);
  assert.doesNotMatch(panel, /Mis solicitudes de Warp|Warp Conversacional\./);
  assert.match(read('src/pages/mis-iniciativas.jsx'), /href: '\/panel\/warp', cta: 'Mis solicitudes del Asistente de IA'/);
});

test('REFERENCIA 1: catálogo del chat, ayuda, conector, preguntas sugeridas y mapa fijos en la versión entregada a Notebook', () => {
  const expected = {
    'src/lib/warp/rifexServices.js': 'RIFEX_SERVICES',
    'src/lib/warp/rifexHelp.js': 'RIFEX_HELP',
    'src/lib/warp/rifexConnector.js': 'RIFEX_CONNECTOR',
    'src/lib/warp/assistantPrefill.js': 'PREFILL',
    'src/lib/warp/site-map.json': 'SITE_MAP',
    // Rifex 2027 (2026-12-28): también el soporte y los contextos de página.
    'src/lib/warp/rifexSupport.js': 'RIFEX_SUPPORT',
    'src/lib/warp/pageContexts.js': 'PAGE_CONTEXTS',
  };
  const pinned = JSON.parse(read('tests/fixtures/asistente-ia-referencia.json'));
  for (const f of Object.keys(expected)) assert.equal(sha(f), pinned[f], `${f} no debe cambiar`);
});
