// WARP LICENSE UNIVERSAL (2026-12-31) — receptor de Rifex: vectores firmados de Notebook (EVENTOS_FIRMADOS_PARA_LENOVO.md),
// catálogo dinámico sin lista fija, revocaciones, idempotencia y eventos fuera de orden.
import test from "node:test";
import assert from "node:assert/strict";
import {
  verifySignature, checkTimestamp, validateNotice, validateRevocation, effectiveLicense, refundedPaymentRefs,
  internalModule, CONTRACTS_MODULES, signatureFor,
} from "../src/lib/contratosLicenseNotice.js";
import { mergeSites } from "../src/lib/contratosPanel.js";

const SECRET = "0123456789abcdef0123";
const TS = "1700000000";
const CONFIRMED = '{"event":"license.confirmed","checkoutId":"co_00000000000000000001","installationId":"inst_demo","siteUrl":"https://sitio.example.com","siteName":"Sitio","module":"mi-producto","productName":"Mi Producto","state":"active","expiresAt":"2027-12-31T12:00:00.000Z","paymentRef":"paypal:CAPDEMO1","amountUsd":"12.90","currency":"USD","confirmedAt":"2026-12-31T12:00:00.000Z"}';
const CONFIRMED_SIG = "sha256=5eacfd724fa850f9dca97301966531adf11a8b69340bf1211107241314264c93";
const REVOKED = '{"event":"license.revoked","reason":"refund","installationId":"inst_demo","siteUrl":"https://sitio.example.com","module":"mi-producto","state":"revoked","expiresAt":null,"paymentRef":"paypal:CAPDEMO1","revokedAt":"2027-01-05T12:00:00.000Z","eventRef":"rev_0123456789abcdef"}';
const REVOKED_SIG = "sha256=c0f5e214e270d8af618cd5d0a814edf93eebd714fec2d781ccbb3c9f9ea3e556";

test("WLU 1: los dos vectores firmados de Notebook pasan (firma sobre el cuerpo crudo, tiempo constante)", () => {
  assert.equal(verifySignature(SECRET, TS, Buffer.from(CONFIRMED), CONFIRMED_SIG), true);
  assert.equal(verifySignature(SECRET, TS, Buffer.from(REVOKED), REVOKED_SIG), true);
  // Un byte distinto, otro timestamp u otra clave: rechazado.
  assert.equal(verifySignature(SECRET, TS, Buffer.from(CONFIRMED.replace("12.90", "12.91")), CONFIRMED_SIG), false);
  assert.equal(verifySignature(SECRET, "1700000001", Buffer.from(CONFIRMED), CONFIRMED_SIG), false);
  assert.equal(verifySignature(SECRET + "x", TS, Buffer.from(REVOKED), REVOKED_SIG), false);
  assert.equal(verifySignature(SECRET, TS, Buffer.from(REVOKED), REVOKED_SIG.toUpperCase()), false);
  // Ventana de 5 minutos.
  assert.equal(checkTimestamp(TS, 1700000000 * 1000 + 300000), true);
  assert.equal(checkTimestamp(TS, 1700000000 * 1000 + 301000), false);
  assert.equal(checkTimestamp(TS, 1700000000 * 1000 - 301000), false);
});

test("WLU 2: license.confirmed de un producto del catálogo dinámico se acepta sin lista fija (mi-producto, warp-rent)", () => {
  const v = validateNotice(JSON.parse(CONFIRMED), "paypal:CAPDEMO1");
  assert.equal(v.ok, true, v.error);
  assert.equal(v.notice.module, "mi-producto");
  assert.equal(v.notice.service_module, "mi-producto");
  assert.equal(v.notice.product_name, "Mi Producto");
  assert.equal(v.notice.expires_at, "2027-12-31T12:00:00.000Z");
  // warp-rent ya no responde 400 (aviso co_fc9995ad40cb4e4ecad7).
  const wr = validateNotice({ ...JSON.parse(CONFIRMED), module: "warp-rent" }, "paypal:CAPDEMO1");
  assert.equal(wr.ok, true);
  assert.equal(wr.notice.module, "warprent");
  assert.equal(internalModule("arriendo-maquinaria"), "maquinaria");
  assert.equal(internalModule("pro-tickets"), "pro-tickets");
  for (const bad of ["", "ab", "Mayus", "con espacio", "-empieza", "a".repeat(41), "x;drop"]) assert.equal(internalModule(bad), null, bad);
  assert.deepEqual([...CONTRACTS_MODULES], ["vehiculos", "maquinaria"]);
});

test("WLU 3: license.revoked válido (expiresAt null, paymentRef opcional) y rechazos", () => {
  const v = validateRevocation(JSON.parse(REVOKED), "rev_0123456789abcdef");
  assert.equal(v.ok, true, v.error);
  assert.deepEqual(v.revocation, {
    event_ref: "rev_0123456789abcdef", reason: "refund", installation_id: "inst_demo",
    site_url: "https://sitio.example.com", site_host: "sitio.example.com", module: "mi-producto", service_module: "mi-producto",
    state: "revoked", expires_at: null, payment_ref: "paypal:CAPDEMO1", revoked_at: "2027-01-05T12:00:00.000Z",
  });
  const manual = validateRevocation({ ...JSON.parse(REVOKED), paymentRef: null, reason: "Revocación manual: uso indebido" }, "rev_0123456789abcdef");
  assert.equal(manual.ok, true);
  assert.equal(manual.revocation.payment_ref, null);
  const partial = validateRevocation({ ...JSON.parse(REVOKED), state: "active", expiresAt: "2027-06-30T12:00:00.000Z" }, "rev_0123456789abcdef");
  assert.equal(partial.revocation.expires_at, "2027-06-30T12:00:00.000Z");
  const b = JSON.parse(REVOKED);
  const cases = {
    event_invalido: { event: "license.confirmed" },
    event_ref_invalido: { eventRef: "x" },
    site_url_invalido: { siteUrl: "http://sitio.example.com" },
    module_invalido: { module: "NO VALIDO" },
    installation_id_invalido: { installationId: "demo" },
    state_invalido: { state: "borrada" },
    fecha_invalida: { revokedAt: "05-01-2027" },
    payment_ref_invalido: { paymentRef: "stripe:1" },
    reason_invalido: { reason: "  " },
  };
  for (const [err, patch] of Object.entries(cases)) assert.equal(validateRevocation({ ...b, ...patch }, patch.eventRef || "rev_0123456789abcdef").error, err, err);
  assert.equal(validateRevocation(b, "rev_otro").error, "idempotency_key_no_coincide");
});

const pay = (ref, confirmed, expires) => ({ payment_ref: ref, confirmed_at: confirmed, expires_at: expires, site_host: "sitio.example.com", module: "vehiculos", site_url: "https://sitio.example.com", amount_usd: "12.90", last_received_at: confirmed });
const rev = (ref, revoked, state, expires, payment_ref = null, reason = "refund") => ({ event_ref: ref, revoked_at: revoked, state, expires_at: expires, payment_ref, reason, site_host: "sitio.example.com", module: "vehiculos" });
const NOW = new Date("2027-02-01T00:00:00.000Z");

test("WLU 4: fuera de orden — manda la fecha de negocio, no el orden de llegada", () => {
  const p1 = pay("paypal:P1", "2026-12-31T12:00:00.000Z", "2027-12-31T12:00:00.000Z");
  const r1 = rev("rev_r1", "2027-01-05T12:00:00.000Z", "revoked", null, "paypal:P1");
  // Revocación llega antes que el pago al que revoca: igual queda revocada.
  assert.equal(effectiveLicense([p1], [r1], NOW).status, "revoked");
  assert.equal(effectiveLicense([p1], [r1], NOW).reason, "refund");
  // Un pago posterior a la revocación la reactiva, aunque llegue antes o después.
  const p2 = pay("paypal:P2", "2027-01-20T12:00:00.000Z", "2028-01-20T12:00:00.000Z");
  for (const order of [[p1, p2], [p2, p1]]) {
    const e = effectiveLicense(order, [r1], NOW);
    assert.deepEqual([e.status, e.expires_at, e.source], ["active", "2028-01-20T12:00:00.000Z", "confirmed"]);
  }
  // Un pago antiguo reenviado tarde no levanta una revocación más nueva.
  const r2 = rev("rev_r2", "2027-01-25T12:00:00.000Z", "revoked", null, "paypal:P2", "chargeback");
  assert.equal(effectiveLicense([p2, p1], [r1, r2], NOW).status, "revoked");
  // Devolución parcial: el motor informa la nueva fecha y la licencia sigue activa hasta ahí.
  const r3 = rev("rev_r3", "2027-01-26T12:00:00.000Z", "active", "2027-12-31T12:00:00.000Z", "paypal:P2");
  assert.deepEqual([effectiveLicense([p1, p2], [r1, r2, r3], NOW).status, effectiveLicense([p1, p2], [r1, r2, r3], NOW).expires_at], ["active", "2027-12-31T12:00:00.000Z"]);
  // Empate exacto: gana la revocación. Sin eventos: null.
  const tie = rev("rev_t", p2.confirmed_at, "revoked", null);
  assert.equal(effectiveLicense([p2], [tie], NOW).status, "revoked");
  assert.equal(effectiveLicense([], [], NOW), null);
  // Pagos devueltos para Finanzas.
  assert.deepEqual([...refundedPaymentRefs([r1, r2, rev("rev_m", "2027-01-27T00:00:00.000Z", "revoked", null, "paypal:P9", "manual")])], [["paypal:P1", "refund"], ["paypal:P2", "chargeback"]]);
});

test("WLU 5: panel de Contratos — solo Vehículos y Maquinaria; revocada con motivo; productos nuevos fuera", () => {
  const p1 = pay("paypal:P1", "2026-12-31T12:00:00.000Z", "2027-12-31T12:00:00.000Z");
  const other = { ...p1, payment_ref: "paypal:P7", module: "mi-producto" };
  const legacy = { ...p1, payment_ref: "paypal:P8", module: "warprent" };
  const rows = mergeSites([], [p1, other, legacy], NOW, [rev("rev_r1", "2027-01-05T12:00:00.000Z", "revoked", null, "paypal:P1")]);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].module, "vehiculos");
  assert.equal(rows[0].status, "revoked");
  assert.equal(rows[0].status_view.label, "Revocada");
  assert.equal(rows[0].revocation.reason, "refund");
  const active = mergeSites([], [p1], NOW, []);
  assert.equal(active[0].status, "active");
  assert.equal(active[0].revocation, null);
});

test("WLU 6: el endpoint despacha license.revoked a su tabla con idempotencia por eventRef", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../src/pages/api/contratos/v1/licenses/confirmed.js", import.meta.url), "utf8");
  assert.match(src, /body\.event === 'license\.revoked'\) return handleRevocation/);
  assert.match(src, /from\('contracts_license_revocations'\)[\s\S]*onConflict: 'event_ref', ignoreDuplicates: true/);
  assert.match(src, /onConflict: 'payment_ref', ignoreDuplicates: true/);
  assert.match(src, /status\(503\)\.json\(\{ ok: false, error: 'no_disponible' \}\)/);
  assert.equal(signatureFor(SECRET, TS, Buffer.from(CONFIRMED)), CONFIRMED_SIG.slice(7));
  const sql = readFileSync(new URL("../db/migrations/2026-12-31_warp_license_universal.sql", import.meta.url), "utf8");
  assert.match(sql, /create table if not exists public\.contracts_license_revocations/);
  assert.doesNotMatch(sql, /\bdelete\b|\bdrop table\b|\btruncate\b/i);
});

// ── Catálogo dinámico en el Centro de Operaciones ───────────────────────────────────────────────────
import { validateProduct, normalizeCatalog, catalogEnv, validateRevoke, fetchCatalog, saveProduct, CATALOG_PATH } from "../src/lib/warpLicensingCatalog.js";

test("WLU 7: validación del producto igual a la del motor (API_LICENCIAS §3)", () => {
  const ok = validateProduct({ id: "mi-producto", name: "Mi Producto", priceUsd: "12.90", durationMonths: 12, trialDays: 0, maxInstallations: null, enabled: true, renewal: { earlyRenewalWindowDays: null, stackOnActive: true } });
  assert.deepEqual(ok, { ok: true, product: { id: "mi-producto", name: "Mi Producto", priceUsd: "12.90", currency: "USD", durationMonths: 12, trialDays: 0, maxInstallations: null, enabled: true, renewal: { earlyRenewalWindowDays: null, stackOnActive: true } } });
  assert.equal(validateProduct({ id: "pro-x", name: "Pro X", priceUsd: "9,50", durationMonths: "6" }).product.priceUsd, "9.50");
  const base = { id: "mi-producto", name: "Mi Producto", priceUsd: "12.90", durationMonths: 12 };
  const cases = {
    id_invalido: { id: "Mi Producto" }, PRODUCT_RESERVED: { id: "warp-rent" }, nombre_invalido: { name: "x" },
    precio_invalido: { priceUsd: "12.9" }, CURRENCY_UNSUPPORTED: { currency: "CLP" }, duracion_invalida: { durationMonths: 61 },
    prueba_invalida: { trialDays: 366 }, cupo_invalido: { maxInstallations: 0 }, ventana_invalida: { renewal: { earlyRenewalWindowDays: 0 } },
  };
  for (const [err, patch] of Object.entries(cases)) assert.equal(validateProduct({ ...base, ...patch }).error, err, err);
  assert.equal(validateProduct({ ...base, priceUsd: "0.00" }).error, "precio_invalido");
  // Editar un integrado no pasa por «crear», pero la API lo bloquea igual (PRODUCT_RESERVED).
  assert.equal(validateProduct({ ...base, id: "warp-rent" }, { creating: false }).ok, true);
});

test("WLU 8: el catálogo usa el motor del propio entorno y nunca el token de billing ni la fuente PROD de DEV", () => {
  assert.equal(catalogEnv({}), null);
  assert.equal(catalogEnv({ WARP_LICENSING_CATALOG_TOKEN: "corto", WARP_BILLING_API_URL: "https://dev.example" }), null);
  assert.equal(catalogEnv({ WARP_LICENSING_CATALOG_TOKEN: "x".repeat(24), WARP_BILLING_API_URL: "http://dev.example" }), null);
  assert.deepEqual(catalogEnv({ WARP_LICENSING_CATALOG_TOKEN: "x".repeat(24), WARP_BILLING_API_URL: "https://dev.example/", WARP_PROD_BILLING_API_URL: "https://prod.example" }), { base: "https://dev.example", token: "x".repeat(24), host: "dev.example" });
  assert.equal(catalogEnv({ WARP_LICENSING_CATALOG_TOKEN: "x".repeat(24), WARP_LICENSING_API_URL: "https://lic.example", WARP_BILLING_API_URL: "https://dev.example" }).host, "lic.example");
  assert.equal(catalogEnv({ WARP_LICENSING_CATALOG_TOKEN: "x".repeat(24), WARP_PROD_BILLING_API_URL: "https://prod.example" }), null, "sin URL propia no cae en la fuente PROD");
});

test("WLU 9: normaliza el catálogo (integrados de solo lectura) y llama al motor con el token acotado", async () => {
  const json = { products: [
    { id: "arriendo-vehiculos", name: "Arriendo de vehículos", priceUsd: "12.90", durationMonths: 12, trialDays: 0, enabled: true, installations: 7, origin: "builtin", priceConfigured: true },
    { id: "mi-producto", name: "Mi Producto", priceUsd: "19.00", durationMonths: 6, trialDays: 14, maxInstallations: 50, enabled: false, installations: 2, origin: "catalog", renewal: { earlyRenewalWindowDays: 30, stackOnActive: false } },
    { id: "MAL ID", name: "x" },
  ], log: [{ at: "2026-12-31T00:00:00Z", action: "update", id: "mi-producto", actor: "catalog-token" }] };
  const n = normalizeCatalog(json);
  assert.equal(n.products.length, 2);
  assert.deepEqual([n.products[0].readonly, n.products[1].readonly], [true, false]);
  assert.deepEqual([n.products[1].trial_days, n.products[1].max_installations, n.products[1].enabled, n.products[1].early_renewal_window_days, n.products[1].stack_on_active], [14, 50, false, 30, false]);
  assert.equal(n.log[0].actor, "catalog-token");
  const calls = [];
  const fetchImpl = async (url, init) => { calls.push([url, init.method, init.headers.Authorization, init.body]); return { ok: true, status: 200, json: async () => json }; };
  const env = { base: "https://dev.example", token: "t".repeat(24), host: "dev.example" };
  const r = await fetchCatalog({ env, fetchImpl });
  assert.equal(r.ok, true);
  await saveProduct({ env, product: { id: "mi-producto" }, creating: false, fetchImpl });
  assert.deepEqual(calls.map((c) => [c[0], c[1], c[2]]), [["https://dev.example" + CATALOG_PATH, "GET", "Bearer " + "t".repeat(24)], ["https://dev.example" + CATALOG_PATH, "PUT", "Bearer " + "t".repeat(24)]]);
  const err = await saveProduct({ env, product: {}, creating: true, fetchImpl: async () => ({ ok: false, status: 409, json: async () => ({ error: { code: "PRODUCT_RESERVED" } }) }) });
  assert.deepEqual([err.ok, err.status, err.error], [false, 409, "PRODUCT_RESERVED"]);
  const down = await fetchCatalog({ env, fetchImpl: async () => { throw new Error("x"); } });
  assert.equal(down.error, "motor_no_responde");
});

test("WLU 10: revocación administrativa — por sitio+módulo o por pago; motivo obligatorio", () => {
  assert.deepEqual(validateRevoke({ siteUrl: "https://sitio.example.com", module: "mi-producto", reason: "Uso indebido" }), { ok: true, body: { siteUrl: "https://sitio.example.com", module: "mi-producto", reason: "Uso indebido" } });
  assert.deepEqual(validateRevoke({ paymentRef: "paypal:CAPDEMO1", reason: "Reembolso manual" }).body, { paymentRef: "paypal:CAPDEMO1", reason: "Reembolso manual" });
  assert.equal(validateRevoke({ installationId: "inst_demo", module: "mi-producto", reason: "ok!" }).body.installationId, "inst_demo");
  assert.equal(validateRevoke({ siteUrl: "https://sitio.example.com", module: "mi-producto", reason: "" }).error, "motivo_invalido");
  assert.equal(validateRevoke({ siteUrl: "http://x", module: "mi-producto", reason: "abc" }).error, "sitio_invalido");
  assert.equal(validateRevoke({ paymentRef: "x", reason: "abc" }).error, "payment_ref_invalido");
});

test("WLU 11: el token del catálogo no llega al navegador y las APIs exigen administrador", async () => {
  const { readFileSync } = await import("node:fs");
  const r = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
  for (const p of ["src/components/admin/LicenseCatalog.jsx", "src/pages/admin/licencias.jsx"]) assert.doesNotMatch(r(p), /WARP_LICENSING_CATALOG_TOKEN|process\.env/, p);
  for (const p of ["src/pages/api/admin/licencias/catalogo.js", "src/pages/api/admin/licencias/revocar.js"]) {
    assert.match(r(p), /const auth = await resolveAdmin\(req\);\s*if \(!auth\.ok\)/, p);
    assert.match(r(p), /license_catalog_audit/, p);
  }
});
