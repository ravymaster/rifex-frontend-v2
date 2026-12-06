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
// - Nunca el ZIP de trabajo (1.0.27 está en preparación) ni un enlace
//   ficticio. Mientras `url` sea null, no se muestra ningún enlace de
//   descarga.
// ─────────────────────────────────────────────────────────────────────────
// Import relativo y sin JSX: este módulo se importa en
// tests/wordpressLanding.test.mjs vía node:test.

export const WORDPRESS_PLUGIN_DOWNLOAD = Object.freeze({
  url: null,
  version: null,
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
