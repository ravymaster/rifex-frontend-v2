// CONTRATOS UNIVERSALES — estado REAL de la compra de licencias, tal como lo informa el servicio de
// licencias del Notebook. La página /contratos solo lo describe: Rifex no vende ni procesa pagos
// aquí. La compra ocurre dentro del plugin (Contratos Universales › Módulos), con PayPal.
//
// Cambiar `estado` solo con la confirmación escrita del Notebook (carpeta de intercambio
// CONTRATOS_PROD_2026-12-09). Valores:
//   'no_disponible' — el servicio de PROD todavía no cobra: se puede instalar y usar la prueba de 30 días.
//   'disponible'    — el servicio de PROD cobra con PayPal Live desde el plugin.
// Import relativo y sin JSX: lo usan tests/contratosUniversales.test.mjs vía node:test.

export const CONTRATOS_COMPRA = Object.freeze({
  estado: 'no_disponible',
});

export const COMPRA_TEXTOS = Object.freeze({
  no_disponible: {
    aviso: 'Prueba gratis por 30 días. Descarga el plugin, instálalo en WordPress y activa el módulo de Arriendo de vehículos. Puedes consultar el precio de la licencia desde el plugin antes de pagar.',
    faq: 'Todavía no. Puedes instalar el plugin y usar la prueba de 30 días; te avisaremos cuando la compra de la licencia esté disponible.',
  },
  disponible: {
    aviso: 'La licencia se compra dentro del plugin, en Contratos Universales › Módulos, con PayPal. El plugin muestra el monto exacto en USD antes de pagar.',
    faq: 'Sí. Desde Contratos Universales › Módulos, en «Arriendo de vehículos», pulsa el botón de compra: el pago se hace con PayPal y la licencia se activa al confirmarse.',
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
