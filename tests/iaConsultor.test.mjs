// Agente Consultor en /ia (2026-12-16): ruta propia con X-Warp-Agent, control
// de visibilidad desde /admin/ia y conversación separada del asistente global.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CONSULTOR_AGENT, CONSULTOR_ENDPOINTS, consultorFetch, consultorFactory, isConsultorVisible } from '../src/lib/warp/consultorAgent.js';
import { ASSISTANT_ENDPOINTS, createAssistantFetch } from '../src/lib/warp/assistantGlobal.js';

process.env.NEXT_PUBLIC_SUPABASE_URL ||= 'http://localhost.invalid';
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||= 'prueba';
const { createPilotPostRoute, AGENT_NOT_AVAILABLE } = await import('../src/lib/warp/assistantPilot.js');

const read = (p) => fs.readFileSync(p, 'utf8');

function fakeRes() {
  const res = { statusCode: 0, headers: {}, body: null };
  res.setHeader = (k, v) => { res.headers[k.toLowerCase()] = v; };
  res.status = (c) => { res.statusCode = c; return res; };
  res.json = (b) => { res.body = b; return res; };
  res.send = (b) => { res.body = b; return res; };
  res.end = () => res;
  return res;
}
function fakeReq(body = '{"message":"hola"}') {
  const req = { method: 'POST', headers: { 'content-type': 'application/json', 'x-real-ip': '203.0.113.9' } };
  req.on = (ev, cb) => {
    if (ev === 'data') setImmediate(() => cb(Buffer.from(body)));
    if (ev === 'end') setImmediate(() => setImmediate(cb));
    return req;
  };
  req.destroy = () => {};
  return req;
}
const deps = (over = {}) => ({
  enabled: () => true,
  readConfig: () => ({ apiUrl: 'https://warp.test', apiKey: 'warp_test' }),
  readRateLimitSecret: () => 'r'.repeat(40),
  rateLimit: async () => ({ allowed: true }),
  ...over,
});

test('CONS 1: Consultor oculto (o error al leer) → 404 AGENT_NOT_AVAILABLE, sin limitador ni Warp', async () => {
  for (const gate of [async () => false, async () => { throw new Error('db'); }]) {
    let called = 0;
    let limited = 0;
    const route = createPilotPostRoute(() => async () => { called += 1; return new Response('{}'); }, {}, deps({ gate, rateLimit: async () => { limited += 1; return { allowed: true }; } }));
    const res = fakeRes();
    await route(fakeReq(), res);
    assert.equal(res.statusCode, 404);
    assert.deepEqual(res.body, { error: AGENT_NOT_AVAILABLE });
    assert.equal(called, 0, 'no llama a Warp');
    assert.equal(limited, 0, 'no toca el limitador');
  }
});

test('CONS 2: Consultor visible → llama a Warp con X-Warp-Agent: consultant y reenvía X-Warp-Agent-Served', async () => {
  const seen = [];
  const baseFetch = async (url, init) => {
    seen.push({ url, headers: init.headers, body: JSON.parse(init.body) });
    return new Response(JSON.stringify({ conversationId: 'c1', message: 'ok' }), { status: 200, headers: { 'content-type': 'application/json', 'x-warp-agent-served': 'consultant' } });
  };
  const { createWarpChatRouteHandler } = await import('@warp-ai/assistant');
  const route = createPilotPostRoute(consultorFactory(createWarpChatRouteHandler, baseFetch), {}, deps({ gate: async () => true, readConfig: () => ({ apiUrl: 'https://warp.test', apiKey: 'warp_test', usageIdentity: { secret: 's'.repeat(40), trustedProxy: 'vercel', required: true } }) }));
  const res = fakeRes();
  const req = fakeReq('{"message":"¿Colectas o Eventos?","agent":"root"}');
  req.headers['x-vercel-forwarded-for'] = '203.0.113.9';
  await route(req, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.headers['x-warp-agent-served'], 'consultant');
  assert.equal(seen.length, 1);
  assert.equal(seen[0].url, 'https://warp.test/api/v1/chat');
  assert.equal(seen[0].headers['x-warp-agent'], CONSULTOR_AGENT);
  assert.equal(seen[0].headers.authorization, 'Bearer warp_test');
  assert.deepEqual(Object.keys(seen[0].body), ['message'], 'el navegador no puede elegir agente desde el cuerpo');
});

test('CONS 3: consultorFetch agrega la cabecera sin perder las demás e informa el agente servido', async () => {
  let served;
  const f = consultorFetch(async (url, init) => new Response('{}', { headers: { 'x-warp-agent-served': 'consultant' } }), (v) => { served = v; });
  await f('https://warp.test/api/v1/chat', { headers: { authorization: 'Bearer x' } });
  assert.equal(served, 'consultant');
});

test('CONS 4: visibilidad leída de ia_public_agents; sin fila, error o excepción = oculto', async () => {
  const client = (data, error = null) => async () => ({ from: () => ({ select: async () => ({ data, error }) }) });
  assert.equal(await isConsultorVisible(client([{ agent_key: 'consultor', visible: true }])), true);
  assert.equal(await isConsultorVisible(client([{ agent_key: 'consultor', visible: false }])), false);
  assert.equal(await isConsultorVisible(client([])), false, 'por defecto oculto');
  assert.equal(await isConsultorVisible(client(null, { message: 'x' })), false);
  assert.equal(await isConsultorVisible(async () => { throw new Error('x'); }), false);
});

test('CONS 5: rutas de Consultor con control de visibilidad; la ruta de Conversacional no cambia', () => {
  const chat = read('src/pages/api/warp/chat-consultor/index.js');
  const actions = read('src/pages/api/warp/chat-consultor/actions.js');
  for (const r of [chat, actions]) {
    assert.match(r, /gate: isConsultorVisible/);
    assert.match(r, /consultorFactory\(createWarp(Chat|ReadAction)RouteHandler\)/);
    assert.match(r, /bodyParser: false/);
  }
  const global = read('src/pages/api/warp/chat/index.js');
  assert.doesNotMatch(global, /consultor|gate|x-warp-agent/i);
  assert.equal(CONSULTOR_ENDPOINTS.chat, '/api/warp/chat-consultor');
  assert.equal(CONSULTOR_ENDPOINTS.actions, '/api/warp/chat-consultor/actions');
});

test('CONS 6: conversaciones separadas — widget propio de Consultor, solo sus rutas, sin elegir agente en el navegador', async () => {
  const widget = read('src/components/ia/ConsultorChat.js');
  assert.match(widget, /createWarpWidgetGlobal\(\)/, 'instancia propia (cliente y conversationId propios)');
  assert.match(widget, /createAssistantFetch\(window\.fetch\.bind\(window\), CONSULTOR_ENDPOINTS\)/);
  assert.doesNotMatch(widget, /x-warp-agent|consultant/i, 'el navegador no envía el agente');
  const calls = [];
  const f = createAssistantFetch(async (url) => { calls.push(url); return new Response('{}'); }, CONSULTOR_ENDPOINTS);
  await f(CONSULTOR_ENDPOINTS.chat, { body: '{}' });
  await assert.rejects(() => f(ASSISTANT_ENDPOINTS.chat, { body: '{}' }), /assistant_endpoint_not_allowed/);
  assert.deepEqual(calls, [CONSULTOR_ENDPOINTS.chat]);
  const page = read('src/pages/ia/index.jsx');
  assert.match(page, /if \(agent\.key === 'consultor'\) \{[\s\S]*?await openConsultorChat\(\)/);
});
