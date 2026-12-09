// CONTRATOS UNIVERSALES — reporte de cada instalación al panel de Rifex.
// POST /api/contratos/v1/sites/report, con Authorization: Bearer <site_token> y el JSON de
// CU_License::panel_data() (contratos-universales/includes/class-cu-license.php).
//
// Autenticación: el site_token lo emite el servicio de licencias (Notebook). Rifex nunca guarda el
// token: solo su SHA-256 en public.contracts_site_tokens, ligado a site_id, host del sitio y módulo.
// Un reporte se acepta solo si el hash existe, no está revocado y coincide con site_id, host y módulo.
// Mientras el servicio real no exista, los tokens del servicio SIMULADO del plugin se registran a mano
// con source='simulado' y sus filas quedan marcadas como simuladas en el panel.
//
// Rifex guarda solo el último estado (sin contratos, firmas, PDF ni Finanzas). El pago se MUESTRA solo
// cuando el token es del servicio y vienen payment_ref y payment_status; si no, «Sin informar».
import crypto from "node:crypto";

export const REPORT_MAX_BYTES = 4096;
export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
export const MODULE_RE = /^[a-z]{3,24}$/;
export const KNOWN_MODULES = Object.freeze({
  vehiculos: "Arriendo de vehículos",
  maquinaria: "Maquinaria y herramientas",
  bodegas: "Bodegas y estacionamientos",
  locales: "Locales y oficinas",
  eventos: "Equipos para eventos",
});
export const STATUS_LABEL = Object.freeze({
  trial: "Prueba",
  active: "Licencia activa",
  expired: "Vencida",
  none: "Sin prueba",
  sin_estado: "Sin estado",
});
export const PAYMENT_STATUSES = Object.freeze(["pendiente", "confirmado", "cancelado"]);
const VERSION_RE = /^\d+\.\d+\.\d+(?:-[A-Za-z0-9.]+)?$/;
const TOKEN_RE = /^[A-Za-z0-9._~+/=-]{16,256}$/;

export function sha256Hex(s) {
  return crypto.createHash("sha256").update(String(s), "utf8").digest("hex");
}

export function bearerToken(header) {
  const m = /^Bearer\s+(\S+)$/.exec(String(header || "").trim());
  return m && TOKEN_RE.test(m[1]) ? m[1] : null;
}

// Host normalizado (minúsculas, con puerto si no es el por defecto). null si la URL no es http(s).
export function siteHost(url) {
  try {
    const u = new URL(String(url));
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    if (u.username || u.password) return null;
    return u.host.toLowerCase();
  } catch {
    return null;
  }
}

// Fechas del plugin: «AAAA-MM-DD HH:MM:SS» en UTC o ISO 8601. Devuelve ISO o null; undefined si es inválida.
export function parseUtc(v) {
  if (v === null || v === undefined || v === "") return null;
  const s = String(v).trim();
  let iso = null;
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(s)) iso = s.replace(" ", "T") + "Z";
  else if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(s)) iso = s;
  if (!iso) return undefined;
  const t = Date.parse(iso);
  return Number.isFinite(t) ? new Date(t).toISOString() : undefined;
}

// Valida el JSON del reporte. Devuelve { ok, report } o { ok:false, error }.
export function validateReport(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return { ok: false, error: "cuerpo_invalido" };
  const siteId = String(body.site_id || "").toLowerCase();
  if (!UUID_RE.test(siteId)) return { ok: false, error: "site_id_invalido" };
  const url = String(body.site_url || "");
  if (url.length > 300 || !siteHost(url)) return { ok: false, error: "site_url_invalido" };
  const module = String(body.module || "");
  if (!MODULE_RE.test(module)) return { ok: false, error: "module_invalido" };
  const version = String(body.plugin_version || "");
  if (!VERSION_RE.test(version)) return { ok: false, error: "plugin_version_invalida" };
  const status = String(body.status || "");
  if (!Object.prototype.hasOwnProperty.call(STATUS_LABEL, status)) return { ok: false, error: "status_invalido" };
  const trialEnds = parseUtc(body.trial_ends_at);
  const licenseEnds = parseUtc(body.license_ends_at);
  const reportedAt = parseUtc(body.reported_at);
  if (trialEnds === undefined || licenseEnds === undefined) return { ok: false, error: "fecha_invalida" };
  if (!reportedAt) return { ok: false, error: "reported_at_invalido" };
  const ref = body.payment_ref === null || body.payment_ref === undefined || body.payment_ref === "" ? null : String(body.payment_ref);
  if (ref !== null && (ref.length > 80 || !/^[A-Za-z0-9._:-]+$/.test(ref))) return { ok: false, error: "payment_ref_invalido" };
  const pst = body.payment_status === null || body.payment_status === undefined || body.payment_status === "" ? null : String(body.payment_status);
  if (pst !== null && !PAYMENT_STATUSES.includes(pst)) return { ok: false, error: "payment_status_invalido" };
  return {
    ok: true,
    report: { site_id: siteId, site_url: url, module, plugin_version: version, status, trial_ends_at: trialEnds, license_ends_at: licenseEnds, payment_ref: ref, payment_status: pst, reported_at: reportedAt },
  };
}

// Comprueba el token contra el registro. tokenRow = fila de contracts_site_tokens por token_sha256 (o null).
export function checkTokenRow(tokenRow, report) {
  if (!tokenRow || tokenRow.revoked_at) return { ok: false, error: "token_no_valido" };
  if (tokenRow.site_id !== report.site_id) return { ok: false, error: "token_no_corresponde" };
  if (tokenRow.site_host !== siteHost(report.site_url)) return { ok: false, error: "token_no_corresponde" };
  if (tokenRow.module !== report.module) return { ok: false, error: "token_no_corresponde" };
  return { ok: true, source: tokenRow.source };
}

// Fila a guardar (upsert por site_id + module). first_seen_at queda con su valor por defecto en el alta.
export function rowFromReport(report, source, now = new Date()) {
  return { ...report, token_source: source, simulated: source !== "servicio", received_at: now.toISOString() };
}

// Pago visible: solo confirmado por el servicio y con referencia y estado presentes.
export function paymentView(row) {
  if (!row || row.token_source !== "servicio" || !row.payment_ref || !row.payment_status) return { informed: false, label: "Sin informar" };
  return { informed: true, label: row.payment_status, ref: row.payment_ref };
}

// Estado mostrado: el último reporte del plugin (la verdad final es el servicio de licencias).
export function statusView(row, now = new Date()) {
  const label = STATUS_LABEL[row?.status] || "Sin estado";
  const ends = row?.status === "trial" ? row?.trial_ends_at : row?.status === "active" || row?.status === "expired" ? row?.license_ends_at || row?.trial_ends_at : null;
  let days = null;
  if (ends) days = Math.ceil((Date.parse(ends) - now.getTime()) / 86400000);
  return { label, ends: ends || null, days };
}
