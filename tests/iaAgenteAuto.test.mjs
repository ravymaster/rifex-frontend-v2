// 2026-12-16: el chat general envía X-Warp-Agent: auto SOLO si Consultor está
// habilitado en /admin/ia; si no, sin cabecera (Conversacional). Reenvía
// X-Warp-Agent-Served. El navegador nunca elige el agente.
import test from 'node:test';
import assert from 'node:assert/strict';
import { AUTO_AGENT, agentFactory, agentFetch, chooseAutoAgent } from '../src/lib/warp/consultorAgent.js';

process.env.NEXT_PUBLIC_SUPABASE_URL ||= 'http://localhost.invalid';
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||= 'prueba';
const { createPilotPostRoute } = await import('../src/lib/warp/assistantPilot.js');
const { createWarpChatRouteHandler } = await import('@warp-ai/assistant');

function fakeRes() {
  const res = { statusCode: 0, headers: {}, body: null };
  res.setHeader = (k, v) => { res.headers[k.toLowerCase()] = v; };
  res.status = (c) => { res.statusCode = c; return res; };
  res.json = (b) => { res.body = b; return res; };
  res.send = (b) => { res.body = b; return res; };
  res.end = () => res;
  return res;
}
function fakeReq(body) {
  const req = { method: 'POST', headers: { 'content-type': 'application/json', 'x-real-ip': '203.0.113.9' } };
  req.on = (ev, cb) => {
    if (ev === 'data') setImmediate(() => cb(Buffer.from(body)));
    if (ev === 'end') setImmediate(() => setImmediate(cb));
    return req;
  };
  req.destroy = () => {};
  return req;
}
const deps = {
  enabled: () => true,
  readConfig: () => ({ apiUrl: 'https://warp.test', apiKey: 'warp_test' }),
  readRateLimitSecret: () => 'r'.repeat(40),
  rateLimit: async () => ({ allowed: true }),
};

async function turn(visible, served = 'conversational', body = '{"message":"hola","agent":"consultant"}') {
  const seen = [];
  const baseFetch = async (url, init) => {
    seen.push(init.headers);
    return new Response('{"conversationId":"c1","message":"ok"}', { status: 200, headers: { 'content-type': 'application/json', 'x-warp-agent-served': served } });
  };
  const route = createPilotPostRoute(agentFactory(createWarpChatRouteHandler, () => chooseAutoAgent(async () => visible), baseFetch), {}, deps);
  const res = fakeRes();
  await route(fakeReq(body), res);
  return { res, headers: seen[0] };
}

test('AUTO 1: Consultor habilitado → X-Warp-Agent: auto y se reenvía el agente que atendió', async () => {
  const { res, headers } = await turn(true, 'consultant');
  assert.equal(res.statusCode, 200);
  assert.equal(headers['x-warp-agent'], AUTO_AGENT);
  assert.equal(res.headers['x-warp-agent-served'], 'consultant');
});

test('AUTO 2: Consultor oculto → sin cabecera (Conversacional); el cuerpo del navegador no elige agente', async () => {
  const { res, headers } = await turn(false, 'conversational');
  assert.equal(res.statusCode, 200);
  assert.equal(headers['x-warp-agent'], undefined);
  assert.equal(res.headers['x-warp-agent-served'], 'conversational');
});

test('AUTO 3: si leer la visibilidad falla, sin cabecera (falla cerrado hacia Conversacional)', async () => {
  assert.equal(await chooseAutoAgent(async () => { throw new Error('db'); }).catch(() => null), null);
  const seen = [];
  const route = createPilotPostRoute(agentFactory(createWarpChatRouteHandler, async () => { throw new Error('db'); }, async (u, init) => { seen.push(init.headers); return new Response('{}', { status: 200 }); }), {}, deps);
  await route(fakeReq('{"message":"hola"}'), fakeRes());
  assert.equal(seen[0]['x-warp-agent'], undefined);
});

test('AUTO 4: solo valores permitidos; un valor inesperado del selector se descarta', async () => {
  assert.throws(() => agentFetch(fetch, 'root'), /agent_not_allowed/);
  const seen = [];
  const route = createPilotPostRoute(agentFactory(createWarpChatRouteHandler, async () => 'root', async (u, init) => { seen.push(init.headers); return new Response('{}', { status: 200 }); }), {}, deps);
  await route(fakeReq('{"message":"hola"}'), fakeRes());
  assert.equal(seen[0]['x-warp-agent'], undefined);
});

test('AUTO 5: panel «Agentes habilitados» con Habilitar / Deshabilitar y el texto acordado; sigue usando solo la API de admin', async () => {
  const fs = await import('node:fs');
  const ctl = fs.readFileSync('src/components/ia/IaAgentsControl.jsx', 'utf8');
  assert.match(ctl, />Agentes habilitados<\/h2>/);
  assert.ok(ctl.includes('El visitante conversa con Asistente Rifex. Warp decide qué agente habilitado atiende cada consulta.'));
  assert.match(ctl, /a\.visible \? 'Deshabilitar' : 'Habilitar'/);
  assert.match(ctl, /a\.visible \? 'Habilitado' : 'Deshabilitado'/);
  assert.doesNotMatch(ctl, /Ocultar|Mostrar|entrada pública|Visible en \/ia/);
  assert.match(ctl, /fetch\('\/api\/admin\/ia\/agentes'/);
  const page = fs.readFileSync('src/pages/admin/ia.jsx', 'utf8');
  assert.match(page, /user\.app_metadata\?\.role !== 'admin'/);
  assert.match(page, /destination: '\/login\?next=\/admin\/ia'/);
  const api = fs.readFileSync('src/pages/api/admin/ia/agentes.js', 'utf8');
  assert.match(api, /const auth = await resolveAdmin\(req\);\n\s*if \(!auth\.ok\) return res\.status\(auth\.status\)/);
});

test('AUTO 6: ficha de Eventos — destino /crear-evento y nota de creación con iniciar sesión y Mercado Pago', async () => {
  const { listServices } = await import('../src/lib/warp/rifexServices.js');
  const ev = listServices().items.find((i) => i.service === 'events');
  assert.match(ev.create_url, /\/crear-evento$/);
  assert.equal(ev.requires_mercado_pago, true);
  assert.equal(ev.mercado_pago_note, 'Necesitas conectar tu cuenta de Mercado Pago: los pagos de tus compradores se acreditan directamente en ella.' /* catálogo PROD (main), sin cambios hasta que Notebook actualice */);
});
