// tests/warpIaInstallations.test.mjs
// /ia — sección «Instalaciones»: Warp decide la conexión; Rifex solo la muestra
// y nunca infiere actividad por siteId, saldo o consumo. Sin red.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (p) => fs.readFileSync(p, 'utf8');
const { fetchWarpIaView } = await import('../src/lib/warpIaPanel.js');
const {
  normalizeInstallation, groupInstallations, installationCounters, activeCounterText, DEMO_INSTALLATIONS_SITES, CONNECTION_GROUPS,
} = await import('../src/lib/warpIaInstallations.js');

const ENV = { WARP_BILLING_API_URL: 'https://warp.invalid', WARP_BILLING_READ_TOKEN: 'lectura' };
// Forma real de hoy: sitios con saldo y consumo, sin `installation`.
const SITE_HOY = { siteId: 'site_rifex_dev', name: 'Rifex DEV', billingEnabled: true, balanceClp: 5000, monthConsumptionClp: 548, dayConsumptionClp: 12, estado: 'ok', providers: ['paypal'] };

test('INST 1: con la API de hoy (sin installation) todo queda «No disponible»; no se infiere por siteId, saldo ni consumo', async () => {
  const calls = [];
  const r = await fetchWarpIaView('instalaciones', {
    env: ENV,
    fetchImpl: async (url, init) => { calls.push({ url, init }); return new Response(JSON.stringify({ ok: true, sites: [SITE_HOY] })); },
  });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, 'https://warp.invalid/api/v1/admin/billing/sites');
  assert.equal(calls[0].init.method, 'GET');
  assert.equal(r.available, true);
  assert.deepEqual(r.items[0], { site_id: 'site_rifex_dev', site_name: 'Rifex DEV', domain: null, last_signal_at: null, connection: null, chat_enabled: null });
  assert.equal(r.meta.counters.active, null, 'no es 0 ni 1: no disponible');
  assert.equal(r.meta.counters.active_with_chat, null);
  assert.equal(groupInstallations(r.items).unknown.length, 1);
});

test('INST 2: solo acepta los tres estados del contrato; valores raros quedan sin dato', () => {
  assert.deepEqual(CONNECTION_GROUPS.map((g) => g.label), ['Conectada', 'Sin señal', 'Desconectada']);
  assert.equal(normalizeInstallation({ siteId: 'a', installation: { connection: 'activa' } }).connection, null);
  assert.equal(normalizeInstallation({ siteId: 'a', installation: { connection: 'conectada', chatEnabled: 'si' } }).chat_enabled, null);
  assert.equal(normalizeInstallation({ siteId: 'a', installation: { lastSignalAt: 'ayer' } }).last_signal_at, null);
  assert.equal(normalizeInstallation({ siteId: 'a', installation: { lastSignalAt: 1795000000000 } }).last_signal_at, 1795000000000);
});

test('INST 3: contadores — activas = conectadas informadas por Warp; con chat = conectadas con chat true', () => {
  const rows = DEMO_INSTALLATIONS_SITES.map(normalizeInstallation);
  const c = installationCounters(rows);
  assert.equal(c.active, 2);
  assert.equal(c.active_with_chat, 1);
  assert.equal(c.without_connection, 1);
  assert.equal(c.active_without_chat_data, 0);
  const g = groupInstallations(rows);
  assert.deepEqual([g.groups.conectada.length, g.groups.sin_senal.length, g.groups.desconectada.length, g.unknown.length], [2, 1, 1, 1]);
  // Conectadas sin dato de chat → el contador de chat no inventa un 0.
  const sinChat = installationCounters([normalizeInstallation({ siteId: 'x', installation: { connection: 'conectada' } })]);
  assert.deepEqual([sinChat.active, sinChat.active_with_chat], [1, null]);
});

test('INST 4: los datos ficticios están claramente marcados y separados de Warp', () => {
  for (const s of DEMO_INSTALLATIONS_SITES) {
    assert.match(s.siteId, /^demo_ficticio_/);
    assert.match(s.name, /^FICTICIO · /);
    assert.match(s.installation.domain, /\.example$/);
  }
  const page = read('src/pages/ia/index.jsx');
  assert.match(page, /DATOS FICTICIOS — demostración de la interfaz/);
  assert.match(page, /router\.query\.demo === '1'/);
  const lib = read('src/lib/warpIaPanel.js');
  assert.doesNotMatch(lib, /DEMO_INSTALLATIONS_SITES/, 'el servidor nunca mezcla datos ficticios con los de Warp');
  for (const label of ['Instalaciones activas', 'De ellas, con chat habilitado', 'Última señal recibida', 'Dominio']) assert.ok(page.includes(label), label);
  const inst = read('src/lib/warpIaInstallations.js');
  assert.doesNotMatch(inst, /balance|consumption|Consumption|Date\.now\(\)/, 'sin inferir por saldo, consumo ni antigüedad de la señal');
});

const viewWith = (sites) => fetchWarpIaView('instalaciones', {
  env: ENV,
  fetchImpl: async () => new Response(JSON.stringify({ ok: true, sites })),
});

test('INST 5: caso mixto (Warp informa algunos sitios y otros no) → «X activas confirmadas · Y sin datos»', async () => {
  const r = await viewWith([
    { ...SITE_HOY, siteId: 's1', installation: { connection: 'conectada', chatEnabled: true } },
    { ...SITE_HOY, siteId: 's2', installation: { connection: 'conectada', chatEnabled: false } },
    { ...SITE_HOY, siteId: 's3', installation: { connection: 'desconectada' } },
    { ...SITE_HOY, siteId: 's4' },
    { ...SITE_HOY, siteId: 's5', installation: { connection: 'activa' } },
  ]);
  assert.equal(r.meta.counters.active, 2);
  assert.equal(r.meta.counters.without_connection, 2);
  assert.equal(activeCounterText(r.meta.counters), '2 activas confirmadas · 2 sin datos');
  assert.equal(activeCounterText({ active: 1, without_connection: 3 }), '1 activa confirmada · 3 sin datos');
  assert.equal(activeCounterText({ active: 0, without_connection: 1 }), '0 activas confirmadas · 1 sin datos');
  // La demostración ficticia también es mixta (4 informados, 1 sin dato).
  assert.equal(activeCounterText(installationCounters(DEMO_INSTALLATIONS_SITES.map(normalizeInstallation))), '2 activas confirmadas · 1 sin datos');
  const page = read('src/pages/ia/index.jsx');
  assert.match(page, /text=\{activeCounterText\(c\)\}/);
});

test('INST 6: ningún sitio informa estado → «No disponible», nunca 0; todos informados → solo el número', async () => {
  const none = await viewWith([{ ...SITE_HOY, siteId: 'a' }, { ...SITE_HOY, siteId: 'b' }]);
  assert.equal(none.meta.counters.active, null);
  assert.equal(activeCounterText(none.meta.counters), null, 'la UI muestra «No disponible»');
  assert.equal(activeCounterText(installationCounters([])), null);
  const all = await viewWith([
    { ...SITE_HOY, siteId: 'a', installation: { connection: 'conectada' } },
    { ...SITE_HOY, siteId: 'b', installation: { connection: 'sin_senal' } },
  ]);
  assert.equal(activeCounterText(all.meta.counters), '1');
});
