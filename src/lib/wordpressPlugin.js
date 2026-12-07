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
// ZIP oficial actual: warp-assistant 1.0.30 (entrega corregida del Notebook,
// commit del plugin b834fc2), publicado en Supabase Storage de Rifex PROD,
// bucket público «descargas», ruta versionada e inmutable. Para una versión
// nueva se sube otra ruta y se cambian url, version y sha256 aquí.
// ─────────────────────────────────────────────────────────────────────────
// Import relativo y sin JSX: este módulo se importa en
// tests/wordpressLanding.test.mjs vía node:test.

export const WORDPRESS_PLUGIN_DOWNLOAD = Object.freeze({
  url: 'https://wrdkdfuiwlujfxxijpao.supabase.co/storage/v1/object/public/descargas/warp-assistant/1.0.30/warp-assistant-1.0.30.zip',
  version: '1.0.30',
  sha256: '2c80a35cd81c4c73fab76ed21fec773d043a38dd2ce851e488cd86dd41d131e0',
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
