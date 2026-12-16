// src/lib/iaAgents.js
// Agentes que la entrada pública /ia puede ofrecer y su visibilidad.
//
// - Lista cerrada: solo estas claves existen. La visibilidad la decide un
//   administrador desde /admin/ia y se guarda en la tabla ia_public_agents
//   (Supabase, solo service role; ver db/migrations/2026-12-16_ia_public_agents.sql).
// - `connected` indica si el agente ya tiene conexión con Warp en Rifex. Hoy
//   Conversacional = el asistente global de Rifex (Warp). Consultor = otro
//   agente del mismo sitio Warp, elegido por el servidor con X-Warp-Agent
//   (src/lib/warp/consultorAgent.js; confirmado por Notebook el 2026-12-16).
//   Un agente con connected:false se mostraría «Aún no disponible».
// - El chat público usa exclusivamente las capacidades públicas del conector
//   (PUBLIC_CHAT_CAPABILITIES): navegación, ayuda y catálogo público. Ninguna
//   capacidad lee pedidos, contratos de clientes ni datos personales.
// Import relativo y sin JSX: lo usan páginas, API y pruebas.

export const IA_AGENTS = Object.freeze([
  Object.freeze({
    key: 'conversacional',
    name: 'Conversacional',
    title: 'Warp Conversacional',
    description: 'Conversa con el asistente de Rifex: te orienta por el sitio, responde preguntas de ayuda y te cuenta qué servicios ofrece Rifex.',
    connected: true,
    defaultVisible: true,
  }),
  Object.freeze({
    key: 'consultor',
    name: 'Consultor',
    title: 'Warp Consultor',
    description: 'Te ayuda a decidir: compara los servicios de Rifex según lo que necesitas y te orienta hacia la opción que más te conviene.',
    connected: true,
    defaultVisible: false,
  }),
]);

export const IA_AGENT_KEYS = Object.freeze(IA_AGENTS.map((a) => a.key));

// Capacidades del conector de Rifex que el chat público puede usar. Todas son
// de lectura pública (authentication: 'public'); una prueba fija que el
// conector no registre ninguna otra.
export const PUBLIC_CHAT_CAPABILITIES = Object.freeze([
  // Navegación (Warp Discovery: mapa aprobado del sitio)
  'site.navigation.list',
  'site.content.read',
  // Ayuda
  'rifex.help.read',
  'rifex.support.read',
  // Catálogo público (servicios e iniciativas publicadas)
  'rifex.services.list',
  'rifex.events.list',
  'rifex.event.read',
  'rifex.campaigns.list',
  'rifex.campaign.read',
  'rifex.registrations.list',
  'rifex.registration.read',
]);

export function isIaAgentKey(key) {
  return typeof key === 'string' && IA_AGENT_KEYS.includes(key);
}

// Combina la lista cerrada con las filas guardadas. Una fila con clave
// desconocida se ignora; un agente sin fila usa su valor por defecto. Si la
// lectura falló (rows === null) se usan los valores por defecto.
export function resolveIaAgents(rows) {
  const saved = new Map();
  if (Array.isArray(rows)) {
    for (const r of rows) {
      if (r && isIaAgentKey(r.agent_key) && typeof r.visible === 'boolean') saved.set(r.agent_key, r.visible);
    }
  }
  return IA_AGENTS.map((a) => ({
    key: a.key,
    name: a.name,
    title: a.title,
    description: a.description,
    connected: a.connected,
    visible: saved.has(a.key) ? saved.get(a.key) : a.defaultVisible,
  }));
}

// Lo que ve el público: solo agentes visibles, sin datos internos.
export function publicIaAgents(rows) {
  return resolveIaAgents(rows)
    .filter((a) => a.visible)
    .map(({ key, name, title, description, connected }) => ({ key, name, title, description, available: connected }));
}

// Valida el cuerpo del cambio de visibilidad enviado desde /admin/ia.
export function parseVisibilityUpdate(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { ok: false, error: 'cuerpo_invalido' };
  const keys = Object.keys(body);
  if (keys.length !== 2 || !keys.includes('agent') || !keys.includes('visible')) return { ok: false, error: 'cuerpo_invalido' };
  if (!isIaAgentKey(body.agent)) return { ok: false, error: 'agente_invalido' };
  if (typeof body.visible !== 'boolean') return { ok: false, error: 'visible_invalido' };
  return { ok: true, agent: body.agent, visible: body.visible };
}
