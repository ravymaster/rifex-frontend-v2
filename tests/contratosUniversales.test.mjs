// CONTRATOS UNIVERSALES — canal propio, página /contratos y reporte al panel.
import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { readFileSync, existsSync } from "node:fs";
import { createContratosChannel, inspectContratosZip, latestContratosRelease, CONTRATOS_PACKAGE_PATH, CONTRATOS_BLOCKED_VERSIONS, contratosFilePath } from "../src/lib/contratosPluginChannel.js";
import { createWarpPluginChannel } from "../src/lib/warpPluginChannel.js";
import { validateReport, checkTokenRow, rowFromReport, statusView, bearerToken, sha256Hex, siteHost, parseUtc } from "../src/lib/contratosReport.js";
import { PSCG_REGISTRY, PSCG_CATEGORY } from "../src/lib/publicSurfaceClassification.js";
// 2026-12-27: el sitemap ya no es estático; "all" = configuración de reversa (igual al archivo anterior).
import { sitemapXml } from '../src/lib/sitemapRoutes.js';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const sha = (b) => crypto.createHash("sha256").update(b).digest("hex");
const ZIP_063 = "/home/lenovo/contratos-universales/dist/contratos-universales-0.6.3.zip";
const SHA_063 = "8968614be2c254687493f44921f75d7fe38dc1faff2905e5e4d1f6d383856d65";
const hasZip = existsSync(ZIP_063);

function memStore(entries) {
  const files = new Map(); const rows = [];
  for (const e of entries) { files.set(e.file_path, e.bytes); rows.push({ version: e.version, file_path: e.file_path, sha256: e.sha256 ?? sha(e.bytes), size: e.bytes.length, notes: e.notes || "", tested: e.tested || "", published: e.published !== false }); }
  return { listPublished: async () => rows.filter((r) => r.published), read: async (p) => { if (!files.has(p)) throw new Error("x"); return files.get(p); } };
}

test("CU 1: el manifiesto tiene el formato exacto que exige el plugin (package relativo propio, sin mezclar con Warp)", async () => {
  const bytes = Buffer.from("zip-de-prueba");
  const r = await createContratosChannel({ store: memStore([{ version: "0.6.3", file_path: contratosFilePath("0.6.3"), bytes, tested: "7.2", notes: "Módulos: etiquetas." }]) }).manifest();
  assert.equal(r.status, 200);
  const m = JSON.parse(r.body);
  assert.equal(m.ok, true);
  assert.equal(m.name, "Contratos Universales");
  assert.equal(m.slug, "contratos-universales");
  assert.equal(m.version, "0.6.3");
  assert.match(m.sha256, /^[0-9a-f]{64}$/);
  assert.equal(m.package, "/api/contratos-universales/package");
  assert.equal(m.requires, "6.0");
  assert.equal(m.requiresPhp, "7.4");
  assert.equal(m.tested, "7.2");
  assert.equal(CONTRATOS_PACKAGE_PATH, "/api/contratos-universales/package");
});

test("CU 2: Warp conserva su manifiesto (nombre, slug y paquete propios)", async () => {
  const bytes = Buffer.from("w");
  const m = JSON.parse((await createWarpPluginChannel({ store: memStore([{ version: "1.0.32", file_path: "warp-assistant-1.0.32.zip", bytes }]) }).manifest()).body);
  assert.equal(m.name, "Warp Assistant");
  assert.equal(m.slug, "warp-assistant");
  assert.equal(m.package, "/api/warp-plugin/package");
});

test("CU 3: el paquete sirve los mismos bytes del manifiesto y no sirve si el SHA-256 no coincide", async () => {
  const bytes = Buffer.from("contenido");
  const ok = await createContratosChannel({ store: memStore([{ version: "0.6.3", file_path: contratosFilePath("0.6.3"), bytes }]) }).package("0.6.3");
  assert.equal(ok.status, 200);
  assert.equal(ok.headers["content-type"], "application/zip");
  assert.equal(ok.headers["x-content-sha256"], sha(bytes));
  assert.match(ok.headers["content-disposition"], /contratos-universales-0\.6\.3\.zip/);
  const bad = await createContratosChannel({ store: memStore([{ version: "0.6.3", file_path: contratosFilePath("0.6.3"), bytes, sha256: "0".repeat(64) }]) }).package("0.6.3");
  assert.equal(bad.status, 500);
  for (const v of ["", "../x", "0.6.9", "0.6.3/../../a"]) assert.equal((await createContratosChannel({ store: memStore([]) }).package(v)).status, 404, v);
});

test("CU 4: sin versiones → 404; almacén caído → 503; página sin release", async () => {
  assert.equal((await createContratosChannel({ store: memStore([]) }).manifest()).status, 404);
  const broken = { listPublished: async () => { throw new Error("down"); }, read: async () => { throw new Error("down"); } };
  assert.equal((await createContratosChannel({ store: broken }).manifest()).status, 503);
  assert.equal(await latestContratosRelease(broken), null);
});

test("CU 5: ZIP real 0.6.3 (commit e5af652): estructura, versión, actualizador y SHA-256 de la entrega", { skip: !hasZip && "ZIP local no disponible" }, async () => {
  const bytes = readFileSync(ZIP_063);
  assert.equal(sha(bytes), SHA_063);
  assert.equal(bytes.length, 138921);
  assert.deepEqual(inspectContratosZip(bytes, "0.6.3"), { ok: true });
  assert.equal(inspectContratosZip(bytes, "0.6.4").ok, false);
  const rel = await latestContratosRelease(memStore([{ version: "0.6.3", file_path: contratosFilePath("0.6.3"), bytes }]));
  assert.equal(rel.version, "0.6.3");
  assert.equal(rel.sha256, SHA_063);
  assert.equal(rel.packageUrl, "/api/contratos-universales/package?v=0.6.3");
});

test("CU 6: 0.6.2 (versión simulada del clon) nunca se publica", () => {
  assert.ok(CONTRATOS_BLOCKED_VERSIONS.includes("0.6.2"));
  assert.equal(inspectContratosZip(Buffer.from("x"), "0.6.2").ok, false);
  assert.match(read("db/migrations/2026-12-09a_contratos_universales.sql"), /version <> '0\.6\.2'/);
});

test("CU 7: un ZIP de Warp no pasa como Contratos", { skip: !existsSync("/home/lenovo/warp-renacar-exchange/ENTREGA_CANAL_ACTUALIZACION/zip/warp-assistant-1.0.32.zip") && "ZIP Warp no disponible" }, () => {
  const w = readFileSync("/home/lenovo/warp-renacar-exchange/ENTREGA_CANAL_ACTUALIZACION/zip/warp-assistant-1.0.32.zip");
  assert.equal(inspectContratosZip(w, "1.0.32").ok, false);
});

const EXAMPLE = {
  site_id: "0b6f1c2e-5a7d-4c11-9e3f-2a8b7c6d5e4f", site_url: "https://rentadora-ejemplo.cl/", module: "vehiculos", plugin_version: "0.6.3", status: "active",
  trial_ends_at: "2027-01-08 02:49:43", license_ends_at: "2028-01-09 02:52:33", payment_ref: "ord_0000123", payment_status: "confirmado", reported_at: "2026-12-09T02:52:35+00:00",
};

test("CU 8: el reporte con la forma exacta de panel_data() se valida y normaliza fechas a UTC", () => {
  const v = validateReport(EXAMPLE);
  assert.equal(v.ok, true);
  assert.equal(v.report.trial_ends_at, "2027-01-08T02:49:43.000Z");
  assert.equal(v.report.license_ends_at, "2028-01-09T02:52:33.000Z");
  assert.equal(v.report.reported_at, "2026-12-09T02:52:35.000Z");
  assert.equal(parseUtc("2027-01-08T02:49:43Z"), "2027-01-08T02:49:43.000Z");
  const nulls = validateReport({ ...EXAMPLE, status: "sin_estado", trial_ends_at: null, license_ends_at: null, payment_ref: null, payment_status: null });
  assert.equal(nulls.ok, true);
});

test("CU 9: reportes inválidos se rechazan (sin aceptar datos de contratos)", () => {
  const bad = [
    [{ ...EXAMPLE, site_id: "x" }, "site_id_invalido"],
    [{ ...EXAMPLE, site_url: "ftp://a" }, "site_url_invalido"],
    [{ ...EXAMPLE, module: "Vehiculos!" }, "module_invalido"],
    [{ ...EXAMPLE, plugin_version: "abc" }, "plugin_version_invalida"],
    [{ ...EXAMPLE, status: "pagado" }, "status_invalido"],
    [{ ...EXAMPLE, trial_ends_at: "mañana" }, "fecha_invalida"],
    [{ ...EXAMPLE, payment_status: "aprobado" }, "payment_status_invalido"],
    [{ ...EXAMPLE, payment_ref: "<script>" }, "payment_ref_invalido"],
    [[], "cuerpo_invalido"],
  ];
  for (const [b, e] of bad) assert.equal(validateReport(b).error, e);
  const extra = validateReport({ ...EXAMPLE, contratos: [{ folio: 1 }], rut: "1-9" });
  assert.equal(extra.ok, true);
  assert.equal("contratos" in extra.report, false);
  assert.equal("rut" in extra.report, false);
});

test("CU 10: el token debe estar registrado y coincidir con site_id, host y módulo", () => {
  const r = validateReport(EXAMPLE).report;
  const row = { site_id: r.site_id, site_host: "rentadora-ejemplo.cl", module: "vehiculos", source: "simulado", revoked_at: null };
  assert.deepEqual(checkTokenRow(row, r), { ok: true, source: "simulado" });
  assert.equal(checkTokenRow(null, r).ok, false);
  assert.equal(checkTokenRow({ ...row, revoked_at: "2026-12-01" }, r).ok, false);
  assert.equal(checkTokenRow({ ...row, site_id: "11111111-1111-1111-1111-111111111111" }, r).ok, false);
  assert.equal(checkTokenRow({ ...row, site_host: "otro.cl" }, r).ok, false);
  assert.equal(checkTokenRow({ ...row, module: "bodegas" }, r).ok, false);
  assert.equal(bearerToken("Bearer abcdefghijklmnop1234"), "abcdefghijklmnop1234");
  assert.equal(bearerToken("Basic xyz"), null);
  assert.equal(bearerToken("Bearer corto"), null);
  assert.equal(sha256Hex("a"), sha(Buffer.from("a")));
  assert.equal(siteHost("http://127.0.0.1:9400/"), "127.0.0.1:9400");
});

test("CU 11: el reporte del plugin ya no define el pago (lo confirma el aviso firmado del servicio)", () => {
  const r = validateReport(EXAMPLE).report;
  assert.equal(read("src/lib/contratosReport.js").includes("export function paymentView"), false);
  assert.equal(rowFromReport(r, "simulado").simulated, true);
  assert.equal(rowFromReport(r, "servicio").simulated, false);
});

test("CU 12: estado y vencimiento del panel", () => {
  const now = new Date("2026-12-09T00:00:00Z");
  const t = statusView({ status: "trial", trial_ends_at: "2027-01-08T00:00:00Z" }, now);
  assert.equal(t.label, "Prueba"); assert.equal(t.ends, "2027-01-08T00:00:00Z"); assert.equal(t.days, 30);
  assert.equal(statusView({ status: "active", license_ends_at: "2028-01-09T00:00:00Z" }, now).label, "Licencia activa");
  assert.equal(statusView({ status: "expired", trial_ends_at: "2026-12-01T00:00:00Z" }, now).days, -8);
  assert.equal(statusView({ status: "sin_estado" }, now).ends, null);
});

test("CU 13: /contratos muestra el precio, el estado real de la compra y rotula la descarga según la versión", async () => {
  const page = read("src/pages/contratos.jsx");
  assert.match(page, /export const PRICE_TEXT = PRECIO_LINEA;/);
  assert.doesNotMatch(page, /30 días|US\$20/);
  assert.doesNotMatch(page, /99\.000/);
  // Estado de la compra: una sola fuente (src/lib/contratosCompra.js), sin botón de compra en Rifex.
  const { CONTRATOS_COMPRA, compraView, isOfficialVersion } = await import("../src/lib/contratosCompra.js");
  assert.ok(["no_disponible", "disponible"].includes(CONTRATOS_COMPRA.estado));
  assert.match(page, /const COMPRA = compraView\(\);/);
  assert.match(page, /\{COMPRA\.aviso\} Esta página no procesa pagos\./);
  assert.match(page, /a: COMPRA\.faq/);
  assert.equal(compraView({ estado: "no_disponible" }).disponible, false);
  assert.match(compraView({ estado: "no_disponible" }).aviso, /^La compra de la licencia todavía no está habilitada\. Cuando lo esté, se hará desde el panel de WordPress \(Ajustes › Licencias Warp\); rifex\.pro no cobra\.$/);
  assert.equal(compraView({ estado: "disponible" }).disponible, true);
  assert.match(compraView({ estado: "disponible" }).aviso, /Ajustes › Licencias Warp, con PayPal/);
  assert.equal(compraView({ estado: "otro" }).estado, "no_disponible", "valor desconocido = no disponible");
  // Descarga: X.Y.Z es oficial; con sufijo es de prueba.
  assert.equal(isOfficialVersion("0.7.1"), true);
  assert.equal(isOfficialVersion("0.7.1-TEST"), false);
  assert.match(page, /Descargar ZIP gratis/);
  assert.match(page, /Descargar versión de prueba/);
  assert.match(page, /Arriendo de vehículos/);
  // 2026-12-29 (Contratos 0.9.2): Maquinaria se anuncia según el interruptor central (src/lib/contratosModulos.js).
  assert.match(page, /title: 'Arriendo de maquinaria', desc: `\$\{CONTRATOS_MODULOS\.maquinariaEstado\}/);
  assert.match(page, /available: CONTRATOS_MODULOS\.alaVenta/);
  assert.doesNotMatch(page, /En pruebas\. Todavía no se vende/);
  for (const m of ["Bodegas y estacionamientos", "Locales y oficinas", "Equipos para eventos", "Próximamente"]) assert.doesNotMatch(page, new RegExp(m)); // «Próximamente» solo vive en contratosModulos.js
  assert.match(page, /Contratos Universales › Módulos/);
  assert.match(page, /Instalar módulo/);
  assert.match(page, /release\.packageUrl/);
  const code = page.split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");
  assert.doesNotMatch(code, /checkout|paypal\.com|Comprar ahora|Suscribirme/i);
  assert.doesNotMatch(page, /canonicalPath=\{CANONICAL_PATH\} noindex/); // indexable desde la publicación 2026-12-28
  assert.doesNotMatch(page, /0\.6\.2/);
});

test("CU 14: PSCG — /contratos PUBLIC_INDEXABLE en el sitemap (2026-12-28); /admin/contratos privado con SSR", () => {
  const pub = PSCG_REGISTRY.find((e) => e.path === "/contratos");
  assert.equal(pub.category, PSCG_CATEGORY.PUBLIC_INDEXABLE);
  const adm = PSCG_REGISTRY.find((e) => e.path === "/admin/contratos");
  assert.equal(adm.category, PSCG_CATEGORY.PRIVATE_AUTHENTICATED);
  assert.match(sitemapXml(""), /rifex\.pro\/contratos</);
  const admin = read("src/pages/admin/contratos.jsx");
  assert.match(admin, /app_metadata\?\.role !== 'admin'/);
  assert.match(admin, /\/login\?next=\/admin\/contratos/);
  for (const col of ["Sitio", "Versión", "Módulo", "Estado", "Vencimiento", "Pago"]) assert.match(admin, new RegExp(`>${col}<`));
});

test("CU 15: APIs — reporte solo POST con Bearer y registro; panel solo admin y solo lectura; canal solo GET", () => {
  const rep = read("src/pages/api/contratos/v1/sites/report.js");
  assert.match(rep, /req\.method !== 'POST'/);
  assert.match(rep, /bearerToken\(req\.headers\.authorization\)/);
  assert.match(rep, /contracts_site_tokens/);
  assert.match(rep, /sha256Hex\(token\)/);
  assert.doesNotMatch(rep, /token_sha256: token\b|console\.log/);
  const adm = read("src/pages/api/admin/contratos/sitios.js");
  assert.match(adm, /resolveAdmin\(req\)/);
  assert.doesNotMatch(adm, /\.insert\(|\.update\(|\.upsert\(|\.delete\(/);
  assert.match(adm, /contracts_license_payments/);
  for (const f of ["manifest", "package"]) {
    const s = read(`src/pages/api/contratos-universales/${f}.js`);
    assert.match(s, /req\.method !== "GET"/);
    assert.match(s, /CONTRATOS_TABLE, bucket: CONTRATOS_BUCKET/);
  }
  const sql = read("db/migrations/2026-12-09a_contratos_universales.sql");
  for (const t of ["contratos_plugin_releases", "contracts_site_tokens", "contracts_sites"]) {
    assert.match(sql, new RegExp(`alter table public\\.${t} enable row level security`));
    assert.match(sql, new RegExp(`revoke all on public\\.${t} from anon, authenticated`));
  }
  assert.match(sql, /'contratos-plugin', 'contratos-plugin', false/);
});
