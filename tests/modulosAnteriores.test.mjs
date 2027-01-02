// tests/modulosAnteriores.test.mjs
// MÓDULOS ANTERIORES (2026-12-27): interruptor central, menús, sitemap,
// middleware, aviso y panel de cliente. Estado por defecto = ocultos; "all" =
// reversa exacta; lista parcial = solo esos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  LEGACY_MODULE_KEYS, parseVisibleModules, isModuleVisible, anyLegacyVisible, landingModule,
} from '../src/lib/moduleVisibility.js';
import { publicNavItems, accountMenuItems, homeAreaNavItems, footerSolutionLinks, defaultDescription } from '../src/lib/siteNav.js';
import { sitemapPaths, sitemapXml } from '../src/lib/sitemapRoutes.js';
import { legacyTools, readLegacyCounts, PRODUCTS } from '../src/lib/clientPanel.js';

const read = (p) => fs.readFileSync(p, 'utf8');
const hrefs = (items) => items.map((it) => it.href);

test('INTERRUPTOR 1: sin variable, los cinco módulos quedan ocultos', () => {
  assert.deepEqual([...LEGACY_MODULE_KEYS], ['rifas', 'campanas', 'eventos', 'inscripciones', 'medidor-qr']);
  assert.equal(parseVisibleModules(undefined).size, 0);
  assert.equal(parseVisibleModules('').size, 0);
  for (const k of LEGACY_MODULE_KEYS) assert.equal(isModuleVisible(k, ''), false, k);
  assert.equal(anyLegacyVisible(''), false);
  // Productos sin módulo siempre visibles.
  assert.equal(isModuleVisible(null, ''), true);
  assert.equal(isModuleVisible('warp-rent', ''), true);
});

test('INTERRUPTOR 2: "all" y listas parciales; claves desconocidas se ignoran', () => {
  assert.equal(parseVisibleModules('all').size, 5);
  assert.equal(parseVisibleModules(' ALL ').size, 5);
  assert.deepEqual([...parseVisibleModules('eventos, campanas,foo')], ['eventos', 'campanas']);
  assert.equal(isModuleVisible('eventos', 'eventos'), true);
  assert.equal(isModuleVisible('rifas', 'eventos'), false);
});

test('MENÚ 1: oculto — sin módulos anteriores; con productos actuales', () => {
  // NUEVA ETAPA (2026-12-28): menú de Doris en todas las páginas, también la portada.
  const MAIN = ['/', '/temas', '/plugins', '/hosting', '/integraciones', '/documentacion', '/soporte'];
  assert.deepEqual(publicNavItems('').map((i) => i.label), ['Inicio', 'Temas', 'Plugins', 'Hosting', 'Integraciones', 'Documentación', 'Soporte']);
  assert.deepEqual(hrefs(publicNavItems('')), MAIN);
  assert.deepEqual(hrefs(homeAreaNavItems('')), MAIN);
  // 2026-12-28: sin /panel/bancos ni /perfil en el menú con los módulos anteriores ocultos.
  assert.deepEqual(hrefs(accountMenuItems('')), ['/mi-cuenta']);
  const foot = footerSolutionLinks({ user: true, raw: '' });
  assert.deepEqual(hrefs(foot), ['/temas', '/plugins', '/integraciones', '/hosting', '/warp-conversacional', '/planes']);
  assert.equal(foot.at(-1).label, 'Precios');
  assert.match(defaultDescription(''), /De tu idea a la realidad/);
  for (const p of MAIN) {
    const f = p === '/' ? 'src/pages/index.js' : p === '/documentacion' ? 'src/pages/documentacion/index.jsx' : `src/pages${p}.jsx`;
    assert.ok(fs.existsSync(f), `falta ${f}`);
  }
});

test('MENÚ 2: "all" = menú anterior exacto', () => {
  assert.deepEqual(publicNavItems('all').map((i) => i.label), ['Eventos', 'Campañas', 'Inscripciones', 'Medidor QR', 'Asistente de IA']);
  assert.deepEqual(hrefs(accountMenuItems('all')), ['/mis-iniciativas', '/difusion', '/panel/bancos', '/perfil']);
  assert.deepEqual(hrefs(homeAreaNavItems('all')), ['/#recaudacion', '/#inteligencia', '/#asistente', '/#integraciones']);
  assert.deepEqual(hrefs(footerSolutionLinks({ user: false, raw: 'all' })), ['/eventos', '/campanas', '/inscripciones', '/medidor-qr', '/warp-conversacional', '/wordpress', '/planes']);
  assert.ok(hrefs(footerSolutionLinks({ user: true, raw: 'all' })).includes('/soluciones/rifas'));
  assert.equal(footerSolutionLinks({ raw: 'all' }).at(-1).label, 'Comisión');
  assert.match(defaultDescription('all'), /Crea eventos/);
});

test('MENÚ 3: lista parcial muestra solo ese módulo y conserva Mis iniciativas', () => {
  assert.deepEqual(hrefs(publicNavItems('eventos')), ['/eventos', '/warp-rent', '/contratos', '/warp-conversacional', '/wordpress']);
  assert.deepEqual(hrefs(accountMenuItems('eventos')), ['/mi-cuenta', '/mis-iniciativas', '/difusion', '/panel/bancos', '/perfil']);
  assert.deepEqual(hrefs(homeAreaNavItems('medidor-qr')), ['/#inteligencia', '/#asistente', '/#integraciones']);
});

test('MENÚ 4: Layout usa siteNav y no tiene listas propias', () => {
  const layout = read('src/components/Layout.jsx');
  for (const fn of ['publicNavItems()', 'accountMenuItems()', 'homeAreaNavItems()', 'footerSolutionLinks({ user: !!user })', 'defaultDescription()']) {
    assert.ok(layout.includes(fn), fn);
  }
  assert.doesNotMatch(layout, /href="\/(eventos|campanas|inscripciones|medidor-qr|mis-iniciativas)"/);
});

test('SITEMAP 1: oculto sin landings ni políticas de módulos; "all" igual al archivo anterior', () => {
  const hidden = sitemapPaths('');
  for (const p of ['/eventos', '/campanas', '/inscripciones', '/medidor-qr', '/politica-eventos', '/politica-campanas']) assert.ok(!hidden.includes(p), p);
  for (const p of ['/', '/warp-conversacional', '/wordpress', '/planes', '/contacto']) assert.ok(hidden.includes(p), p);
  // 21 rutas de antes + /temas, /plugins, /integraciones, /hosting y /warp-rent, más /contratos,
  // 3 páginas de documentación y los 18 pasos de la guía Warp Rent (2026-12-28), y 6 páginas de referencia (2026-12-29),
  // las 2 guías de Warp Tickets (CIERRE 2026, 2026-12-31) la página /warp-tickets (2027-01-01) y la página /warp-delivery (próximamente, 2027-01-01).
  assert.equal(sitemapPaths('all').length, 59);
  for (const p of ['/temas', '/plugins', '/integraciones', '/hosting']) assert.ok(hidden.includes(p), p);
  assert.match(sitemapXml(''), /^<\?xml version="1\.0" encoding="UTF-8"\?>\n<urlset/);
  assert.ok(!fs.existsSync('public/sitemap.xml'), 'el archivo estático ganaría a la página');
  assert.match(read('src/pages/sitemap.xml.js'), /sitemapXml\(process\.env\.NEXT_PUBLIC_RIFEX_VISIBLE_MODULES\)/);
});

const matcherHas = (mw, p) => mw.slice(mw.indexOf('matcher')).includes(`'${p}'`);

test('MIDDLEWARE 1: solo landings exactas; las páginas de cada ítem no se tocan', () => {
  assert.equal(landingModule('/eventos'), 'eventos');
  assert.equal(landingModule('/eventos/'), 'eventos');
  assert.equal(landingModule('/soluciones/eventos'), 'eventos');
  assert.equal(landingModule('/campanas'), 'campanas');
  assert.equal(landingModule('/soluciones/rifas'), 'rifas');
  for (const p of ['/eventos/mi-evento', '/colectas/x', '/c/tok', '/i/tok', '/inscripcion/x', '/m/slug', '/rifas/x', '/panel/eventos', '/crear-evento', '/api/events']) {
    assert.equal(landingModule(p), null, p);
  }
  const mw = read('src/middleware.js');
  assert.match(mw, /url\.pathname = '\/mi-cuenta';\n\s*return NextResponse\.redirect\(url, 307\);/);
  // Rifex 2027 (2026-12-28): las landings ocultas y sus páginas asociadas redirigen a la portada.
  assert.match(mw, /url\.pathname = '\/';\n\s*url\.search = '';\n\s*return NextResponse\.redirect\(url, 307\);/);
  for (const p of ['/politica-eventos', '/politica-campanas', '/terminos-rifas', '/reglas-iniciativas-premio', '/cumplimiento', '/difusion', '/modulo-retirado']) {
    assert.ok(matcherHas(mw, p), p);
  }
  const matcher = mw.slice(mw.indexOf('matcher'));
  assert.doesNotMatch(matcher, /:path|\(\.\*\)|\/api/);
});

test('AVISO 1: /modulo-retirado es noindex, sin 500 con clave desconocida, y enlaza a Mi cuenta', () => {
  const src = read('src/pages/modulo-retirado.jsx');
  assert.match(src, /LEGACY_MODULES\[query\.modulo\] \? query\.modulo : null/);
  assert.match(src, /X-Robots-Tag', 'noindex, nofollow'/);
  assert.match(src, /href="\/mi-cuenta"/);
  assert.match(read('public/robots.txt'), /Disallow: \/modulo-retirado/);
});

test('PANEL 1: herramientas anteriores solo con datos; error de lectura no quita el acceso', () => {
  assert.deepEqual(legacyTools({}), []);
  assert.deepEqual(legacyTools({ rifas: 0, eventos: 0 }), []);
  assert.deepEqual(legacyTools({ eventos: 3, campanas: null, rifas: 0 }).map((t) => [t.key, t.href]), [['campanas', '/crear-colecta'], ['eventos', '/panel/eventos']]);
});

test('PANEL 2: conteos filtrados por el id del usuario; sin cliente → null', async () => {
  const calls = [];
  const fake = {
    from(table) {
      const q = { table, filters: [] };
      const chain = {
        select: () => chain,
        eq: (col, val) => { q.filters.push([col, val]); calls.push(q); return Promise.resolve({ count: table === 'events' ? 2 : 0, error: null }); },
      };
      return chain;
    },
  };
  const counts = await readLegacyCounts(fake, { id: 'u1', email: 'X@Y.cl' });
  assert.deepEqual(counts, { rifas: 0, campanas: 0, eventos: 2, inscripciones: 0, 'medidor-qr': 0 });
  for (const c of calls) assert.ok(c.filters.every(([col, v]) => (col === 'creator_email' ? v === 'x@y.cl' : v === 'u1')), c.table);
  assert.deepEqual(await readLegacyCounts(null, { id: 'u1' }), { rifas: null, campanas: null, eventos: null, inscripciones: null, 'medidor-qr': null });
});

test('PANEL 3: productos con enlaces a páginas existentes; /mi-cuenta privado', () => {
  for (const p of PRODUCTS) for (const l of p.links) {
    const route = l.href.split('#')[0];
    const file = ['.jsx', '.js', '/index.jsx', '/index.js'].map((e) => `src/pages${route}${e}`).find((f) => fs.existsSync(f));
    assert.ok(file, l.href);
  }
  const src = read('src/pages/mi-cuenta.jsx');
  assert.match(src, /destination: '\/login\?next=\/mi-cuenta'/);
  assert.match(src, /noindex noarchive/);
  assert.match(read('public/robots.txt'), /Disallow: \/mi-cuenta/);
});

test('PORTADA 1: ítems de módulos anteriores marcados y filtrados', () => {
  const home = read('src/pages/index.js');
  for (const m of ['campanas', 'eventos', 'inscripciones', 'medidor-qr']) assert.match(home, new RegExp(`module: '${m}'`));
  assert.match(home, /\.filter\(\(a\) => a\.items\.length > 0\)/);
});

test('PLANES 1: sin Eventos ni Campañas muestra precios de los productos actuales', () => {
  const src = read('src/pages/planes.js');
  assert.match(src, /COMMISSION_PAGE_VISIBLE = isModuleVisible\('eventos'\) \|\| isModuleVisible\('campanas'\)/);
  assert.match(src, /if \(!COMMISSION_PAGE_VISIBLE\) return <Precios \/>;/);
});
