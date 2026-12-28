// NUEVA ETAPA (2026-12-28): catálogo, páginas de categoría, panel del cliente y slogan.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CATEGORIES, MAIN_NAV, SLOGAN } from '../src/lib/rifexCatalog.js';
import { PANEL_SECTIONS } from '../src/lib/clientPanel.js';
import { PSCG_REGISTRY } from '../src/lib/publicSurfaceClassification.js';

const pageOf = (href) => {
  const p = href.split('#')[0].replace(/\/$/, '');
  if (p === '' ) return 'src/pages/index.js';
  return [`src/pages${p}.jsx`, `src/pages${p}.js`, `src/pages${p}/index.jsx`, `src/pages${p}/index.js`].find((f) => fs.existsSync(f));
};

test('NUEVA 1: slogan textual de Rodrigo', () => {
  assert.equal(SLOGAN.title, 'Si lo puedes imaginar, lo podemos programar.');
  assert.equal(SLOGAN.lead, 'Temas, plugins, inteligencia artificial, automatización y módulos que puedes integrar directamente en tu propia web. Creamos soluciones digitales para transformar tus ideas en realidad.');
  assert.equal(SLOGAN.signature, 'Rifex — De tu idea a la realidad.');
});

test('NUEVA 2: categorías con página propia, PUBLIC_INDEXABLE, y todo enlace a una página que existe', () => {
  assert.deepEqual(CATEGORIES.map((c) => c.id), ['temas', 'plugins', 'integraciones', 'hosting']);
  for (const c of CATEGORIES) {
    assert.ok(fs.existsSync(`src/pages/${c.id}.jsx`), c.id);
    assert.equal(PSCG_REGISTRY.find((r) => r.path === c.href)?.category, 'PUBLIC_INDEXABLE', c.href);
    for (const it of c.items) for (const a of it.actions) assert.ok(pageOf(a.href), `${c.id}/${it.key}: ${a.href}`);
  }
  for (const n of MAIN_NAV) assert.ok(pageOf(n.href), n.href);
});

test('NUEVA 3: hosting sin convenios ni enlaces comerciales externos', () => {
  const h = CATEGORIES.find((c) => c.id === 'hosting');
  for (const it of h.items) for (const a of it.actions) assert.ok(a.href.startsWith('/'), a.href);
  assert.match(JSON.stringify(h), /Próximamente/);
});

test('NUEVA 4: panel del cliente con 6 secciones (sin «Conexiones de pago», 2026-12-28), en orden y con enlaces existentes', () => {
  assert.deepEqual(PANEL_SECTIONS.map((s) => s.title), ['Mis sitios', 'Mis licencias', 'Descargas', 'Saldo y recargas de IA', 'Integraciones', 'Soporte']);
  assert.ok(!JSON.stringify(PANEL_SECTIONS).includes('/panel/bancos'));
  for (const s of PANEL_SECTIONS) for (const l of s.links) assert.ok(pageOf(l.href), `${s.id}: ${l.href}`);
});

test('NUEVA 5: sin Rifas, Campañas, Eventos, Inscripciones ni Medidor QR en el catálogo nuevo', () => {
  const txt = JSON.stringify({ CATEGORIES, MAIN_NAV, PANEL_SECTIONS });
  assert.doesNotMatch(txt, /\b(Rifas?|Campañas?|Eventos?|Inscripci\w*|Medidor|iniciativas)\b/i);
});
