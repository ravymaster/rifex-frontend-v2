// src/lib/ops/adminNav.js
// Menú lateral del centro de operaciones (/admin). Puro y sin JSX: lo usa node:test.
// `also`: rutas existentes que se muestran dentro de la sección (no se reconstruyen).
export const ADMIN_SECTIONS = Object.freeze([
  { key: 'resumen', label: 'Resumen general', href: '/admin', icon: 'resumen', exact: true },
  { key: 'productos', label: 'Productos y versiones', href: '/admin/productos', icon: 'productos' },
  { key: 'descargas', label: 'Descargas', href: '/admin/descargas', icon: 'descargas' },
  { key: 'instalaciones', label: 'Instalaciones registradas', href: '/admin/instalaciones', icon: 'instalaciones' },
  { key: 'licencias', label: 'Licencias', href: '/admin/licencias', icon: 'licencias', also: ['/admin/temas', '/admin/contratos'] },
  { key: 'ia', label: 'Warp IA', href: '/admin/ia', icon: 'ia' },
  { key: 'finanzas', label: 'Finanzas', href: '/admin/finanzas', icon: 'finanzas' },
  { key: 'hosting', label: 'Hosting', href: '/admin/hosting', icon: 'hosting' },
  { key: 'soporte', label: 'Solicitudes y soporte', href: '/admin/soporte', icon: 'soporte', also: ['/admin/warp'] },
  { key: 'estado', label: 'Estado de servicios', href: '/admin/estado', icon: 'estado' },
]);

// Información histórica (módulos de prueba ya retirados de la web). No se elimina.
export const ADMIN_ARCHIVE = Object.freeze([
  { key: 'historico', label: 'Panel anterior (módulos)', href: '/admin/historico' },
  { key: 'cumplimiento', label: 'Cumplimiento (histórico)', href: '/admin/cumplimiento' },
]);

export function isSectionActive(item, pathname) {
  const p = String(pathname || '');
  if (item.exact) return p === item.href;
  const paths = [item.href, ...(item.also || [])];
  return paths.some((h) => p === h || p.startsWith(`${h}/`));
}
