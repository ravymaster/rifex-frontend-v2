// src/lib/warpIaInstallations.js
// Panel «Warp IA» (/ia) — sección «Instalaciones». Funciones puras: sin red,
// sin variables de entorno; las usa el servidor (datos reales de Warp) y la
// página (solo para la demostración con datos ficticios).
//
// Warp es la fuente de verdad: el estado de conexión lo decide Warp y Rifex
// solo lo muestra. Rifex NUNCA infiere actividad a partir de que exista un
// siteId, saldo o consumo histórico, ni calcula el estado desde la última
// señal. Si Warp no entrega un campo, queda en null («No disponible»).
//
// Contrato pedido a Warp (pendiente): cada sitio de
// GET /api/v1/admin/billing/sites trae un objeto `installation`:
//   installation.domain        string   dominio donde está instalado el plugin
//   installation.lastSignalAt  ISO 8601 o epoch ms — última señal recibida
//   installation.connection    'conectada' | 'sin_senal' | 'desconectada'
//   installation.chatEnabled   boolean  — chat habilitado en ese sitio

export const CONNECTION_GROUPS = Object.freeze([
  { key: 'conectada', label: 'Conectada' },
  { key: 'sin_senal', label: 'Sin señal' },
  { key: 'desconectada', label: 'Desconectada' },
]);
const CONNECTION_KEYS = new Set(CONNECTION_GROUPS.map((g) => g.key));

const str = (v) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, 253) : null);

function signal(v) {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string' && v && !Number.isNaN(new Date(v).getTime())) return v;
  return null;
}

export function normalizeInstallation(site) {
  const inst = site && typeof site.installation === 'object' && site.installation !== null ? site.installation : {};
  const connection = typeof inst.connection === 'string' && CONNECTION_KEYS.has(inst.connection) ? inst.connection : null;
  return {
    site_id: str(site?.siteId),
    site_name: str(site?.name),
    domain: str(inst.domain),
    last_signal_at: signal(inst.lastSignalAt),
    connection,
    chat_enabled: typeof inst.chatEnabled === 'boolean' ? inst.chatEnabled : null,
  };
}

// Agrupa por estado de conexión. Los sitios sin estado informado por Warp van
// a un grupo aparte («Sin dato de conexión»): nunca se reparten por inferencia.
export function groupInstallations(rows) {
  const groups = Object.fromEntries(CONNECTION_GROUPS.map((g) => [g.key, []]));
  const unknown = [];
  for (const r of rows) (r.connection ? groups[r.connection] : unknown).push(r);
  return { groups, unknown };
}

// Contadores. «Instalaciones activas» = sitios que Warp informa como
// 'conectada'. Si Warp no informa el estado de ningún sitio, los contadores
// quedan en null («No disponible»), nunca en 0. Si solo falta en algunos, se
// cuentan los confirmados y se informa cuántos quedaron sin dato.
export function installationCounters(rows) {
  const known = rows.filter((r) => r.connection);
  if (!known.length) return { active: null, active_with_chat: null, without_connection: rows.length, active_without_chat_data: null };
  const active = known.filter((r) => r.connection === 'conectada');
  const chatKnown = active.filter((r) => r.chat_enabled !== null);
  return {
    active: active.length,
    active_with_chat: active.length && !chatKnown.length ? null : active.filter((r) => r.chat_enabled === true).length,
    without_connection: rows.length - known.length,
    active_without_chat_data: active.length - chatKnown.length,
  };
}

// Texto del contador «Instalaciones activas».
// - Ningún sitio con estado informado por Warp → null («No disponible», nunca 0).
// - Algunos sí y otros no → «X activas confirmadas · Y sin datos», para que el
//   parcial no parezca el total real.
// - Todos informados → solo el número.
export function activeCounterText(c) {
  if (!c || typeof c.active !== 'number') return null;
  const missing = typeof c.without_connection === 'number' ? c.without_connection : 0;
  if (missing <= 0) return String(c.active);
  const confirmed = c.active === 1 ? '1 activa confirmada' : `${c.active} activas confirmadas`;
  return `${confirmed} · ${missing} sin datos`;
}

// Datos FICTICIOS para probar la interfaz (/ia?vista=instalaciones&demo=1).
// No vienen de Warp, no se mezclan con la respuesta real y la página los
// muestra con un aviso visible. Dominios reservados .example (RFC 2606).
export const DEMO_INSTALLATIONS_SITES = Object.freeze([
  { siteId: 'demo_ficticio_1', name: 'FICTICIO · Tienda Uno', installation: { domain: 'tienda-uno.example', lastSignalAt: '2026-12-01T14:58:00Z', connection: 'conectada', chatEnabled: true } },
  { siteId: 'demo_ficticio_2', name: 'FICTICIO · Clínica Dos', installation: { domain: 'clinica-dos.example', lastSignalAt: '2026-12-01T14:40:00Z', connection: 'conectada', chatEnabled: false } },
  { siteId: 'demo_ficticio_3', name: 'FICTICIO · Taller Tres', installation: { domain: 'taller-tres.example', lastSignalAt: '2026-11-30T09:12:00Z', connection: 'sin_senal', chatEnabled: true } },
  { siteId: 'demo_ficticio_4', name: 'FICTICIO · Hotel Cuatro', installation: { domain: 'hotel-cuatro.example', lastSignalAt: '2026-11-20T18:05:00Z', connection: 'desconectada', chatEnabled: false } },
  { siteId: 'demo_ficticio_5', name: 'FICTICIO · Sin datos', installation: { domain: 'sin-datos.example' } },
]);
