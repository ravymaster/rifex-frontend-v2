// WARP LICENSE UNIVERSAL — catálogo dinámico de productos con licencia, administrado desde el Centro de Operaciones
// (2026-12-31, especificación ESPECIFICACION_CATALOGO_RIFEX.md y API_LICENCIAS.md §3 de Notebook).
//
// - Solo servidor → servidor: el token acotado WARP_LICENSING_CATALOG_TOKEN vive en el servidor de Rifex y nunca
//   llega al navegador. No es el token de billing ni abre nada más del motor.
// - Motor del PROPIO entorno: WARP_LICENSING_API_URL si está definida; si no, la URL de billing del entorno
//   (WARP_BILLING_API_URL). Nunca WARP_PROD_* (la fuente PROD de solo lectura de DEV no se usa para escribir).
// - El motor es la autoridad: aquí se validan los mismos formatos para avisar antes, pero lo que el motor rechaza
//   se muestra tal cual. Cambiar precio o duración no altera lo ya cobrado ni las licencias vigentes.
// Import relativo y sin JSX: lo usa node:test.

export const CATALOG_PATH = '/api/v1/admin/licensing/catalog';
export const REVOKE_PATH = '/api/v1/admin/licensing/revoke';
export const BUILTIN_PRODUCTS = Object.freeze(['arriendo-vehiculos', 'arriendo-maquinaria', 'warp-rent']);
export const MIN_TOKEN_LENGTH = 24;
const ID_RE = /^[a-z0-9][a-z0-9-]{2,39}$/;
const PRICE_RE = /^\d{1,5}\.\d{2}$/;
const TIMEOUT_MS = 10000;

export function catalogEnv(env = process.env) {
  const token = String(env.WARP_LICENSING_CATALOG_TOKEN || '');
  const url = String(env.WARP_LICENSING_API_URL || env.WARP_BILLING_API_URL || '').trim().replace(/\/+$/, '');
  if (token.length < MIN_TOKEN_LENGTH || !/^https:\/\//i.test(url)) return null;
  return { base: url, token, host: new URL(url).host };
}

const intOrNull = (v) => (v === null || v === undefined || v === '' ? null : Number.isInteger(Number(v)) ? Number(v) : NaN);

// Valida el formulario. Devuelve { ok, product } o { ok:false, error, field }.
export function validateProduct(input, { creating = true } = {}) {
  const i = input && typeof input === 'object' ? input : {};
  const id = String(i.id || '').trim();
  if (!ID_RE.test(id)) return { ok: false, error: 'id_invalido', field: 'id' };
  if (creating && BUILTIN_PRODUCTS.includes(id)) return { ok: false, error: 'PRODUCT_RESERVED', field: 'id' };
  const name = String(i.name || '').trim();
  if (name.length < 2 || name.length > 80) return { ok: false, error: 'nombre_invalido', field: 'name' };
  const priceUsd = String(i.priceUsd ?? '').trim().replace(',', '.');
  if (!PRICE_RE.test(priceUsd) || Number(priceUsd) <= 0) return { ok: false, error: 'precio_invalido', field: 'priceUsd' };
  const currency = String(i.currency || 'USD').toUpperCase();
  if (currency !== 'USD') return { ok: false, error: 'CURRENCY_UNSUPPORTED', field: 'currency' };
  const durationMonths = intOrNull(i.durationMonths);
  if (!Number.isInteger(durationMonths) || durationMonths < 1 || durationMonths > 60) return { ok: false, error: 'duracion_invalida', field: 'durationMonths' };
  const trialDays = intOrNull(i.trialDays ?? 0);
  if (!Number.isInteger(trialDays) || trialDays < 0 || trialDays > 365) return { ok: false, error: 'prueba_invalida', field: 'trialDays' };
  const maxInstallations = intOrNull(i.maxInstallations);
  if (maxInstallations !== null && (!Number.isInteger(maxInstallations) || maxInstallations < 1)) return { ok: false, error: 'cupo_invalido', field: 'maxInstallations' };
  const r = i.renewal && typeof i.renewal === 'object' ? i.renewal : {};
  const earlyRenewalWindowDays = intOrNull(r.earlyRenewalWindowDays);
  if (earlyRenewalWindowDays !== null && (!Number.isInteger(earlyRenewalWindowDays) || earlyRenewalWindowDays < 1 || earlyRenewalWindowDays > 365)) return { ok: false, error: 'ventana_invalida', field: 'earlyRenewalWindowDays' };
  const stackOnActive = r.stackOnActive === undefined ? true : r.stackOnActive === true || r.stackOnActive === 'true';
  const enabled = i.enabled === undefined ? true : i.enabled === true || i.enabled === 'true';
  return { ok: true, product: { id, name, priceUsd, currency: 'USD', durationMonths, trialDays, maxInstallations, enabled, renewal: { earlyRenewalWindowDays, stackOnActive } } };
}

const pick = (o, keys) => { for (const k of keys) if (o && o[k] !== undefined && o[k] !== null) return o[k]; return null; };
function listOf(json) {
  if (Array.isArray(json)) return json;
  for (const k of ['products', 'catalog', 'items', 'data']) { const v = json?.[k]; if (Array.isArray(v)) return v; }
  return [];
}

// Normaliza GET /admin/licensing/catalog. Solo campos del producto y la auditoría; nada de claves ni sitios.
export function normalizeCatalog(json) {
  const products = listOf(json).map((p) => {
    const id = String(pick(p, ['id', 'module']) || '');
    const origin = String(pick(p, ['origin', 'source']) || (BUILTIN_PRODUCTS.includes(id) ? 'builtin' : 'catalog'));
    const renewal = p?.renewal && typeof p.renewal === 'object' ? p.renewal : {};
    return {
      id,
      name: String(pick(p, ['name', 'productName']) || id).slice(0, 80),
      price_usd: pick(p, ['priceUsd', 'price_usd']) === null ? null : String(pick(p, ['priceUsd', 'price_usd'])),
      currency: String(pick(p, ['currency']) || 'USD'),
      duration_months: pick(p, ['durationMonths', 'termMonths']),
      trial_days: pick(p, ['trialDays']) ?? 0,
      max_installations: pick(p, ['maxInstallations']),
      enabled: pick(p, ['enabled']) !== false,
      installations: pick(p, ['installations', 'installationsInUse']),
      price_configured: pick(p, ['priceConfigured']) !== false,
      early_renewal_window_days: renewal.earlyRenewalWindowDays ?? null,
      stack_on_active: renewal.stackOnActive !== false,
      origin,
      readonly: origin === 'builtin' || BUILTIN_PRODUCTS.includes(id),
    };
  }).filter((p) => ID_RE.test(p.id));
  const rawLog = Array.isArray(json?.log) ? json.log : Array.isArray(json?.audit) ? json.audit : [];
  const log = rawLog.slice(0, 20).map((e) => ({
    at: pick(e, ['at', 'createdAt', 'ts']) || null,
    action: String(pick(e, ['action', 'op']) || ''),
    product_id: String(pick(e, ['id', 'productId', 'module']) || ''),
    actor: String(pick(e, ['actor']) || ''),
  }));
  return { products, log };
}

async function call(env, method, path, body, fetchImpl) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetchImpl(env.base + path, {
      method,
      headers: { Authorization: `Bearer ${env.token}`, Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      cache: 'no-store',
      signal: ctrl.signal,
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      const code = json?.error?.code || (res.status === 401 || res.status === 403 ? 'motor_rechaza_token' : 'motor_error');
      return { ok: false, status: res.status, error: String(code).slice(0, 60) };
    }
    return { ok: true, status: res.status, json };
  } catch {
    return { ok: false, status: 503, error: 'motor_no_responde' };
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchCatalog({ env, fetchImpl = globalThis.fetch }) {
  const r = await call(env, 'GET', CATALOG_PATH, null, fetchImpl);
  return r.ok ? { ok: true, ...normalizeCatalog(r.json) } : r;
}

export async function saveProduct({ env, product, creating, fetchImpl = globalThis.fetch }) {
  return call(env, creating ? 'POST' : 'PUT', CATALOG_PATH, product, fetchImpl);
}

// Revocación administrativa: por sitio + módulo, o por pago concreto (devuelve el período de ese pago).
export function validateRevoke(input) {
  const i = input && typeof input === 'object' ? input : {};
  const reason = String(i.reason || '').trim();
  if (reason.length < 3 || reason.length > 200) return { ok: false, error: 'motivo_invalido' };
  if (i.paymentRef) {
    const paymentRef = String(i.paymentRef).trim();
    if (!/^paypal:[A-Za-z0-9-]{4,64}$/.test(paymentRef)) return { ok: false, error: 'payment_ref_invalido' };
    return { ok: true, body: { paymentRef, reason } };
  }
  const module = String(i.module || '').trim();
  if (!ID_RE.test(module)) return { ok: false, error: 'modulo_invalido' };
  const installationId = String(i.installationId || '').trim();
  const siteUrl = String(i.siteUrl || '').trim();
  if (/^inst_[A-Za-z0-9]{4,64}$/.test(installationId)) return { ok: true, body: { installationId, module, reason } };
  if (/^https:\/\/[^/\s]+$/.test(siteUrl)) return { ok: true, body: { siteUrl, module, reason } };
  return { ok: false, error: 'sitio_invalido' };
}

export async function revokeLicense({ env, body, fetchImpl = globalThis.fetch }) {
  return call(env, 'POST', REVOKE_PATH, body, fetchImpl);
}
