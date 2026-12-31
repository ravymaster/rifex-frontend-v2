// LICENCIAS WARP (2026-12-25; 2026-12-28: Warp Rent tema + core pasan a ser GRATIS desde el core 0.2.15,
// la licencia queda solo para Contratos Universales) — precio cobrado por el
// motor Warp (rutas /api/v1/licensing/*) desde el panel de WordPress. Rifex NO cobra: solo lo muestra.
// Fuente: WARP_RENT/LICENCIAS_PARA_LENOVO.md y MISION_LENOVO_PAGINAS_Y_PRECIOS.md.
// Import relativo y sin JSX: lo usan páginas, el catálogo del asistente y node:test.

export const LICENCIA = Object.freeze({
  precio: 'US$12,90',
  periodo: 'al año por módulo y sitio',
  desglose: 'US$10 + IVA 19 % (US$1,90) + comisión de pago (≈US$1,00)',
  devolucion: 'Garantía de devolución de 14 días.',
  sinPrueba: 'Sin prueba gratis: se cobra al comprar.',
  unSitio: 'Cada licencia sirve para un módulo en un solo sitio y dura un año.',
  alVencer: 'Si la licencia vence, el sitio sigue funcionando y los contratos que ya tienes quedan para consulta y descarga; para emitir contratos nuevos hay que renovarla.',
  dondeComprar: 'La compra se hace desde el panel de WordPress, en Ajustes › Licencias Warp, después de instalar el plugin. Rifex.pro no cobra.',
});

export const PRECIO_LINEA = `${LICENCIA.precio} ${LICENCIA.periodo} (${LICENCIA.desglose}). ${LICENCIA.sinPrueba} ${LICENCIA.devolucion}`;

export const PRECIO_PUNTOS = [
  `${LICENCIA.precio} ${LICENCIA.periodo}: ${LICENCIA.desglose}.`,
  LICENCIA.unSitio,
  `${LICENCIA.sinPrueba} ${LICENCIA.devolucion}`,
  LICENCIA.alVencer,
  LICENCIA.dondeComprar,
];
