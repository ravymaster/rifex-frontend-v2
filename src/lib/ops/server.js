// src/lib/ops/server.js
// CENTRO DE OPERACIONES — lectura de datos para /admin (2026-12-29). SOLO SERVIDOR: lo importan
// las rutas /api/admin/ops/* (todas con resolveAdmin). La URL y el token de solo lectura del motor
// (WARP_BILLING_* en DEV, WARP_PROD_BILLING_* en rifex.pro; ver opsWarpEnv) nunca salen de aquí ni llegan al navegador.
//
// Reglas (misión «Centro de operaciones Rifex 2027», RESPUESTAS_NOTEBOOK.md del 28-12):
//   - Solo GET a rutas admin de lectura del motor: licensing, enrollment/sites, billing/sites,
//     billing/recharges, billing/finance y billing/consumption (esta última solo al abrir un sitio).
//   - Caché en memoria de 5 minutos por ruta (cada instancia del servidor). «Actualizar» la salta.
//   - Un dato que no responde queda «No disponible» con su motivo; nunca se reemplaza por cero.
//   - Sin escrituras en el motor y sin telemetría nueva.
import { refundedPaymentRefs } from '../contratosLicenseNotice.js';
import { normalizeSite, normalizeConsumption, normalizeRecharge, fetchWarpIaView, resolveSourceEnv, DEFAULT_SOURCE, WARP_IA_SOURCES, SITE_ID_RE } from '../warpIaPanel.js';
import { normalizeLicensingInstallations, normalizeEnrollmentSites, crossInstallations, installationCountersOps, licenseCounters } from './installations.js';
import { mergeLicensePayments, summarizeLicenses, summarizeIa, consolidate } from './finance.js';
import { aggregateDownloads, PRODUCTS } from './downloads.js';
import { countByStatus } from './support.js';
import { DOWNLOADS as WARP_RENT_DOWNLOADS } from '../warpRentDownloads.js';
import { TICKETS_DOWNLOADS } from '../warpTicketsDownloads.js';
import { compareVersions } from '../warpPluginChannel.js';

export const CACHE_TTL_MS = 5 * 60 * 1000;
const TIMEOUT_MS = 8000;
export const ROUTES = Object.freeze({
  licensing: '/api/v1/admin/licensing',
  enrollment: '/api/v1/admin/enrollment/sites',
  billingSites: '/api/v1/admin/billing/sites',
  consumption: '/api/v1/admin/billing/consumption',
  recharges: '/api/v1/admin/billing/recharges',
});

const cache = new Map();
export function clearOpsCache() { cache.clear(); }

async function cached(key, fresh, loader) {
  const hit = cache.get(key);
  if (!fresh && hit && Date.now() - hit.at < CACHE_TTL_MS) return { ...hit.value, cached: true };
  const value = await loader();
  // Los errores se guardan solo 30 s para no martillar al motor si está caído.
  cache.set(key, { at: value.ok === false ? Date.now() - CACHE_TTL_MS + 30000 : Date.now(), value });
  return { ...value, cached: false };
}

// Fuente del motor: la MISMA regla que /admin/ia. En develop (Rifex DEV) la fuente es siempre Warp DEV
// (DEFAULT_SOURCE); en main (rifex.pro) la regla de warpIaSourceMode lee solo Warp PROD.
export function opsWarpEnv(env = process.env) {
  const r = resolveSourceEnv(DEFAULT_SOURCE, env);
  return r.env || null;
}

export function warpConfigured(env = process.env) {
  return Boolean(opsWarpEnv(env));
}

// GET de solo lectura al motor. Devuelve { ok, json, fetched_at } o { ok:false, error }.
export async function readWarp(route, query = {}, { env = process.env, fetchImpl = globalThis.fetch, fresh = false } = {}) {
  const src = opsWarpEnv(env);
  if (!src) return { ok: false, error: 'motor_no_configurado' };
  const qs = new URLSearchParams(Object.entries(query).filter(([, v]) => v !== undefined && v !== null && v !== '').map(([k, v]) => [k, String(v)])).toString();
  const key = `${route}?${qs}`;
  return cached(key, fresh, async () => {
    const base = String(src.WARP_BILLING_API_URL).replace(/\/+$/, '');
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    try {
      const res = await fetchImpl(`${base}${route}${qs ? `?${qs}` : ''}`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${src.WARP_BILLING_READ_TOKEN}`, Accept: 'application/json' },
        cache: 'no-store',
        signal: ctrl.signal,
      });
      if (res.status === 401 || res.status === 403) return { ok: false, error: 'motor_rechaza_token' };
      if (res.status === 404) return { ok: false, error: 'ruta_no_disponible' };
      if (res.status === 503) return { ok: false, error: 'servicio_apagado' };
      if (!res.ok) return { ok: false, error: 'motor_error' };
      const json = await res.json().catch(() => null);
      if (!json || json.ok === false) return { ok: false, error: 'formato_no_reconocido' };
      return { ok: true, json, fetched_at: new Date().toISOString() };
    } catch {
      return { ok: false, error: 'motor_no_responde' };
    } finally {
      clearTimeout(timer);
    }
  });
}

// Vistas de /admin/ia (recargas, finanzas) con la misma caché.
async function iaView(view, opts) {
  return cached(`ia:${view}`, opts.fresh, async () => {
    const r = await fetchWarpIaView(view, { env: opts.env, fetchImpl: opts.fetchImpl });
    return r.available ? { ok: true, items: r.items, meta: r.meta } : { ok: false, error: r.reason || 'motor_no_responde' };
  });
}

// ---------- Instalaciones y licencias ----------
export async function loadInstallations(opts = {}) {
  const [lic, enr, bil] = await Promise.all([
    readWarp(ROUTES.licensing, {}, opts),
    readWarp(ROUTES.enrollment, {}, opts),
    readWarp(ROUTES.billingSites, {}, opts),
  ]);
  const licensing = lic.ok ? normalizeLicensingInstallations(lic.json) : [];
  const enrollment = enr.ok ? normalizeEnrollmentSites(enr.json) : [];
  const billing = bil.ok && Array.isArray(bil.json.sites) ? bil.json.sites.map(normalizeSite).filter((s) => s.site_id) : [];
  const rows = crossInstallations({ licensing, enrollment, billing });
  return {
    sources: {
      licensing: lic.ok ? { ok: true } : { ok: false, error: lic.error },
      enrollment: enr.ok ? { ok: true } : { ok: false, error: enr.error },
      billing: bil.ok ? { ok: true } : { ok: false, error: bil.error },
    },
    rows,
    counters: installationCountersOps(rows),
    license_counters: lic.ok ? licenseCounters(licensing) : null,
    licensing,
    billing,
    fetched_at: new Date().toISOString(),
  };
}

// Detalle de un sitio del asistente: consumo individual (una sola llamada a consumption, al abrir).
export async function loadSiteDetail(siteId, opts = {}) {
  if (typeof siteId !== 'string' || !SITE_ID_RE.test(siteId)) return { ok: false, error: 'sitio_invalido' };
  const [site, cons, rec] = await Promise.all([
    readWarp(ROUTES.billingSites, { siteId }, opts),
    readWarp(ROUTES.consumption, { siteId, days: 30 }, opts),
    readWarp(ROUTES.recharges, { siteId, limit: 50 }, opts),
  ]);
  const siteRaw = site.ok ? (Array.isArray(site.json.sites) ? site.json.sites.find((s) => s?.siteId === siteId) : site.json.site) : null;
  const normalized = siteRaw ? normalizeSite(siteRaw) : { site_id: siteId, site_name: null, wallet_currency: null };
  return {
    ok: true,
    site: siteRaw ? normalized : null,
    site_error: site.ok ? (siteRaw ? null : 'sin_datos') : site.error,
    consumption: cons.ok ? normalizeConsumption(normalized, cons.json.consumption || cons.json) : null,
    consumption_error: cons.ok ? null : cons.error,
    recharges: rec.ok && Array.isArray(rec.json.recharges) ? rec.json.recharges.map(normalizeRecharge) : null,
    recharges_error: rec.ok ? null : rec.error,
    fetched_at: new Date().toISOString(),
  };
}

// ---------- Productos y descargas (Supabase de Rifex) ----------
export async function loadDownloadRows(supabase) {
  const { data, error } = await supabase.from('download_counts').select('product, version, day, channel, count').limit(10000);
  if (error) return { ok: false, error: 'tabla_no_disponible' };
  return { ok: true, rows: data || [] };
}

export async function loadProducts(supabase) {
  const releases = async (table) => {
    const { data, error } = await supabase.from(table).select('version, size, published, created_at, tested, requires, requires_php').order('created_at', { ascending: false }).limit(100);
    return error ? null : data || [];
  };
  const [wa, cu, dl] = await Promise.all([releases('warp_plugin_releases'), releases('contratos_plugin_releases'), loadDownloadRows(supabase)]);
  const counts = {};
  if (dl.ok) for (const r of dl.rows) counts[`${r.product}@${r.version}`] = (counts[`${r.product}@${r.version}`] || 0) + (Number(r.count) || 0);
  const withCounts = (key, list) => (list === null ? null : list.map((r) => ({ ...r, downloads: dl.ok ? counts[`${key}@${r.version}`] || 0 : null })));
  const warpRent = (prefix, key) => WARP_RENT_DOWNLOADS.filter((d) => d.file.startsWith(prefix)).map((d) => ({ version: d.version, size: d.size, published: true, created_at: null, file: d.file, downloads: dl.ok ? counts[`${key}@${d.version}`] || 0 : null }));
  const products = PRODUCTS.map((p) => {
    let versions;
    if (p.key === 'warp-assistant') versions = withCounts(p.key, wa);
    else if (p.key === 'contratos-universales') versions = withCounts(p.key, cu);
    else if (p.key === 'warp-tickets') versions = TICKETS_DOWNLOADS.map((d) => ({ version: d.version, size: d.size, published: true, created_at: null, file: d.file, downloads: dl.ok ? counts[`${p.key}@${d.version}`] || 0 : null }));
    else versions = warpRent(p.key === 'warp-rent-theme' ? 'warp-rent-theme-' : 'warp-rent-core-', p.key);
    // Vigente = la versión publicada más alta (igual que el manifest del canal), no la última registrada.
    const published = versions ? versions.filter((v) => v.published).sort((a, b) => compareVersions(b.version, a.version)) : null;
    return {
      ...p,
      versions,
      current: published && published.length ? published[0].version : null,
      published_count: published ? published.length : null,
      total_downloads: versions && dl.ok ? versions.reduce((s, v) => s + (v.downloads || 0), 0) : null,
      channel: p.key === 'warp-assistant' || p.key === 'contratos-universales' ? 'Actualizaciones automáticas desde rifex.pro' : 'Descarga manual desde rifex.pro (sin canal de actualización)',
      wordpress_org: p.source === 'warp-rent' || p.key === 'warp-tickets' ? 'En preparación (no enviado)' : 'No aplica',
    };
  });
  return { products, downloads_ok: dl.ok };
}

export async function loadDownloads(supabase, { days = 30 } = {}) {
  const dl = await loadDownloadRows(supabase);
  if (!dl.ok) return { ok: false, error: dl.error };
  return { ok: true, ...aggregateDownloads(dl.rows, { days }) };
}

// ---------- Finanzas ----------
export async function loadFinance(supabase, opts = {}) {
  const [lic, notice, rec, fin, assisted, revs] = await Promise.all([
    readWarp(ROUTES.licensing, {}, opts),
    supabase.from('contracts_license_payments').select('payment_ref, amount_usd, confirmed_at, module, service_module, site_url').order('confirmed_at', { ascending: false }).limit(2000),
    iaView('recargas', opts),
    iaView('finanzas', opts),
    supabase.from('warp_pilot_requests').select('id', { count: 'exact', head: true }),
    supabase.from('contracts_license_revocations').select('payment_ref, reason').not('payment_ref', 'is', null).limit(2000),
  ]);
  const enginePayments = lic.ok ? normalizeLicensingInstallations(lic.json).flatMap((i) => i.payments) : [];
  const noticeRows = notice.error ? [] : notice.data || [];
  const merged = mergeLicensePayments(enginePayments, noticeRows, refundedPaymentRefs(revs?.error ? [] : revs?.data || []));
  const licenses = lic.ok || !notice.error ? summarizeLicenses(merged, { engineAvailable: lic.ok, noticeAvailable: !notice.error }) : null;
  const ia = rec.ok ? summarizeIa(rec.items, fin.ok ? fin.meta?.totals : null) : null;
  const assistedCount = assisted.error ? null : assisted.count;
  return {
    licenses,
    license_payments: merged.slice(0, 200),
    ia,
    ia_errors: { recargas: rec.ok ? null : rec.error, finanzas: fin.ok ? null : fin.error },
    sources: { licensing: lic.ok ? null : lic.error, aviso: notice.error ? 'tabla_no_disponible' : null },
    consolidated: consolidate({ licenses, ia, assistedRequests: assistedCount }),
    fetched_at: new Date().toISOString(),
  };
}

// ---------- Soporte ----------
export async function loadSupportSummary(supabase) {
  const [t, w] = await Promise.all([
    supabase.from('support_tickets').select('status, category').limit(5000),
    supabase.from('warp_pilot_requests').select('status').limit(5000),
  ]);
  const pilotOpen = w.error ? null : (w.data || []).filter((r) => !['activo', 'cancelado', 'incompatible', 'pausado'].includes(r.status)).length;
  return {
    tickets: t.error ? null : countByStatus(t.data || []),
    hosting_open: t.error ? null : (t.data || []).filter((r) => r.category === 'hosting' && r.status !== 'resuelto').length,
    pilot_open: pilotOpen,
  };
}

// ---------- Estado de servicios ----------
export async function loadServiceStatus(supabase, opts = {}) {
  const env = opts.env || process.env;
  const out = [];
  const timed = async (fn) => { const t = Date.now(); const r = await fn(); return { ...r, latency_ms: Date.now() - t }; };
  const db = await timed(async () => {
    const { error } = await supabase.from('warp_plugin_releases').select('version', { head: true, count: 'exact' });
    return error ? { status: 'error', detail: 'No responde' } : { status: 'ok', detail: 'Responde' };
  });
  out.push({ key: 'supabase', label: 'Base de datos de Rifex (Supabase)', ...db });
  for (const [key, label, route] of [['motor_licencias', 'Motor Warp · licencias', ROUTES.licensing], ['motor_enrolamiento', 'Motor Warp · sitios del asistente', ROUTES.enrollment], ['motor_billing', 'Motor Warp · saldo y cobros de IA', ROUTES.billingSites]]) {
    if (!warpConfigured(env)) { out.push({ key, label, status: 'sin_configurar', detail: 'Falta la lectura del motor en este entorno', latency_ms: null }); continue; }
    const r = await timed(() => readWarp(route, {}, opts));
    // La fuente queda a la vista para supervisar que rifex.pro lea solo Warp PROD.
    const srcLabel = WARP_IA_SOURCES[DEFAULT_SOURCE].label;
    out.push({ key, label, status: r.ok ? 'ok' : 'error', detail: `${srcLabel} · ${r.ok ? (r.cached ? 'Responde (dato en caché)' : 'Responde') : r.error}`, latency_ms: r.cached ? null : r.latency_ms });
  }
  const channel = async (table) => {
    // Misma regla que «Productos y versiones» y que el manifest: la versión publicada más alta.
    const { data, error } = await supabase.from(table).select('version').eq('published', true).limit(500);
    if (error) return { status: 'error', detail: 'No responde' };
    const top = (data || []).map((r) => r.version).sort((a, b) => compareVersions(b, a))[0];
    return top ? { status: 'ok', detail: `Versión publicada ${top}` } : { status: 'error', detail: 'Sin versión publicada' };
  };
  out.push({ key: 'canal_asistente', label: 'Canal de actualizaciones · Warp Assistant', ...(await timed(() => channel('warp_plugin_releases'))) });
  out.push({ key: 'canal_contratos', label: 'Canal de actualizaciones · Contratos Universales', ...(await timed(() => channel('contratos_plugin_releases'))) });
  out.push({ key: 'descargas_warp_rent', label: 'Descargas de Warp Rent', status: WARP_RENT_DOWNLOADS.length ? 'ok' : 'error', detail: WARP_RENT_DOWNLOADS.map((d) => `${d.title} ${d.version}`).join(' · '), latency_ms: null });
  const counter = await timed(async () => {
    const { error } = await supabase.from('download_counts').select('product', { head: true, count: 'exact' });
    return error ? { status: 'error', detail: 'Falta la tabla download_counts' } : { status: 'ok', detail: 'Contando' };
  });
  out.push({ key: 'contador_descargas', label: 'Contador de descargas', ...counter });
  const tickets = await timed(async () => {
    const { error } = await supabase.from('support_tickets').select('id', { head: true, count: 'exact' });
    return error ? { status: 'error', detail: 'Falta la tabla support_tickets' } : { status: 'ok', detail: 'Recibiendo' };
  });
  out.push({ key: 'bandeja_soporte', label: 'Bandeja de soporte', ...tickets });
  const lastNotice = await supabase.from('contracts_license_payments').select('last_received_at').order('last_received_at', { ascending: false }).limit(1);
  out.push({
    key: 'aviso_licencias', label: 'Aviso firmado de pagos de licencias',
    status: env.CONTRATOS_LICENSING_SECRET && String(env.CONTRATOS_LICENSING_SECRET).length >= 32 ? 'ok' : 'sin_configurar',
    detail: lastNotice.error ? 'No se pudo leer el último aviso' : (lastNotice.data?.[0]?.last_received_at ? `Último aviso: ${lastNotice.data[0].last_received_at}` : 'Aún sin avisos'),
    latency_ms: null,
  });
  const mail = String(env.ENABLE_EMAILS || '').toLowerCase() === 'true' && env.RESEND_API_KEY && env.EMAIL_FROM;
  out.push({ key: 'correo', label: 'Correo saliente (respuestas de soporte)', status: mail ? 'ok' : 'sin_configurar', detail: mail ? 'Activo' : 'Desactivado en este entorno: las respuestas quedan registradas pero no se envían', latency_ms: null });
  const prod = env.WARP_PROD_BILLING_API_URL && env.WARP_PROD_BILLING_READ_TOKEN;
  out.push({ key: 'lectura_prod', label: 'Lectura de Warp PROD (Ganancias de /admin/ia)', status: prod ? 'ok' : 'sin_configurar', detail: prod ? 'Configurada' : 'No configurada', latency_ms: null });
  return { services: out, checked_at: new Date().toISOString() };
}
