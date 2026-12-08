// src/lib/wordpressPlugin.js
// ASISTENTE IA PARA WORDPRESS — configuración pública de la descarga del
// plugin. Solo frontend: no hay API, cobros ni datos.
//
// ─── DÓNDE SE CONECTA EL ZIP OFICIAL ────────────────────────────────────
// Cuando exista el ZIP oficial, completar `url` (y opcionalmente `version`)
// en WORDPRESS_PLUGIN_DOWNLOAD. La página /wordpress mostrará entonces
// «Descargar ZIP gratis» en el mismo bloque donde hoy dice «Descarga
// gratuita próximamente». No hay que tocar nada más.
//
// Reglas:
// - Solo el ZIP oficial, publicado con https y terminado en .zip.
// - Nunca un ZIP de trabajo ni un enlace ficticio. Con `url` null, no se
//   muestra ningún enlace de descarga.
//
// ZIP oficial actual: warp-assistant 1.0.32 (entrega ENTREGA_CANAL_ACTUALIZACION
// del Notebook: chat de 1.0.30 + canal oficial de actualizaciones), publicado
// en Supabase Storage de Rifex PROD, bucket público «descargas», ruta
// versionada e inmutable. Es la instalación inicial; las versiones siguientes
// llegan por el canal (/api/warp-plugin/manifest, bucket privado warp-plugin).
// Para cambiar la descarga inicial: subir otra ruta y cambiar url, version y
// sha256 aquí.
// ─────────────────────────────────────────────────────────────────────────
// Import relativo y sin JSX: este módulo se importa en
// tests/wordpressLanding.test.mjs vía node:test.

export const WORDPRESS_PLUGIN_DOWNLOAD = Object.freeze({
  url: 'https://wrdkdfuiwlujfxxijpao.supabase.co/storage/v1/object/public/descargas/warp-assistant/1.0.32/warp-assistant-1.0.32.zip',
  version: '1.0.32',
  sha256: '85c52d8bfa4c349d6a93a564cd1ae017b8caf84bdb348b739a1143457a705261',
});

// Devuelve la URL de descarga solo si es una URL https válida que termina
// en .zip; en cualquier otro caso, null (la página muestra «próximamente»).
export function resolvePluginDownload(config = WORDPRESS_PLUGIN_DOWNLOAD) {
  const raw = typeof config?.url === 'string' ? config.url.trim() : '';
  if (!raw) return null;
  let parsed;
  try {
    parsed = new URL(raw);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'https:') return null;
  if (!/\.zip$/i.test(parsed.pathname)) return null;
  const version = typeof config?.version === 'string' && config.version.trim() ? config.version.trim() : null;
  return { url: parsed.toString(), version };
}
