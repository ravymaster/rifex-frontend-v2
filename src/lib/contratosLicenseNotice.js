// CONTRATOS UNIVERSALES — aviso firmado «licencia confirmada» del servicio de licencias del Notebook.
// Especificación: repo contratos-universales, docs/integracion-rifex/aviso-firmado-licencia.md (d593faa).
//
//   POST /api/contratos/v1/licenses/confirmed
//   x-warp-timestamp: <segundos epoch>
//   x-warp-signature: sha256=<HMAC-SHA256 hex de "<timestamp>.<cuerpo exacto>">
//   idempotency-key: paypal:<captureId>
//
// El servicio de licencias es quien confirma el pago; el plugin de WordPress no envía este aviso.
// Funciones puras (sin red ni base) para que se prueben con node:test.
import crypto from "node:crypto";

export const NOTICE_MAX_BYTES = 8192;
export const MAX_SKEW_SECONDS = 300;
export const MIN_SECRET_LENGTH = 32;

// Código del módulo en el servicio → código en el plugin y en el panel de Rifex.
// 2026-12-29 (Contratos 0.9.1): Arriendo de maquinaria se vende; antes su aviso se rechazaba con 400 module_desconocido.
// 2026-12-29: "warp-rent" se acepta SOLO como registro histórico (pagos del tema antes de que Warp Rent pasara a ser
// gratis el 2026-12-28, p. ej. el aviso pendiente del 25-12-2026). No reactiva la venta ni el licenciamiento de
// Warp Rent: el pago solo queda para Finanzas/Licencias del Centro de Operaciones y el panel de Contratos lo ignora.
export const SERVICE_MODULES = Object.freeze({ "arriendo-vehiculos": "vehiculos", "arriendo-maquinaria": "maquinaria", "warp-rent": "warprent" });
export const HISTORICAL_MODULES = Object.freeze(["warprent"]);

const PAYMENT_REF_RE = /^paypal:[A-Za-z0-9-]{4,64}$/;
const CHECKOUT_RE = /^co_[A-Za-z0-9]{4,64}$/;
const INSTALLATION_RE = /^inst_[A-Za-z0-9]{4,64}$/;
const AMOUNT_RE = /^\d{1,8}\.\d{2}$/;
const ISO_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?Z$/;

export function signatureFor(secret, timestamp, rawBody) {
  return crypto.createHmac("sha256", secret).update(`${timestamp}.`).update(rawBody).digest("hex");
}

// true solo si la cabecera es «sha256=<64 hex>» y coincide en tiempo constante.
export function verifySignature(secret, timestamp, rawBody, header) {
  const m = /^sha256=([0-9a-f]{64})$/.exec(String(header || "").trim());
  if (!m || !secret) return false;
  const expected = Buffer.from(signatureFor(secret, timestamp, rawBody), "hex");
  const given = Buffer.from(m[1], "hex");
  return given.length === expected.length && crypto.timingSafeEqual(given, expected);
}

// Vigencia: timestamp en segundos (solo dígitos) a no más de 300 s de ahora, en ambos sentidos.
export function checkTimestamp(header, nowMs = Date.now()) {
  const s = String(header || "").trim();
  if (!/^\d{9,11}$/.test(s)) return false;
  return Math.abs(Math.floor(nowMs / 1000) - Number(s)) <= MAX_SKEW_SECONDS;
}

// Origen https sin barra final ni ruta. Devuelve { url, host } o null.
export function httpsOrigin(v) {
  const s = String(v || "");
  if (s.length > 300) return null;
  try {
    const u = new URL(s);
    if (u.protocol !== "https:" || u.username || u.password) return null;
    if (u.origin !== s) return null;
    return { url: u.origin, host: u.host.toLowerCase() };
  } catch {
    return null;
  }
}

function isoDate(v) {
  const s = String(v || "");
  if (!ISO_RE.test(s)) return null;
  const t = Date.parse(s);
  return Number.isFinite(t) ? new Date(t).toISOString() : null;
}

// Valida el aviso ya parseado. Devuelve { ok, notice } o { ok:false, error }.
export function validateNotice(body, idempotencyKey) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return { ok: false, error: "cuerpo_invalido" };
  if (body.event !== "license.confirmed") return { ok: false, error: "event_invalido" };
  if (body.state !== "active") return { ok: false, error: "state_invalido" };
  if (body.currency !== "USD") return { ok: false, error: "currency_invalida" };
  const paymentRef = String(body.paymentRef || "");
  if (!PAYMENT_REF_RE.test(paymentRef)) return { ok: false, error: "payment_ref_invalido" };
  if (String(idempotencyKey || "").trim() !== paymentRef) return { ok: false, error: "idempotency_key_no_coincide" };
  const site = httpsOrigin(body.siteUrl);
  if (!site) return { ok: false, error: "site_url_invalido" };
  const serviceModule = String(body.module || "");
  const module = SERVICE_MODULES[serviceModule];
  if (!module) return { ok: false, error: "module_desconocido" };
  const checkoutId = String(body.checkoutId || "");
  if (!CHECKOUT_RE.test(checkoutId)) return { ok: false, error: "checkout_id_invalido" };
  const installationId = String(body.installationId || "");
  if (!INSTALLATION_RE.test(installationId)) return { ok: false, error: "installation_id_invalido" };
  const amount = String(body.amountUsd || "");
  if (!AMOUNT_RE.test(amount) || Number(amount) <= 0) return { ok: false, error: "amount_invalido" };
  const expiresAt = isoDate(body.expiresAt);
  const confirmedAt = isoDate(body.confirmedAt);
  if (!expiresAt || !confirmedAt) return { ok: false, error: "fecha_invalida" };
  const siteName = typeof body.siteName === "string" ? body.siteName.slice(0, 200) : "";
  return {
    ok: true,
    notice: {
      payment_ref: paymentRef,
      checkout_id: checkoutId,
      installation_id: installationId,
      site_url: site.url,
      site_host: site.host,
      site_name: siteName,
      module,
      service_module: serviceModule,
      state: "active",
      expires_at: expiresAt,
      amount_usd: amount,
      currency: "USD",
      confirmed_at: confirmedAt,
    },
  };
}

// Aviso con un paymentRef ya registrado: no se duplica y NO cambia nada del pago (ni el vencimiento,
// ni el importe, ni las fechas). Solo se anota que llegó otra entrega. Un pago nuevo trae un paymentRef
// nuevo y crea su propia fila; el vencimiento vigente del panel es el mayor de los pagos.
export const DUPLICATE_UPDATABLE = Object.freeze(["last_received_at", "deliveries"]);
export function duplicateUpdate(existing, _notice, now = new Date()) {
  return { last_received_at: now.toISOString(), deliveries: (Number(existing?.deliveries) || 1) + 1 };
}

// Vista del pago para el panel: el pago confirmado más reciente del sitio y módulo.
export function licensePaymentView(payments) {
  const list = (payments || []).slice().sort((a, b) => Date.parse(b.confirmed_at) - Date.parse(a.confirmed_at));
  if (!list.length) return { informed: false, label: "Sin informar" };
  const p = list[0];
  return {
    informed: true,
    label: "Confirmado",
    ref: p.payment_ref,
    amount_usd: Number(p.amount_usd).toFixed(2),
    confirmed_at: p.confirmed_at,
    checkout_id: p.checkout_id,
    count: list.length,
  };
}

// Vencimiento de la licencia pagada: el mayor expires_at de los pagos confirmados.
export function licenseEnds(payments) {
  let max = null;
  for (const p of payments || []) if (!max || Date.parse(p.expires_at) > Date.parse(max)) max = p.expires_at;
  return max;
}
