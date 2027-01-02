// 2026-12-16: /ia con un único botón «Hablar con el Asistente Rifex», una sola
// conversación (la del asistente general) por la entrada confirmada por el
// Notebook (/api/warp/chat sin cabecera de agente = Conversacional), y oferta
// vigente en portada y /panel/warp.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ASSISTANT_OPEN_EVENT, requestAssistantOpen, listenForOpen, ASSISTANT_ENDPOINTS, ASSISTANT_STYLE_OVERRIDES } from '../src/lib/warp/assistantGlobal.js';

const read = (p) => fs.readFileSync(p, 'utf8');

test('UNI 1: /ia tiene un solo botón, «Hablar con el Asistente Rifex», que abre el asistente general', () => {
  const page = read('src/pages/ia/index.jsx');
  assert.match(page, /export const IA_BUTTON_LABEL = 'Hablar con el Asistente Rifex';/);
  assert.equal((page.match(/<button /g) || []).length, 1, 'un único botón');
  assert.match(page, /onClick=\{onOpen\}>\{IA_BUTTON_LABEL\}<\/button>/);
  assert.match(page, /const ok = requestAssistantOpen\(\);/);
  assert.match(page, /export const IA_ENTRY_AGENT = 'conversacional';/);
  assert.doesNotMatch(page, /requestAssistantPrefill|Conversar con|Consultor[^a-z]*<|agentList/);
});

test('UNI 2: una sola conversación — el botón abre el MISMO widget global (misma ruta /api/warp/chat; el agente lo elige el servidor)', () => {
  const comp = read('src/components/warp/WarpAssistantGlobal.jsx');
  assert.match(comp, /stopOpen = listenForOpen\(window, \{ widget,/);
  assert.match(comp, /if \(stopOpen\) stopOpen\(\);/);
  assert.equal(ASSISTANT_ENDPOINTS.chat, '/api/warp/chat');
  assert.doesNotMatch(read('src/pages/api/warp/chat/index.js'), /gate:/);
  assert.doesNotMatch(read('src/pages/ia/index.jsx'), /x-warp-agent|auto/i, 'el navegador no elige agente');
});

test('UNI 3: la orden de apertura no escribe ni envía nada; sin asistente montado devuelve false', () => {
  const target = new EventTarget();
  assert.equal(requestAssistantOpen(target), false);
  let opened = 0;
  const stop = listenForOpen(target, { widget: { open: () => { opened += 1; } } });
  assert.equal(requestAssistantOpen(target), true);
  assert.equal(opened, 1);
  stop();
  assert.equal(requestAssistantOpen(target), false);
  assert.equal(ASSISTANT_OPEN_EVENT, 'rifex:warp-assistant-open');
  assert.doesNotMatch(read('src/lib/warp/assistantGlobal.js').match(/export function listenForOpen[\s\S]*?\n\}/)[0], /setDraftText|send\(/);
});

test('UNI 4: portada y /panel/warp con la oferta vigente, sin «piloto», enlazando a /warp-conversacional', () => {
  const home = read('src/pages/index.js');
  const panel = read('src/pages/panel/warp.jsx');
  for (const s of [home, panel]) {
    assert.doesNotMatch(s.split('\n').filter((l) => !l.trimStart().startsWith('//')).join('\n'), /[Pp]iloto|79[.\s]?990|mensualidad/);
    assert.match(s, /desde \$150\.000 CLP para sitios básicos/); // precios 2027-01-01
    assert.match(s, /saldo prepago/);
  }
  assert.match(home, /status: 'Plugin gratis · IA prepago'/);
  assert.match(home, /\{ label: 'Ver el asistente', href: '\/warp-conversacional', primary: true \}/);
  assert.match(home, /\{ label: 'Ver cómo instalarlo', href: '\/warp-conversacional#solicitar' \}/);
  assert.match(panel, /<Link href="\/warp-conversacional#solicitar" className=\{styles\.btnInline\}>Ver cómo instalar el asistente<\/Link>/);
  assert.ok(read('src/pages/warp-conversacional.jsx').includes('id="solicitar"'), 'el ancla existe');
});

test('UNI 5: el botón flotante queda debajo del panel abierto y la caja vacía del widget no recibe clics', () => {
  assert.match(ASSISTANT_STYLE_OVERRIDES, /\.warp-widget \{ z-index: 30;[^}]*display: flex; flex-direction: column-reverse; align-items: flex-end; pointer-events: none; \}/);
  assert.match(ASSISTANT_STYLE_OVERRIDES, /\.warp-widget > \.launcher, \.warp-widget > \.panel \{ pointer-events: auto; \}/);
  const pkg = read('node_modules/@warp-ai/assistant/src/floatingWidget.js');
  assert.ok(pkg.indexOf('<button class="launcher"') < pkg.indexOf('<section class="panel'), 'en el paquete el botón va antes del panel');
});
