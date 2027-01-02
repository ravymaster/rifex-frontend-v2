// src/lib/warp/rifexHelp.js
// CIERRE 2026 (2026-12-31): tema warp-tickets, remite a /documentacion/warp-tickets (docsWarpTickets.js).
// Fuente curada de `rifex.help.read` (Connector de Warp, Nivel 1): guía de Rifex
// por tema cerrado. RIFEX 2027 (2026-12-28): temas de los productos vigentes
// (Warp Rent, Contratos Universales, Asistente de IA, hosting, integraciones).
// CIERRE 2026-12-29: la web pública ya no tiene «Ingresar» ni cuentas de cliente (Centro de
// operaciones): se retiraron los temas mi-cuenta, warp-requests y logout y toda mención a
// Mi cuenta; se agregaron documentacion, descargas y maquinaria. Soporte sin cuenta en /soporte. Contenido entregado por
// Notebook (RIFEX_2027_CONOCIMIENTO_2026-12-28/ayuda.rifex2027.json) y verificado
// contra las páginas y la documentación publicadas. No consulta la base ni la
// sesión: el asistente explica dónde está cada cosa y entrega el enlace, pero
// nunca ve qué tiene la persona (licencias, saldo, solicitudes) ni actúa por ella.
//
// Retirados (2026-12-28): Mis iniciativas, Perfil, Bancos & Pagos, Mercado Pago,
// (2026-12-29) Mi cuenta, Mis solicitudes, Cerrar sesión e Ingresar,
// Eventos, Campañas, Inscripciones, Medidor QR y Difusión. Fuera a propósito:
// administración, herramientas internas y rutas con identificadores privados.
import { publicOrigin } from './publicOrigin.js';
import { CONTRATOS_MODULOS } from '../contratosModulos.js';

export const HELP_VERSION = '2027-01-01';
export const HELP_FIELDS = Object.freeze(['title', 'summary', 'steps', 'url', 'requires_session', 'safety_notice']);

const NO_SECRETS =
  'Nunca envíes contraseñas, códigos de verificación, claves de licencia ni datos de pago por chat, formulario ni correo.';

const TOPICS = Object.freeze({
  'elegir-producto': {
    session: false,
    title: '¿Qué producto necesito?',
    summary:
      'Negocio de arriendo de vehículos o maquinaria: Warp Rent (tema y core gratis). Gestión completa del arriendo (reservas, inventario, ' +
      'contratos con PDF, entregas, devoluciones, mantención y finanzas): Contratos Universales, un mini ERP para WordPress (US$12,90 al año por módulo y sitio). Un asistente en tu sitio web: el Asistente de IA (plugin gratis para WordPress; la IA se paga con saldo prepago). ' +
      'Algo distinto: desarrollo a medida.',
    steps: ['Revisa Temas para Warp Rent.', 'Revisa Plugins para Contratos Universales y el Asistente de IA.', 'Para algo a medida, escríbenos por WhatsApp desde la portada.'],
    path: '/plugins',
    safety_notice: null,
  },
  'instalar-warp-rent': {
    session: false,
    title: 'Instalar Warp Rent',
    summary:
      'Primero instala WordPress y WooCommerce; después sube el tema Warp Rent y el plugin Warp Rent Core (descarga gratuita en la página de Warp Rent) ' +
      'y elige tu rubro en el menú Warp Rent. La guía paso a paso explica el logo, los datos del negocio, las categorías, cómo crear un vehículo y cómo probar una reserva.',
    steps: [
      'Instala WordPress y WooCommerce en tu hosting.',
      'Descarga el tema y el core desde la página de Warp Rent (sección de descarga).',
      'Sube el tema en Apariencia › Temas › Añadir nuevo y el core en Plugins › Añadir nuevo › Subir plugin, y actívalos.',
      'En el menú Warp Rent, elige el rubro de tu negocio (Vehículos o Maquinaria).',
      'Sigue la guía paso a paso de la documentación.',
    ],
    path: '/documentacion/warp-rent',
    safety_notice: null,
  },
  'demos-warp-rent': {
    session: false,
    title: 'Demos en vivo de Warp Rent',
    summary:
      'Hay dos sitios de demostración con datos de ejemplo, en la sección «Míralo funcionando» de la página de Warp Rent: AndesRent, arriendo de vehículos ' +
      '(catálogo, reservas por fechas y asistente de IA), y ProMaq Rental, arriendo de maquinaria con cobro por hora, día o jornada. ' +
      'Otros rubros, como Herramientas, Alojamientos y Bodegas, están próximamente.',
    steps: ['Abre la página de Warp Rent.', 'En «Míralo funcionando», pulsa «Ver demo» en AndesRent (vehículos) o en ProMaq Rental (maquinaria).', 'Las demos usan datos de ejemplo: no hagas pagos reales.'],
    path: '/warp-rent',
    safety_notice: 'Las demos son de prueba: no ingreses datos de pago reales.',
  },
  'licencias-y-pagos': {
    session: false,
    title: 'Licencias y pagos',
    summary:
      'Warp Rent es gratis. Contratos Universales cuesta US$12,90 al año por módulo y por sitio, sin prueba gratis y con garantía de devolución de 14 días. ' +
      CONTRATOS_MODULOS.ventaFrase + ' Se compra ' +
      'con PayPal desde el panel de WordPress, en Ajustes › Licencias Warp; rifex.pro no cobra. Si la licencia vence, el sitio sigue funcionando ' +
      'y los contratos existentes quedan para consulta y descarga; para emitir contratos nuevos hay que renovarla.',
    steps: ['Instala Contratos Universales en tu WordPress.', 'Abre Ajustes › Licencias Warp y compra la licencia con PayPal.', 'Revisa la guía de licencias para el detalle.'],
    path: '/documentacion/licencias',
    safety_notice: NO_SECRETS,
  },
  'saldo-ia': {
    session: false,
    title: 'Saldo de IA',
    summary:
      'La conversación libre con IA del asistente se paga con saldo prepago en dólares (USD), sin mensualidad. La guía con botones y la vista previa privada ' +
      'no gastan saldo. El saldo se recarga desde la pestaña «Saldo» del plugin en tu WordPress.',
    steps: ['En tu WordPress, abre el menú del asistente y la pestaña «Saldo».', 'Elige el monto y paga.'],
    path: '/wordpress',
    safety_notice: NO_SECRETS,
  },
  'hosting-requisitos': {
    session: false,
    title: 'Requisitos de hosting',
    summary:
      'Rifex no vende hosting. Necesitas WordPress 6.0 o superior, PHP 7.4 o superior (recomendado 8.2), WooCommerce activo y HTTPS. Proveedores recomendados: próximamente.',
    steps: ['Revisa la página de Hosting.', 'Confirma con tu proveedor la versión de PHP y que el sitio tenga HTTPS.'],
    path: '/hosting',
    safety_notice: null,
  },
  integraciones: {
    session: false,
    title: 'Integraciones',
    summary:
      'WooCommerce ya está integrado: Warp Rent y Contratos Universales leen productos, pedidos y reservas. El Asistente de IA se instala en sitios Next.js, ' +
      'PHP y otras plataformas con integración personalizada desde $150.000 CLP para sitios básicos; los proyectos complejos y los módulos embebidos personalizados se cotizan. En WordPress, la instalación asistida cuesta desde $100.000 CLP.',
    steps: ['Revisa la página de Integraciones.', 'Para la instalación asistida, usa el botón de solicitud de la página del Asistente de IA.'],
    path: '/integraciones',
    safety_notice: null,
  },
  documentacion: {
    session: false,
    title: 'Documentación',
    summary:
      'Guías públicas, sin cuenta: Warp Rent desde cero (18 pasos), Warp Rent para Maquinaria, identidad visual e imágenes, importar productos con CSV, ' +
      'Contratos Universales, licencias, el Asistente de IA, Warp Tickets y Warp Tickets Pro, solución de problemas y «Hazlo con tu IA», con prompts descargables.',
    steps: ['Abre Documentación en el menú o en el pie de cualquier página.', 'Elige la guía de tu tema.'],
    path: '/documentacion',
    safety_notice: null,
  },
  descargas: {
    session: false,
    title: 'Descargas',
    summary:
      'Todo se descarga gratis y sin cuenta: el tema Warp Rent y Warp Rent Core en la página de Warp Rent; Contratos Universales en su página ' +
      '(con la versión vigente y su SHA-256); el plugin del Asistente de IA en la página de WordPress. Las actualizaciones llegan a tu WordPress.',
    steps: ['Abre la página del producto.', 'Baja a la sección de descarga y descarga el ZIP.', 'Súbelo en Plugins › Añadir nuevo › Subir plugin (o Apariencia › Temas › Añadir nuevo para el tema).'],
    path: '/plugins',
    safety_notice: 'Descarga los ZIP solo desde rifex.pro.',
  },
  maquinaria: {
    session: false,
    title: 'Arriendo de maquinaria',
    summary:
      'Warp Rent trae el rubro Maquinaria gratis: cobro por hora, día, jornada o monto fijo, un código por equipo (por ejemplo EXC-001) y disponibilidad por unidad. ' +
      `Contratos para maquinaria (inventario, horómetro, entrega y devolución): ${CONTRATOS_MODULOS.maquinariaEstado} ` +
      'Demo en vivo: ProMaq Rental, en la página de Warp Rent.',
    steps: ['En el menú Warp Rent de tu WordPress, elige el rubro Maquinaria.', 'Carga tus equipos (puedes usar el importador CSV).', 'Sigue la guía Warp Rent para Maquinaria.'],
    path: '/documentacion/maquinaria',
    safety_notice: null,
  },
  'warp-tickets': {
    session: false,
    title: 'Warp Tickets (venta de entradas)',
    summary:
      'Warp Tickets es un plugin gratis para WordPress con WooCommerce: funciones, tipos de entrada, compra con selector de cantidad, entradas con QR por correo en PDF ' +
      'y control de acceso desde el celular (también por el número impreso). El dinero llega directo a tu medio de pago, sin comisión por entrada. ' +
      'Warp Tickets Pro agrega finanzas por espectáculo, artistas, proveedores, salas, operadores, informes y auditoría con licencia Warp; si la licencia vence queda en solo lectura ' +
      'y la venta gratuita sigue. Está en auditoría final y todavía no se descarga desde Rifex.',
    steps: ['Lee la guía Warp Tickets en Documentación.', 'Para la parte de administración, lee la guía Warp Tickets Pro.', 'Si quieres usarlo antes de la descarga pública, escríbenos desde Soporte.'],
    path: '/documentacion/warp-tickets',
    safety_notice: 'Haz compras de prueba solo con el modo de prueba de tu medio de pago. Nunca envíes claves de pago ni de licencia por chat.',
  },
  support: {
    session: false,
    title: 'Contacto y soporte',
    summary: 'Soporte sin cuenta: en la página Soporte dejas tu nombre, correo, producto y consulta, y recibes por correo un número de caso. También están el correo y el WhatsApp oficiales en Contacto.',
    steps: ['Abre Soporte en el menú principal.', 'Completa el formulario con tu consulta.', 'Guarda el número de caso que llega a tu correo.'],
    path: '/soporte',
    safety_notice: NO_SECRETS,
  },
});

export const HELP_TOPICS = Object.freeze(Object.keys(TOPICS));
// Ruta de cada tema (null si no tiene página propia); para pruebas y auditoría.
export const HELP_TOPIC_PATHS = Object.freeze(Object.fromEntries(Object.entries(TOPICS).map(([k, t]) => [k, t.path])));

export function readHelp({ topic } = {}) {
  const t = Object.prototype.hasOwnProperty.call(TOPICS, topic) ? TOPICS[topic] : null;
  if (!t) return null;
  return {
    title: t.title,
    summary: t.summary,
    steps: [...t.steps],
    url: t.path ? `${publicOrigin()}${t.path}` : null,
    requires_session: t.session !== false,
    safety_notice: t.safety_notice,
  };
}
