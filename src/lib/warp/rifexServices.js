// src/lib/warp/rifexServices.js
// Fuente curada y versionada de `rifex.services.list` (Connector de Warp).
// Contenido estático alineado con las páginas públicas de cada módulo
// (/eventos, /campanas, /inscripciones, /medidor-qr, /warp-conversacional, /contratos) y
// con /planes, más la página donde la persona lo crea o lo solicita por su
// cuenta (requiere iniciar sesión). No
// consulta la base. Al cambiar una regla comercial en esas páginas, se
// actualiza aquí y se sube SERVICES_VERSION.
//
// Rifas no se ofrece mediante el asistente y no forma parte de esta lista.
import { publicOrigin } from './publicOrigin.js';
import { publicCommission } from '../commissionPolicy.js';
import { WHATSAPP_URL } from '../contactoAMedida.js';

export const SERVICES_VERSION = '2026-12-25';

const SERVICES = Object.freeze([
  {
    service: 'events',
    name: 'Eventos',
    summary:
      'Crea un evento, vende entradas con distintos precios y cupos, entrega un código QR por entrada y controla el ingreso escaneando con el celular.',
    when_to_use: 'Cualquier actividad que necesite vender entradas y controlar quién ingresa.',
    pricing: '{{EVENTS_PRICING}}',
    requires_mercado_pago: true,
    // Nota de creación (2026-12-16): Warp la agrega textual cuando cita create_url
    // (linkNoteFields). /crear-evento pide sesión, registro y Mercado Pago (creationGate).
    mercado_pago_note: 'Para crear el evento, Rifex puede pedirte iniciar sesión y conectar tu cuenta de Mercado Pago: los pagos de tus compradores se acreditan directamente en ella.',
    uses_qr: true,
    organizer_receives:
      'El dinero de cada venta en tu propia cuenta de Mercado Pago, entradas con QR para tus compradores, scanner de acceso, personal de acceso y reportes en Excel.',
    url_path: '/eventos',
    create_path: '/crear-evento',
  },
  {
    service: 'campaigns',
    name: 'Campañas',
    summary:
      'Crea una campaña de recaudación, cuenta tu causa con fotos, compártela con un link o QR y recibe aportes libres o sugeridos.',
    when_to_use: 'Cualquier causa que necesite reunir aportes de forma simple y transparente.',
    pricing: '{{CAMPAIGNS_PRICING}}',
    requires_mercado_pago: true,
    mercado_pago_note: 'Necesitas conectar tu cuenta de Mercado Pago: los aportes se acreditan directamente en ella. Quien aporta no necesita cuenta en Rifex.',
    uses_qr: true,
    organizer_receives: 'Los aportes en tu propia cuenta de Mercado Pago, un link público y un código QR descargable para difundir tu campaña.',
    url_path: '/campanas',
    create_path: '/crear-colecta',
  },
  {
    service: 'registrations',
    name: 'Inscripciones',
    summary:
      'Crea una actividad gratuita, recibe inscripciones con QR individual, controla el acceso con scanner y descarga tu lista en Excel.',
    when_to_use: 'Talleres, cursos y actividades gratuitas que necesiten inscripción previa y control de acceso.',
    pricing: 'Gratis: 1 actividad por mes calendario por cuenta, con hasta 50 inscritos. Sin comisión.',
    requires_mercado_pago: false,
    mercado_pago_note: 'No necesitas Mercado Pago: Inscripciones nunca cobra a quien se inscribe.',
    uses_qr: true,
    organizer_receives: 'Un QR de confirmación para cada inscrito, scanner de acceso y la lista de asistentes en Excel.',
    url_path: '/inscripciones',
    create_path: '/crear-inscripcion',
  },
  {
    service: 'qr_meter',
    name: 'Medidor QR',
    summary:
      'Crea una pregunta con 2 a 4 respuestas, genera tu código QR y úsalo en flyers, carteles, locales o eventos para medir la respuesta de tu público.',
    when_to_use: 'Medir rápidamente el interés u opinión de tu público de forma anónima.',
    pricing: 'Gratis: hasta 10 Medidores QR nuevos por mes calendario por cuenta. Sin comisión.',
    requires_mercado_pago: false,
    mercado_pago_note: 'No necesitas Mercado Pago.',
    uses_qr: true,
    organizer_receives: 'Un código QR listo para imprimir y métricas de escaneos y respuestas. Quien responde lo hace de forma anónima.',
    url_path: '/medidor-qr',
    create_path: '/crear-medidor-qr',
  },
  // WARP CONVERSACIONAL: mismo texto que /warp-conversacional (oferta 2026-12-16:
  // WordPress = plugin gratis; sin WordPress = instalación asistida $29.990 CLP pago
  // único por WhatsApp; IA con saldo prepago). El asistente explica y enlaza; nunca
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
      'Si usas WordPress, descarga el plugin gratis y usa la IA con saldo prepago. Si tu sitio usa otra tecnología, solicita la instalación asistida por $29.990 CLP en un único pago. El uso de IA se paga con saldo prepago. Los $29.990 CLP corresponden solo a la instalación asistida, que se solicita por el WhatsApp oficial de Rifex; el uso de IA se paga aparte.',
    requires_mercado_pago: false,
    mercado_pago_note: 'No necesitas Mercado Pago para usar el asistente en tu sitio.',
    uses_qr: false,
    organizer_receives:
      'En WordPress: el plugin gratuito, que se descarga con el botón «Descargar plugin para WordPress» (página /wordpress, sección de descarga) y se instala en el propio sitio. En sitios sin WordPress: la instalación asistida por $29.990 CLP en un único pago, que se solicita por el WhatsApp oficial de Rifex con el botón «Solicitar instalación por WhatsApp». En ambos casos se define la información autorizada, se prueba antes de abrirlo al público y el uso de IA se paga con saldo prepago.',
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
      'La descarga del plugin es gratuita. El consumo de inteligencia artificial se paga con saldo prepago, que se recarga con tarjeta en dólares (USD) desde la pestaña «Saldo» del plugin. La vista previa privada no consume saldo.',
    requires_mercado_pago: false,
    mercado_pago_note: 'No necesitas Mercado Pago. La descarga es gratuita y el saldo de IA se recarga con tarjeta desde el plugin.',
    uses_qr: false,
    organizer_receives:
      'El plugin para WordPress (ZIP gratuito desde la página) con actualizaciones desde Rifex. Instalación: en WordPress, Plugins › Añadir nuevo › Subir plugin, elegir el ZIP, «Instalar ahora» y «Activar plugin». Luego, en el menú del plugin: «1 · Conexión» para conectar el sitio, «2 · Qué puede consultar» para elegir lo que el asistente puede leer, «3 · Vista previa» para probar en privado, y «4 · Activar chat» para configurar WhatsApp y publicar el asistente.',
    url_path: '/wordpress',
    create_path: '/wordpress#descarga',
  },
  // CONTRATOS UNIVERSALES (2026-12-09): mismo texto que /contratos. La compra de licencias está
  // cerrada (estado real del servicio de licencias PROD): hoy se descarga el plugin y se usa la
  // Precio 2026-12-25: US$12,90/año por sitio, sin prueba, compra en Ajustes › Licencias Warp (motor Warp).
  {
    service: 'contracts',
    name: 'Contratos Universales',
    aliases: ['plugin de contratos', 'contratos de arriendo'],
    summary:
      'Plugin de WordPress para emitir contratos de arriendo desde la administración del sitio, con folio correlativo, PDF y firma del cliente. Módulo disponible: Arriendo de vehículos, con flota y Finanzas. Los contratos, firmas, PDF y datos de Finanzas quedan en el WordPress del negocio; Rifex no los recibe.',
    when_to_use:
      'Negocios que arriendan vehículos y usan WordPress, y quieren emitir y firmar sus contratos en su propio sitio. Otros módulos (maquinaria, bodegas, locales y equipos para eventos) están anunciados como próximamente.',
    pricing:
      'US$12,90 al año por sitio (US$10 + IVA 19 % + comisión de pago de cerca de US$1). Sin prueba gratis, con garantía de devolución de 14 días. Se compra con PayPal desde el panel de WordPress, en Ajustes › Licencias Warp; Rifex no cobra. Si la licencia vence, el sitio sigue funcionando sin actualizaciones.',
    requires_mercado_pago: false,
    mercado_pago_note: 'No necesitas Mercado Pago. La descarga es gratuita y Rifex no procesa pagos de Contratos Universales.',
    uses_qr: false,
    organizer_receives:
      'El plugin para WordPress (descarga gratuita desde la página), el módulo Arriendo de vehículos y actualizaciones automáticas desde Rifex mientras la licencia esté vigente. Se instala en Plugins › Añadir nuevo › Subir plugin y luego en Contratos Universales › Módulos › «Instalar módulo».',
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
]);

export function listServices() {
  const base = publicOrigin();
  // Comisión desde la fuente central (src/lib/commissionPolicy.js), según el
  // ambiente del servidor.
  const c = publicCommission();
  const pricing = { '{{EVENTS_PRICING}}': c.eventsPricing, '{{CAMPAIGNS_PRICING}}': c.campaignsPricing };
  return {
    version: SERVICES_VERSION,
    commission_note: c.assistantNote,
    items: SERVICES.map(({ url_path, create_path, ...s }) => ({
      ...s,
      pricing: pricing[s.pricing] || s.pricing,
      url: `${base}${url_path}`,
      create_url: /^https:\/\/wa\.me\//.test(create_path) ? create_path : `${base}${create_path}`,
    })),
  };
}
