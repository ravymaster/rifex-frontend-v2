// src/lib/docs/docsContent.js
// Documentación pública de Rifex (/documentacion). Solo texto y enlaces.
// Fuente de verdad del contenido: los plugins publicados en el canal de Rifex
// (Asistente de IA para WordPress 1.18.8 —sin cambios de pantallas respecto de 1.18.7—, verificado en su código; Contratos
// Universales 0.9.2: Vehículos y Maquinaria; la venta de Maquinaria sigue el interruptor de contratosModulos.js). 2026-12-28: se retiró de la
// documentación pública el módulo Equipos para eventos (no está a la venta ni en el plan comercial). Las
// etiquetas entre «» son las que muestra cada plugin. No inventar pantallas:
// si una función llega en una versión futura, se dice así.
// Import relativo y sin JSX: lo usan las páginas y las pruebas.
import { CONTACT_EMAIL, CONTACT_MAILTO, CONTACT_PHONE_DISPLAY, CONTACT_TEL, WHATSAPP_URL_BASE } from '../contactoOficial.js';
import { CONTRATOS_MODULOS } from '../contratosModulos.js';
import { REFERENCE_PAGES } from './docsReferencia.js';
import { WARP_TICKETS_PAGES } from './docsWarpTickets.js';

export const DOCS_BASE = '/documentacion';
export const ASSISTANT_PLUGIN_VERSION = '1.18.8';
export const AGENTS_TAB_VERSION = '1.2.0';
export const CONTRACTS_MACHINERY_NOTE = CONTRATOS_MODULOS.alaVenta
  ? 'A la venta desde Contratos Universales 0.9.1. Licencia propia: US$12,90 al año por módulo y sitio, sin prueba gratis, con garantía de devolución de 14 días. Es independiente de la licencia de Vehículos.'
  : 'Próximamente: todavía no se puede comprar. Tendrá licencia propia de US$12,90 al año por módulo y sitio, sin prueba gratis, con garantía de devolución de 14 días, independiente de la licencia de Vehículos.';
export const CONTRACTS_PLUGIN_VERSION = '0.9.2';

export const ASSISTED_WHATSAPP_MESSAGE = 'Hola, quiero solicitar la instalación asistida de Rifex en mi sitio.';
export const ASSISTED_WHATSAPP_URL = `${WHATSAPP_URL_BASE}?text=${encodeURIComponent(ASSISTED_WHATSAPP_MESSAGE)}`;
export const ASSISTED_MAILTO = `${CONTACT_MAILTO}?subject=${encodeURIComponent('Instalación asistida')}`;

// Canales oficiales para pedir instalación asistida (otros sistemas).
export const ASSISTED_CHANNELS = Object.freeze([
  { label: `Correo: ${CONTACT_EMAIL}`, href: ASSISTED_MAILTO },
  { label: `Teléfono: ${CONTACT_PHONE_DISPLAY}`, href: CONTACT_TEL },
  { label: 'WhatsApp', href: ASSISTED_WHATSAPP_URL, external: true },
]);

// Bloques de contenido:
//   { p }                       párrafo
//   { steps: [texto, ...] }     pasos numerados
//   { list: [texto, ...] }      lista
//   { note, tone }              aviso (tone: info | warning | danger)
//   { links: [{label, href, external?}] }
//   { defs: [[término, definición], ...] }
// En los textos, «…» marca etiquetas tal como aparecen en pantalla.

const ASSISTED_SECTION = {
  id: 'otros-sistemas',
  title: 'Otros sistemas: instalación asistida',
  blocks: [
    { p: 'Si tu sitio no usa WordPress (por ejemplo, JavaScript, Next.js o React, PHP, Java u otra plataforma), la instalación se hace con nuestro equipo. Solicítala por cualquiera de estos canales:' },
    { links: ASSISTED_CHANNELS },
    { note: 'Integración personalizada en sitios sin WordPress: desde $150.000 CLP para sitios básicos. Los proyectos complejos (más de 10 páginas, integraciones especiales o asistencia presencial) se cotizan. En WordPress, instalar tú mismo el plugin gratuito no tiene costo; si prefieres que lo hagamos nosotros, la instalación asistida cuesta desde $100.000 CLP. El uso de la IA se paga aparte, con saldo prepago.', tone: 'info' },
  ],
};

export const DOCS_PAGES = Object.freeze([
  {
    slug: '',
    group: 'Primeros pasos',
    navTitle: 'Introducción',
    title: 'Documentación de Rifex',
    description: 'Guías paso a paso para instalar y usar los plugins de Rifex: Asistente de IA para WordPress y Contratos Universales.',
    lead: 'Guías paso a paso para instalar y usar los productos de Rifex en tu propio sitio. Elige tu producto y sigue los pasos en orden.',
    sections: [
      {
        id: 'guias',
        title: 'Guías disponibles',
        blocks: [
          { p: 'Cada guía parte desde cero: descargar el plugin, instalarlo en WordPress y dejarlo funcionando.' },
          {
            cards: [
              { title: 'Asistente de IA para WordPress', text: 'Descarga, conexión, qué puede consultar, vista previa y activación del chat.', href: `${DOCS_BASE}/asistente-ia` },
              { title: 'Contratos Universales', text: 'Instalación, módulo de arriendo y contratos firmados en PDF.', href: `${DOCS_BASE}/contratos-universales` },
              { title: 'Warp Rent desde cero', text: 'Tu sitio de arriendo en 18 pasos: instalación, correo, cobros, categorías, vehículos y primera reserva.', href: `${DOCS_BASE}/warp-rent` },
              { title: 'Warp Rent para Maquinaria', text: 'Rubro, cobro por hora, día o jornada, códigos de equipo, reservas, contratos, entrega y devolución.', href: `${DOCS_BASE}/maquinaria` },
              { title: 'Identidad visual e imágenes', text: 'Medidas y pesos del logo, el ícono, la portada y las fotos.', href: `${DOCS_BASE}/imagenes-y-fotos` },
              { title: 'Importar productos (CSV)', text: 'Categorías y productos en una sola carga.', href: `${DOCS_BASE}/importar-csv` },
              { title: 'Licencias', text: 'Qué es gratis, qué se paga, renovación y garantía.', href: `${DOCS_BASE}/licencias` },
              { title: 'Solución de problemas', text: 'Tienda oculta, textos de ejemplo, logo cortado, mapa, correos y contratos.', href: `${DOCS_BASE}/solucion-de-problemas` },
              { title: 'Hazlo con tu IA', text: 'Prompts descargables para preparar textos, CSV e imágenes.', href: `${DOCS_BASE}/hazlo-con-tu-ia` },
            ],
          },
        ],
      },
      {
        id: 'requisitos',
        title: 'Requisitos generales',
        blocks: [
          { list: ['Un sitio WordPress 6.0 o superior, con PHP 7.4 o superior.', 'Una cuenta con permisos de administrador en ese WordPress.', 'Poder subir plugins en formato ZIP (Plugins › Añadir nuevo › Subir plugin).'] },
        ],
      },
      ASSISTED_SECTION,
      {
        id: 'ayuda',
        title: '¿Necesitas ayuda?',
        blocks: [
          { p: 'Si algo no coincide con lo que ves en pantalla, escríbenos. No envíes contraseñas, claves ni datos bancarios.' },
          { links: [{ label: 'Contacto', href: '/contacto' }, { label: 'Preguntas frecuentes', href: '/preguntas-frecuentes' }] },
        ],
      },
    ],
  },
  {
    slug: 'asistente-ia',
    group: 'Guías',
    navTitle: 'Asistente de IA para WordPress',
    title: 'Asistente de IA para WordPress',
    description: 'Cómo instalar el Asistente de IA, conectar tu sitio, escanearlo, elegir qué puede consultar, cargar saldo, probarlo en vista previa y activar el chat.',
    lead: `Instala el asistente en tu WordPress, decide qué información puede usar y actívalo cuando estés conforme. Esta guía corresponde a la versión ${ASSISTANT_PLUGIN_VERSION} del plugin. Síguela en orden: cada paso deja listo el siguiente.`,
    sections: [
      {
        id: 'antes-de-empezar',
        title: 'Antes de empezar',
        blocks: [
          { list: ['WordPress 6.0 o superior y PHP 7.4 o superior.', 'Usuario administrador del sitio.', 'WooCommerce es opcional: si está activo, también puedes autorizar el catálogo, los precios y el stock.'] },
          { note: 'La Guía (botones y preguntas frecuentes) responde a tus visitantes sin costo, desde la caché de Warp y sin gastar saldo. Para conversar con inteligencia artificial, carga saldo prepago en dólares (US$): mínimo US$5 por recarga, con PayPal; pagas solo lo que se usa. Sin saldo, el chat de IA no responde. No hay suscripción ni cobro mensual.', tone: 'info' },
          { note: 'El asistente es de solo lectura: nunca accede a pedidos, pagos ni datos privados de tus clientes.', tone: 'info' },
        ],
      },
      {
        id: 'descargar-e-instalar',
        title: '1. Instalar y activar',
        blocks: [
          { steps: [
            'Descarga el archivo ZIP desde la página del plugin. No lo descomprimas.',
            'En tu WordPress, ve a Plugins › Añadir nuevo › Subir plugin.',
            'Selecciona el ZIP y pulsa «Instalar ahora».',
            'Pulsa «Activar plugin». Aparece el menú «Warp Assistant».',
          ] },
          { links: [{ label: 'Descargar el plugin', href: '/wordpress#descarga' }] },
          { note: 'Qué verás: el menú «Warp Assistant» con las pestañas «1 · Conexión», «2 · Qué puede consultar», «3 · Vista previa», «4 · Activar chat» y otras más. Instalar no publica nada: el chat queda apagado.', tone: 'info' },
        ],
      },
      {
        id: 'conectar',
        title: '2. Conectar el sitio',
        blocks: [
          { p: 'Antes de pulsar, esto es lo que pasa al conectar: Warp comprueba que la solicitud sale de tu propia instalación, registra tu sitio, le asigna una identidad y le entrega una credencial propia. No se crea ninguna cuenta de pago, no se cobra nada y la conexión no consume IA. El chat público, el registro de conversaciones y los cobros quedan apagados.' },
          { steps: [
            'Ve a Warp Assistant › «1 · Conexión».',
            'Pulsa «Conectar con Warp». No tienes que copiar URLs, IDs ni claves.',
            'Qué verás: «Este sitio está conectado con Warp», con su identidad y el tipo de conexión «Alta automática».',
          ] },
          { note: 'Si no ves esto: si el sitio ya estaba registrado, el plugin te pregunta si quieres reemplazar la conexión anterior («Sí, reemplazar la conexión» / «No, dejarla como está»). Reemplazarla no duplica el sitio: solo cambia su credencial.', tone: 'warning' },
          { note: 'Solo si nuestro equipo te entregó una «Site API Key» y un ID de sitio, abre «Opciones avanzadas» y usa «Conectar y validar (manual)». La clave queda guardada en tu sitio y no se vuelve a mostrar.', tone: 'info' },
        ],
      },
      {
        id: 'escanear',
        title: '3. Escanear el sitio',
        blocks: [
          { steps: [
            'Ve a la pestaña «Escanear» y pulsa «Escanear ahora».',
            'Qué verás: cuántas páginas públicas y productos encontró, si tienen precio y si el sitio tiene un calendario de reservas.',
            'Revisa después la pestaña «Hallazgos» (ver «Qué es cada pestaña»): ahí aparece lo que el asistente no pudo verificar.',
          ] },
          { p: 'El escaneo es de solo lectura y no gasta saldo. Si arreglas algo en tu sitio (un texto de plantilla, un producto sin precio), vuelve a escanear: mientras mejor sea tu contenido, mejores serán las respuestas.' },
          { note: 'El asistente no lee calendarios de reservas: no confirma disponibilidad por fechas. Si alguien la pregunta, lo deriva a tu tienda o a tu página de reservas.', tone: 'info' },
        ],
      },
      {
        id: 'que-puede-consultar',
        title: '4. Elegir qué puede consultar',
        blocks: [
          { p: 'En «2 · Qué puede consultar» decides qué información de tu sitio puede usar el asistente. Todo es de solo lectura y queda apagado por defecto.' },
          { defs: [
            ['Navegación (menús y secciones)', 'Permite orientar a los visitantes hacia las páginas de tu sitio.'],
            ['Páginas públicas (título y contenido)', 'Permite responder con el contenido publicado.'],
            ['Catálogo (nombre, categoría, descripción)', 'Solo con WooCommerce activo.'],
            ['Precios', 'Solo con WooCommerce activo.'],
            ['Disponibilidad / stock', 'Solo con WooCommerce activo. Es la cantidad total en stock, no la disponibilidad por fecha.'],
          ] },
          { steps: ['Marca las opciones que quieras autorizar.', 'Pulsa «Guardar selección».'] },
          { note: 'Si usas Warp Rent, esto ya viene listo: la primera vez se encienden solas la navegación, las páginas, el catálogo, los precios y el stock. Revísalo y guarda solo si quieres cambiar algo.', tone: 'info' },
          { p: 'Más abajo en la misma pestaña están las fuentes internas, que no son públicas: las de otros plugins (por ejemplo, Contratos o la tienda), las páginas privadas y las pantallas protegidas. Todo parte apagado: que el plugin las detecte no las habilita.' },
          { note: '¿Por qué no veo Contratos ni Tienda en la Guía del chat? Una fuente interna solo aparece si haces estos 3 pasos: (1) la habilitas en «2 · Qué puede consultar» («Habilitar para usuarios autorizados»); (2) eliges las cuentas o roles de WordPress que pueden usarla (el rol Administrador no entra solo); (3) la asignas al Consultor en «Agentes». Si falta uno, la fuente figura como «Pendiente de autorización».', tone: 'warning' },
        ],
      },
      {
        id: 'agentes',
        title: '5. Agentes: Conversacional y Consultor',
        blocks: [
          { p: 'La pestaña «Agentes» te deja elegir qué agentes están activos en tu sitio y qué fuentes usa cada uno. Aquí solo se elige entre lo ya autorizado en «2 · Qué puede consultar»: no se concede ningún permiso nuevo.' },
          { defs: [
            ['Conversacional', 'Responde las preguntas de tus visitantes usando solo las fuentes que elijas. Debe estar encendido para que el chat se muestre: si lo apagas, el chat deja de mostrarse y no lee nada del sitio.'],
            ['Consultor', 'Además de responder, ayuda a decidir: compara las opciones publicadas con lo que necesita el visitante y recomienda la que cumple, o explica qué la deja fuera. Es el agente que usa las fuentes internas. Viene apagado: lo activas tú, sitio por sitio.'],
          ] },
          { steps: [
            'Ve a la pestaña «Agentes».',
            'Marca «Activar Conversacional en este sitio» y, si lo quieres, «Activar Consultor en este sitio».',
            'En «Fuentes que puede usar», marca las que cada agente puede leer. Solo aparecen las ya autorizadas.',
            'Pulsa «Guardar agentes».',
          ] },
          { p: 'El visitante ve un solo botón y un solo chat. Con los dos agentes encendidos, Warp elige en cada mensaje cuál lo atiende. Si ninguno cubre lo que se pide, el asistente explica el límite.' },
        ],
      },
      {
        id: 'saldo',
        title: '6. Saldo y recargas',
        blocks: [
          { p: 'Carga saldo antes de activar el chat: sin saldo, el asistente no puede responder preguntas libres.' },
          { steps: [
            'Ve a la pestaña «Saldo».',
            'En «Recargar saldo», escribe el monto en US$ (mínimo US$5, en enteros; sugerido US$10).',
            'Pulsa «Recargar saldo» y paga en PayPal.',
            'Qué verás: cuando Warp verifica el pago, acredita el monto íntegro y lo ves en «Saldo disponible». El saldo no cambia solo por volver a la página.',
          ] },
          { p: 'La pestaña también muestra el consumo de hoy y del mes, y los topes diario y mensual. Los topes los define Warp para tu sitio; recargar no los cambia.' },
          { p: 'Con «Encargado del saldo» puedes invitar por correo a otra persona (por ejemplo, el dueño del negocio). Recibe un enlace de un solo uso, que vence en 48 horas, y podrá escribir «Ver saldo» o «Recargar saldo» en el chat de tu sitio sin entrar a WordPress.' },
        ],
      },
      {
        id: 'vista-previa',
        title: '7. Probar en vista previa',
        blocks: [
          { steps: [
            'Ve a «3 · Vista previa».',
            'Pulsa «Abrir vista previa en mi sitio». Verás tu sitio real con el asistente visible solo para ti; el público no lo ve.',
            'Revisa cómo queda el botón junto a los demás botones de la página y prueba los botones de la Guía.',
          ] },
          { note: 'La vista previa no envía nada a Warp ni gasta saldo: las respuestas a preguntas escritas son un aviso de simulación. Sirve para ver cómo se ve el asistente.', tone: 'info' },
          { p: 'Para probar una respuesta real sin publicar el chat, usa «Enviar una consulta de prueba (consume IA)» en la misma pestaña. Envía una sola consulta, privada, y sí descuenta saldo. Warp limita las pruebas privadas por día.' },
          { p: 'Para comprobar la conexión, pulsa «Verificar conexión». No usa IA ni consume saldo.' },
        ],
      },
      {
        id: 'activar-chat',
        title: '8. Activar el chat',
        blocks: [
          { steps: [
            'Ve a «4 · Activar chat».',
            'Marca «Mostrar el asistente en el sitio (chat activo)» y guarda.',
            'Qué verás: «Estado confirmado por Warp». Warp confirma cada cambio: si no lo confirma, el chat no se publica.',
          ] },
          { note: 'Si no ves el chat en tu sitio: revisa que el agente Conversacional esté encendido en «Agentes» y que tengas saldo.', tone: 'warning' },
          { p: 'En la misma pestaña puedes ajustar:' },
          { defs: [
            ['«WhatsApp de atención»', 'Con código de país (por ejemplo, +56 9 1234 5678). El chat ofrece «Escribir por WhatsApp» cuando el visitante pide atención humana o el asistente no tiene el dato. Déjalo vacío para no mostrarlo.'],
            ['«Mensaje de bienvenida»', 'Texto plano de hasta 300 caracteres. Se muestra al abrir un chat nuevo, sin gastar saldo.'],
            ['Posición', 'En «Opciones avanzadas de posición»: «Ajuste de altura (px)» y «Separación automática». Con los valores de fábrica el asistente va abajo a la derecha y se separa solo de otros botones flotantes.'],
          ] },
          { p: 'Guarda con «Guardar atención y bienvenida» o «Guardar apariencia». Para apagar el chat, desmárcalo en esta misma pestaña: el asistente se retira de tu sitio.' },
        ],
      },
      {
        id: 'que-gasta-saldo',
        title: 'Qué gasta saldo y qué no',
        blocks: [
          { defs: [
            ['Gratis', 'Conectar, escanear, verificar la conexión, la vista previa, activar o apagar el chat, el mensaje de bienvenida y los botones de la Guía que responden con enlaces de tu propio sitio (por ejemplo, productos, precios, contacto, «Ver saldo» y «Recargar saldo»).'],
            ['Gasta saldo', 'Cada pregunta que un visitante escribe en el chat y el asistente responde, y «Enviar una consulta de prueba».'],
          ] },
          { note: 'Un botón de la Guía solo es gratis si tu sitio tiene la página o los datos para responderlo. Si no los encuentra, el botón le hace la pregunta al asistente y eso sí gasta saldo. Por ejemplo, «Servicios» responde gratis si tienes una página de servicios o un catálogo.', tone: 'warning' },
        ],
      },
      {
        id: 'pantallas-protegidas',
        title: 'Pantallas protegidas (opcional)',
        blocks: [
          { p: 'Sirven para que tu personal autorizado pregunte en el chat por pantallas que están detrás de un inicio de sesión: inventarios, paneles o listados que muestra otro plugin o tu tema. Las páginas públicas no van aquí: se leen con «Páginas públicas».' },
          { note: 'Si no lo necesitas, déjalo vacío. Viene vacío y así no se lee ninguna pantalla protegida.', tone: 'info' },
          { steps: [
            'En «2 · Qué puede consultar», busca «Pantallas que Warp puede leer».',
            'Escribe una pantalla por línea, con el formato Nombre | /ruta/ (puede llevar ?parametro=valor). Ejemplo: Reservas | /contratos/reservas/. El texto gris del recuadro es solo un ejemplo.',
            'Más abajo, el plugin muestra las pantallas detectadas que piden iniciar sesión; puedes copiarlas arriba.',
            'Habilita la fuente «Leer una pantalla protegida» para usuarios autorizados, elige las cuentas y guarda. Al guardar, el plugin prueba qué lee de cada pantalla con tu sesión.',
            'Asígnala al Consultor en «Agentes».',
          ] },
          { p: 'Cómo funciona: Warp carga la pantalla con la sesión de la cuenta que pregunta, por unos segundos. Tu sitio aplica sus propios permisos: si se la niega, pide un código o un segundo paso, no se lee nada y Warp lo dice. Nunca se salta una protección del sitio.' },
          { list: [
            'Solo la usan las cuentas que autorizas una por una; los visitantes nunca.',
            'Máximo 12 pantallas.',
            'Nunca se pueden agregar pantallas de contraseñas, credenciales, claves, nómina o cuentas bancarias.',
            'Lo leído no se guarda ni se indexa.',
            'Si la pantalla carga sus datos con JavaScript, Warp no puede verlos.',
          ] },
        ],
      },
      {
        id: 'otras-pestanas',
        title: 'Qué es cada pestaña',
        blocks: [
          { defs: [
            ['«Escanear»', 'Revisa tu sitio (solo lectura) y muestra qué puede ofrecer el asistente. Vuelve a escanear después de cambiar tu contenido.'],
            ['«Hallazgos»', 'Informe de lo que tu sitio muestra públicamente: qué se encontró, en qué página y qué no se pudo verificar (por ejemplo, un texto de plantilla o un catálogo incompleto). Cómo sacarle provecho: arregla lo marcado en tu sitio y vuelve a escanear. Aquí también puedes excluir direcciones que Warp no debe leer ni ofrecer.'],
            ['«Acciones»', 'WhatsApp, formularios y reservas detectados. Para cada uno eliges «Ofrecer», «No ofrecer» o «Usar alternativa» (otra acción que sí funciona, por ejemplo WhatsApp en vez de un formulario). Sin decidir, no se ofrece. Que se detecte un formulario no significa que funcione: ofrece solo lo que probaste.'],
            ['«Conversiones»', 'Cuántas conversaciones atendió el asistente y cuántas llegaron a una acción. No guarda el texto del chat, teléfonos ni datos de formularios.'],
            ['«Conversaciones»', 'Lo que preguntan tus visitantes y qué respondió el asistente. Viene apagado; al encenderlo, el chat muestra un aviso al visitante. Se borran solas a los 7 días y puedes borrarlas antes.'],
            ['«Saldo»', 'Saldo, consumo, topes, recargas y encargado del saldo (paso 6).'],
            ['«Agentes»', 'Qué agentes están activos y qué fuentes usa cada uno (paso 5).'],
          ] },
          { p: 'Si quieres ayuda de tu propia IA, abre «Copiar guía para mi IA (opcional)»: copia el estado actual y el siguiente paso, sin claves, direcciones ni datos de clientes.' },
        ],
      },
      {
        id: 'actualizar-y-desconectar',
        title: 'Actualizar, desconectar y desinstalar',
        blocks: [
          { list: [
            'Actualizar: cuando haya una versión nueva, WordPress muestra el aviso «Actualizar ahora». Actualizar conserva la conexión, lo que autorizaste y tus ajustes.',
            'Apagar el chat retira el asistente de tu sitio.',
            'Desconectar (en «1 · Conexión») revoca la credencial de tu sitio en Warp, deshabilita su fuente y apaga el chat.',
            'Desinstalar borra solo los datos del plugin. No toca tu tema, tu catálogo ni tu contenido.',
          ] },
        ],
      },
      ASSISTED_SECTION,
    ],
  },
  {
    slug: 'contratos-universales',
    group: 'Guías',
    navTitle: 'Contratos Universales',
    title: 'Contratos Universales',
    description: 'Cómo instalar el plugin Contratos Universales, elegir un módulo (vehículos o maquinaria) y crear, firmar y descargar un contrato en PDF.',
    lead: `Crea contratos de arriendo desde tu WordPress, fírmalos en pantalla y entrega el PDF. Esta guía corresponde a la versión ${CONTRACTS_PLUGIN_VERSION} del plugin.`,
    sections: [
      {
        id: 'antes-de-empezar',
        title: 'Antes de empezar',
        blocks: [
          { list: ['WordPress 6.0 o superior y PHP 7.4 o superior.', 'Usuario administrador del sitio.', 'No necesitas WooCommerce. Si lo tienes, el plugin también puede crear contratos desde reservas.'] },
          { note: 'Tus contratos, firmas y PDF quedan en tu propio WordPress. Rifex no los recibe.', tone: 'info' },
        ],
      },
      {
        id: 'instalar',
        title: '1. Instalar el plugin',
        blocks: [
          { steps: [
            'Descarga el archivo ZIP desde la página de Contratos Universales.',
            'En tu WordPress, ve a Plugins › Añadir nuevo › Subir plugin.',
            'Selecciona el ZIP, pulsa «Instalar ahora» y luego «Activar plugin».',
            'Aparece el menú «Contratos Universales».',
          ] },
          { links: [{ label: 'Descargar Contratos Universales', href: '/contratos#descarga' }] },
        ],
      },
      {
        id: 'elegir-modulo',
        title: '2. Elegir un módulo disponible',
        blocks: [
          { steps: [
            'Ve a Contratos Universales › Módulos.',
            'En «Módulo», elige «Arriendo de vehículos» o «Arriendo de maquinaria».',
            'Pulsa «Instalar módulo». El plugin crea sus páginas y permisos sin duplicar nada.',
          ] },
          { defs: [
            ['Arriendo de vehículos', 'A la venta. Autos, motos y camiones: flota, firma en pantalla, PDF, devoluciones, mantención, multas, disponibilidad y Finanzas.'],
            ['Arriendo de maquinaria', CONTRATOS_MODULOS.maquinariaDocs],
          ] },
          { note: 'Licencia: US$12,90 al año por módulo y sitio (US$10 + IVA 19 % + comisión de pago ≈US$1). Vehículos y Maquinaria tienen licencias independientes; un sitio trabaja con un rubro a la vez. Sin prueba gratis, con garantía de devolución de 14 días. Se compra en Ajustes › Licencias Warp, con PayPal. Si vence, los contratos que ya tienes quedan para consulta y descarga; para emitir contratos nuevos hay que renovarla.', tone: 'info' },
          { p: 'Si algo no aparece, pulsa «Revisar instalación (páginas y permisos)» en la tarjeta del módulo.' },
        ],
      },
      {
        id: 'configurar',
        title: '3. Configurar empresa, flota y condiciones',
        blocks: [
          { p: 'Desde la tarjeta del módulo, pulsa «Configuración» (página /contratos/configuracion de tu sitio). Antes del primer contrato, completa:' },
          { defs: [
            ['Empresa', 'Los datos de tu rentadora que aparecen en el contrato.'],
            ['Flota (Vehículos)', 'Tus vehículos, a mano o por Excel/CSV: patente, marca, modelo, estado, tarifa diaria, kilometraje, revisión técnica, permiso de circulación y multas.'],
            ['Equipos (Maquinaria)', 'En la página Maquinaria: código interno, estado, horómetro y mantención (ver «Módulo Maquinaria»).'],
            ['Condiciones', 'El texto legal del contrato, con versiones. Cada contrato usa la versión aprobada más reciente; solo un administrador puede aprobarla.'],
            ['Lugares y extras', 'Catálogos de lugares de entrega y devolución, y extras con su precio.'],
          ] },
        ],
      },
      {
        id: 'crear-contrato',
        title: '4. Crear un contrato',
        blocks: [
          { steps: [
            'En la tarjeta del módulo, pulsa «Abrir Contratos» (página /contratos de tu sitio).',
            'Pulsa «Nuevo contrato». Verás el formulario a la izquierda y la vista previa a la derecha (en el celular, una debajo de la otra).',
            'Elige la patente: se rellenan el vehículo, el kilometraje y la tarifa (puedes editarla).',
            'Completa al arrendatario, las fechas (los días se calculan solos), los lugares y los extras. La garantía va aparte del total.',
            'Si corresponde, adjunta los documentos (frente y reverso) del arrendatario y de los conductores adicionales.',
            'Pulsa «Guardar borrador» para seguir después.',
          ] },
          { note: 'Si faltan datos obligatorios, el plugin te indica cuáles antes de seguir.', tone: 'warning' },
        ],
      },
      {
        id: 'firmar',
        title: '5. Firmar y emitir',
        blocks: [
          { steps: [
            'Revisa la vista previa del contrato.',
            'El arrendatario firma en pantalla con el dedo, un lápiz o el mouse. Si necesita repetirla, pulsa «Borrar y volver a firmar».',
            'Pulsa «Firmar y emitir». Se guardan la firma, el folio y la versión exacta del documento revisado.',
          ] },
          { note: 'Un contrato emitido no se modifica. Para corregirlo se crea una nueva versión con una nueva firma.', tone: 'danger' },
        ],
      },
      {
        id: 'descargar-pdf',
        title: '6. Descargar el PDF',
        blocks: [
          { p: 'Con el contrato emitido tienes tres opciones, siempre con el mismo PDF guardado:' },
          { defs: [
            ['«Descargar PDF»', 'Guarda el contrato en tu equipo.'],
            ['«Imprimir»', 'Abre la impresión del mismo PDF.'],
            ['«Enviar por correo»', 'Lo envía al arrendatario, con copia opcional a tu rentadora. Los envíos quedan registrados y puedes reintentar si falla.'],
          ] },
        ],
      },
      {
        id: 'maquinaria',
        title: 'Módulo Maquinaria',
        blocks: [
          { note: CONTRACTS_MACHINERY_NOTE, tone: 'info' },
          { steps: [
            'En Contratos Universales › Módulos, elige «Arriendo de maquinaria» y pulsa «Instalar módulo». Luego pulsa «Activar suscripción» en la tarjeta del módulo para comprar su licencia.',
            'Abre «Maquinaria» (página /contratos/maquinaria de tu sitio).',
            'Si vendes en WooCommerce con Warp Rent Core, pulsa «Sincronizar equipos ahora»: se crea un equipo por cada código de tus productos, con guiones incluidos (EXC-001). Se sincroniza solo al cambiar un producto y una vez al día, y nunca cambia estado, horómetro ni notas.',
            'Para un equipo que no está en la tienda, pulsa «Nuevo equipo» y completa «Nombre», «Código interno», «Serie (opcional)» y «Estado». Si la máquina lleva horas de uso, marca «Usa horómetro» e indica el horómetro en horas (por ejemplo, 1250,5). Pulsa «Guardar».',
            'Pulsa «Nuevo contrato de maquinaria». El contrato se completa, se firma con «Firmar y emitir» y se descarga en PDF igual que en los pasos 4, 5 y 6.',
            'Con el contrato emitido o firmado, en «Entrega y devolución de equipos» pulsa «Registrar entrega»: fecha y hora, horómetro de salida, accesorios entregados y condición al entregar.',
            'Al volver el equipo, pulsa «Registrar devolución»: horómetro de llegada (no puede ser menor que el de salida), accesorios devueltos, condición y estado.',
          ] },
          { p: 'Con un contrato creado desde una reserva, el contrato y el PDF muestran «Total de la reserva», «Pagado en la tienda» (o «Pendiente de pago») y «Saldo por pagar (total − pagado − abono)». La nota «Faltan N unidad(es) por asignar» se quita sola cuando los equipos cuadran con la reserva.' },
          { links: [{ label: 'Guía completa: Warp Rent para Maquinaria', href: `${DOCS_BASE}/maquinaria` }] },
        ],
      },
      {
        id: 'despues',
        title: 'Después del contrato',
        blocks: [
          { list: [
            'Devolución: registra el kilometraje de llegada; la patente se actualiza sola.',
            'Reemplazo de vehículo bajo el mismo folio.',
            'Finanzas: resultados por tipo de arriendo, desde la tarjeta del módulo.',
            'Reservas (solo con WooCommerce): en /contratos/reservas eliges un pedido de arriendo y pulsas «Crear contrato» con sus datos.',
          ] },
          { p: 'Permisos: el administrador y el rol «Administrador de contratos» configuran y aprueban condiciones; el rol «Encargado de contratos» crea y emite contratos.' },
        ],
      },
      ASSISTED_SECTION,
    ],
  },
  ...REFERENCE_PAGES.map((p) => ({ ...p, sections: [...p.sections, ASSISTED_SECTION] })),
  // CIERRE 2026 (2026-12-31): Warp Tickets y Warp Tickets Pro. Sin la sección de instalación asistida del Asistente de IA.
  ...WARP_TICKETS_PAGES,
]);

export function docsPath(slug) {
  return slug ? `${DOCS_BASE}/${slug}` : DOCS_BASE;
}

export function findDocsPage(slug) {
  return DOCS_PAGES.find((p) => p.slug === (slug || '')) || null;
}

// Página anterior y siguiente, en el orden del menú.
export function docsNeighbors(slug) {
  const i = DOCS_PAGES.findIndex((p) => p.slug === (slug || ''));
  return {
    prev: i > 0 ? DOCS_PAGES[i - 1] : null,
    next: i >= 0 && i < DOCS_PAGES.length - 1 ? DOCS_PAGES[i + 1] : null,
  };
}

export function docsNavGroups() {
  const groups = [];
  for (const p of DOCS_PAGES) {
    let g = groups.find((x) => x.title === p.group);
    if (!g) groups.push((g = { title: p.group, pages: [] }));
    g.pages.push({ slug: p.slug, title: p.navTitle, href: docsPath(p.slug) });
  }
  return groups;
}
