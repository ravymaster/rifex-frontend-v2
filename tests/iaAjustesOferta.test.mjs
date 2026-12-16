// 2026-12-16: /ia sin chats que tapen botones (un panel a la vez, ambos a la
// derecha, botón flotante bajo el panel) y oferta vigente en portada y /panel/warp.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ASSISTANT_STYLE_OVERRIDES } from '../src/lib/warp/assistantGlobal.js';

const read = (p) => fs.readFileSync(p, 'utf8');

test('AJ 1: el botón flotante queda debajo del panel abierto (el paquete lo dibuja antes del panel)', () => {
  assert.match(ASSISTANT_STYLE_OVERRIDES, /\.warp-widget \{ z-index: 30;[^}]*display: flex; flex-direction: column-reverse; align-items: flex-end; pointer-events: none; \}/);
  assert.match(ASSISTANT_STYLE_OVERRIDES, /\.warp-widget > \.launcher, \.warp-widget > \.panel \{ pointer-events: auto; \}/, 'la caja vacía no tapa otros botones');
  const pkg = read('node_modules/@warp-ai/assistant/src/floatingWidget.js');
  assert.ok(pkg.indexOf('<button class="launcher"') < pkg.indexOf('<section class="panel'), 'en el paquete el botón va antes del panel');
  assert.ok(pkg.includes('<button class="minimize" type="button"'), 'el coordinador usa el botón Minimizar del propio widget');
});

test('AJ 2: Consultor abajo a la derecha, junto al general, con otro color; en móvil abierto su botón pasa a la izquierda', () => {
  const c = read('src/components/ia/ConsultorChat.js');
  assert.match(c, /position: 'bottom-right'/);
  assert.match(c, /primaryColor: CONSULTOR_COLOR/);
  assert.match(c, /\.warp-widget\.bottom-right \{ right: 80px; \}/);
  assert.match(c, /@media \(max-width: 520px\)[\s\S]*\.warp-widget:has\(\.panel\.open\) \{ align-items: flex-start; \}/);
  assert.match(c, /adopt\(host, \[ASSISTANT_STYLE_OVERRIDES, CONSULTOR_STYLE_OVERRIDES\]\)/);
});

test('AJ 3: /ia mantiene un solo chat abierto y deja las tarjetas fuera de la zona de los chats', () => {
  const page = read('src/pages/ia/index.jsx');
  assert.match(page, /useEffect\(\(\) => startPanelCoordinator\(\), \[\]\)/);
  assert.match(page, /className=\{styles\.agentList\}/);
  const css = read('src/styles/warpConversacional.module.css');
  assert.match(css, /\.agentList \{ display: grid; gap: 18px; max-width: 440px; margin: 0 auto; \}/);
  assert.match(css, /@media \(min-width: 860px\) \{\n  \.agentList \{ margin: 0; \}/);
  const c = read('src/components/ia/ConsultorChat.js');
  assert.match(c, /querySelector\('button\.minimize'\)\?\.click\(\)/, 'minimiza (no destruye): la conversación se conserva');
  assert.doesNotMatch(c, /\.destroy\(\)[\s\S]*startPanelCoordinator|clearConversation|newConversation/);
});

test('AJ 4: portada y /panel/warp con la oferta vigente, sin «piloto», enlazando a /warp-conversacional', () => {
  const home = read('src/pages/index.js');
  const panel = read('src/pages/panel/warp.jsx');
  for (const s of [home, panel]) {
    assert.doesNotMatch(s.split('\n').filter((l) => !l.trimStart().startsWith('//')).join('\n'), /[Pp]iloto|79[.\s]?990|mensualidad/);
    assert.match(s, /\$29\.990 CLP en un pago único/);
    assert.match(s, /saldo prepago/);
  }
  assert.match(home, /\{ label: 'Ver el asistente', href: '\/warp-conversacional', primary: true \}/);
  assert.match(home, /\{ label: 'Ver cómo instalarlo', href: '\/warp-conversacional#solicitar' \}/);
  assert.match(panel, /<Link href="\/warp-conversacional#solicitar" className=\{styles\.btnInline\}>Ver cómo instalar el asistente<\/Link>/);
  assert.ok(read('src/pages/warp-conversacional.jsx').includes('id="solicitar"'), 'el ancla existe');
});
