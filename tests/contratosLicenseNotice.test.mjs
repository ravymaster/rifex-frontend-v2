// tests/contratosLicenseNotice.test.mjs
// CONTRATOS UNIVERSALES — receptor del aviso firmado license.confirmed (spec contratos-universales
// d593faa, docs/integracion-rifex/aviso-firmado-licencia.md) y unión con el panel. Sin red ni base.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  signatureFor, verifySignature, checkTimestamp, validateNotice, duplicateUpdate,
  licensePaymentView, licenseEnds, httpsOrigin, SERVICE_MODULES, HISTORICAL_MODULES, MAX_SKEW_SECONDS, MIN_SECRET_LENGTH, DUPLICATE_UPDATABLE,
} from "../src/lib/contratosLicenseNotice.js";
import { mergeSites } from "../src/lib/contratosPanel.js";

const read = (p) => fs.readFileSync(p, "utf8");
const SECRET = "s".repeat(40);
// Cuerpo con los campos y el orden del servicio (valores ficticios de la especificación).
const BODY = '{"event":"license.confirmed","checkoutId":"co_8f2k1x","installationId":"inst_4c9d2e","siteUrl":"https://rentadora-ejemplo.cl","siteName":"Rentadora Ejemplo","module":"arriendo-vehiculos","state":"active","expiresAt":"2027-12-09T15:04:05.000Z","paymentRef":"paypal:9XY12345AB678901C","amountUsd":"49.00","currency":"USD","confirmedAt":"2026-12-09T15:04:05.000Z"}';
const KEY = "paypal:9XY12345AB678901C";
const NOW = Date.parse("2026-12-09T15:05:00Z");
const TS = String(Math.floor(NOW / 1000));

test("AVISO 1: firma HMAC-SHA256 de «timestamp.cuerpo» sobre los bytes exactos", () => {
  const sig = "sha256=" + signatureFor(SECRET, TS, Buffer.from(BODY));
  assert.equal(verifySignature(SECRET, TS, Buffer.from(BODY), sig), true);
  // Re-serializar el JSON (otro orden o espacios) rompe la firma: hay que usar el cuerpo crudo.
  const reser = JSON.stringify(JSON.parse(BODY), null, 1);
  assert.equal(verifySignature(SECRET, TS, Buffer.from(reser), sig), false);
  assert.equal(verifySignature(SECRET, String(Number(TS) + 1), Buffer.from(BODY), sig), false);
  assert.equal(verifySignature("otro-secreto-".repeat(4), TS, Buffer.from(BODY), sig), false);
  for (const bad of ["", "sha256=", sig.toUpperCase(), sig.replace("sha256=", ""), "sha1=" + sig.slice(7), sig.slice(0, -2)]) {
    assert.equal(verifySignature(SECRET, TS, Buffer.from(BODY), bad), false, bad);
  }
});

test("AVISO 2: vigencia de 300 s en ambos sentidos", () => {
  assert.equal(MAX_SKEW_SECONDS, 300);
  assert.equal(checkTimestamp(TS, NOW), true);
  assert.equal(checkTimestamp(String(Number(TS) - 300), NOW), true);
  assert.equal(checkTimestamp(String(Number(TS) + 300), NOW), true);
  assert.equal(checkTimestamp(String(Number(TS) - 301), NOW), false);
  assert.equal(checkTimestamp(String(Number(TS) + 301), NOW), false);
  for (const bad of ["", "abc", "1.5", "-1", String(NOW)]) assert.equal(checkTimestamp(bad, NOW), false, bad);
});

test("AVISO 3: validación del cuerpo y del idempotency-key", () => {
  const ok = validateNotice(JSON.parse(BODY), KEY);
  assert.equal(ok.ok, true);
  assert.deepEqual(ok.notice, {
    payment_ref: KEY, checkout_id: "co_8f2k1x", installation_id: "inst_4c9d2e",
    site_url: "https://rentadora-ejemplo.cl", site_host: "rentadora-ejemplo.cl", site_name: "Rentadora Ejemplo", product_name: "",
    module: "vehiculos", service_module: "arriendo-vehiculos", state: "active",
    expires_at: "2027-12-09T15:04:05.000Z", amount_usd: "49.00", currency: "USD", confirmed_at: "2026-12-09T15:04:05.000Z",
  });
  assert.equal(SERVICE_MODULES["arriendo-vehiculos"], "vehiculos");
  // 0.9.1: el aviso de Maquinaria se acepta (antes 400 module_desconocido).
  assert.equal(SERVICE_MODULES["arriendo-maquinaria"], "maquinaria");
  const maq = validateNotice({ ...JSON.parse(BODY), module: "arriendo-maquinaria", amountUsd: "12.90" }, KEY);
  assert.equal(maq.ok, true);
  assert.equal(maq.notice.module, "maquinaria");
  assert.equal(maq.notice.service_module, "arriendo-maquinaria");
  // warp-rent: solo registro histórico (aviso pendiente del 25-12-2026), sin reactivar su venta.
  const wr = validateNotice({ ...JSON.parse(BODY), module: "warp-rent", amountUsd: "12.90" }, KEY);
  assert.equal(wr.ok, true);
  assert.equal(wr.notice.module, "warprent");
  assert.ok(HISTORICAL_MODULES.includes("warprent"));
  const b = JSON.parse(BODY);
  const cases = {
    event_invalido: { event: "license.updated" },
    state_invalido: { state: "trial" },
    currency_invalida: { currency: "CLP" },
    payment_ref_invalido: { paymentRef: "stripe:123456" },
    site_url_invalido: { siteUrl: "http://rentadora-ejemplo.cl" },
    module_invalido: { module: "Bodegas!" },
    amount_invalido: { amountUsd: "49" },
    fecha_invalida: { expiresAt: "09-12-2027" },
    checkout_id_invalido: { checkoutId: "x" },
    installation_id_invalido: { installationId: "x" },
  };
  for (const [err, patch] of Object.entries(cases)) assert.equal(validateNotice({ ...b, ...patch }, patch.paymentRef || KEY).error, err, err);
  assert.equal(validateNotice(b, "paypal:OTRO1234").error, "idempotency_key_no_coincide");
  assert.equal(validateNotice(b, "").error, "idempotency_key_no_coincide");
  assert.equal(httpsOrigin("https://rentadora-ejemplo.cl/"), null, "con barra final no es un origen");
  assert.equal(httpsOrigin("https://u:p@rentadora-ejemplo.cl"), null);
});

test("AVISO 4: un paymentRef repetido no duplica ni cambia el vencimiento (ni ningún dato del pago)", () => {
  const n = validateNotice(JSON.parse(BODY), KEY).notice;
  const now = new Date(NOW);
  assert.deepEqual(duplicateUpdate({ expires_at: n.expires_at, deliveries: 1 }, n, now), { last_received_at: now.toISOString(), deliveries: 2 });
  // Aunque el reenvío traiga un vencimiento mayor o menor, el pago registrado no cambia.
  for (const existing of [{ expires_at: "2027-06-01T00:00:00.000Z", deliveries: 3 }, { expires_at: "2028-01-01T00:00:00.000Z", deliveries: 1 }]) {
    const later = { ...n, expires_at: "2030-01-01T00:00:00.000Z", amount_usd: "99.00", confirmed_at: "2029-01-01T00:00:00.000Z" };
    const upd = duplicateUpdate(existing, later, now);
    assert.deepEqual(Object.keys(upd).sort(), [...DUPLICATE_UPDATABLE].sort());
    assert.equal("expires_at" in upd, false);
  }
  const ep = read("src/pages/api/contratos/v1/licenses/confirmed.js");
  assert.doesNotMatch(ep.slice(ep.indexOf("// Repetido")), /expires_at/);
  // La base también lo impide: el trigger solo deja cambiar last_received_at y deliveries.
  const guard = read("db/migrations/2026-12-09c_contratos_license_payments_inmutable.sql");
  assert.match(guard, /create trigger contracts_license_payments_inmutable/);
  for (const col of ["payment_ref", "checkout_id", "installation_id", "site_url", "site_host", "module", "service_module", "state", "expires_at", "amount_usd", "currency", "confirmed_at", "received_at"]) {
    assert.match(guard, new RegExp(`new\\.${col} is distinct from old\\.${col}`), col);
  }
  const sql = read("db/migrations/2026-12-09b_contratos_license_payments.sql");
  assert.match(sql, /payment_ref\s+text primary key/);
  assert.match(sql, /alter table public\.contracts_license_payments enable row level security/);
  assert.match(sql, /revoke all on public\.contracts_license_payments from anon, authenticated/);
  assert.doesNotMatch(sql.replace(/--.*$/gm, ""), /contrato_|firma|pdf|finanz/i, "solo datos comerciales");
});

test("AVISO 5: el endpoint lee el cuerpo crudo, verifica antes de escribir y responde los códigos de la especificación", () => {
  const src = read("src/pages/api/contratos/v1/licenses/confirmed.js");
  assert.match(src, /export const config = \{ api: \{ bodyParser: false \} \};/);
  assert.match(src, /req\.method !== 'POST'/);
  assert.match(src, /process\.env\.CONTRATOS_LICENSING_SECRET/);
  assert.match(src, /secret\.length < MIN_SECRET_LENGTH\) return res\.status\(503\)/);
  assert.ok(MIN_SECRET_LENGTH >= 32);
  const iSig = src.indexOf("verifySignature(secret, timestamp, raw");
  const iTs = src.indexOf("checkTimestamp(timestamp)");
  const iVal = src.indexOf("validateNotice(body, req.headers['idempotency-key'])");
  const iDb = src.indexOf("supabaseAdmin");
  const iFirstWrite = src.indexOf(".upsert(");
  assert.ok(iSig > 0 && iSig < iTs && iTs < iVal && iVal < iFirstWrite, "orden: firma → vigencia → validación → escritura");
  assert.ok(iDb < iSig, "solo el import precede a la verificación");
  assert.match(src, /status\(401\)\.json\(\{ ok: false, error: 'firma_invalida' \}\)/);
  assert.match(src, /status\(401\)\.json\(\{ ok: false, error: 'aviso_vencido' \}\)/);
  assert.match(src, /onConflict: 'payment_ref', ignoreDuplicates: true/);
  assert.match(src, /duplicate: true/);
  assert.doesNotMatch(src, /console\.log|JSON\.stringify\(body\)/);
});

test("PANEL 1: el pago confirmado se une al sitio y módulo correctos y se muestra una sola vez", () => {
  const now = new Date(NOW);
  const pay = { payment_ref: KEY, checkout_id: "co_8f2k1x", installation_id: "inst_4c9d2e", site_url: "https://rentadora-ejemplo.cl", site_host: "rentadora-ejemplo.cl", site_name: "Rentadora Ejemplo", module: "vehiculos", expires_at: "2027-12-09T15:04:05.000Z", amount_usd: "49.00", confirmed_at: "2026-12-09T15:04:05.000Z", last_received_at: "2026-12-09T15:05:00.000Z" };
  const report = { site_id: "6c08c904-bf8e-4996-bf78-8bef7bdebee5", site_url: "https://rentadora-ejemplo.cl/", module: "vehiculos", plugin_version: "0.6.3", status: "trial", trial_ends_at: "2027-01-08T00:00:00Z", simulated: false, received_at: "2026-12-09T12:00:00.000Z" };
  const other = { ...report, site_url: "http://127.0.0.1:9410/", site_id: "11111111-1111-1111-1111-111111111111", plugin_version: "0.6.1" };
  const rows = mergeSites([report, other], [pay], now);
  assert.equal(rows.length, 2);
  const r = rows.find((x) => x.site_url === "https://rentadora-ejemplo.cl/");
  assert.equal(r.plugin_version, "0.6.3");
  assert.equal(r.status, "active");
  assert.equal(r.status_view.label, "Licencia activa");
  assert.equal(r.status_view.ends, "2027-12-09T15:04:05.000Z");
  assert.deepEqual(r.payment, { informed: true, label: "Confirmado", ref: KEY, amount_usd: "49.00", confirmed_at: "2026-12-09T15:04:05.000Z", checkout_id: "co_8f2k1x", count: 1 });
  assert.equal(rows.find((x) => x !== r).payment.informed, false, "el pago no se pega a otra instalación");
  // Sin reporte del plugin (0.7.0): la instalación aparece igual, con la versión sin informar.
  const only = mergeSites([], [pay], now);
  assert.equal(only.length, 1);
  assert.equal(only[0].plugin_version, null);
  assert.equal(only[0].installation_id, "inst_4c9d2e");
  assert.equal(only[0].payment.label, "Confirmado");
  // Pago histórico de Warp Rent (warprent): no aparece como sitio de Contratos.
  assert.equal(mergeSites([], [{ ...pay, module: "warprent", payment_ref: "paypal:HIST1234" }], now).length, 0);
  // Otro módulo del mismo host no recibe el pago.
  assert.equal(mergeSites([{ ...report, module: "bodegas" }], [pay], now).find((x) => x.module === "bodegas").payment.informed, false);
  assert.equal(licenseEnds([pay, { ...pay, expires_at: "2028-12-09T00:00:00.000Z" }]), "2028-12-09T00:00:00.000Z");
  assert.deepEqual(licensePaymentView([]), { informed: false, label: "Sin informar" });
});
