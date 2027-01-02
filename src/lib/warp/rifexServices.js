// src/lib/warp/rifexServices.js
// Fuente curada y versionada de `rifex.services.list` (Connector de Warp).
// RIFEX 2027 (2026-12-28): catálogo comercial vigente, alineado con las páginas
// públicas /warp-rent, /contratos, /wordpress, /warp-conversacional, /integraciones,
// /hosting y la portada (#a-medida). Contenido entregado por Notebook
// (RIFEX_2027_CONOCIMIENTO_2026-12-28/servicios.rifex2027.json) y verificado
// contra esas páginas. No consulta la base. Al cambiar una regla comercial en
// esas páginas, se actualiza aquí y se sube SERVICES_VERSION.
//
// Retirados (no se ofrecen ni se crean): Rifas, Eventos, Colectas/Campañas,
// Inscripciones, Medidor QR, Perfil y Bancos & Pagos. Sus páginas y datos
// siguen existiendo, pero el asistente no los ofrece.
import { publicOrigin } from './publicOrigin.js';
import { WHATSAPP_URL } from '../contactoAMedida.js';
import { CONTRATOS_MODULOS } from '../contratosModulos.js';

export const SERVICES_VERSION = '2026-12-28';

// Ningún producto vigente cobra comisión por venta (campo obligatorio del contrato).
export const COMMISSION_NOTE =
  'Rifex no cobra comisión por venta en sus productos actuales: Warp Rent es gratis, Contratos Universales es una licencia anual ' +
  'y la IA del asistente se paga con saldo prepago.';

const NO_MP = 'No necesitas Mercado Pago.';

const SERVICES = Object.freeze([
  // WARP RENT (2026-12-28): mismo texto que /warp-rent. Tema + core gratis, Vehículos y Maquinaria.
  {
    service: 'warp_rent',
    name: 'Warp Rent (tema + core)',
    aliases: ['Warp Rent', 'Warp Rent Core', 'tema de arriendo', 'tema para rent a car', 'motor de reservas para WooCommerce', 'AndesRent', 'ProMaq Rental'],
    summary:
      'Tema y motor de reservas gratis para WordPress y WooCommerce, para negocios de arriendo: catálogo, buscador por fechas, ' +
      'disponibilidad por unidad (patente, chasis o número de serie), extras, reservas pagadas con WooCommerce y «Mis reservas» para el cliente. ' +
      'Rubros disponibles: Vehículos y Maquinaria; otros rubros, como Herramientas, Alojamientos y Bodegas, están próximamente. Incluye la guía del asistente, que no gasta saldo. ' +
      'Demos en vivo con datos de ejemplo en la página (sección «Míralo funcionando»): AndesRent (vehículos) y ProMaq Rental (maquinaria).',
    when_to_use:
      'Negocios de arriendo de vehículos o maquinaria que quieren su propio sitio de reservas en WordPress. Requisitos: WordPress 6.0 o superior, ' +
      'PHP 7.4 o superior (recomendado 8.2), WooCommerce activo y HTTPS.',
    pricing: 'Gratis, sin licencia. El tema y el core no tienen funciones bloqueadas. Contratos Universales y la IA del asistente son opcionales y se pagan aparte.',
    requires_mercado_pago: false,
    mercado_pago_note: `${NO_MP} Las reservas se pagan con la pasarela que elijas en WooCommerce.`,
    uses_qr: false,
    organizer_receives:
      'Los ZIP del tema Warp Rent y de Warp Rent Core (descarga gratuita en la página, sección de descarga) y la guía de instalación paso a paso ' +
      'en /documentacion/warp-rent: instalar WordPress y WooCommerce, después el tema y el core, y elegir el rubro en el menú Warp Rent.',
    url_path: '/warp-rent',
    create_path: '/warp-rent#descarga',
  },
  // WARP CONVERSACIONAL: mismo texto que /warp-conversacional (oferta 2026-12-16:
  // WordPress = plugin gratis (instalación asistida desde $100.000 CLP); sin WordPress = integración personalizada
  // desde $150.000 CLP sitios básicos, complejos a cotizar (precios 2027-01-01) por WhatsApp; IA con saldo prepago). El asistente explica y enlaza; nunca
  // envía nada. create_path lleva a la sección con ambos botones (#solicitar).
  {
    service: 'warp_conversational',
    name: 'Asistente de IA',
    aliases: ['Warp Conversacional'],
    summary:
      'Asistente de inteligencia artificial para sitios web que responde solo con la información autorizada del negocio, orienta a los visitantes hacia páginas, productos o servicios del sitio y mantiene controlados el consumo y los costos. Comienza en modo de solo lectura: informa, orienta y deriva; no compra, no reserva ni modifica datos sin una integración adicional acordada.',
    when_to_use:
      'Negocios que quieren un asistente en su propio sitio web. En WordPress se usa el plugin gratuito, que el negocio descarga e instala. Para Next.js/React, PHP y sitios tradicionales se ofrece instalación asistida; las plataformas personalizadas se evalúan caso a caso. La activación queda sujeta a la verificación del dominio.',
    pricing:
      'Si usas WordPress, descarga el plugin gratis y usa la IA con saldo prepago. Si prefieres que lo instalemos nosotros: desde $100.000 CLP. Si tu sitio usa otra tecnología, la integración personalizada cuesta desde $150.000 CLP para sitios básicos. Los proyectos complejos se cotizan. El uso de IA se paga con saldo prepago. Son proyectos complejos los de más de 10 páginas, con integraciones especiales o con asistencia presencial. Estos servicios se solicitan por el WhatsApp oficial de Rifex; el uso de IA se paga aparte.',
    requires_mercado_pago: false,
    mercado_pago_note: 'No necesitas Mercado Pago para usar el asistente en tu sitio.',
    uses_qr: false,
    organizer_receives:
      'En WordPress: el plugin gratuito, que se descarga con el botón «Descargar plugin para WordPress» (página /wordpress, sección de descarga) y se instala en el propio sitio. En sitios sin WordPress: la integración personalizada desde $150.000 CLP para sitios básicos, que se solicita por el WhatsApp oficial de Rifex con el botón «Solicitar instalación por WhatsApp». En ambos casos se define la información autorizada, se prueba antes de abrirlo al público y el uso de IA se paga con saldo prepago.',
    url_path: '/warp-conversacional',
    create_path: '/warp-conversacional#solicitar',
  },
  // ASISTENTE IA PARA WORDPRESS (2026-12-15): mismo texto que /wordpress (plugin gratuito con
  // instalación propia; la IA se paga con saldo prepago). Ficha propia del plugin; la de arriba es la oferta general del asistente.
  {
    service: 'wordpress_assistant',
    name: 'Asistente IA para WordPress',
    aliases: ['plugin de WordPress del asistente', 'Warp Assistant', 'chatbot para WordPress', 'asistente para WooCommerce'],
    summary:
      'Plugin que agrega a un sitio WordPress un asistente de inteligencia artificial. Responde preguntas sobre el negocio y sus productos con la información que el dueño autoriza, orienta a los clientes en WooCommerce y lleva al WhatsApp del equipo a quien quiere cotizar o comprar. Es solo lectura: informa, orienta y deriva; no vende ni cierra compras.',
    when_to_use:
      'Negocios con sitio WordPress o tienda WooCommerce que quieren atender consultas y derivar a WhatsApp con un asistente que instalan ellos mismos. Si prefieren que Rifex lo instale, existe la instalación asistida.',
    pricing:
      'La descarga del plugin es gratuita. El consumo de inteligencia artificial se paga con saldo prepago, que se recarga con tarjeta en dólares (USD) desde la pestaña «Saldo» del plugin. La vista previa privada y la guía con botones no consumen saldo; la conversación libre con IA sí.',
    requires_mercado_pago: false,
    mercado_pago_note: 'No necesitas Mercado Pago. La descarga es gratuita y el saldo de IA se recarga con tarjeta desde el plugin.',
    uses_qr: false,
    organizer_receives:
      'El plugin para WordPress (ZIP gratuito desde la página) con actualizaciones desde Rifex. Instalación: en WordPress, Plugins › Añadir nuevo › Subir plugin, elegir el ZIP, «Instalar ahora» y «Activar plugin». Luego, en el menú del plugin: «1 · Conexión» para conectar el sitio, «2 · Qué puede consultar» para elegir lo que el asistente puede leer, «3 · Vista previa» para probar en privado, y «4 · Activar chat» para configurar WhatsApp y publicar el asistente.',
    url_path: '/wordpress',
    create_path: '/wordpress#descarga',
  },
  // CONTRATOS UNIVERSALES: mismo texto que /contratos (2026-12-29: Vehículos y Maquinaria a la venta, Contratos 0.9.1).
  // Precio 2026-12-25: US$12,90/año por sitio, sin prueba, compra en Ajustes › Licencias Warp (motor Warp).
  {
    service: 'contracts',
    name: 'Contratos Universales',
    aliases: ['plugin de contratos', 'contratos de arriendo', 'mini ERP de arriendo', 'ERP para arriendos', 'gestión de arriendos'],
    summary:
      'Mini ERP para WordPress especializado en la gestión integral de negocios de arriendo. Reúne reservas (las reservas pagadas en WooCommerce pasan a contrato sin volver a escribir los datos), ' +
      'inventario de flota o equipos y su disponibilidad por unidad, datos del cliente en cada reserva y contrato (búsqueda por nombre, RUT o teléfono), contratos con folio correlativo, ' +
      'PDF y firma del cliente, entregas y devoluciones (con informe de devolución), mantención de unidades y Finanzas de control de gestión (ingresos por mes desde los contratos y gastos por categoría). ' +
      (CONTRATOS_MODULOS.alaVenta ? 'Módulos disponibles: Arriendo de vehículos (flota) y Arriendo de maquinaria (equipos con código interno, horómetro y mantención por horas o por fecha).' : 'Módulo disponible: Arriendo de vehículos (flota). Arriendo de maquinaria (horómetro y mantención por horas) está en preparación y todavía no se vende.') +
      ' Se integra con Warp Rent (toma sus productos y reservas) y con Warp Assistant (publica datos del negocio que el asistente puede leer). Los contratos, firmas, PDF y datos de Finanzas quedan en el WordPress del negocio; Rifex no los recibe.',
    when_to_use:
      'Negocios de arriendo que usan WordPress (con Warp Rent o con su propio WooCommerce) y quieren emitir y firmar sus contratos en su propio sitio. ' +
      CONTRATOS_MODULOS.ventaFrase,
    pricing:
      'US$12,90 al año por módulo y sitio (US$10 + IVA 19 % + comisión de pago de cerca de US$1). Sin prueba gratis, con garantía de devolución de 14 días. Se compra con PayPal desde el panel de WordPress, en Ajustes › Licencias Warp; Rifex no cobra. Si la licencia vence, el sitio sigue funcionando y los contratos que ya tienes quedan para consulta y descarga; para emitir contratos nuevos hay que renovarla.',
    requires_mercado_pago: false,
    mercado_pago_note: 'No necesitas Mercado Pago. La descarga es gratuita y Rifex no procesa pagos de Contratos Universales.',
    uses_qr: false,
    organizer_receives:
      'El plugin para WordPress (descarga gratuita desde la página), ' + (CONTRATOS_MODULOS.alaVenta ? 'el módulo que compres (Arriendo de vehículos o Arriendo de maquinaria)' : 'el módulo Arriendo de vehículos') + ' y actualizaciones automáticas desde Rifex mientras la licencia esté vigente. Se instala en Plugins › Añadir nuevo › Subir plugin y luego en Contratos Universales › Módulos › «Instalar módulo».',
    url_path: '/contratos',
    create_path: '/contratos#descarga',
  },
  // DESARROLLO A MEDIDA (2026-12-10): mismo texto que la banda de la portada. url = esa sección
  // (#a-medida); create_url = el mismo WhatsApp que el botón de la portada (Warp acepta wa.me
  // publicado en la ficha, confirmado por el Notebook).
  {
    service: 'custom_software',
    name: 'Desarrollo de software a medida',
    aliases: ['software a medida', 'desarrollo a medida', 'plugin a medida para WordPress'],
    summary:
      'Rifex desarrolla aplicaciones web en JavaScript, sitios y plugins para WordPress e integraciones a la medida de cada negocio.',
    when_to_use:
      'Negocios que necesitan un sitio, un plugin para WordPress, una aplicación web o una integración que no cubren los productos de Rifex.',
    pricing: 'Se cotiza según el proyecto, después de conversarlo.',
    requires_mercado_pago: false,
    mercado_pago_note: 'No necesitas Mercado Pago para conversar sobre tu proyecto.',
    uses_qr: false,
    organizer_receives:
      'Una conversación sobre tu proyecto por WhatsApp con el equipo de Rifex (create_url abre el chat con un mensaje precargado). También está el botón «Cuéntanos tu proyecto por WhatsApp» en la sección «Desarrollamos software a medida» de la portada.',
    url_path: '/#a-medida',
    create_path: WHATSAPP_URL,
  },
  // HOSTING (2026-12-28): mismo texto que /hosting. Informativo: Rifex no vende hosting.
  {
    service: 'hosting',
    name: 'Hosting',
    aliases: ['dónde alojar mi sitio', 'requisitos de hosting'],
    summary:
      'Rifex no vende hosting. Los temas y plugins funcionan en cualquier hosting con WordPress y WooCommerce. Proveedores recomendados: próximamente (en pruebas).',
    when_to_use: 'Para saber qué hosting necesitas antes de instalar Warp Rent, Contratos Universales o el Asistente de IA.',
    pricing: 'No vendemos hosting. Requisitos: WordPress 6.0 o superior, PHP 7.4 o superior (recomendado 8.2), WooCommerce activo y HTTPS.',
    requires_mercado_pago: false,
    mercado_pago_note: NO_MP,
    uses_qr: false,
    organizer_receives: 'La lista de requisitos técnicos en la página de Hosting.',
    url_path: '/hosting',
    create_path: '/hosting',
  },
  // INTEGRACIONES (2026-12-28): mismo texto que /integraciones.
  {
    service: 'integrations',
    name: 'Integraciones',
    aliases: ['integración con WooCommerce', 'asistente en Next.js', 'instalación asistida'],
    summary:
      'Integrado hoy: WooCommerce (Warp Rent y Contratos Universales leen productos, pedidos y reservas sin ingresarlos dos veces) e instalación asistida ' +
      'del Asistente de IA en sitios Next.js, PHP y otras plataformas. Módulos embebidos personalizados con cobro a tu propia pasarela: se cotizan.',
    when_to_use: 'Para conectar los productos de Rifex con tu tienda o instalar el asistente en un sitio que no es WordPress.',
    pricing: 'La integración con WooCommerce viene incluida. Instalación asistida en WordPress: desde $100.000 CLP. Integración personalizada en sitios sin WordPress: desde $150.000 CLP para sitios básicos. Proyectos complejos (más de 10 páginas, integraciones especiales o asistencia presencial) y módulos embebidos personalizados: cotización. La IA se paga con saldo prepago.',
    requires_mercado_pago: false,
    mercado_pago_note: NO_MP,
    uses_qr: false,
    organizer_receives: 'La página de Integraciones, con lo integrado hoy y el botón para pedir la instalación asistida.',
    url_path: '/integraciones',
    create_path: '/integraciones',
  },
]);

export function listServices() {
  const base = publicOrigin();
  return {
    version: SERVICES_VERSION,
    commission_note: COMMISSION_NOTE,
    items: SERVICES.map(({ url_path, create_path, ...s }) => ({
      ...s,
      url: `${base}${url_path}`,
      create_url: /^https:\/\/wa\.me\//.test(create_path) ? create_path : `${base}${create_path}`,
    })),
  };
}
