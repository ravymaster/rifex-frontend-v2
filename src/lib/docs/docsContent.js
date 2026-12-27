// src/lib/docs/docsContent.js
// Documentación pública de Rifex (/documentacion). Solo texto y enlaces.
// Fuente de verdad del contenido: los plugins publicados en el canal de Rifex
// (Asistente de IA para WordPress 1.2.0, con la pestaña «Agentes»; Contratos
// Universales 0.8.6, más los módulos de Maquinaria y Equipos para eventos de la
// versión de prueba 0.8.0-lab). Las
// etiquetas entre «» son las que muestra cada plugin. No inventar pantallas:
// si una función llega en una versión futura, se dice así.
// Import relativo y sin JSX: lo usan las páginas y las pruebas.
import { CONTACT_EMAIL, CONTACT_MAILTO, CONTACT_PHONE_DISPLAY, CONTACT_TEL, WHATSAPP_URL_BASE } from '../contactoOficial.js';

export const DOCS_BASE = '/documentacion';
export const ASSISTANT_PLUGIN_VERSION = '1.2.0';
export const AGENTS_TAB_VERSION = '1.2.0';
export const CONTRACTS_LAB_MODULES_NOTE = 'Módulo en prueba: viene en la versión de prueba de Contratos Universales y todavía no está publicado. Su licencia y precio están por definir.';
export const CONTRACTS_PLUGIN_VERSION = '0.8.6';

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
    { note: 'Para el Asistente de IA, la instalación asistida cuesta $29.990 CLP en un pago único. El uso de la IA se paga aparte, con saldo prepago.', tone: 'info' },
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
    description: 'Cómo descargar e instalar el plugin del Asistente de IA, conectar tu sitio, elegir qué puede consultar, probarlo en vista previa y activar el chat.',
    lead: `Instala el asistente en tu WordPress, decide qué información puede usar y actívalo cuando estés conforme. Esta guía corresponde a la versión ${ASSISTANT_PLUGIN_VERSION} del plugin.`,
    sections: [
      {
        id: 'antes-de-empezar',
        title: 'Antes de empezar',
        blocks: [
          { list: ['WordPress 6.0 o superior y PHP 7.4 o superior.', 'Usuario administrador del sitio.', 'WooCommerce es opcional: si está activo, también puedes autorizar el catálogo, los precios y la disponibilidad.'] },
          { note: 'La descarga del plugin es gratuita. El uso de la IA se paga con saldo prepago en dólares (US$), que recargas desde la pestaña «Saldo».', tone: 'info' },
          { note: 'El asistente es de solo lectura: nunca accede a pedidos, pagos ni datos privados de tus clientes.', tone: 'info' },
        ],
      },
      {
        id: 'descargar-e-instalar',
        title: '1. Descargar e instalar el plugin',
        blocks: [
          { steps: [
            'Descarga el archivo ZIP desde la página del plugin.',
            'En tu WordPress, ve a Plugins › Añadir nuevo › Subir plugin.',
            'Selecciona el ZIP y pulsa «Instalar ahora».',
            'Pulsa «Activar plugin». Aparece el menú «Warp Assistant».',
          ] },
          { links: [{ label: 'Descargar el plugin', href: '/wordpress#descarga' }] },
          { note: 'Instalar el plugin no publica nada: el chat queda apagado hasta que lo actives en el paso 5.', tone: 'info' },
        ],
      },
      {
        id: 'conectar',
        title: '2. Conectar el sitio',
        blocks: [
          { steps: [
            'Ve a Warp Assistant › «1 · Conexión».',
            'Pulsa «Conectar con Warp». No hay nada que copiar ni pegar: el alta ocurre al conectar y Warp valida tu sitio.',
            'Cuando el estado diga que el sitio está conectado, sigue al paso 3.',
          ] },
          { note: 'Solo si nuestro equipo te entregó una «URL de Warp» y una «Site API Key», usa la conexión manual: completa esos datos y pulsa «Conectar y validar (manual)». La clave queda guardada en tu sitio y no se vuelve a mostrar.', tone: 'warning' },
          { p: 'Para comprobar la conexión en cualquier momento, ve a «3 · Vista previa» y pulsa «Verificar conexión». No usa IA ni consume saldo.' },
        ],
      },
      {
        id: 'que-puede-consultar',
        title: '3. Elegir qué puede consultar',
        blocks: [
          { p: 'En «2 · Qué puede consultar» decides qué información de tu sitio puede usar el asistente. Todo es de solo lectura y viene apagado.' },
          { defs: [
            ['Navegación (menús y secciones)', 'Permite orientar a los visitantes hacia las páginas de tu sitio.'],
            ['Páginas públicas (título y contenido)', 'Permite responder con el contenido publicado.'],
            ['Catálogo (nombre, categoría, descripción)', 'Solo con WooCommerce activo.'],
            ['Precios', 'Solo con WooCommerce activo.'],
            ['Disponibilidad / stock', 'Solo con WooCommerce activo.'],
          ] },
          { steps: ['Marca las opciones que quieras autorizar.', 'Pulsa «Guardar selección».'] },
          { p: 'Si quieres ver antes qué encontraría el asistente, usa la pestaña «Escanear» y pulsa «Escanear ahora».' },
        ],
      },
      {
        id: 'vista-previa',
        title: '4. Probar en vista previa',
        blocks: [
          { steps: [
            'Ve a «3 · Vista previa».',
            'Pulsa «Abrir vista previa en mi sitio». Verás tu sitio real con el asistente visible solo para ti; el público no lo ve.',
            'Haz preguntas como lo haría un cliente y revisa las respuestas y los enlaces.',
          ] },
          { p: 'La vista previa también aparece como «Vista previa de Warp» en la barra de administración cuando navegas tu sitio.' },
          { note: 'El botón «Enviar una consulta de prueba (consume IA)» hace una consulta real y privada: sí descuenta saldo.', tone: 'warning' },
        ],
      },
      {
        id: 'activar-chat',
        title: '5. Activar el chat',
        blocks: [
          { steps: [
            'Ve a «4 · Activar chat».',
            'Activa el chat. Warp confirma cada cambio: si no lo confirma, el chat no se publica.',
            'Revisa el estado confirmado por Warp en la misma pestaña.',
          ] },
          { p: 'En la misma pestaña puedes ajustar:' },
          { defs: [
            ['«WhatsApp de atención»', 'Con código de país (por ejemplo, +56 9 1234 5678). El chat ofrece «Escribir por WhatsApp» cuando el visitante pide atención humana o el asistente no tiene el dato. Déjalo vacío para no mostrarlo.'],
            ['«Mensaje de bienvenida»', 'Texto plano de hasta 300 caracteres. Se muestra al abrir un chat nuevo, sin gastar saldo.'],
            ['Apariencia', '«Esquina» y «Ajuste de altura (px)». Con los valores de fábrica el asistente va abajo a la derecha y se separa solo de otros botones flotantes.'],
          ] },
          { p: 'Guarda con «Guardar atención y bienvenida» o «Guardar apariencia». Para apagar el chat, desactívalo en esta misma pestaña: el asistente se retira de tu sitio.' },
        ],
      },
      {
        id: 'saldo',
        title: '6. Saldo y recargas',
        blocks: [
          { p: 'La pestaña «Saldo» muestra el saldo disponible, el consumo de hoy y del mes, y los topes diario y mensual. Los topes los define Warp para tu sitio; recargar saldo no los cambia. Todos los montos están en dólares (US$).' },
          { steps: [
            'En «Recargar saldo», escribe el monto en US$ (mínimo US$5, en enteros; sugerido US$10).',
            'Pulsa «Recargar saldo» y paga en PayPal.',
            'Cuando Warp verifica el pago, acredita el monto íntegro a tu sitio.',
          ] },
          { p: 'Con «Encargado del saldo» puedes invitar por correo a otra persona (por ejemplo, el dueño del negocio). Podrá escribir «Ver saldo» o «Recargar saldo» en el chat de tu sitio sin entrar a WordPress.' },
        ],
      },
      {
        id: 'agentes',
        title: '7. Agentes: Conversacional y Consultor',
        blocks: [
          { p: `Desde la versión ${AGENTS_TAB_VERSION}, la pestaña «Agentes» te deja elegir qué agentes están activos en tu sitio y qué fuentes usa cada uno. Aquí solo se elige entre lo ya autorizado en «2 · Qué puede consultar»: no se concede ningún permiso nuevo.` },
          { p: 'El visitante ve un solo botón y un solo chat. Con los dos agentes encendidos, Warp elige en cada mensaje cuál lo atiende, según lo que pregunta y las fuentes que le asignaste a cada uno. Si ninguno de los agentes encendidos cubre lo que se pide, el asistente explica el límite.' },
          { defs: [
            ['Conversacional', 'Responde las preguntas de tus visitantes usando solo las fuentes que elijas. Es el comportamiento habitual del asistente. Si lo apagas, el chat deja de mostrarse y no lee nada del sitio.'],
            ['Consultor', 'Además de responder, ayuda a decidir: compara las opciones publicadas con lo que necesita el visitante y recomienda la que cumple, o explica qué la deja fuera. Viene apagado: lo activas tú, sitio por sitio.'],
          ] },
          { steps: [
            'Ve a la pestaña «Agentes».',
            'En cada agente, marca o desmarca «Activar Conversacional en este sitio» o «Activar Consultor en este sitio».',
            'En «Fuentes que puede usar», marca las que ese agente puede leer: Navegación (menús y secciones), Páginas públicas y, con WooCommerce, Catálogo, Precios y Disponibilidad / stock. Solo aparecen las ya autorizadas.',
            'Pulsa «Guardar agentes». La activación y las fuentes se guardan para este sitio.',
          ] },
          { note: 'Prueba el resultado en «3 · Vista previa» antes de dejarlo abierto al público: por ejemplo, pide al chat que compare dos productos o servicios de tu sitio.', tone: 'info' },
        ],
      },
      {
        id: 'otras-pestanas',
        title: 'Otras pestañas',
        blocks: [
          { defs: [
            ['«Escanear»', 'Revisa tu sitio (solo lectura) y muestra qué puede ofrecer el asistente.'],
            ['«Hallazgos»', 'Mapa de solo lectura de lo que tu sitio muestra públicamente: qué se encontró, en qué página y qué no se pudo verificar (por ejemplo, texto de plantilla o catálogo incompleto). Nada se activa por sí solo.'],
            ['«Acciones»', 'Tú decides qué ofrece el asistente (por ejemplo, un formulario de reserva). Una acción detectada queda sin decidir y no se ofrece hasta que la habilites; si la apagas, puedes elegir una alternativa como WhatsApp.'],
            ['«Conversiones»', 'Cuántas conversaciones atendió el asistente y cuántas llegaron a una acción. No guarda el texto del chat, teléfonos ni datos de formularios.'],
            ['«Conversaciones»', 'Lo que preguntan tus visitantes y qué respondió el asistente. Viene apagado; al encenderlo, el chat muestra un aviso al visitante. Se borran solas a los 7 días y puedes borrarlas antes.'],
            ['«Saldo»', 'Saldo, consumo, topes y recargas (ver el paso 6).'],
            ['«Agentes»', 'Qué agentes están activos y qué fuentes usa cada uno (ver el paso 7).'],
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
            'Desconectar (en «1 · Conexión») deshabilita la fuente de tu sitio en Warp y apaga el chat.',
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
    description: 'Cómo instalar el plugin Contratos Universales, elegir un módulo (vehículos, y en prueba maquinaria y equipos para eventos) y crear, firmar y descargar un contrato en PDF.',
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
            'En «Módulo», elige «Arriendo de vehículos».',
            'Pulsa «Instalar módulo». El plugin crea sus páginas y permisos sin duplicar nada.',
          ] },
          { defs: [
            ['Arriendo de vehículos', 'Disponible. Autos, motos y camiones: flota, firma en pantalla, PDF, devoluciones, mantención, multas, disponibilidad y Finanzas.'],
            ['Arriendo de maquinaria y herramientas', 'En prueba. Equipos y herramientas por día o por obra (ver «Módulo Maquinaria y herramientas»).'],
            ['Arriendo de equipos para eventos', 'En prueba. Sonido, iluminación, mobiliario y carpas (ver «Módulo Equipos para eventos»).'],
            ['Bodegas y estacionamientos · Locales y oficinas', '«Próximamente».'],
          ] },
          { note: 'Licencia: US$12,90 al año por sitio (US$10 + IVA 19 % + comisión de pago ≈US$1). Sin prueba gratis, con garantía de devolución de 14 días. Se compra en Ajustes › Licencias Warp, con PayPal. Si vence, el sitio sigue funcionando sin actualizaciones.', tone: 'info' },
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
            ['Flota', 'Tus vehículos, a mano o por Excel/CSV: patente, marca, modelo, estado, tarifa diaria, kilometraje, revisión técnica, permiso de circulación y multas.'],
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
        title: 'Módulo Maquinaria y herramientas (en prueba)',
        blocks: [
          { note: CONTRACTS_LAB_MODULES_NOTE, tone: 'warning' },
          { steps: [
            'En Contratos Universales › Módulos, elige «Arriendo de maquinaria y herramientas» y pulsa «Instalar módulo».',
            'En la tarjeta del módulo, abre «Maquinaria y herramientas» (página /contratos/maquinaria de tu sitio).',
            'Pulsa «Nuevo equipo» y completa «Nombre», «Código interno», «Serie (opcional)» y «Estado». Si la máquina lleva horas de uso, marca «Usa horómetro» e indica el horómetro en horas (por ejemplo, 1250,5). Pulsa «Guardar».',
            'Pulsa «Nuevo contrato de maquinaria». El contrato se completa, se firma con «Firmar y emitir» y se descarga en PDF igual que en los pasos 4, 5 y 6.',
            'Con el contrato emitido o firmado, en «Entrega y devolución de equipos» pulsa «Registrar entrega»: fecha y hora, horómetro de salida, accesorios entregados y condición al entregar.',
            'Al volver el equipo, pulsa «Registrar devolución»: horómetro de llegada (no puede ser menor que el de salida), accesorios devueltos, condición y estado.',
          ] },
        ],
      },
      {
        id: 'equipos-eventos',
        title: 'Módulo Equipos para eventos (en prueba)',
        blocks: [
          { note: CONTRACTS_LAB_MODULES_NOTE, tone: 'warning' },
          { steps: [
            'En Contratos Universales › Módulos, elige «Arriendo de equipos para eventos» y pulsa «Instalar módulo».',
            'En la tarjeta del módulo, abre «Equipos para eventos» (página /contratos/eventos de tu sitio).',
            'Pulsa «Nuevo equipo» y completa «Nombre», «Código interno», «Serie (opcional)», «Estado» y sus accesorios (por ejemplo, cables o soportes). Pulsa «Guardar».',
            'Pulsa «Nuevo contrato de equipos para eventos». El contrato se completa, se firma con «Firmar y emitir» y se descarga en PDF igual que en los pasos 4, 5 y 6.',
            'Con el contrato emitido o firmado, en «Entrega y devolución de equipos» registra la entrega (fecha y hora, accesorios entregados y condición) y, al volver, la devolución (accesorios devueltos, condición y estado).',
          ] },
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
