// src/lib/warp/consultorAgent.js
// Agente «Consultor» de Warp para la entrada pública /ia (2026-12-16).
//
// Según el Notebook (RESPUESTA_NOTEBOOK_AGENTES_IA_2026-12-16): Consultor es
// otro agente del MISMO sitio Warp de Rifex (misma URL y misma clave). El
// servidor de Rifex lo elige con la cabecera `X-Warp-Agent: consultant` en la
// llamada saliente a Warp; sin la cabecera atiende Conversacional. El
// navegador nunca elige el agente. Warp responde `X-Warp-Agent-Served`.
//
// - Paquete @warp-ai/assistant 0.7.6: se usa su opción `fetchImpl` (sin
//   actualizar el paquete).
// - Rutas propias: /api/warp/chat-consultor y /api/warp/chat-consultor/actions.
//   Conversaciones separadas: el widget de Consultor tiene su propio cliente
//   (y su propio conversationId), distinto del asistente global.
// - Respeta /admin/ia: si Consultor está oculto en ia_public_agents, sus rutas
//   responden 404 AGENT_NOT_AVAILABLE sin llamar a Warp.
import { publicIaAgents } from '../iaAgents.js';

export const CONSULTOR_AGENT = 'consultant';
// Selección automática de Warp DEV (confirmada por Notebook, 2026-12-16): con
// `X-Warp-Agent: auto` en el /chat existente, Warp elige entre Conversacional
// y Consultor en cada turno y lo informa en X-Warp-Agent-Served.
export const AUTO_AGENT = 'auto';
export const ALLOWED_AGENT_VALUES = Object.freeze([CONSULTOR_AGENT, AUTO_AGENT]);
export const AGENT_HEADER = 'x-warp-agent';
export const CONSULTOR_ENDPOINTS = Object.freeze({
  chat: '/api/warp/chat-consultor',
  actions: '/api/warp/chat-consultor/actions',
});

// fetch saliente hacia Warp con la cabecera del agente (`agent` null = sin
// cabecera: Warp atiende Conversacional). `onServed` recibe el valor de
// X-Warp-Agent-Served (o null) de esa respuesta.
export function agentFetch(baseFetch, agent, onServed = () => {}) {
  if (agent !== null && !ALLOWED_AGENT_VALUES.includes(agent)) throw new Error('agent_not_allowed');
  return async function fetchWithAgent(url, init = {}) {
    const headers = { ...(init.headers || {}) };
    if (agent) headers[AGENT_HEADER] = agent;
    const response = await baseFetch(url, { ...init, headers });
    onServed(response.headers?.get?.('x-warp-agent-served') || null);
    return response;
  };
}

export function consultorFetch(baseFetch, onServed = () => {}) {
  return agentFetch(baseFetch, CONSULTOR_AGENT, onServed);
}

// Factory para createPilotPostRoute: en cada petición decide el agente en el
// SERVIDOR (`chooseAgent`, async → 'consultant' | 'auto' | null), crea un
// handler del paquete con su propio fetch (la cabecera servida no se mezcla
// entre peticiones simultáneas) y agrega X-Warp-Agent-Served a la respuesta.
// El navegador nunca elige el agente.
export function agentFactory(packageFactory, chooseAgent, baseFetch = (...a) => fetch(...a)) {
  return function buildAgentHandler(config) {
    // Valida la configuración una vez (lanza si falta URL o clave).
    packageFactory({ ...config, fetchImpl: baseFetch });
    return async function agentHandler(request) {
      let agent = null;
      try {
        agent = await chooseAgent();
      } catch {
        agent = null;
      }
      if (!ALLOWED_AGENT_VALUES.includes(agent)) agent = null;
      let served = null;
      const handler = packageFactory({ ...config, fetchImpl: agentFetch(baseFetch, agent, (v) => { served = v; }) });
      const response = await handler(request);
      if (!served) return response;
      const headers = new Headers(response.headers);
      headers.set('x-warp-agent-served', served);
      return new Response(await response.text(), { status: response.status, headers });
    };
  };
}

export function consultorFactory(packageFactory, baseFetch) {
  return agentFactory(packageFactory, async () => CONSULTOR_AGENT, baseFetch);
}

// Chat general (/api/warp/chat): `auto` solo si Consultor está habilitado en
// /admin/ia; si está oculto (o no se puede leer), sin cabecera, y Warp atiende
// solo Conversacional.
export async function chooseAutoAgent(isVisible = isConsultorVisible) {
  return (await isVisible()) ? AUTO_AGENT : null;
}

// ¿Consultor está visible en /ia? Lee ia_public_agents en el servidor con el
// service role. Cualquier error = no visible (falla cerrado).
export async function isConsultorVisible(loadClient = async () => (await import('../supabaseAdmin.js')).supabaseAdmin) {
  try {
    const client = await loadClient();
    const { data, error } = await client.from('ia_public_agents').select('agent_key, visible');
    if (error || !Array.isArray(data)) return false;
    return publicIaAgents(data).some((a) => a.key === 'consultor');
  } catch {
    return false;
  }
}
