// Datos oficiales de contacto público (2026-12-15): una sola fuente y ningún
// rastro del correo o del número anteriores en páginas públicas.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import * as C from '../src/lib/contactoOficial.js';
import { SOCIAL_LINKS } from '../src/lib/socialLinks.js';
import { WHATSAPP_URL } from '../src/lib/contactoAMedida.js';
import { readSupport } from '../src/lib/warp/rifexSupport.js';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const walk = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});

test('CONTACTO 1: valores oficiales y enlaces bien formados', () => {
  assert.equal(C.CONTACT_EMAIL, 'rifex.contacto@gmail.com');
  assert.equal(C.CONTACT_MAILTO, 'mailto:rifex.contacto@gmail.com');
  assert.equal(C.CONTACT_PHONE_DISPLAY, '+56 9 6132 4873');
  assert.equal(C.CONTACT_TEL, 'tel:+56961324873');
  assert.equal(C.WHATSAPP_URL_BASE, 'https://wa.me/56961324873');
  assert.equal(SOCIAL_LINKS.whatsapp, 'https://wa.me/56961324873');
  assert.match(WHATSAPP_URL, /^https:\/\/wa\.me\/56961324873\?text=/);
  assert.equal(readSupport().public_email, 'rifex.contacto@gmail.com');
});

test('CONTACTO 2: ninguna página ni componente público muestra el correo o el número anteriores', () => {
  const files = [...walk('src/pages'), ...walk('src/components'), ...walk('src/lib')]
    .filter((f) => /\.(js|jsx|mjs)$/.test(f));
  for (const f of files) {
    const s = readFileSync(f, 'utf8');
    assert.doesNotMatch(s, /contacto@rifex\.pro/, f);
    assert.doesNotMatch(s, /wa\.me\/56959904311/, f);
  }
});

test('CONTACTO 4: los formularios de /contacto y /reportar llegan al correo oficial', () => {
  for (const p of ['src/pages/api/contacto.js', 'src/pages/api/reportar.js']) {
    const s = read(p);
    assert.match(s, /import \{ CONTACT_EMAIL \} from '@\/lib\/contactoOficial';/, p);
    assert.match(s, /process\.env\.RIFEX_(CONTACT|REPORTS)_EMAIL \|\| CONTACT_EMAIL;/, p);
  }
});

test('CONTACTO 3: /contacto, pie y JSON-LD de la organización usan la fuente oficial', () => {
  const page = read('src/pages/contacto.js');
  assert.match(page, /href=\{CONTACT_MAILTO\}/);
  assert.match(page, /href=\{CONTACT_TEL\}/);
  assert.match(page, /href=\{WHATSAPP_URL_BASE\}/);
  const layout = read('src/components/Layout.jsx');
  assert.match(layout, /href=\{CONTACT_MAILTO\}/);
  assert.match(layout, /href=\{WHATSAPP_URL_BASE\}/);
  const home = read('src/pages/index.js');
  assert.match(home, /'@type': 'ContactPoint'/);
  assert.match(home, /email: CONTACT_EMAIL,/);
  assert.match(home, /telephone: CONTACT_PHONE_E164,/);
});
