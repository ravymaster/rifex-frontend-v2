// src/lib/sitemapRoutes.js
// SITEMAP (2026-12-27) — antes public/sitemap.xml estático. Ahora lo arma
// src/pages/sitemap.xml.js con esta lista: las landings de los módulos
// anteriores entran solo si el interruptor central las deja visibles
// (src/lib/moduleVisibility.js). Pura y sin JSX: la usan node:test.
import { isModuleVisible, anyLegacyVisible } from './moduleVisibility.js';
import { WARP_RENT_STEPS, warpRentStepPath } from './docs/warpRentGuide.js';

const ORIGIN = 'https://rifex.pro';

// [ruta, módulo anterior o null]. /warp-rent, /contratos y la documentación pública son
// indexables desde 2026-12-28 (publicación del rediseño comercial).
const ROUTES = [
  ['/', null],
  ['/temas', null],
  ['/plugins', null],
  ['/integraciones', null],
  ['/hosting', null],
  ['/warp-rent', null],
  ['/warp-tickets', null],
  ['/warp-delivery', null],
  ['/contratos', null],
  ['/documentacion', null],
  ['/documentacion/asistente-ia', null],
  ['/documentacion/contratos-universales', null],
  ['/documentacion/maquinaria', null],
  ['/documentacion/imagenes-y-fotos', null],
  ['/documentacion/importar-csv', null],
  ['/documentacion/licencias', null],
  ['/documentacion/solucion-de-problemas', null],
  ['/documentacion/hazlo-con-tu-ia', null],
  ['/documentacion/warp-tickets', null],
  ['/documentacion/warp-tickets-pro', null],
  ...WARP_RENT_STEPS.map((s) => [warpRentStepPath(s.slug), null]),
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
  ['/cumplimiento', 'any-legacy'],
  ['/contacto', null],
  ['/soporte', null],
  ['/preguntas-frecuentes', null],
];

export function sitemapPaths(raw) {
  // 'any-legacy': páginas que solo existen junto a los módulos anteriores (p. ej. Rifex Cumplimiento).
  return ROUTES.filter(([, mod]) => !mod || (mod === 'any-legacy' ? anyLegacyVisible(raw) : isModuleVisible(mod, raw))).map(([p]) => p);
}

export function sitemapXml(raw) {
  const urls = sitemapPaths(raw).map((p) => `  <url><loc>${ORIGIN}${p}</loc></url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
