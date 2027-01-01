// CONTRATOS UNIVERSALES — canal de distribución y actualizaciones del plugin de WordPress.
// Separado del de Warp Assistant: su propia tabla (public.contratos_plugin_releases), su bucket
// privado (contratos-plugin), su manifiesto (/api/contratos-universales/manifest) y su paquete
// (/api/contratos-universales/package?v=X.Y.Z). Reutiliza el motor genérico de warpPluginChannel.js:
// mismo formato de manifiesto y misma regla de integridad (se recalcula el SHA-256 antes de servir).
//
// Formato exigido por el plugin (contratos-universales/includes/class-cu-update-channel.php):
//   ok=true, version X.Y.Z, sha256 64 hex en minúscula, package EXACTAMENTE
//   "/api/contratos-universales/package". requires/requiresPhp/tested/notes opcionales.
import { createPluginChannel, inspectZipFor, compareVersions, VERSION_RE } from "./warpPluginChannel.js";

export const CONTRATOS_SLUG = "contratos-universales";
export const CONTRATOS_NAME = "Contratos Universales";
export const CONTRATOS_MANIFEST_PATH = "/api/contratos-universales/manifest";
export const CONTRATOS_PACKAGE_PATH = "/api/contratos-universales/package";
export const CONTRATOS_TABLE = "contratos_plugin_releases";
export const CONTRATOS_BUCKET = "contratos-plugin";
// 0.6.2 se usó como versión superior SIMULADA en el clon (copia del 0.6.1): nunca se publica.
export const CONTRATOS_BLOCKED_VERSIONS = Object.freeze(["0.6.2"]);

export { compareVersions, VERSION_RE };

export function createContratosChannel({ store }) {
  return createPluginChannel({ store, name: CONTRATOS_NAME, slug: CONTRATOS_SLUG, packagePath: CONTRATOS_PACKAGE_PATH });
}

export function contratosFilePath(version) {
  return `${CONTRATOS_SLUG}-${version}.zip`;
}

export function contratosPackageUrl(version) {
  return `${CONTRATOS_PACKAGE_PATH}?v=${encodeURIComponent(version)}`;
}

// El ZIP debe ser el que produce tools/build-zip.sh: raíz contratos-universales/, archivo principal
// contratos-universales/contratos-universales.php con «Version:» y CU_VERSION iguales, y el actualizador.
export function inspectContratosZip(bytes, expectedVersion) {
  if (CONTRATOS_BLOCKED_VERSIONS.includes(expectedVersion)) {
    return { ok: false, error: `${expectedVersion} fue una versión simulada del clon: no se publica.` };
  }
  return inspectZipFor(bytes, expectedVersion, { slug: CONTRATOS_SLUG, versionConst: "CU_VERSION", channelFile: "includes/class-cu-update-channel.php" });
}

// Lee la versión publicada más alta para la página /contratos (sin exponer rutas internas).
// Devuelve { version, sha256, size, notes, packageUrl } o null si no hay o el almacén falla.
export async function latestContratosRelease(store) {
  try {
    const r = await createContratosChannel({ store }).manifest();
    if (r.status !== 200) return null;
    const m = JSON.parse(r.body);
    return { version: m.version, sha256: m.sha256, size: m.size ?? null, notes: m.notes || "", requires: m.requires, requiresPhp: m.requiresPhp, tested: m.tested || "", packageUrl: contratosPackageUrl(m.version) };
  } catch {
    return null;
  }
}
