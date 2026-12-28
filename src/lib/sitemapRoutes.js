// src/lib/sitemapRoutes.js
// SITEMAP (2026-12-27) — antes public/sitemap.xml estático. Ahora lo arma
// src/pages/sitemap.xml.js con esta lista: las landings de los módulos
// anteriores entran solo si el interruptor central las deja visibles
// (src/lib/moduleVisibility.js). Pura y sin JSX: la usan node:test.
import { isModuleVisible } from './moduleVisibility.js';

const ORIGIN = 'https://rifex.pro';

// [ruta, módulo anterior o null]. /contratos y /documentacion siguen PUBLIC_NOINDEX
// (PSCG) y por eso no entran. /warp-rent es indexable desde 2026-12-28.
const ROUTES = [
  ['/', null],
  ['/temas', null],
  ['/plugins', null],
  ['/integraciones', null],
  ['/hosting', null],
  ['/warp-rent', null],
  ['/eventos', 'eventos'],
  ['/campanas', 'campanas'],
  ['/inscripciones', 'inscripciones'],
  ['/medidor-qr', 'medidor-qr'],
  ['/warp-conversacional', null],
  ['/wordpress', null],
  ['/planes', null],
  ['/seguridad', null],
  ['/confianza', null],
  ['/privacidad', null],
  ['/cookies', null],
  ['/terminos', null],
  ['/uso-aceptable', null],
  ['/reportar', null],
  ['/politica-eventos', 'eventos'],
  ['/politica-campanas', 'campanas'],
  ['/reembolsos', null],
  ['/cumplimiento', null],
  ['/contacto', null],
  ['/preguntas-frecuentes', null],
];

export function sitemapPaths(raw) {
  return ROUTES.filter(([, mod]) => !mod || isModuleVisible(mod, raw)).map(([p]) => p);
}

export function sitemapXml(raw) {
  const urls = sitemapPaths(raw).map((p) => `  <url><loc>${ORIGIN}${p}</loc></url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
