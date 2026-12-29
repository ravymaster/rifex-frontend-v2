// src/lib/ops/installations.js
// CENTRO DE OPERACIONES — instalaciones registradas (2026-12-29). Funciones puras: sin red ni
// variables de entorno (las usa el servidor y node:test).
//
// Fuentes (motor Warp, solo lectura, ver RESPUESTAS_NOTEBOOK.md del 28-12):
//   - GET /api/v1/admin/licensing          → instalaciones de licencias (Warp Rent, Contratos)
//   - GET /api/v1/admin/enrollment/sites   → sitios del asistente (dominio, versión, chat, conexión)
//   - GET /api/v1/admin/billing/sites      → saldo y estado de cobro del asistente (por siteId)
// installation_id (licencias) y siteId (asistente) son ids distintos del mismo sitio físico y el
// motor no guarda vínculo entre ellos. La única llave común es el ORIGEN normalizado: se cruzan
// solo cuando la coincidencia es inequívoca (exactamente una instalación de cada lado con ese
// origen). Si hay más de una, cada fila queda por separado y marcada «ambigua»: nunca se adivina.
// Instalaciones gratuitas que no se registraron no existen para el motor y no aparecen aquí.
import { MODULE_LABELS, statusOf } from '../warpLicensingPanel.js';

const pick = (o, keys) => { for (const k of keys) if (o && o[k] !== undefined && o[k] !== null && o[k] !== '') return o[k]; return null; };
const str = (v, max = 200) => (v === undefined || v === null || v === '' ? null : String(v).slice(0, max));
const bool = (v) => (typeof v === 'boolean' ? v : null);

// Fecha ISO, epoch en ms o en segundos → ISO; cualquier otra cosa → null.
export function toIso(v) {
  if (v === undefined || v === null || v === '') return null;
  let d;
  if (typeof v === 'number' && Number.isFinite(v)) d = new Date(v < 1e12 ? v * 1000 : v);
  else d = new Date(String(v));
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

// Origen normalizado igual que el motor: https, host en minúsculas, sin usuario/contraseña,
// sin ruta. El puerto se conserva (un sitio con puerto no coincide con el mismo sin puerto) y
// «www.» no se quita (decisión del motor): así nunca se unen dos sitios que podrían ser distintos.
export function normalizeOrigin(input) {
  if (typeof input !== 'string' || !input.trim()) return null;
  let s = input.trim();
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) s = `https://${s}`;
  let u;
  try { u = new URL(s); } catch { return null; }
  if (u.protocol !== 'https:' || u.username || u.password || !u.hostname) return null;
  return `https://${u.host.toLowerCase()}`;
}

function listOf(json, keys) {
  if (Array.isArray(json)) return json;
  for (const k of keys) {
    const v = json?.[k];
    if (Array.isArray(v)) return v;
    if (v && typeof v === 'object') { const inner = listOf(v, keys); if (inner.length) return inner; }
  }
  return [];
}

// Módulos de una instalación: el motor los entrega como mapa { "<módulo>": { state, … } }; también
// se aceptan listas [{ module, … }].
function modulesOf(row, now) {
  const raw = pick(row, ['modules', 'licenses', 'licences']);
  const entries = Array.isArray(raw)
    ? raw.map((m) => [String(pick(m, ['module', 'product', 'moduleId']) || ''), m])
    : raw && typeof raw === 'object' ? Object.entries(raw) : [];
  return entries.filter(([k]) => k).map(([module, m]) => {
    const st = statusOf(m || {}, now);
    return { module, label: MODULE_LABELS[module] || module, status: st.status, ends: st.ends, days: st.days };
  });
}

// Pagos de licencias tal como los informa el motor (bruto en USD; sin comisión ni reembolsos).
function paymentsOf(row, installationId, origin) {
  const list = Array.isArray(row?.payments) ? row.payments : [];
  return list.map((p) => ({
    payment_ref: str(p?.paymentRef, 80),
    module: str(p?.module, 48),
    amount_usd: typeof p?.amountUsd === 'number' ? p.amountUsd : (p?.amountUsd != null && Number.isFinite(Number(p.amountUsd)) ? Number(p.amountUsd) : null),
    confirmed_at: toIso(p?.confirmedAt),
    rifex_notice: str(typeof p?.rifex === 'object' ? p?.rifex?.status : p?.rifex, 24),
    installation_id: installationId,
    origin,
  })).filter((p) => p.payment_ref);
}

export function normalizeLicensingInstallations(json, now = new Date()) {
  return listOf(json, ['licenses', 'installations', 'items', 'data']).map((row) => {
    const id = str(pick(row, ['installationId', 'installation_id', 'id']), 80);
    const url = str(pick(row, ['siteUrl', 'site_url', 'origin', 'url']), 300);
    const origin = normalizeOrigin(url || '');
    return {
      installation_id: id,
      origin,
      site_url: url,
      site_name: str(pick(row, ['siteName', 'site_name', 'name'])),
      registered_at: toIso(pick(row, ['createdAt', 'created_at', 'registeredAt'])),
      modules: modulesOf(row, now),
      payments: paymentsOf(row, id, origin),
    };
  }).filter((r) => r.installation_id || r.origin);
}

export function normalizeEnrollmentSites(json) {
  return listOf(json, ['sites', 'items', 'data']).map((s) => {
    const url = str(pick(s, ['origin', 'domain', 'siteUrl', 'url']), 300);
    return {
      site_id: str(pick(s, ['siteId', 'site_id', 'id']), 120),
      origin: normalizeOrigin(url || ''),
      site_url: url,
      site_name: str(pick(s, ['name', 'siteName'])),
      status: str(s?.status, 32),
      chat_enabled: bool(s?.chatEnabled),
      plugin_version: str(s?.pluginVersion, 32),
      created_at: toIso(s?.createdAt),
      connected_at: toIso(s?.connectedAt),
      disconnected_at: toIso(s?.disconnectedAt),
    };
  }).filter((s) => s.site_id || s.origin);
}

// billing/sites se normaliza con normalizeSite de src/lib/warpIaPanel.js (misma lista blanca que /admin/ia).

// Cruce por origen. Devuelve filas { key, origin, site_name, match, licensing, assistant }.
//   match: 'ambos' | 'solo_licencias' | 'solo_asistente' | 'ambiguo' | 'sin_origen'
export function crossInstallations({ licensing = [], enrollment = [], billing = [] } = {}) {
  const billingById = new Map(billing.filter((b) => b.site_id).map((b) => [b.site_id, b]));
  const assistantOf = (e) => (e ? { ...e, billing: billingById.get(e.site_id) || null } : null);
  const byOrigin = new Map();
  const slot = (o) => { if (!byOrigin.has(o)) byOrigin.set(o, { lic: [], enr: [] }); return byOrigin.get(o); };
  const rows = [];
  for (const l of licensing) l.origin ? slot(l.origin).lic.push(l) : rows.push({ key: `lic:${l.installation_id}`, origin: null, site_name: l.site_name, match: 'sin_origen', licensing: l, assistant: null });
  for (const e of enrollment) e.origin ? slot(e.origin).enr.push(e) : rows.push({ key: `enr:${e.site_id}`, origin: null, site_name: e.site_name, match: 'sin_origen', licensing: null, assistant: assistantOf(e) });
  for (const [origin, { lic, enr }] of byOrigin) {
    if (lic.length === 1 && enr.length === 1) {
      rows.push({ key: `o:${origin}`, origin, site_name: lic[0].site_name || enr[0].site_name, match: 'ambos', licensing: lic[0], assistant: assistantOf(enr[0]) });
      continue;
    }
    const ambiguous = lic.length > 1 || enr.length > 1;
    for (const l of lic) rows.push({ key: `lic:${l.installation_id || origin}`, origin, site_name: l.site_name, match: ambiguous && enr.length ? 'ambiguo' : (lic.length > 1 ? 'ambiguo' : 'solo_licencias'), licensing: l, assistant: null });
    for (const e of enr) rows.push({ key: `enr:${e.site_id || origin}`, origin, site_name: e.site_name, match: ambiguous && lic.length ? 'ambiguo' : (enr.length > 1 ? 'ambiguo' : 'solo_asistente'), licensing: null, assistant: assistantOf(e) });
  }
  return rows.sort((a, b) => String(a.origin || '~').localeCompare(String(b.origin || '~')));
}

export function installationCountersOps(rows) {
  const c = { total: rows.length, ambos: 0, solo_licencias: 0, solo_asistente: 0, ambiguo: 0, sin_origen: 0, licencias_registradas: 0, asistente_enlazados: 0, chat_activo: 0 };
  for (const r of rows) {
    c[r.match] = (c[r.match] || 0) + 1;
    if (r.licensing) c.licencias_registradas += 1;
    if (r.assistant) c.asistente_enlazados += 1;
    if (r.assistant?.chat_enabled === true) c.chat_activo += 1;
  }
  return c;
}

export function licenseCounters(licensing) {
  const out = { trial: 0, active: 0, expired: 0, none: 0, sin_estado: 0, por_modulo: {} };
  for (const inst of licensing) {
    for (const m of inst.modules) {
      out[m.status] = (out[m.status] || 0) + 1;
      const pm = (out.por_modulo[m.module] ||= { label: m.label, trial: 0, active: 0, expired: 0, none: 0, sin_estado: 0 });
      pm[m.status] = (pm[m.status] || 0) + 1;
    }
  }
  return out;
}
