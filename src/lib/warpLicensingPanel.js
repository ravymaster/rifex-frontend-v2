// LICENCIAS WARP — panel admin de solo lectura (2026-12-25). Lee GET /api/v1/admin/licensing del motor
// Warp con el token de solo lectura que ya usa /admin/ia (WARP_BILLING_API_URL + WARP_BILLING_READ_TOKEN).
// Corre SOLO en el servidor (ruta /api/admin/temas/licencias): el token nunca llega al navegador.
// El formato exacto del motor puede variar: normalizeLicenses acepta los nombres de campo conocidos y
// descarta cualquier dato que no sea sitio, módulo, estado y fechas (nada de correos ni claves).
// Import relativo y sin JSX: lo usa node:test.

export const LICENSING_PATH = '/api/v1/admin/licensing';
export const MODULE_LABELS = Object.freeze({ 'warp-rent': 'Warp Rent (tema)', 'arriendo-vehiculos': 'Contratos · Arriendo de vehículos', 'arriendo-maquinaria': 'Contratos · Arriendo de maquinaria' });

const pick = (o, keys) => { for (const k of keys) if (o && o[k] !== undefined && o[k] !== null && o[k] !== '') return o[k]; return null; };
const iso = (v) => { if (!v) return null; const d = new Date(v); return Number.isNaN(d.getTime()) ? null : d.toISOString(); };

function listOf(json) {
  if (Array.isArray(json)) return json;
  for (const k of ['installations', 'licenses', 'licences', 'items', 'sites', 'data', 'rows']) {
    const v = json?.[k];
    if (Array.isArray(v)) return v;
    if (v && typeof v === 'object' && !Array.isArray(v)) { const inner = listOf(v); if (inner.length) return inner; }
  }
  return [];
}

// Una instalación puede traer varios módulos (licenses: [{ module, status, paidUntil }]).
// El motor entrega `modules` como mapa { "<módulo>": { state, expiresAt, trial, paidUntil } } (formato
// verificado por Notebook el 25-12); también se aceptan listas [{ module, … }].
function expand(row) {
  const sub = pick(row, ['modules', 'licenses', 'licences']);
  if (Array.isArray(sub) && sub.length) return sub.map((m) => ({ ...row, ...m, __parent: row }));
  if (sub && typeof sub === 'object' && !Array.isArray(sub) && Object.keys(sub).length) {
    return Object.entries(sub).map(([module, m]) => ({ ...row, ...(m && typeof m === 'object' ? m : {}), module, __parent: row }));
  }
  return [row];
}

// Estado explícito del motor (`state`: active | trial | expired | none) manda; si la fecha de término
// ya pasó, una licencia o prueba se muestra vencida. Sin estado explícito se deduce de las fechas.
export function statusOf(r, now = new Date()) {
  const raw = String(pick(r, ['status', 'state', 'licenseStatus']) || '').toLowerCase();
  const paid = iso(pick(r, ['paidUntil', 'paid_until', 'licenseEndsAt', 'license_ends_at', 'validUntil']));
  const trial = iso(pick(r, ['trialEndsAt', 'trial_ends_at', 'trialUntil']) || (r && typeof r.trial === 'object' && r.trial ? r.trial.endsAt : null));
  const expires = iso(pick(r, ['expiresAt', 'expires_at']));
  const explicit = /^(active|paid|activa)$/.test(raw) ? 'active' : /^(trial|prueba)$/.test(raw) ? 'trial' : /^(expired|vencida)$/.test(raw) ? 'expired' : /^(revoked|revocada)$/.test(raw) ? 'revoked' : /^(none|pending|unpaid|registered)$/.test(raw) ? 'none' : null;
  const ends = explicit === 'trial' ? (trial || expires || paid) : (paid || expires || trial);
  const days = ends ? Math.ceil((new Date(ends) - now) / 86400000) : null;
  let status = 'sin_estado';
  if (explicit) status = (explicit === 'active' || explicit === 'trial') && days !== null && days < 0 ? 'expired' : explicit;
  else if (paid && days !== null) status = days >= 0 ? 'active' : 'expired';
  else if (/active|paid|activa/.test(raw)) status = 'active';
  else if (/expired|vencid/.test(raw)) status = 'expired';
  else if (expires && days !== null) status = days >= 0 ? 'active' : 'expired';
  else if (trial && days !== null) status = days >= 0 ? 'trial' : 'expired';
  else if (/trial|prueba/.test(raw)) status = 'trial';
  else if (/pending|unpaid|registered|none/.test(raw)) status = 'none';
  return { status, ends, days };
}

export function normalizeLicenses(json, now = new Date()) {
  return listOf(json).flatMap(expand).map((r) => {
    const p = r.__parent || r;
    const module = String(pick(r, ['module', 'product', 'productId', 'moduleId']) || pick(p, ['module', 'product']) || '');
    const site = String(pick(r, ['siteUrl', 'site_url', 'origin', 'site', 'url', 'home']) || pick(p, ['siteUrl', 'site_url', 'origin', 'site', 'url', 'home']) || '');
    const st = statusOf(r, now);
    return {
      installation_id: String(pick(p, ['installationId', 'installation_id', 'id']) || ''),
      site_url: /^https?:\/\//i.test(site) ? site : (site ? `https://${site}` : ''),
      module,
      module_label: MODULE_LABELS[module] || module || 'Sin módulo',
      status: st.status,
      ends: st.ends,
      days: st.days,
      registered_at: iso(pick(p, ['createdAt', 'created_at', 'registeredAt'])),
      last_seen_at: iso(pick(r, ['lastSeenAt', 'last_seen_at', 'updatedAt', 'updated_at']) || pick(p, ['lastSeenAt', 'last_seen_at', 'updatedAt'])),
    };
  }).filter((r) => r.site_url || r.installation_id);
}

export function licensingConfigured(env = process.env) {
  return Boolean(env.WARP_BILLING_API_URL && env.WARP_BILLING_READ_TOKEN);
}

export async function fetchLicensing({ env = process.env, fetchImpl = globalThis.fetch, now = new Date() } = {}) {
  if (!licensingConfigured(env)) return { ok: false, error: 'no_configurado' };
  const base = String(env.WARP_BILLING_API_URL).replace(/\/+$/, '');
  let res;
  try {
    res = await fetchImpl(base + LICENSING_PATH, { headers: { Authorization: `Bearer ${env.WARP_BILLING_READ_TOKEN}`, Accept: 'application/json' } });
  } catch {
    return { ok: false, error: 'motor_no_responde' };
  }
  if (!res.ok) return { ok: false, error: res.status === 401 || res.status === 403 ? 'motor_rechaza_token' : res.status === 503 ? 'licencias_apagadas' : 'motor_error' };
  const json = await res.json().catch(() => null);
  if (!json) return { ok: false, error: 'motor_error' };
  return { ok: true, rows: normalizeLicenses(json, now) };
}
