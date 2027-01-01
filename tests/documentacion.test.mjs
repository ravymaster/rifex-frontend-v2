// /documentacion (2026-12-16): guías públicas, solo texto y enlaces.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CONTRATOS_MODULOS } from '../src/lib/contratosModulos.js';
import fs from 'node:fs';
import { DOCS_PAGES, docsPath, docsNeighbors, docsNavGroups, ASSISTED_CHANNELS, ASSISTANT_PLUGIN_VERSION, AGENTS_TAB_VERSION } from '../src/lib/docs/docsContent.js';
import { findPscgEntry, PSCG_CATEGORY } from '../src/lib/publicSurfaceClassification.js';

const read = (p) => fs.readFileSync(p, 'utf8');
const all = JSON.stringify(DOCS_PAGES);

const REF = ['maquinaria', 'imagenes-y-fotos', 'importar-csv', 'licencias', 'solucion-de-problemas', 'hazlo-con-tu-ia'];

const WT = ['warp-tickets', 'warp-tickets-pro'];

test('DOC 1: once páginas (3 guías + 6 de referencia + 2 de Warp Tickets, 2026-12-31), cada una con su archivo y pública indexable', () => {
  assert.deepEqual(DOCS_PAGES.map((p) => docsPath(p.slug)), ['/documentacion', '/documentacion/asistente-ia', '/documentacion/contratos-universales', ...REF.map((s) => `/documentacion/${s}`), ...WT.map((s) => `/documentacion/${s}`)]);
  for (const [path, file] of [['/documentacion', 'index'], ['/documentacion/asistente-ia', 'asistente-ia'], ['/documentacion/contratos-universales', 'contratos-universales'], ...[...REF, ...WT].map((s) => [`/documentacion/${s}`, s])]) {
    assert.ok(fs.existsSync(`src/pages/documentacion/${file}.jsx`), file);
    assert.equal(findPscgEntry(path).category, PSCG_CATEGORY.PUBLIC_INDEXABLE, path);
  }
  assert.match(read('src/components/docs/DocsPage.jsx'), /canonicalPath=\{docsPath\(page\.slug\)\}>/);
});

test('DOC 2: «Documentación» en el pie de página', () => {
  assert.match(read('src/components/Layout.jsx'), /<Link href="\/documentacion">Documentación<\/Link>/);
});

test('DOC 3: Asistente — orden conectar, escanear, fuentes, agentes, saldo, vista previa y chat, con etiquetas reales de la 1.18.8', () => {
  const p = DOCS_PAGES.find((x) => x.slug === 'asistente-ia');
  const t = JSON.stringify(p);
  assert.equal(ASSISTANT_PLUGIN_VERSION, '1.18.8');
  assert.equal(AGENTS_TAB_VERSION, '1.2.0');
  for (const s of ['/wordpress#descarga', 'Plugins › Añadir nuevo › Subir plugin', '«Conectar con Warp»', '«2 · Qué puede consultar»', '«Guardar selección»', '«Abrir vista previa en mi sitio»', '«4 · Activar chat»', '«Recargar saldo»', '«Guardar agentes»', '«Activar Consultor en este sitio»', 'Viene apagado', 'no se concede ningún permiso nuevo', '«Escanear ahora»', 'no gasta saldo', 'Pendiente de autorización', 'Pantallas que Warp puede leer', 'Máximo 12 pantallas', '«Usar alternativa»', 'Si usas Warp Rent, esto ya viene listo']) assert.ok(t.includes(s), s);
  assert.deepEqual(p.sections.map((s) => s.id).slice(1, 8), ['descargar-e-instalar', 'conectar', 'escanear', 'que-puede-consultar', 'agentes', 'saldo', 'vista-previa']);
});

test('DOC 4: Contratos 0.9.2 — instalar, elegir módulo, crear, firmar y descargar PDF; Maquinaria con sincronización e importes', () => {
  const p = DOCS_PAGES.find((x) => x.slug === 'contratos-universales');
  const t = JSON.stringify(p);
  for (const s of ['/contratos#descarga', '«Instalar módulo»', '«Nuevo contrato»', '«Guardar borrador»', '«Firmar y emitir»', '«Descargar PDF»', '«Nuevo contrato de maquinaria»', '«Registrar entrega»', '«Registrar devolución»', '«Sincronizar equipos ahora»', 'Saldo por pagar (total − pagado − abono)']) assert.ok(t.includes(s), s);
  assert.ok(!p.sections.some((s) => s.id === 'equipos-eventos'), 'Equipos para eventos se retiró (2026-12-28)');
  // Maquinaria según el interruptor central (DEV a la venta; PROD «Próximamente» hasta que el motor PROD venda su licencia).
  const sec = p.sections.find((s) => s.id === 'maquinaria');
  assert.doesNotMatch(sec.title, /en prueba/);
  if (CONTRATOS_MODULOS.alaVenta) {
    assert.doesNotMatch(t, /Próximamente/);
    assert.match(sec.blocks[0].note, /independiente de la licencia de Vehículos/);
  } else {
    assert.match(sec.blocks[0].note, /^Próximamente: todavía no se puede comprar/);
  }
  assert.doesNotMatch(t, /US\$20|99\.000/, 'el precio lo muestra la tarjeta del módulo');
});

test('DOC 5: otros sistemas (JS, PHP, Java…) piden instalación asistida por correo, teléfono o WhatsApp oficiales', () => {
  assert.deepEqual(ASSISTED_CHANNELS.map((c) => c.href.split(/[?:]/)[0]), ['mailto', 'tel', 'https']);
  assert.match(ASSISTED_CHANNELS[0].href, /^mailto:rifex\.contacto@gmail\.com\?subject=/);
  assert.equal(ASSISTED_CHANNELS[1].href, 'tel:+56961324873');
  assert.match(ASSISTED_CHANNELS[2].href, /^https:\/\/wa\.me\/56961324873\?text=/);
  // Warp Tickets solo funciona sobre WordPress con WooCommerce: no ofrece instalación en otros sistemas.
  for (const p of DOCS_PAGES.filter((x) => x.group !== 'Warp Tickets')) assert.ok(p.sections.some((s) => s.id === 'otros-sistemas'), p.slug || 'índice');
  assert.match(all, /JavaScript, Next\.js o React, PHP, Java/);
});

test('DOC 6: solo texto y enlaces internos válidos; menú y anterior/siguiente', () => {
  assert.doesNotMatch(all, /<img|"src":|\.svg/);
  const internal = [...all.matchAll(/"href":"(\/[^"#]*)/g)].map((m) => m[1]);
  for (const h of internal) {
    if (h.startsWith('/descargas/')) { assert.ok(fs.existsSync(`public${h}`), `existe public${h}`); continue; }
    const f = h === '/documentacion' ? 'src/pages/documentacion/index.jsx' : `src/pages${h}.jsx`;
    assert.ok(fs.existsSync(f) || fs.existsSync(`src/pages${h}/index.jsx`) || fs.existsSync(`src/pages${h}.js`), `existe ${h}`);
  }
  assert.deepEqual(docsNavGroups().map((g) => g.title), ['Primeros pasos', 'Guías', 'Referencia', 'Warp Tickets']);
  assert.equal(docsNeighbors('asistente-ia').prev.slug, '');
  assert.equal(docsNeighbors('asistente-ia').next.slug, 'contratos-universales');
});

test('DOC 7: referencia 2026-12-29 — contrastada con versiones vigentes, sin funciones futuras ni datos internos', async () => {
  const { REFERENCE_PAGES, REFERENCE_VERSIONS, PROMPTS_DOWNLOAD } = await import('../src/lib/docs/docsReferencia.js');
  assert.deepEqual({ ...REFERENCE_VERSIONS }, { theme: '0.2.17', core: '0.2.19', contracts: '0.9.2', assistant: '1.18.8' });
  const t = JSON.stringify(REFERENCE_PAGES);
  // Hechos probados en la demo y en el código del core 0.2.19.
  for (const s of ['Modalidad de cobro', 'día, hora, jornada o fijo', 'Warp Rent › Importar artículos', 'Tenemos grandes proyectos por anunciar', 'Omitir recorte', '1920 × 800', '400 KB', '512 × 512', 'EXC-001', '«Sincronizar equipos ahora»', 'Corregir: preparar nueva versión', 'Ajustes › Licencias Warp']) assert.ok(t.includes(s), s);
  // Lo no probado se dice; nada de «paquete de sitio» ni importador ZIP como disponible.
  assert.match(t, /no se probó/);
  assert.doesNotMatch(t, /importador maestro|paquete de sitio|sube un ZIP/i);
  assert.match(t, /no existe hoy/);
  // Sin datos ni documentos internos.
  assert.doesNotMatch(t, /@gmail|ProMaq|hostingersite|CREDENCIALES|PRIVADO|sandbox/i);
  // Prompts descargables.
  const txt = fs.readFileSync(`public${PROMPTS_DOWNLOAD.href}`, 'utf8');
  assert.match(txt, /LO QUE UNA IA NUNCA HACE SOLA/);
  assert.doesNotMatch(txt, /@gmail|hostingersite|ProMaq|sandbox/i);
});

test('DOC 8: Warp Tickets (2027-01-01) — probado, gratis descargable en /warp-tickets, Pro sin descarga, sin precios inventados ni datos internos', async () => {
  const { WARP_TICKETS_PAGES, WARP_TICKETS_VERSIONS } = await import('../src/lib/docs/docsWarpTickets.js');
  assert.deepEqual({ ...WARP_TICKETS_VERSIONS }, { free: '1.1.1', pro: '1.0.0' });
  const t = JSON.stringify(WARP_TICKETS_PAGES);
  for (const s of ['Pro todavía no se descarga desde Rifex', '/warp-tickets#descarga', 'sin comisión', 'WT-7K2M-QX9P', 'Esta entrada ya fue usada', 'solo lectura', 'Ajustes › Licencias Warp', 'Todas las funciones', 'Reemplazar el actual con el subido']) assert.ok(t.includes(s) || t.includes(s.replace('sin comisión', 'no cobra comisión')), s);
  assert.doesNotMatch(t, /\$\s?\d|US\$|CLP|descarga gratis|descárgalo/i);
  assert.doesNotMatch(t, /@gmail|hostingersite|CREDENCIALES|PRIVADO|sandbox|Teatro Doris/i);
  for (const p of WARP_TICKETS_PAGES) assert.equal(p.group, 'Warp Tickets');
});
