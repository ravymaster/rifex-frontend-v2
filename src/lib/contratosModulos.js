// CONTRATOS UNIVERSALES — qué módulos se venden (2026-12-29, Contratos 0.9.2).
// Un solo interruptor para Arriendo de maquinaria. Rifex no cobra: la compra ocurre en el panel de
// WordPress contra el servicio de licencias del motor Warp. Por eso Maquinaria se anuncia «a la venta»
// solo donde ese servicio ya la vende:
//   - DEV: sí (sandbox de Notebook probado el 2026-12-29).
//   - PROD: no, hasta que Notebook habilite y confirme `arriendo-maquinaria` en el servicio de producción.
// La variable NEXT_PUBLIC_CONTRATOS_MAQUINARIA_VENTA ('1' o '0') manda sobre el valor por omisión de la rama.
// Cambiar este valor cambia la huella de rifexServices.js: avisar a Notebook (conocimiento de Warp Assistant).
// Import relativo y sin JSX: lo usan páginas, el catálogo del asistente y node:test.

export const MAQUINARIA_A_LA_VENTA_POR_OMISION = false;

function leerInterruptor() {
  const v = typeof process !== 'undefined' && process.env ? process.env.NEXT_PUBLIC_CONTRATOS_MAQUINARIA_VENTA : undefined;
  if (v === '1') return true;
  if (v === '0') return false;
  return MAQUINARIA_A_LA_VENTA_POR_OMISION;
}

export const MAQUINARIA_A_LA_VENTA = leerInterruptor();

export function contratosModulosTexto(alaVenta = MAQUINARIA_A_LA_VENTA) {
  return Object.freeze({
    alaVenta,
    // «Arriendo de vehículos y Arriendo de maquinaria» / «Arriendo de vehículos»
    nombres: alaVenta ? 'Arriendo de vehículos y Arriendo de maquinaria' : 'Arriendo de vehículos',
    chip: alaVenta ? 'Vehículos · Maquinaria' : 'Vehículos',
    chipLabel: 'Módulos a la venta',
    maquinariaEstado: alaVenta ? 'Disponible.' : 'Próximamente: en preparación, todavía no se puede comprar.',
    maquinariaDocs: alaVenta
      ? 'A la venta. Equipos con código interno y horómetro, cobro por día, hora o jornada, entrega y devolución por equipo (ver «Módulo Maquinaria»).'
      : 'Próximamente. Todavía no se puede comprar; la guía «Módulo Maquinaria» describe cómo funcionará.',
    porSeparado: alaVenta
      ? 'Sí. Cada rubro tiene su propia licencia de US$12,90 al año por módulo y sitio, con su pago y su vencimiento. Un sitio trabaja con un rubro a la vez.'
      : 'Sí. Cada rubro tendrá su propia licencia de US$12,90 al año por módulo y sitio, con su pago y su vencimiento. Hoy se vende Arriendo de vehículos; Arriendo de maquinaria llega pronto. Un sitio trabaja con un rubro a la vez.',
    // Frase para catálogos: «A la venta: … cada uno con su licencia.»
    ventaFrase: alaVenta
      ? 'A la venta: Arriendo de vehículos y Arriendo de maquinaria, cada uno con su propia licencia.'
      : 'A la venta: Arriendo de vehículos. Arriendo de maquinaria llega pronto, con su propia licencia.',
  });
}

export const CONTRATOS_MODULOS = contratosModulosTexto();
