// /documentacion (2026-12-16): guías públicas, solo texto y enlaces.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DOCS_PAGES, docsPath, docsNeighbors, docsNavGroups, ASSISTED_CHANNELS, ASSISTANT_PLUGIN_VERSION, AGENTS_TAB_VERSION } from '../src/lib/docs/docsContent.js';
import { findPscgEntry, PSCG_CATEGORY } from '../src/lib/publicSurfaceClassification.js';

const read = (p) => fs.readFileSync(p, 'utf8');
const all = JSON.stringify(DOCS_PAGES);

test('DOC 1: tres páginas, cada una con su archivo y en la clasificación como pública indexable (2026-12-28)', () => {
  assert.deepEqual(DOCS_PAGES.map((p) => docsPath(p.slug)), ['/documentacion', '/documentacion/asistente-ia', '/documentacion/contratos-universales']);
  for (const [path, file] of [['/documentacion', 'index'], ['/documentacion/asistente-ia', 'asistente-ia'], ['/documentacion/contratos-universales', 'contratos-universales']]) {
    assert.ok(fs.existsSync(`src/pages/documentacion/${file}.jsx`), file);
    assert.equal(findPscgEntry(path).category, PSCG_CATEGORY.PUBLIC_INDEXABLE, path);
  }
  assert.match(read('src/components/docs/DocsPage.jsx'), /canonicalPath=\{docsPath\(page\.slug\)\}>/);
});

test('DOC 2: «Documentación» en el pie de página', () => {
  assert.match(read('src/components/Layout.jsx'), /<Link href="\/documentacion">Documentación<\/Link>/);
});

test('DOC 3: Asistente — orden conectar, escanear, fuentes, agentes, saldo, vista previa y chat, con etiquetas reales de la 1.18.7', () => {
  const p = DOCS_PAGES.find((x) => x.slug === 'asistente-ia');
  const t = JSON.stringify(p);
  assert.equal(ASSISTANT_PLUGIN_VERSION, '1.18.7');
  assert.equal(AGENTS_TAB_VERSION, '1.2.0');
  for (const s of ['/wordpress#descarga', 'Plugins › Añadir nuevo › Subir plugin', '«Conectar con Warp»', '«2 · Qué puede consultar»', '«Guardar selección»', '«Abrir vista previa en mi sitio»', '«4 · Activar chat»', '«Recargar saldo»', '«Guardar agentes»', '«Activar Consultor en este sitio»', 'Viene apagado', 'no se concede ningún permiso nuevo', '«Escanear ahora»', 'no gasta saldo', 'Pendiente de autorización', 'Pantallas que Warp puede leer', 'Máximo 12 pantallas', '«Usar alternativa»', 'Si usas Warp Rent, esto ya viene listo']) assert.ok(t.includes(s), s);
  assert.deepEqual(p.sections.map((s) => s.id).slice(1, 8), ['descargar-e-instalar', 'conectar', 'escanear', 'que-puede-consultar', 'agentes', 'saldo', 'vista-previa']);
});

test('DOC 4: Contratos — instalar, elegir módulo, crear, firmar y descargar PDF; Maquinaria a la venta (0.9.1)', () => {
  const p = DOCS_PAGES.find((x) => x.slug === 'contratos-universales');
  const t = JSON.stringify(p);
  for (const s of ['/contratos#descarga', '«Instalar módulo»', '«Nuevo contrato»', '«Guardar borrador»', '«Firmar y emitir»', '«Descargar PDF»', '«Nuevo contrato de maquinaria»', '«Registrar entrega»', '«Registrar devolución»']) assert.ok(t.includes(s), s);
  assert.ok(!p.sections.some((s) => s.id === 'equipos-eventos'), 'Equipos para eventos se retiró (2026-12-28)');
  assert.doesNotMatch(t, /Próximamente/);
  for (const id of ['maquinaria']) {
    const sec = p.sections.find((s) => s.id === id);
    assert.doesNotMatch(sec.title, /en prueba/);
    assert.match(sec.blocks[0].note, /independiente de la licencia de Vehículos/);
  }
  assert.doesNotMatch(t, /US\$20|99\.000/, 'el precio lo muestra la tarjeta del módulo');
});

test('DOC 5: otros sistemas (JS, PHP, Java…) piden instalación asistida por correo, teléfono o WhatsApp oficiales', () => {
  assert.deepEqual(ASSISTED_CHANNELS.map((c) => c.href.split(/[?:]/)[0]), ['mailto', 'tel', 'https']);
  assert.match(ASSISTED_CHANNELS[0].href, /^mailto:rifex\.contacto@gmail\.com\?subject=/);
  assert.equal(ASSISTED_CHANNELS[1].href, 'tel:+56961324873');
  assert.match(ASSISTED_CHANNELS[2].href, /^https:\/\/wa\.me\/56961324873\?text=/);
  for (const p of DOCS_PAGES) assert.ok(p.sections.some((s) => s.id === 'otros-sistemas'), p.slug || 'índice');
  assert.match(all, /JavaScript, Next\.js o React, PHP, Java/);
});

test('DOC 6: solo texto y enlaces internos válidos; menú y anterior/siguiente', () => {
  assert.doesNotMatch(all, /<img|\.png|\.jpg|\.svg/);
  const internal = [...all.matchAll(/"href":"(\/[^"#]*)/g)].map((m) => m[1]);
  for (const h of internal) {
    const f = h === '/documentacion' ? 'src/pages/documentacion/index.jsx' : `src/pages${h}.jsx`;
    assert.ok(fs.existsSync(f) || fs.existsSync(`src/pages${h}/index.jsx`) || fs.existsSync(`src/pages${h}.js`), `existe ${h}`);
  }
  assert.deepEqual(docsNavGroups().map((g) => g.title), ['Primeros pasos', 'Guías']);
  assert.equal(docsNeighbors('asistente-ia').prev.slug, '');
  assert.equal(docsNeighbors('asistente-ia').next.slug, 'contratos-universales');
});
