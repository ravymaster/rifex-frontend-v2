// HOME RIFEX 2027 (2026-12-31): primera pantalla con foto y vitrina de productos.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const HOME = read('src/pages/index.js');
const CSS = read('src/styles/index.module.css');
const pageExists = (href) => {
  const p = href.split('#')[0];
  return ['.js', '.jsx'].some((e) => fs.existsSync(path.join(ROOT, `src/pages${p}${e}`)) || fs.existsSync(path.join(ROOT, `src/pages${p}/index${e}`)));
};

test('HOME 2027 1: la foto de Doris es el fondo de la primera pantalla y la maqueta JPG no se usa', () => {
  assert.match(HOME, /<Image src="\/images\/home\/01-hero-rifex\.webp" alt="" fill priority sizes="100vw"/);
  assert.doesNotMatch(HOME + CSS, /REFERENCIA-HERO/);
  assert.equal(fs.existsSync(path.join(ROOT, 'public/images/home/REFERENCIA-HERO.jpg')), false);
  assert.match(HOME, /<span className=\{styles\.titleDot\}>\.<\/span>/);
  assert.match(HOME, /Cuéntanos tu idea/);
});

test('HOME 2027 2: Warp Assistant va primero, destacado, y lleva a su página comercial', () => {
  const featured = HOME.slice(HOME.indexOf('export const FEATURED'), HOME.indexOf('export const PRODUCTS'));
  assert.match(featured, /name: 'Warp Assistant'/);
  assert.match(featured, /title: 'Incorpora inteligencia artificial a tu negocio\.'/);
  assert.match(featured, /image: '\/images\/home\/02-warp-assistant\.webp'/);
  assert.match(featured, /\{ label: 'Conocer Warp Assistant', href: '\/warp-conversacional', primary: true \}/);
  assert.ok(HOME.indexOf('<article className={styles.star}>') < HOME.indexOf('<div className={styles.pcGrid}>'));
});

test('HOME 2027 3: un producto por tarjeta, en orden; Próximamente sin enlace; imágenes y rutas existentes', () => {
  const block = HOME.slice(HOME.indexOf('export const PRODUCTS'), HOME.indexOf('const CARD_SIZES'));
  const names = [...block.matchAll(/\n    name: '([^']+)'/g)].map((m) => m[1]);
  assert.deepEqual(names, ['Warp Rent', 'Contratos Universales', 'Warp Tickets', 'Warp Delivery', 'Warp Agenda']);
  const items = block.split(/\n  \{\n/).slice(1);
  for (const it of items) {
    const img = it.match(/image: '([^']+)'/)[1];
    assert.ok(fs.existsSync(path.join(ROOT, 'public', img)), `falta ${img}`);
    const href = it.match(/href: '([^']+)'/);
    if (/soon: true/.test(it)) assert.equal(href, null, 'un producto Próximamente no enlaza');
    else assert.ok(href && pageExists(href[1]), `ruta inexistente en ${it.slice(0, 40)}`);
  }
  assert.match(block, /name: 'Warp Tickets',[\s\S]*?soon: true/);
  assert.match(HOME, /\{p\.soon && <span className=\{styles\.pcSoon\}>Próximamente<\/span>\}/);
});

test('HOME 2027 4: Warp Rent usa el collage y separa rubros disponibles de los futuros', () => {
  const rent = HOME.slice(HOME.indexOf("key: 'warp-rent'"), HOME.indexOf("key: 'contratos',\n    name"));
  assert.match(rent, /image: '\/images\/home\/03-warp-rent\.webp'/);
  const ready = [...rent.matchAll(/\{ name: '([^']+)', ready: true \}/g)].map((m) => m[1]);
  const soon = [...rent.matchAll(/\{ name: '([^']+)' \}/g)].map((m) => m[1]);
  assert.deepEqual(ready, ['Vehículos', 'Maquinaria']);
  assert.deepEqual(soon, ['Herramientas', 'Alojamientos', 'Eventos', 'Bodegas']);
});

test('HOME 2027 5: sin rifas, colectas ni eventos de Rifex en la vitrina; canonical y título se mantienen', () => {
  const vitrina = HOME.slice(HOME.indexOf('export const FEATURED'), HOME.indexOf('// Vista del asistente'));
  assert.doesNotMatch(vitrina, /[Rr]ifa|[Cc]olecta|crear-evento|\/eventos/);
  assert.match(HOME, /canonicalPath="\/"/);
  assert.match(HOME, /title="Rifex — Si lo puedes imaginar, lo podemos programar\."/);
});
