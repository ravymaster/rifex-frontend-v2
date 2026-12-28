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
// ZIP oficial actual (2026-12-28): warp-assistant 1.18.7 (huella 15f35886ab27,
// entrega de Notebook). La URL es RELATIVA: cada entorno sirve su propio canal
// (/api/warp-plugin/package), así DEV y PROD entregan exactamente lo que anuncia
// su manifiesto. Antes de publicar en PROD, la 1.18.7 debe estar en el canal PROD.
// Para cambiarla: publicar la versión nueva en el canal y cambiar url, version
// y sha256 aquí.
// ─────────────────────────────────────────────────────────────────────────
// Import relativo y sin JSX: este módulo se importa en
// tests/wordpressLanding.test.mjs vía node:test.

export const WORDPRESS_PLUGIN_DOWNLOAD = Object.freeze({
  url: '/api/warp-plugin/package?v=1.18.7',
  version: '1.18.7',
  sha256: '15f35886ab2767b87541d387eec701124fbc4d434f65f4830feec59bf799e9bc',
});

const CHANNEL_ORIGIN = 'https://rifex.pro';
const CHANNEL_PACKAGE_PATH = '/api/warp-plugin/package';

// Devuelve la descarga solo si la URL es https y es un .zip o el paquete del
// canal estable de rifex.pro con una versión X.Y.Z; si no, null (la página
// muestra «próximamente»).
export function resolvePluginDownload(config = WORDPRESS_PLUGIN_DOWNLOAD) {
  const raw = typeof config?.url === 'string' ? config.url.trim() : '';
  if (!raw) return null;
  const relative = raw.startsWith('/') && !raw.startsWith('//');
  let parsed;
  try {
    parsed = new URL(raw, CHANNEL_ORIGIN);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'https:') return null;
  if (relative) {
    const ok = parsed.pathname === CHANNEL_PACKAGE_PATH && /^\d+\.\d+\.\d+$/.test(parsed.searchParams.get('v') || '');
    const version = typeof config?.version === 'string' && config.version.trim() ? config.version.trim() : null;
    return ok ? { url: parsed.pathname + parsed.search, version } : null;
  }
  const isZip = /\.zip$/i.test(parsed.pathname);
  const isChannelPackage = parsed.origin === CHANNEL_ORIGIN
    && parsed.pathname === CHANNEL_PACKAGE_PATH
    && /^\d+\.\d+\.\d+$/.test(parsed.searchParams.get('v') || '');
  if (!isZip && !isChannelPackage) return null;
  const version = typeof config?.version === 'string' && config.version.trim() ? config.version.trim() : null;
  return { url: parsed.toString(), version };
}
