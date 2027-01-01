// /ia como entrada pública para elegir agente (Conversacional / Consultor) y
// panel de Warp IA movido a /admin/ia (2026-12-16).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  IA_AGENTS, IA_AGENT_KEYS, PUBLIC_CHAT_CAPABILITIES, resolveIaAgents, publicIaAgents, parseVisibilityUpdate,
} from '../src/lib/iaAgents.js';
import { createRifexConnector } from '../src/lib/warp/rifexConnector.js';
import { findPscgEntry, PSCG_CATEGORY } from '../src/lib/publicSurfaceClassification.js';

const read = (p) => fs.readFileSync(p, 'utf8');

test('IAP 1: lista cerrada — Conversacional visible por defecto; Consultor conectado (Notebook 2026-12-16) y oculto por defecto', () => {
  assert.deepEqual(IA_AGENT_KEYS, ['conversacional', 'consultor']);
  const [c, k] = IA_AGENTS;
  assert.equal(c.connected, true);
  assert.equal(c.defaultVisible, true);
  assert.equal(k.connected, true, 'Consultor conectado por X-Warp-Agent');
  assert.equal(k.defaultVisible, false);
});

test('IAP 2: visibilidad — filas guardadas mandan, claves desconocidas se ignoran, error = valores por defecto', () => {
  assert.deepEqual(publicIaAgents(null).map((a) => a.key), ['conversacional']);
  const rows = [{ agent_key: 'consultor', visible: true }, { agent_key: 'conversacional', visible: false }, { agent_key: 'otro', visible: true }];
  assert.deepEqual(publicIaAgents(rows).map((a) => a.key), ['consultor']);
  const both = publicIaAgents([{ agent_key: 'consultor', visible: true }]);
  assert.deepEqual(both.map((a) => [a.key, a.available]), [['conversacional', true], ['consultor', true]]);
  assert.deepEqual(Object.keys(both[0]).sort(), ['available', 'description', 'key', 'name', 'title'], 'el público no ve datos internos');
  assert.equal(resolveIaAgents([{ agent_key: 'consultor', visible: 'si' }])[1].visible, false, 'solo booleanos');
});

test('IAP 3: el cambio de visibilidad acepta solo { agent, visible } con valores válidos', () => {
  assert.deepEqual(parseVisibilityUpdate({ agent: 'consultor', visible: true }), { ok: true, agent: 'consultor', visible: true });
  for (const bad of [null, [], {}, { agent: 'consultor' }, { agent: 'x', visible: true }, { agent: 'consultor', visible: 'true' }, { agent: 'consultor', visible: true, extra: 1 }]) {
    assert.equal(parseVisibilityUpdate(bad).ok, false, JSON.stringify(bad));
  }
});

test('IAP 4: el chat público solo tiene capacidades públicas de navegación, ayuda y catálogo', () => {
  const caps = createRifexConnector().getManifest().capabilities;
  assert.deepEqual(caps.map((c) => c.id).sort(), [...PUBLIC_CHAT_CAPABILITIES].sort());
  for (const c of caps) {
    assert.equal(c.authentication, 'public', c.id);
    assert.equal(c.risk, 'low', c.id);
  }
  const ids = caps.map((c) => c.id).join(' ');
  assert.doesNotMatch(ids, /order|pedido|contract|contrato|ticket|payment|pago|user|perfil|profile|account|wallet|saldo|admin/i);
});

test('IAP 5: /ia es pública — sin sesión ni rol, noindex, solo lee ia_public_agents; ?vista= va a /admin/ia', () => {
  const page = read('src/pages/ia/index.jsx');
  assert.doesNotMatch(page, /getSupabaseServer|auth\.getUser|app_metadata|\/login\?next/);
  assert.match(page, /from\('ia_public_agents'\)\.select\('agent_key, visible'\)/);
  assert.doesNotMatch(page, /\.(insert|update|upsert|delete)\(/);
  assert.match(page, /publicIaAgents\(rows\)\.some\(\(a\) => a\.key === IA_ENTRY_AGENT && a\.available\)/);
  assert.match(page, /destination: `\/admin\/ia\?\$\{qs\.toString\(\)\}`/);
  assert.match(page, /canonicalPath="\/ia" noindex>/);
  assert.match(page, /requestAssistantOpen\(\)/);
  assert.match(page, /El asistente no está disponible por ahora\./);
  assert.match(page, /no accede a pedidos, contratos de clientes ni datos personales/);
  assert.doesNotMatch(page, /WARP_|process\.env|warpIaPanel|\/api\/ia\//);
  assert.doesNotMatch(read('public/robots.txt'), /Disallow: \/ia\n/);
});

test('IAP 6: /admin/ia conserva la frontera de administrador e incluye el control de agentes', () => {
  const page = read('src/pages/admin/ia.jsx');
  assert.match(page, /destination: '\/login\?next=\/admin\/ia'/);
  assert.match(page, /user\.app_metadata\?\.role !== 'admin'/);
  assert.match(page, /<IaAgentsControl authHeaders=\{authHeaders\} \/>/);
  assert.doesNotMatch(page, /pathname: '\/ia'/, 'los enlaces internos apuntan a /admin/ia');
  assert.match(read('src/pages/admin/index.jsx'), /href="\/admin\/ia"/);
  assert.match(read('src/lib/ops/adminNav.js'), /href: '\/admin\/ia'/);
  const ctl = read('src/components/ia/IaAgentsControl.jsx');
  assert.match(ctl, /fetch\('\/api\/admin\/ia\/agentes'/);
  assert.doesNotMatch(ctl, /supabase|WARP_|process\.env/);
});

test('IAP 7: /api/admin/ia/agentes — admin antes de leer o escribir, JSON obligatorio, lista cerrada', () => {
  const api = read('src/pages/api/admin/ia/agentes.js');
  const authAt = api.indexOf('const auth = await resolveAdmin(req);');
  assert.ok(authAt > 0);
  assert.match(api, /if \(!auth\.ok\) return res\.status\(auth\.status\)/);
  assert.ok(api.indexOf('parseVisibilityUpdate(req.body)') > authAt);
  assert.ok(api.lastIndexOf('await readRows()') > authAt);
  assert.match(api, /json_requerido/);
  assert.match(api, /req\.method !== 'GET' && req\.method !== 'POST'/);
});

test('IAP 8: migración con RLS sin policies, sin acceso anónimo y lista cerrada de agentes; con reversa', () => {
  const sql = read('db/migrations/2026-12-16_ia_public_agents.sql');
  assert.match(sql, /agent_key  text primary key check \(agent_key in \('conversacional', 'consultor'\)\)/);
  assert.match(sql, /enable row level security/);
  assert.match(sql, /revoke all on table public\.ia_public_agents from anon, authenticated/);
  assert.doesNotMatch(sql, /create policy/i);
  assert.match(sql, /\('conversacional', true\),\n  \('consultor', false\)/);
  assert.match(read('db/rollback/2026-12-16_ia_public_agents_rollback.sql'), /drop table if exists public\.ia_public_agents/);
});

test('IAP 9: clasificación — /ia pública sin indexar, /admin/ia privada', () => {
  assert.equal(findPscgEntry('/ia').category, PSCG_CATEGORY.PUBLIC_NOINDEX);
  assert.equal(findPscgEntry('/admin/ia').category, PSCG_CATEGORY.PRIVATE_AUTHENTICATED);
});
