// src/lib/warp/rifexHelp.js
// Fuente curada de `rifex.help.read` (Connector de Warp, Nivel 1): guía de Rifex
// por tema cerrado. RIFEX 2027 (2026-12-28): temas de los productos vigentes
// (Warp Rent, Contratos Universales, Asistente de IA, hosting, integraciones),
// de Mi cuenta (/mi-cuenta, src/lib/clientPanel.js) y del menú de la cuenta
// (src/lib/siteNav.js: «Mi cuenta» y «Cerrar sesión»). Contenido entregado por
// Notebook (RIFEX_2027_CONOCIMIENTO_2026-12-28/ayuda.rifex2027.json) y verificado
// contra las páginas y la documentación publicadas. No consulta la base ni la
// sesión: el asistente explica dónde está cada cosa y entrega el enlace, pero
// nunca ve qué tiene la persona (licencias, saldo, solicitudes) ni actúa por ella.
//
// Retirados (2026-12-28): Mis iniciativas, Perfil, Bancos & Pagos, Mercado Pago,
// Eventos, Campañas, Inscripciones, Medidor QR y Difusión. Fuera a propósito:
// administración, herramientas internas y rutas con identificadores privados.
import { publicOrigin } from './publicOrigin.js';

export const HELP_VERSION = '2026-12-28';
export const HELP_FIELDS = Object.freeze(['title', 'summary', 'steps', 'url', 'requires_session', 'safety_notice']);

const OPEN_ACCOUNT_MENU =
  'Inicia sesión y abre el menú de tu cuenta: en computador, el botón con tu inicial arriba a la derecha; en el celular, el ícono de menú (☰) y luego la sección de tu cuenta.';
const PRIVATE_DATA_NOTE =
  'El asistente no puede ver tus datos ni el estado de tu cuenta: revísalos tú mismo en esa página.';
const NO_SECRETS =
  'Nunca envíes contraseñas, códigos de verificación, claves de licencia ni datos de pago por chat, formulario ni correo.';

const TOPICS = Object.freeze({
  'elegir-producto': {
    session: false,
    title: '¿Qué producto necesito?',
    summary:
      'Negocio de arriendo de vehículos o maquinaria: Warp Rent (tema y core gratis). Contratos de arriendo con firma y PDF: Contratos Universales ' +
      '(US$12,90 al año por sitio). Un asistente en tu sitio web: el Asistente de IA (plugin gratis para WordPress; la IA se paga con saldo prepago). ' +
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
  'licencias-y-pagos': {
    session: false,
    title: 'Licencias y pagos',
    summary:
      'Warp Rent es gratis. Contratos Universales cuesta US$12,90 al año por sitio, sin prueba gratis y con garantía de devolución de 14 días: ' +
      'se compra con PayPal desde el panel de WordPress, en Ajustes › Licencias Warp; rifex.pro no cobra. Si la licencia vence, el sitio sigue funcionando ' +
      'y los contratos existentes quedan para consulta y descarga; para emitir contratos nuevos hay que renovarla.',
    steps: ['Instala Contratos Universales en tu WordPress.', 'Abre Ajustes › Licencias Warp y compra la licencia con PayPal.', 'Revisa Precios para el detalle.'],
    path: '/planes',
    safety_notice: NO_SECRETS,
  },
  'saldo-ia': {
    session: false,
    title: 'Saldo de IA',
    summary:
      'La conversación libre con IA del asistente se paga con saldo prepago en dólares (USD), sin mensualidad. La guía con botones y la vista previa privada ' +
      'no gastan saldo. El saldo se recarga desde la pestaña «Saldo» del plugin; en Mi cuenta › Saldo y recargas de IA está el acceso.',
    steps: ['En tu WordPress, abre el menú del asistente y la pestaña «Saldo».', 'Elige el monto y paga.', 'También puedes entrar desde Mi cuenta › Saldo y recargas de IA.'],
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
      'PHP y otras plataformas con instalación asistida por $29.990 CLP en un pago único. Módulos embebidos: próximamente.',
    steps: ['Revisa la página de Integraciones.', 'Para la instalación asistida, usa el botón de solicitud de la página del Asistente de IA.'],
    path: '/integraciones',
    safety_notice: null,
  },
  'mi-cuenta': {
    title: 'Mi cuenta',
    summary:
      'Es el panel de tu cuenta, con las secciones Mis sitios, Mis licencias, Descargas, Saldo y recargas de IA, Integraciones y Soporte.',
    steps: [OPEN_ACCOUNT_MENU, 'Elige «Mi cuenta».', 'Usa el menú de secciones para ir a la que necesitas.'],
    path: '/mi-cuenta',
    safety_notice: PRIVATE_DATA_NOTE,
  },
  'warp-requests': {
    title: 'Mis solicitudes del Asistente de IA',
    summary:
      'Muestra el estado de tus solicitudes de instalación asistida del Asistente de IA, con su identificador y el siguiente paso.',
    steps: [OPEN_ACCOUNT_MENU, 'Elige «Mi cuenta».', 'En «Integraciones», toca «Mis solicitudes».'],
    path: '/panel/warp',
    safety_notice:
      'El asistente no puede ver tus solicitudes ni crearlas, cambiarlas o cancelarlas: revísalas tú mismo en esa página. Nunca envíes contraseñas ni claves de tu sitio por el formulario ni por chat.',
  },
  support: {
    session: false,
    title: 'Contacto y soporte',
    summary: 'Formulario y correo del equipo de Rifex, y el WhatsApp oficial. Están en la página de Contacto, en el pie de todas las páginas, y no requieren sesión.',
    steps: ['Baja hasta el pie de cualquier página.', 'Elige «Contacto».', 'Escribe tu consulta en el formulario, al correo publicado o por WhatsApp.'],
    path: '/contacto',
    safety_notice: NO_SECRETS,
  },
  logout: {
    title: 'Cerrar sesión',
    summary: 'La opción «Cerrar sesión» está en el menú de tu cuenta, debajo de «Mi cuenta». El asistente no puede cerrar tu sesión por ti.',
    steps: [OPEN_ACCOUNT_MENU, 'Elige «Cerrar sesión».'],
    path: null,
    safety_notice: 'Si usas un equipo compartido, cierra la sesión al terminar.',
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
