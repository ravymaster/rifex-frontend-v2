// Canal oficial de actualizaciones del plugin Warp Assistant (distribuido desde Rifex).
// Lógica pura y sin E/S propia: recibe un "store" con la lista de versiones publicadas y los bytes del ZIP.
//   store.listPublished() -> [{ version, file_path, sha256, size, requires, requires_php, tested, notes }]
//   store.read(file_path) -> Buffer
// El manifiesto trae el SHA-256 REGISTRADO al publicar; al servir el paquete se recalcula y, si no coincide, NO se sirve
// (así un archivo alterado en Storage nunca llega a un sitio). No lee ninguna ruta enviada por quien consulta.
import crypto from "node:crypto";
import { readZipEntry } from "./warpPluginZip.js";

export const VERSION_RE = /^\d+\.\d+\.\d+(?:-[A-Za-z0-9.]+)?$/;
export const PACKAGE_PATH = "/api/warp-plugin/package";
const HEADERS = { "cache-control": "no-store" };

function cmp(a, b) {
  const pa = String(a).split("-")[0].split(".").map(Number);
  const pb = String(b).split("-")[0].split(".").map(Number);
  for (let i = 0; i < 3; i++) { if (pa[i] !== pb[i]) return pa[i] - pb[i]; }
  const ra = String(a).includes("-"), rb = String(b).includes("-");   // una versión con sufijo (-rc1) es menor que la final
  return ra === rb ? 0 : ra ? -1 : 1;
}
export const compareVersions = cmp;

const json = (status, body, extra = {}) => ({ status, headers: { ...HEADERS, "content-type": "application/json", ...extra }, body: JSON.stringify(body) });

// Canal genérico por producto (Warp Assistant, Contratos Universales…): mismo formato de manifiesto,
// mismas reglas de integridad; cada producto con su nombre, slug, ruta de paquete, tabla y bucket propios.
export function createPluginChannel({ store, name, slug, packagePath }) {
  if (!name || !slug || !packagePath) throw new Error("createPluginChannel: faltan name, slug o packagePath");
  async function latest() {
    const rows = (await store.listPublished()).filter((r) => r && VERSION_RE.test(String(r.version)) && /^[0-9a-f]{64}$/.test(String(r.sha256)));
    rows.sort((a, b) => cmp(b.version, a.version));
    return rows[0] || null;
  }
  return Object.freeze({
    async manifest() {
      let r;
      try { r = await latest(); } catch { return json(503, { ok: false }); }
      if (!r) return json(404, { ok: false });
      return json(200, {
        ok: true, name, slug, version: r.version, sha256: r.sha256, size: Number(r.size) || undefined,
        package: packagePath, requires: String(r.requires || "6.0"), requiresPhp: String(r.requires_php || "7.4"), tested: String(r.tested || ""),
        notes: String(r.notes || "").slice(0, 600), channel: "stable",
      }, { "cache-control": "public, max-age=60" });
    },
    async package(version) {
      if (!VERSION_RE.test(String(version || ""))) return json(404, { ok: false });
      let row, bytes;
      try {
        row = (await store.listPublished()).find((r) => r && r.version === version);
        if (!row) return json(404, { ok: false });
        bytes = await store.read(row.file_path);
      } catch { return json(503, { ok: false }); }
      const sha = crypto.createHash("sha256").update(bytes).digest("hex");
      if (sha !== row.sha256) return json(500, { ok: false, error: "integrity" });
      return { status: 200, headers: { ...HEADERS, "content-type": "application/zip", "content-length": String(bytes.length), "x-content-sha256": sha, "content-disposition": `attachment; filename="${slug}-${row.version}.zip"` }, body: bytes };
    },
  });
}

export function createWarpPluginChannel({ store }) {
  return createPluginChannel({ store, name: "Warp Assistant", slug: "warp-assistant", packagePath: PACKAGE_PATH });
}

// Comprobación previa a publicar, genérica: el ZIP debe contener <slug>/<slug>.php con «Version:» y la
// constante de versión iguales a la versión declarada, y el archivo del canal de actualizaciones.
export function inspectZipFor(bytes, expectedVersion, { slug, versionConst, channelFile }) {
  const mainPath = `${slug}/${slug}.php`;
  const main = readZipEntry(bytes, mainPath);
  if (!main) return { ok: false, error: `El ZIP no contiene ${mainPath} en su raíz.` };
  const text = main.toString("utf8");
  const header = (text.match(/^\s*\*\s*Version:\s*(\S+)\s*$/m) || [])[1];
  const constRe = new RegExp(`define\\(\\s*'${versionConst}'\\s*,\\s*'([^']+)'\\s*\\)`);
  const constant = (text.match(constRe) || [])[1];
  if (header !== expectedVersion) return { ok: false, error: `La cabecera Version del ZIP es ${header || "(ausente)"}, no ${expectedVersion}.` };
  if (constant !== expectedVersion) return { ok: false, error: `${versionConst} del ZIP es ${constant || "(ausente)"}, no ${expectedVersion}.` };
  const channel = readZipEntry(bytes, `${slug}/${channelFile}`);
  if (!channel) return { ok: false, error: "El ZIP no incluye el canal de actualizaciones: los sitios que lo instalen no podrían recibir la siguiente versión." };
  return { ok: true };
}

// Warp Assistant: warp-assistant/warp-assistant.php con «Version:» y WARP_ASSISTANT_VERSION.
export function inspectPluginZip(bytes, expectedVersion) {
  return inspectZipFor(bytes, expectedVersion, { slug: "warp-assistant", versionConst: "WARP_ASSISTANT_VERSION", channelFile: "includes/class-warp-update-channel.php" });
}
