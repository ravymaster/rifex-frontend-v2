import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalizeLicenses, fetchLicensing } from '../src/lib/warpLicensingPanel.js';

const NOW = new Date('2026-12-25T12:00:00Z');

test('LIC 1: normaliza instalaciones con módulos anidados y descarta datos personales', () => {
  const rows = normalizeLicenses({ installations: [
    { id: 'inst_1', origin: 'https://demo.test', email: 'x@y.z', createdAt: '2026-12-01T00:00:00Z', licenses: [
      { module: 'warp-rent', status: 'active', paidUntil: '2027-12-25T00:00:00Z' },
      { module: 'arriendo-vehiculos', status: 'trial', trialEndsAt: '2026-12-20T00:00:00Z' },
    ] },
  ] }, NOW);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].status, 'active');
  assert.equal(rows[0].module_label, 'Warp Rent (tema)');
  assert.equal(rows[1].status, 'expired');
  assert.doesNotMatch(JSON.stringify(rows), /x@y\.z|email/);
});

test('LIC 2: sin configuración no llama al motor; el token solo va en la cabecera del servidor', async () => {
  assert.deepEqual(await fetchLicensing({ env: {}, fetchImpl: () => { throw new Error('no'); } }), { ok: false, error: 'no_configurado' });
  let seen;
  const r = await fetchLicensing({ env: { WARP_BILLING_API_URL: 'https://motor.test/', WARP_BILLING_READ_TOKEN: 'tok' }, now: NOW,
    fetchImpl: async (url, opts) => { seen = { url, opts }; return { ok: true, json: async () => ({ licenses: [{ siteUrl: 'a.test', product: 'warp-rent', paidUntil: '2026-01-01' }] }) }; } });
  assert.equal(seen.url, 'https://motor.test/api/v1/admin/licensing');
  assert.equal(seen.opts.headers.Authorization, 'Bearer tok');
  assert.equal(r.rows[0].site_url, 'https://a.test');
  assert.equal(r.rows[0].status, 'expired');
  assert.doesNotMatch(JSON.stringify(r), /tok/);
});

test('LIC 3: la página admin no lee variables del motor ni el token', () => {
  const page = readFileSync('src/pages/admin/temas.jsx', 'utf8');
  assert.doesNotMatch(page, /WARP_BILLING|process\.env/);
  assert.match(page, /\/api\/admin\/temas\/licencias/);
  assert.match(readFileSync('src/pages/api/admin/temas/licencias.js', 'utf8'), /resolveAdmin/);
});
