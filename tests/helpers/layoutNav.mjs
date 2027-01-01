// tests/helpers/layoutNav.mjs
// 2026-12-27 — los menús de Layout ahora salen de src/lib/siteNav.js (según el
// interruptor central). Las pruebas históricas leían esas listas como texto
// dentro de Layout.jsx; este ayudante agrega a la fuente de Layout el mismo
// texto renderizado desde siteNav con `raw` (por defecto "all" = configuración
// de reversa, idéntica al menú anterior). El estado nuevo (oculto) se prueba
// en tests/modulosAnteriores.test.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { publicNavItems, accountMenuItems, homeAreaNavItems, footerSolutionLinks } from '../../src/lib/siteNav.js';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const item = (it) => `    { label: '${it.label}', href: '${it.href}' },`;

export function navText(raw = 'all') {
  const footer = footerSolutionLinks({ user: false, raw });
  const withUser = footerSolutionLinks({ user: true, raw });
  const sessionOnly = withUser.filter((it) => !footer.some((f) => f.href === it.href));
  const links = withUser.map((it) => (sessionOnly.includes(it)
    ? `              {user && <Link href="${it.href}">${it.label}</Link>}`
    : `              <Link href="${it.href}">${it.label}</Link>`));
  return [
    '// --- renderizado desde src/lib/siteNav.js (tests/helpers/layoutNav.mjs) ---',
    `  const navItems = [\n${publicNavItems(raw).map(item).join('\n')}\n  ];`,
    `  const accountItems = [\n${accountMenuItems(raw).map(item).join('\n')}\n  ];`,
    `  const homeAreaItems = [\n${homeAreaNavItems(raw).map(item).join('\n')}\n  ];`,
    '  const shownNavItems = editorial ? homeAreaItems : navItems;',
    `      <footer className="rf-foot">\n              <span className="rf-foot__colTitle">Soluciones</span>\n${links.join('\n')}\n      </footer>`,
  ].join('\n');
}

export function layoutWithNav(raw = 'all') {
  // El texto renderizado va PRIMERO: las búsquedas de bloque (<footer>…</footer>) lo encuentran antes.
  return `${navText(raw)}\n${fs.readFileSync(path.join(ROOT, 'src/components/Layout.jsx'), 'utf8')}`;
}
