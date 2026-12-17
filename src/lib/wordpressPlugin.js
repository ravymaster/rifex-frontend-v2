// src/lib/wordpressPlugin.js
// ASISTENTE IA PARA WORDPRESS — configuración pública de la descarga del
// plugin. Solo frontend: no hay API, cobros ni datos.
//
// ─── DÓNDE SE CONECTA EL ZIP OFICIAL ────────────────────────────────────
// WORDPRESS_PLUGIN_DOWNLOAD define la descarga inicial de /wordpress
// («Descargar ZIP gratis»). Con `url` null la página muestra «Descarga
// gratuita próximamente».
//
// Reglas:
// - Solo el ZIP oficial: una URL https terminada en .zip, o el paquete del
//   canal estable de Warp en rifex.pro (/api/warp-plugin/package?v=X.Y.Z),
//   que sirve exactamente el ZIP publicado y verifica su SHA-256 antes de
//   entregarlo.
// - Nunca un ZIP de trabajo ni un enlace ficticio.
//
// ZIP oficial actual: warp-assistant 1.3.0, publicado en el canal estable de
// Rifex PROD el 2026-12-17 (bucket privado warp-plugin). Antes: 1.0.33. La descarga inicial
// apunta al mismo paquete que anuncia https://rifex.pro/api/warp-plugin/manifest.
// Para cambiarla: publicar la versión nueva en el canal y cambiar url, version
// y sha256 aquí.
// ─────────────────────────────────────────────────────────────────────────
// Import relativo y sin JSX: este módulo se importa en
// tests/wordpressLanding.test.mjs vía node:test.

export const WORDPRESS_PLUGIN_DOWNLOAD = Object.freeze({
  url: 'https://rifex.pro/api/warp-plugin/package?v=1.3.0',
  version: '1.3.0',
  sha256: 'd8c1aa59c7d3cf0177449bddca4dbfc9d2fb786de0c1b641fbc0b6766c559553',
});

const CHANNEL_ORIGIN = 'https://rifex.pro';
const CHANNEL_PACKAGE_PATH = '/api/warp-plugin/package';

// Devuelve la descarga solo si la URL es https y es un .zip o el paquete del
// canal estable de rifex.pro con una versión X.Y.Z; si no, null (la página
// muestra «próximamente»).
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
  const isZip = /\.zip$/i.test(parsed.pathname);
  const isChannelPackage = parsed.origin === CHANNEL_ORIGIN
    && parsed.pathname === CHANNEL_PACKAGE_PATH
    && /^\d+\.\d+\.\d+$/.test(parsed.searchParams.get('v') || '');
  if (!isZip && !isChannelPackage) return null;
  const version = typeof config?.version === 'string' && config.version.trim() ? config.version.trim() : null;
  return { url: parsed.toString(), version };
}
