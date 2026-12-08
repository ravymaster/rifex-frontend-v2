import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import zlib from "node:zlib";
import { createWarpPluginChannel, inspectPluginZip, compareVersions } from "../src/lib/warpPluginChannel.js";

function crc32(buf) { let c, crc = ~0; for (const b of buf) { c = (crc ^ b) & 0xff; for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1; crc = (crc >>> 8) ^ c; } return ~crc >>> 0; }
function makeZip(files, method = 8) {
  const locals = [], centrals = []; let off = 0;
  for (const [name, text] of Object.entries(files)) {
    const data = Buffer.from(text), comp = method === 8 ? zlib.deflateRawSync(data) : data, nb = Buffer.from(name);
    const lh = Buffer.alloc(30); lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(method, 8); lh.writeUInt32LE(crc32(data), 14); lh.writeUInt32LE(comp.length, 18); lh.writeUInt32LE(data.length, 22); lh.writeUInt16LE(nb.length, 26);
    const ch = Buffer.alloc(46); ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(20, 4); ch.writeUInt16LE(20, 6); ch.writeUInt16LE(method, 10); ch.writeUInt32LE(crc32(data), 16); ch.writeUInt32LE(comp.length, 20); ch.writeUInt32LE(data.length, 24); ch.writeUInt16LE(nb.length, 28); ch.writeUInt32LE(off, 42);
    locals.push(lh, nb, comp); centrals.push(ch, nb); off += 30 + nb.length + comp.length;
  }
  const cd = Buffer.concat(centrals); const end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(Object.keys(files).length, 8); end.writeUInt16LE(Object.keys(files).length, 10); end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(off, 16);
  return Buffer.concat([...locals, cd, end]);
}
const plugin = (v) => `<?php\n/**\n * Plugin Name: Warp Assistant\n * Version:           ${v}\n */\ndefine('WARP_ASSISTANT_VERSION', '${v}');\n`;
const zipFor = (v, extra = {}) => makeZip({ "warp-assistant/warp-assistant.php": plugin(v), "warp-assistant/includes/class-warp-update-channel.php": "<?php", ...extra });
const sha = (b) => crypto.createHash("sha256").update(b).digest("hex");

function memStore(entries) {
  const files = new Map(); const rows = [];
  for (const e of entries) { files.set(e.file_path, e.bytes); rows.push({ version: e.version, file_path: e.file_path, sha256: e.sha256 ?? sha(e.bytes), size: e.bytes.length, notes: e.notes || "", published: e.published !== false }); }
  return { listPublished: async () => rows.filter((r) => r.published), read: async (p) => { if (!files.has(p)) throw new Error("x"); return files.get(p); }, files };
}
const E = (v, o = {}) => ({ version: v, file_path: `warp-assistant-${v}.zip`, bytes: zipFor(v), ...o });

test("manifest ofrece la versión publicada más alta (comparación numérica, no de texto)", async () => {
  const ch = createWarpPluginChannel({ store: memStore([E("1.0.9"), E("1.0.32"), E("1.0.10")]) });
  const r = await ch.manifest(); const m = JSON.parse(r.body);
  assert.equal(r.status, 200); assert.equal(m.version, "1.0.32"); assert.equal(m.package, "/api/warp-plugin/package"); assert.match(m.sha256, /^[0-9a-f]{64}$/);
});
test("una versión retirada (published=false) no se ofrece ni se sirve", async () => {
  const ch = createWarpPluginChannel({ store: memStore([E("1.0.32"), E("1.0.33", { published: false })]) });
  assert.equal(JSON.parse((await ch.manifest()).body).version, "1.0.32");
  assert.equal((await ch.package("1.0.33")).status, 404);
});
test("sin versiones publicadas: 404; store caído: 503, sin detalles", async () => {
  assert.equal((await createWarpPluginChannel({ store: memStore([]) }).manifest()).status, 404);
  const bad = createWarpPluginChannel({ store: { listPublished: async () => { throw new Error("db password=secret"); }, read: async () => {} } });
  const r = await bad.manifest(); assert.equal(r.status, 503); assert.ok(!r.body.includes("secret"));
});
test("el paquete se sirve con el SHA-256 del manifiesto; versión inválida o inexistente: 404", async () => {
  const e = E("1.0.32"); const ch = createWarpPluginChannel({ store: memStore([e]) });
  const r = await ch.package("1.0.32"); assert.equal(r.status, 200); assert.equal(sha(r.body), JSON.parse((await ch.manifest()).body).sha256); assert.equal(r.headers["content-type"], "application/zip");
  for (const v of ["9.9.9", "../../etc/passwd", "", "1.0", "1.0.32/../x"]) assert.equal((await ch.package(v)).status, 404, v);
});
test("si los bytes de Storage no coinciden con el SHA-256 registrado, NO se sirve", async () => {
  const e = E("1.0.32", { sha256: "0".repeat(64) }); const r = await createWarpPluginChannel({ store: memStore([e]) }).package("1.0.32");
  assert.equal(r.status, 500); assert.ok(!Buffer.isBuffer(r.body));
});
test("inspectPluginZip: acepta versión coherente y rechaza cabecera/constante distintas, estructura incorrecta y ZIP sin canal", () => {
  assert.equal(inspectPluginZip(zipFor("1.0.32"), "1.0.32").ok, true);
  assert.equal(inspectPluginZip(zipFor("1.0.32", {}), "1.0.33").ok, false);
  assert.equal(inspectPluginZip(makeZip({ "warp-assistant/warp-assistant.php": plugin("1.0.32").replace("define('WARP_ASSISTANT_VERSION', '1.0.32')", "define('WARP_ASSISTANT_VERSION', '1.0.31')"), "warp-assistant/includes/class-warp-update-channel.php": "x" }), "1.0.32").ok, false);
  assert.equal(inspectPluginZip(makeZip({ "otra/warp-assistant.php": plugin("1.0.32") }), "1.0.32").ok, false);
  assert.equal(inspectPluginZip(makeZip({ "warp-assistant/warp-assistant.php": plugin("1.0.32") }), "1.0.32").ok, false);   // sin canal
  assert.equal(inspectPluginZip(Buffer.from("no es zip"), "1.0.32").ok, false);
  assert.equal(inspectPluginZip(makeZip({ "warp-assistant/warp-assistant.php": plugin("1.0.32"), "warp-assistant/includes/class-warp-update-channel.php": "x" }, 0), "1.0.32").ok, true);   // stored
});
test("compareVersions", () => {
  assert.ok(compareVersions("1.0.10", "1.0.9") > 0); assert.ok(compareVersions("1.1.0", "1.0.99") > 0); assert.ok(compareVersions("1.0.33-rc1", "1.0.33") < 0); assert.equal(compareVersions("1.0.32", "1.0.32"), 0);
});
