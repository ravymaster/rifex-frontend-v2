// CONTRATOS UNIVERSALES — estado REAL de la compra de licencias, tal como lo informa el servicio de
// licencias del Notebook. La página /contratos solo lo describe: Rifex no vende ni procesa pagos
// aquí. La compra ocurre dentro del plugin (Contratos Universales › Módulos), con PayPal.
//
// Cambiar `estado` solo con la confirmación escrita del Notebook (carpeta de intercambio
// CONTRATOS_PROD_2026-12-09). Valores:
//   'no_disponible' — el motor Warp todavía no cobra en modo real: la compra se habilitará en el panel de WordPress.
//   'disponible'    — el servicio de PROD cobra con PayPal Live desde el plugin.
// Import relativo y sin JSX: lo usan tests/contratosUniversales.test.mjs vía node:test.

export const CONTRATOS_COMPRA = Object.freeze({
  estado: 'no_disponible',
});

export const COMPRA_TEXTOS = Object.freeze({
  no_disponible: {
    aviso: 'La compra de la licencia todavía no está habilitada. Cuando lo esté, se hará desde el panel de WordPress (Ajustes › Licencias Warp); rifex.pro no cobra.',
    faq: 'Todavía no. Cuando se habilite, la compra se hará desde el panel de WordPress, en Ajustes › Licencias Warp. Rifex.pro no cobra.',
  },
  disponible: {
    aviso: 'La licencia se compra desde el panel de WordPress, en Ajustes › Licencias Warp, con PayPal. Rifex.pro no cobra.',
    faq: 'Sí. En el panel de WordPress, Ajustes › Licencias Warp: el pago se hace con PayPal y la licencia queda activa para ese sitio por un año.',
  },
});

export function compraView(config = CONTRATOS_COMPRA) {
  const estado = config?.estado === 'disponible' ? 'disponible' : 'no_disponible';
  return { estado, disponible: estado === 'disponible', ...COMPRA_TEXTOS[estado] };
}

// Una versión con sufijo (p. ej. 0.7.1-TEST) es de prueba; X.Y.Z sin sufijo es oficial.
export function isOfficialVersion(version) {
  return /^\d+\.\d+\.\d+$/.test(String(version || ''));
}
