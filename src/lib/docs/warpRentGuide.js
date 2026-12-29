// src/lib/docs/warpRentGuide.js
// Guía oficial «Warp Rent desde cero» (/documentacion/warp-rent). Solo texto, enlaces y capturas.
// Fuente: carpeta de intercambio WARP_RENT/TUTORIAL_CLIENTE_NUEVO (NOTAS_PARA_EL_TUTORIAL.md y
// DOC_CREAR_UN_VEHICULO_PASO_A_PASO.md), probada de punta a punta con un sitio nuevo de ejemplo
// («AndesRent», marca ficticia). Versiones: tema 0.2.17, core 0.2.19 (tema y core gratis desde el core 0.2.15).
// Reglas: rutas del menú en **negrita**; cada advertencia con su porqué; nada de datos reales
// (correos, teléfonos, direcciones) ni claves. Las capturas que faltan van como { pending }.
// Import relativo y sin JSX: lo usan las páginas y las pruebas.
//
// Bloques:
//   { p }                                  párrafo
//   { steps: [texto, ...] }                pasos numerados
//   { list: [texto, ...] }                 lista
//   { note, tone, title? }                 aviso (tone: info | warning | danger | why)
//   { figure: { src, alt, caption, width, height } }
//   { pending: texto }                     captura pendiente
//   { code: texto }                        texto para copiar
//   { table: { head: [...], rows: [[...]] } }
//   { links: [{ label, href, external? }] }
// En los textos: **negrita**, `código`, «…» = etiqueta tal como aparece en pantalla.

import { CONTRATOS_MODULOS } from '../contratosModulos.js';

export const WARP_RENT_GUIDE_BASE = '/documentacion/warp-rent';
export const WARP_RENT_GUIDE_VERSIONS = Object.freeze({ theme: '0.2.17', core: '0.2.19' });

const IMG = '/docs/warp-rent';

const CATEGORY_PROMPT = `Crea fotografías realistas, estilo catálogo de arriendo de vehículos para una empresa de [TU RUBRO Y LUGAR, ej.: montaña en los Andes de Chile]. Todas deben tener el mismo estilo:
- Formato horizontal 3:2 (1200x800 px)
- Fotografía profesional, luz natural, colores cálidos
- El vehículo es el protagonista, de lado o en tres cuartos, completo y bien centrado
- Fondo del lugar donde se usa, algo desenfocado
- SIN texto, SIN logos, SIN marcas visibles, SIN patentes legibles, SIN personas
- Vehículo limpio y en buen estado, aspecto de flota de arriendo
Te iré pidiendo una imagen por vez. Confirma y espera mi primera orden.`;

export const WARP_RENT_STEPS = Object.freeze([
  {
    slug: 'antes-de-empezar',
    nav: 'Antes de empezar',
    title: 'Antes de empezar',
    minutes: 5,
    lead: 'Esta guía te lleva desde un hosting vacío hasta tu sitio de arriendo recibiendo reservas. Síguela en orden: cada paso deja listo lo que necesita el siguiente.',
    blocks: [
      { p: 'Warp Rent son dos archivos que se instalan en WordPress: el **tema** (cómo se ve tu sitio) y el **core** (el plugin que hace funcionar las reservas). Contratos Universales es un tercer plugin, opcional, para emitir contratos.' },
      { p: 'Qué necesitas tener a mano:' },
      {
        list: [
          'Un hosting con WordPress (o la posibilidad de instalarlo). En la prueba usamos Hostinger.',
          'El logo de tu negocio y su ícono (más detalles en el paso 4).',
          'Una cuenta de **Gmail** para que tu sitio envíe correos (paso 9).',
          'Los datos de tu negocio: teléfono, WhatsApp, horario, dirección.',
          'Fotos de tus vehículos (si no tienes, en el paso 12 te enseñamos a generarlas).',
        ],
      },
      { p: 'Descarga los archivos desde la página de Warp Rent:' },
      { links: [{ label: 'Descargar Warp Rent', href: '/warp-rent#descarga' }, { label: 'Descargar Contratos Universales', href: '/contratos#descarga' }] },
      { note: 'No descomprimas los ZIP. WordPress los pide tal cual se descargan: si los abres y vuelves a comprimir, la instalación falla.', tone: 'warning', title: 'Ojo' },
      { note: 'Termina toda la configuración (sobre todo el correo, paso 9) antes de probar reservas o abrir el sitio al público. Una reserva dispara correos al cliente y a ti: si el correo no está listo, el cliente cree que falló y tú no te enteras.', tone: 'why', title: 'Por qué en este orden' },
    ],
    tips: [
      'En esta guía usamos un negocio de ejemplo, «AndesRent», un arriendo de vehículos para la montaña. Reemplaza sus datos por los tuyos.',
      'Los nombres de los menús son los de WordPress en español. Si tu panel está en inglés, cámbialo en **Ajustes → Generales → Idioma del sitio**.',
    ],
  },
  {
    slug: 'instalar-wordpress-y-woocommerce',
    nav: 'Instalar WordPress y WooCommerce',
    title: 'Instalar WordPress y WooCommerce',
    minutes: 10,
    lead: 'WooCommerce es el plugin de tienda sobre el que funcionan las reservas. Va primero, antes que Warp Rent.',
    blocks: [
      {
        steps: [
          'Crea tu sitio WordPress desde el panel de tu hosting. Cada hosting tiene su asistente; en Hostinger es «Crear sitio web → WordPress».',
          'Entra al panel de WordPress (`tusitio.com/wp-admin`).',
          'Ve a **Plugins → Añadir nuevo plugin**, busca **WooCommerce**, pulsa **Instalar ahora** y luego **Activar**.',
          'Ve a **WooCommerce → Ajustes → General** y revisa la **Dirección de la tienda**: ciudad y **País / Provincia** deben ser los tuyos. Pulsa **Guardar los cambios** al final de la página.',
          'En la pestaña **Visibilidad del sitio** revisa el modo. Una tienda nueva puede quedar en **Próximamente**: así solo tú, con sesión de administrador, ves el catálogo. Puedes dejarla así mientras armas el sitio y ponerla **En vivo** antes de la prueba del paso 15.',
        ],
      },
      { figure: { src: `${IMG}/woocommerce-ajustes-general.webp`, alt: 'Pantalla WooCommerce, Ajustes, pestaña General, con la dirección de la tienda vacía y el país en Estados Unidos', caption: 'WooCommerce → Ajustes → General. En este sitio el país quedó en «Estados Unidos (EEUU) — California»: hay que cambiarlo.', width: 1347, height: 603 } },
      { note: 'El país de la tienda define la moneda y los impuestos. Si queda en Estados Unidos, tus precios pueden mostrarse en dólares.', tone: 'warning', title: 'Ojo' },
    ],
    tips: [
      'Si WooCommerce abre un asistente de configuración («Continuar la configuración»), puedes saltarlo: lo necesario lo hace Warp Rent.',
      'El aviso morado de Hostinger («Solo unos pocos pasos más para publicar tu tienda») es del hosting, no de Warp Rent.',
    ],
  },
  {
    slug: 'instalar-tema-y-core',
    nav: 'Instalar el tema y el core',
    title: 'Instalar el tema y el core',
    minutes: 5,
    lead: 'Subes los dos ZIP de Warp Rent y, si lo usarás, el de Contratos Universales.',
    blocks: [
      {
        steps: [
          '**Tema:** ve a **Apariencia → Temas → Añadir nuevo tema → Subir tema**, elige `warp-rent-theme-0.2.17.zip`, pulsa **Instalar ahora** y luego **Activar**.',
          '**Core:** ve a **Plugins → Añadir nuevo plugin → Subir plugin**, elige `warp-rent-core-0.2.19.zip`, pulsa **Instalar ahora** y luego **Activar plugin**.',
          '**Contratos Universales** (opcional): igual que el core, con su ZIP.',
        ],
      },
      { p: 'Al activar el core verás varios avisos. Son normales y cada uno te lleva a un paso de esta guía:' },
      { figure: { src: `${IMG}/avisos-tras-instalar.webp`, alt: 'Avisos en la pantalla de plugins tras activar Warp Rent y Contratos Universales', caption: 'Avisos tras instalar: contenido de ejemplo, correo (paso 9) y módulo de Contratos (paso 16). Captura de una versión anterior: el aviso de licencia ya no aparece, porque el tema y el core son gratis.', width: 963, height: 391 } },
      { note: 'Instala WooCommerce antes que el core. El core necesita WooCommerce para crear las páginas de reserva y el contenido de ejemplo.', tone: 'why', title: 'Por qué este orden' },
    ],
    tips: [
      'El core crea **contenido de ejemplo**: páginas (Inicio, Catálogo, Reservar, Nosotros, Contacto), menú, una oficina y vehículos marcados «(ejemplo)». Sirve de punto de partida; en los pasos siguientes lo cambias por lo tuyo.',
      'En el menú lateral aparece **Warp Rent** (ícono de auto) con la pantalla «primeros pasos»: es un resumen de esta guía dentro de tu panel.',
      '¿Arriendas maquinaria? En **Warp Rent**, elige «Rubro de tu negocio: Maquinaria». Los textos del sitio pasan a hablar de equipos en vez de vehículos. Esta guía usa el rubro Vehículos.',
    ],
  },
  {
    slug: 'logo-e-icono',
    nav: 'Logo e ícono',
    title: 'Logo e ícono',
    minutes: 5,
    lead: 'El logo va en la cabecera de tu sitio; el ícono es el dibujito que se ve en la pestaña del navegador.',
    blocks: [
      { figure: { src: `${IMG}/sitio-recien-instalado.webp`, alt: 'Cabecera de un sitio Warp Rent recién instalado, con el logo y nombre de ejemplo', caption: 'Así se ve la cabecera recién instalada, con el logo de ejemplo.', width: 1337, height: 385 } },
      {
        steps: [
          'Ve a **Apariencia → Personalizar → Identidad del sitio**.',
          'En **Logo**, pulsa **Seleccionar logo** y sube el tuyo. Medida recomendada: **791 × 175 px**, PNG con fondo transparente.',
          'En **Título del sitio** escribe el nombre de tu negocio (ej. AndesRent). Se usa en el pie de página y en los correos.',
          'En **Icono del sitio**, sube una imagen cuadrada de **512 × 512 px**.',
          'Pulsa **Publicar** (arriba).',
        ],
      },
      { figure: { src: `${IMG}/personalizar-menu.webp`, alt: 'Menú del Personalizador de WordPress con Identidad del sitio y Datos del negocio', caption: 'Apariencia → Personalizar: «Identidad del sitio» y «Datos del negocio» están arriba.', width: 1344, height: 480 } },
      { p: 'Ejemplo con la marca ficticia AndesRent:' },
      { figure: { src: `${IMG}/andesrent-logo-header.webp`, alt: 'Logo de ejemplo AndesRent con letras blancas', caption: 'Logo para la cabecera: letras blancas, fondo transparente, 791 × 175 px.', width: 791, height: 175, dark: true } },
      { note: 'La cabecera usa un color de fondo oscuro o medio y el menú va en blanco. Usa un logo que se lea sobre fondo oscuro (letras blancas o claras): un logo negro se pierde.', tone: 'warning', title: 'Ojo' },
    ],
    tips: [
      'El ícono tarda en cambiar en la pestaña del navegador porque queda guardado. Recarga con **Ctrl + F5**.',
      'Un ícono de 32 px es muy chico: WordPress pide como mínimo 512 × 512.',
      'Si WordPress te pide **Recortar la imagen**, estira el recuadro hasta cubrir todo el logo o pulsa **Omitir recorte**: lo que queda fuera del recuadro se corta. El tema muestra el logo con hasta 80 px de alto y ajusta el ancho.',
    ],
  },
  {
    slug: 'datos-del-negocio',
    nav: 'Datos del negocio',
    title: 'Datos del negocio y colores',
    minutes: 5,
    lead: 'Teléfono, WhatsApp, horario, redes sociales y colores: se muestran en la cabecera, el pie de página y el botón de WhatsApp.',
    blocks: [
      {
        steps: [
          'Ve a **Apariencia → Personalizar → Datos del negocio**.',
          '**Teléfono:** como quieres que se lea (ej. `+56 9 1234 5678`).',
          '**WhatsApp:** solo números, con código de país y sin `+` ni espacios (ej. `56912345678`).',
          '**Horario de atención** (ej. `Lun a Sáb 9:00 a 19:00`).',
          '**Redes sociales:** el enlace completo de cada una (ej. `https://www.instagram.com/tu-usuario`).',
          '**Color principal** y **color de acento:** prueba hasta que te guste; la vista previa cambia en vivo.',
          'Pulsa **Publicar**.',
        ],
      },
      { note: 'Los textos grises dentro de los campos son ejemplos de ayuda (placeholders): no están escritos. Si un campo se ve gris, está vacío.', tone: 'info', title: 'Texto gris' },
      { note: 'Lo que dejes vacío no se muestra. Si no tienes TikTok, deja ese campo en blanco y el ícono no aparece.', tone: 'why', title: 'Por qué puedes dejar campos vacíos' },
      { pending: 'Captura de «Datos del negocio» con los campos vacíos y sus ejemplos en gris (sitio AndesRent).' },
    ],
    tips: [
      'Si ves datos que no son tuyos (un teléfono `+56 9 0000 0000` o redes de otro sitio), vienen del ejemplo: bórralos o reemplázalos antes de publicar.',
      'El WhatsApp y el teléfono también se piden en **WooCommerce → Warp Rent** (paso 8), para la página de Contacto. Pon los mismos números en los dos lugares.',
    ],
  },
  {
    slug: 'textos-de-la-portada',
    nav: 'Textos de la portada',
    title: 'Textos de la portada',
    minutes: 10,
    lead: 'Los textos de la portada («¿Por qué arrendar con nosotros?», las tarjetas, los testimonios) están en la página «Inicio» y se cambian como un documento.',
    blocks: [
      {
        steps: [
          'Ve a **Páginas → Todas las páginas → Inicio → Editar**.',
          'Si aparece la ventana «Te damos la bienvenida al editor», ciérrala con la **X**: es de WordPress.',
          'Haz clic sobre el texto que quieres cambiar y escribe el tuyo.',
          'Pulsa **Guardar** (o **Actualizar**), arriba a la derecha.',
        ],
      },
      { figure: { src: `${IMG}/editor-pagina-inicio.webp`, alt: 'Editor de WordPress con la página Inicio y la ventana de bienvenida', caption: 'Páginas → Inicio → Editar. Cierra la bienvenida con la X y cambia los textos.', width: 1356, height: 607 } },
      { note: 'No borres ni cambies el código entre corchetes `[warp_rent_cars …]`. Es el que dibuja tus vehículos en la portada: si lo borras, desaparecen.', tone: 'danger', title: 'No tocar' },
      { p: 'Textos de ejemplo usados en AndesRent: título «¿Por qué elegir AndesRent?»; tarjetas «Reserva en 2 minutos», «Precio final, sin sorpresas» y «Te acompañamos en el camino».' },
    ],
    tips: [
      'En el editor las tarjetas se ven planas, una debajo de otra. En el sitio publicado sí se ven como tarjetas: es normal.',
      '**Testimonios de ejemplo:** las reseñas que trae la portada son inventadas. Reemplázalas por reseñas reales o bórralas, porque un visitante puede creer que son clientes tuyos.',
      'El título grande de arriba (sobre el buscador) es la **descripción del sitio**. Si arriendas algo más que autos, cámbialo para que hable de tu rubro.',
    ],
  },
  {
    slug: 'pie-de-pagina',
    nav: 'Pie de página',
    title: 'Pie de página (footer)',
    minutes: 5,
    lead: 'El pie de página no se edita en un solo lugar: cada parte sale de un ajuste distinto. Busca lo que quieres cambiar.',
    blocks: [
      {
        table: {
          head: ['Quiero cambiar…', 'Dónde'],
          rows: [
            ['El nombre del negocio', '**Apariencia → Personalizar → Identidad del sitio** → «Título del sitio»'],
            ['Horario, WhatsApp y redes', '**Apariencia → Personalizar → Datos del negocio** (lo vacío no se muestra)'],
            ['La fila de enlaces (Preguntas frecuentes, Términos, Contacto…)', '**Apariencia → Menús** → menú «Pie»'],
            ['«Ingresar a tu cuenta de cliente»', 'Lo pone Warp Rent y no se edita: es la entrada de tus clientes a sus reservas'],
          ],
        },
      },
      { p: 'Para agregar una página nueva a la fila de enlaces:' },
      {
        steps: [
          'Créala en **Páginas → Añadir nueva página** y publícala.',
          'Ve a **Apariencia → Menús** y elige el menú **Pie**.',
          'Marca tu página en la columna izquierda y pulsa **Añadir al menú**. Arrastra para ordenar.',
          'Pulsa **Guardar menú**.',
        ],
      },
      { pending: 'Captura del pie de página de AndesRent con datos ficticios.' },
    ],
    tips: [
      'Después de publicar, recarga con **Ctrl + F5** para ver los cambios.',
      'Las páginas «Requisitos» y «Términos» traen un **texto de ejemplo**. Revísalo con un profesional del derecho antes de abrir el sitio: son las condiciones que aceptan tus clientes.',
    ],
  },
  {
    slug: 'contacto-y-mapa',
    nav: 'Contacto y mapa',
    title: 'Contacto y mapa',
    minutes: 5,
    lead: 'Correo, WhatsApp, celular, dirección y el pin del mapa que sale en la portada («Dónde estamos») y en la página de Contacto.',
    blocks: [
      {
        steps: [
          'En el menú **WooCommerce**, entra a **Warp Rent**.',
          'Llena **Correo**, **WhatsApp**, **Número de celular** y, si quieres, **Dirección**.',
          'Pega la **Latitud** y la **Longitud** de tu local (abajo te explicamos cómo sacarlas).',
          'Pulsa **Guardar contacto y mapa**.',
        ],
      },
      { note: 'Esta pantalla está **dentro del menú WooCommerce**. El otro menú «Warp Rent» (con ícono de auto) es la guía de primeros pasos.', tone: 'info', title: 'Dos menús con el mismo nombre' },
      { p: '**Cómo sacar la latitud y la longitud:**' },
      {
        steps: [
          'Abre **Google Maps** y busca tu local.',
          'Haz **clic derecho** sobre el lugar exacto.',
          'El primer ítem del menú son dos números (ej. `-33.4372, -70.6506`). Haz clic en ellos: se copian.',
          'Pega el **primer número** en «Latitud» y el **segundo** en «Longitud».',
        ],
      },
      { note: 'Sin latitud y longitud válidas el mapa no aparece. Si después de guardar no ves el mapa, revisa que pegaste cada número en su campo.', tone: 'why', title: 'Si no ves el mapa' },
      { pending: 'Captura de «WooCommerce → Warp Rent → Contacto y mapa» con datos ficticios.' },
      { pending: 'Captura del menú de clic derecho de Google Maps sobre un lugar ficticio.' },
      { p: 'Los textos de la página de Contacto se cambian como los de la portada: **Páginas → Contacto → Editar**.' },
    ],
    tips: [
      'El mapa usa Google Maps sin clave de API: no tienes que registrarte en nada.',
      'Si tienes local en tu casa, piensa si quieres mostrar la dirección exacta: el mapa es público.',
    ],
  },
  {
    slug: 'correo-smtp',
    nav: 'Correo (SMTP)',
    title: 'Configura el correo con Gmail',
    minutes: 5,
    important: true,
    lead: 'Es el paso más importante. Sin correo, las reservas y las cuentas de clientes no le avisan a nadie. Toma unos 5 minutos.',
    blocks: [
      { note: 'Usa una cuenta de **Gmail**. Hotmail y Outlook personales **no funcionan**: Microsoft desactivó el acceso que usan los sitios web para enviar correos (error `535 5.7.139`). Lo probamos con contraseña de aplicación y verificación en dos pasos, y Microsoft lo rechaza igual.', tone: 'danger', title: 'Obligatorio: Gmail' },
      { p: 'Mientras el correo no esté listo, tu panel muestra un aviso amarillo: «Warp Rent: los correos (confirmaciones, contratos, avisos) todavía no salen de forma segura». Si lo ves, te falta este paso.' },
      { p: '**Parte 1 — Crea una contraseña de aplicación en Google** (no es tu clave de Gmail):' },
      {
        steps: [
          'Entra a tu cuenta de Google → **Seguridad** y activa la **Verificación en dos pasos** si no la tienes.',
          'En la misma sección, busca **Contraseñas de aplicaciones**.',
          'Crea una nueva (ponle de nombre, por ejemplo, «Mi sitio»). Google te muestra una clave de **16 letras**.',
          'Cópiala en ese momento: Google no la vuelve a mostrar.',
        ],
      },
      { note: 'La contraseña de aplicación solo sirve para enviar correos desde tu sitio. Si algún día la quieres anular, la borras en Google y tu clave de Gmail sigue igual. Nunca pongas tu clave normal de Gmail en un sitio web.', tone: 'why', title: 'Por qué una contraseña de aplicación' },
      { p: '**Parte 2 — Conecta tu sitio** (asistente de 3 pasos):' },
      {
        steps: [
          'Ve a **WooCommerce → Correo (SMTP)** (o pulsa **Configurar el correo en 3 pasos** en el aviso amarillo).',
          '**1 · Tu correo:** elige **Gmail**, marcado como «el más fácil, recomendado». Pulsa **Siguiente**.',
          '**2 · Datos de acceso:** escribe tu dirección de Gmail, pega la contraseña de aplicación de 16 letras y revisa el **Nombre que verá el cliente** (el nombre de tu negocio). Pulsa **Siguiente**.',
          '**3 · Probar:** escribe un correo tuyo y pulsa **Enviar correo de prueba**.',
          'Si ves «✓ Enviado», revisa tu bandeja (y la carpeta de correo no deseado). Debe llegar «Prueba de correo · <tu negocio>».',
        ],
      },
      { pending: 'Capturas del asistente «Correo (SMTP)», pasos 1, 2 y 3, con un Gmail ficticio.' },
      { note: 'Con esto listo, ahora sí: tus categorías y tu primer vehículo.', tone: 'info', title: 'Lo que viene' },
    ],
    tips: [
      'Si te equivocaste de proveedor, vuelve con **← Atrás** hasta el paso 1 y elige otro. Al cambiar de proveedor se borran el correo y la clave: escríbelos de nuevo.',
      'Error «Username and Password not accepted»: la contraseña de aplicación está mal copiada o es de otra cuenta. Crea una nueva y pégala sin espacios.',
      'Los clientes verán tu dirección de Gmail junto al nombre de tu negocio. Para algo más profesional puedes usar un correo con tu dominio (opción «Correo de mi dominio en Hostinger» del asistente); esa opción todavía no la probamos en esta guía.',
      'Contratos Universales y los demás plugins también envían sus correos por esta conexión: no tienes que configurarlos aparte.',
    ],
  },
  {
    slug: 'como-cobrar',
    nav: 'Cómo cobrar',
    title: 'Cómo cobrar',
    minutes: 3,
    lead: 'Decide cómo te pagan tus clientes. Warp Rent deja activo «Pagar al retirar el vehículo»; puedes sumar otros métodos.',
    blocks: [
      {
        steps: [
          'Ve a **WooCommerce → Ajustes → Pagos**.',
          'Comprueba que **Pagar al retirar el vehículo** esté activo. Warp Rent lo activa al instalarse.',
          'Si quieres, activa otros métodos: **Transferencia bancaria directa** o una pasarela de pago en línea compatible con WooCommerce.',
          'Pulsa **Guardar los cambios**.',
        ],
      },
      { note: 'Si no hay ningún método de pago activo, tus clientes ven el error rojo «No hay métodos de pago disponibles» y no pueden reservar. Deja al menos uno activo.', tone: 'danger', title: 'Si te pasa esto' },
      { pending: 'Captura de «WooCommerce → Ajustes → Pagos» con «Pagar al retirar el vehículo» activo.' },
    ],
    tips: [
      'Rifex no cobra ni recibe el dinero de tus arriendos: los pagos van directo a tu cuenta, por el método que elijas.',
      'Si activas una pasarela en línea, haz una reserva de prueba antes de abrir el sitio (paso 15).',
    ],
  },
  {
    slug: 'cuentas-de-clientes',
    nav: 'Cuentas de clientes',
    title: 'Cuentas de clientes',
    minutes: 2,
    lead: 'Tus clientes pueden reservar sin cuenta (como invitados) o crear una para ver sus reservas. Warp Rent ya deja esto activado.',
    blocks: [
      { p: 'Para revisarlo, ve a **WooCommerce → Ajustes → Cuentas y privacidad**. Lo recomendado para un arriendo:' },
      {
        list: [
          '**Pago como invitado:** activado. Así nadie abandona la reserva por tener que registrarse.',
          '**Crear una cuenta durante el pago** y **en la página «Mi cuenta»:** activados.',
          '**Enviar enlace de configuración de contraseña:** activado. El cliente recibe un correo para crear su clave (por eso el correo del paso 9 tiene que funcionar).',
        ],
      },
      { note: 'Si un cliente reserva como invitado y después crea su cuenta con el mismo correo, la reserva suele aparecer en su cuenta (es como funciona WooCommerce). Con un correo distinto no se enlazan.', tone: 'info', title: 'Reservas y cuentas' },
    ],
    tips: [
      'En «Mi cuenta» el cliente ve sus reservas y, si usas Contratos, los datos de su contrato.',
    ],
  },
  {
    slug: 'categorias',
    nav: 'Categorías',
    title: 'Adapta las categorías a tu negocio',
    minutes: 10,
    lead: 'Las categorías agrupan tus vehículos en el catálogo (Camionetas, Jeeps, Vans…). El ejemplo trae algunas: conserva las que te sirven y cambia las demás.',
    blocks: [
      { figure: { src: `${IMG}/categorias-lista.webp`, alt: 'Lista de categorías de productos: Sin categorizar, Autos, Camionetas y Vans', caption: 'Productos → Categorías, recién instalado: Autos, Camionetas, Vans y «Sin categorizar».', width: 782, height: 427 } },
      {
        steps: [
          'Ve a **Productos → Categorías** (en el menú lateral, fuera de WooCommerce).',
          'A la izquierda, en «Añadir nueva categoría», escribe solo el **Nombre** (ej. Jeeps).',
          'Baja hasta el botón azul **Añadir nueva categoría** y púlsalo. La nueva aparece a la derecha. Repite por cada una.',
          'Mueve los vehículos de ejemplo a sus categorías nuevas: **Productos → Todos los productos** → entra al vehículo → marca la categoría (columna derecha) → **Actualizar**.',
          'Recién al final, borra las categorías que no usas: pasa el mouse sobre su nombre → **Borrar**.',
        ],
      },
      { note: 'Si borras una categoría antes de mover sus vehículos, esos vehículos pasan a «Sin categorizar» y quedan mal ordenados en tu catálogo.', tone: 'warning', title: 'Ojo con el orden' },
      { note: 'Solo escribe el nombre (y, si quieres, la imagen). Los demás campos los completa WordPress y no cambian lo que ven tus clientes: el **Slug** es la dirección web de la categoría y se crea solo; **Categoría superior** sirve para subcategorías (si eliges una por error, tu categoría queda escondida dentro de otra); la **Descripción** no se muestra en el catálogo.', tone: 'why', title: 'Por qué dejar los otros campos como están' },
      { p: '**Ponle una imagen a cada categoría:** pasa el mouse sobre la categoría → **Editar** → **Miniatura** → **Subir/Añadir imagen** → **Actualizar**.' },
      { p: '¿No tienes fotos? Pídeselas a una IA de imágenes (ChatGPT u otra). Pega primero este texto y luego pide una imagen por vez (ej. «Imagen 1: un jeep 4x4 rojo en un camino de tierra de montaña»):' },
      { code: CATEGORY_PROMPT },
      { figure: { src: `${IMG}/catalogo-fotos-ia.webp`, alt: 'Catálogo con cuatro vehículos y fotos generadas con IA, todas con el mismo estilo', caption: 'Fotos generadas con IA usando ese texto: todas con el mismo estilo y fondo, sin marcas ni patentes.', width: 1177, height: 535 } },
    ],
    tips: [
      '**No borres «Sin categorizar»:** la usan los extras (GPS, silla de bebé).',
      'Una categoría aparece en tu catálogo cuando tiene al menos un vehículo. Las vacías no se muestran: no pasa nada si las creas antes.',
      '«Oficinas» (en el mismo menú Productos) son los lugares de retiro y devolución, no categorías. «Marcas» y «Etiquetas» no hacen falta.',
      'Revisa la ortografía de los nombres: se ven tal cual en el catálogo. Para corregir, usa **Edición rápida** (mouse sobre el nombre).',
      'Revisa las imágenes de IA antes de subirlas (ruedas deformadas, letras inventadas). También sirven bancos de fotos gratuitos como Unsplash o Pexels.',
    ],
  },
  {
    slug: 'crear-un-vehiculo',
    nav: 'Crear un vehículo',
    title: 'Crea un vehículo',
    minutes: 10,
    lead: 'Cada vehículo (o modelo) es un producto. Los pasos siguen la pantalla de arriba hacia abajo.',
    blocks: [
      { p: '**Antes de empezar:** crea su categoría (paso 12) y ten a mano su foto.' },
      {
        steps: [
          'Ve a **Productos → Añadir nuevo producto**.',
          '**Título:** el modelo del vehículo (ej. «Jeep 4x4 Rojo», «Van de pasajeros 12 plazas»), no solo la categoría ni una palabra suelta. Se ve tal cual en el catálogo.',
          '**Descripción del producto** (el editor grande): unas líneas sobre el vehículo. Déjalo en la pestaña **Visual**.',
          'Cuadro **«Arriendo (Warp Rent)»**: marca **«Es un vehículo de arriendo»** y llena los datos (ver la tabla de abajo).',
          '**Datos del producto:** deja «Producto simple» y en la pestaña **General** escribe el **Precio normal** con **el mismo valor** que la tarifa por día.',
          '**Descripción corta del producto:** una frase; se muestra junto al precio en la ficha.',
          'Columna derecha: **Imagen del producto** (la foto de la tarjeta) y, si quieres, **Galería del producto**.',
          'Columna derecha: marca **una categoría** y, si tienes varias, las **Oficinas** donde está disponible.',
          'Pulsa **Publicar** y abre tu **Catálogo** para ver cómo quedó.',
        ],
      },
      { figure: { src: `${IMG}/anadir-producto-ia-hostinger.webp`, alt: 'Pantalla Añadir producto con el cuadro Crear productos con IA de Hostinger', caption: 'Ignora el cuadro «Crear productos con IA»: es de Hostinger, no de Warp Rent, y no es la descripción.', width: 923, height: 383 } },
      { note: 'Sin la casilla **«Es un vehículo de arriendo»** el vehículo no aparece en tu catálogo. Si algo no sale, revisa esto primero.', tone: 'danger', title: 'La casilla clave' },
      {
        table: {
          head: ['Campo del cuadro «Arriendo (Warp Rent)»', 'Qué escribir'],
          rows: [
            ['Tarifa por día', 'Solo el número, sin puntos ni signo (ej. `60000`).'],
            ['Unidades de este modelo', 'Cuántos vehículos iguales tienes (ej. `1`).'],
            ['Mínimo / Máximo de días', 'Ej. `1` y `0`. El `0` en máximo significa sin límite.'],
            ['Asientos, Maletas, Puertas, Transmisión, Aire acondicionado', 'Lo que corresponda (aire: `1` = sí). Si no aplica (ej. puertas en una moto), déjalo vacío.'],
            ['Detalle corto 1 y 2', 'Las dos líneas pequeñas bajo el precio en la tarjeta (ej. «4 asientos · 4x4» y «Manual · A/C»). Máximo 40 caracteres cada una.'],
            ['Descuento por varios días (opcional)', 'Para cobrar menos por día a quien arrienda más tiempo. Ver abajo.'],
            ['Patentes de este modelo (opcional)', 'Solo si usas Contratos: una patente por línea. Si no, vacío y usa «Unidades».'],
            ['Es un extra', 'No la marques en vehículos: es para accesorios como GPS o silla de bebé.'],
          ],
        },
      },
      { note: '**Descuento por varios días:** una línea por regla, `desde cuántos días:nuevo precio por día`. Ejemplo con un jeep a $60.000: `7:55000` = desde 7 días, cada día cuesta $55.000; `30:48000` = desde 30 días, $48.000. Si no quieres descuentos, déjalo vacío: todos pagan la tarifa normal.', tone: 'info', title: 'Descuentos' },
      { note: 'Los textos grises de los campos (`7:50000`, `ABCD12`) son ejemplos de ayuda: **no están escritos**. No hace falta borrarlos.', tone: 'warning', title: 'Texto gris' },
      { note: 'Verás «Borrador guardado…»: es normal, WordPress guarda solo. Tu vehículo **no es público hasta que pulses Publicar**.', tone: 'info', title: 'Borrador guardado' },
      { p: '**Ficha de ejemplo ya completada:**' },
      {
        table: {
          head: ['Dato', 'Valor'],
          rows: [
            ['Título', 'Jeep 4x4 Rojo'],
            ['Tarifa por día', '60000'],
            ['Unidades', '1'],
            ['Mínimo / máximo de días', '1 / 0'],
            ['Asientos · puertas · transmisión', '4 · 2 · Manual'],
            ['Detalle corto 1 y 2', '4 asientos · 4x4 / Manual · A/C'],
            ['Precio normal', '60000'],
            ['Categoría', 'Jeeps'],
          ],
        },
      },
    ],
    tips: [
      'Si no ves tu categoría nueva en la columna derecha, haz clic en **«Todas las categorías»**: la pestaña «Más utilizadas» solo muestra las que ya tienen vehículos.',
      'Crea tus oficinas primero en **Productos → Oficinas**. Si escribes a mano un nombre distinto (aunque sea una letra), WordPress crea una oficina nueva y queda duplicada.',
      'Usa fotos horizontales del mismo tamaño para que las tarjetas se vean parejas.',
      'No hace falta tocar las pestañas Inventario, Envío, Atributos ni Avanzado: el vehículo se retira en la oficina, no se despacha.',
      '**Vehículos de ejemplo:** bórralos (**Productos → Todos los productos** → márcalos → **Acciones en lote → Mover a la papelera**) o edítalos para convertirlos en los tuyos, revisando **todos** sus campos. Si solo los cambias de categoría, conservan su nombre «(ejemplo)».',
    ],
  },
  {
    slug: 'pagina-nosotros',
    nav: 'Página Nosotros',
    title: 'Página Nosotros',
    minutes: 10,
    lead: 'La página Nosotros se arma desde un solo lugar, con vista previa en vivo. Las secciones que dejes vacías no se muestran.',
    blocks: [
      {
        steps: [
          'Ve a **Apariencia → Personalizar → Nosotros (página)**.',
          '**Bienvenida:** título, texto y una foto de tu negocio o tu equipo.',
          '**Valores:** hasta 6, cada uno con título y una frase. Salen numerados.',
          '**Equipo** (opcional): hasta 4 personas con nombre, cargo y foto.',
          '**Aliados** (opcional): hasta 6 logos de marcas o empresas con las que trabajas.',
          'Pulsa **Publicar**.',
        ],
      },
      { note: 'Si no tienes fotos del equipo o logos de aliados, deja esas secciones vacías: no aparecen, y la página se ve completa igual.', tone: 'why', title: 'Por qué puedes dejar secciones vacías' },
      { pending: 'Captura de «Personalizar → Nosotros (página)» y de la página publicada de AndesRent.' },
    ],
    tips: [
      'Si escribes un texto largo en la página Nosotros con el editor normal (**Páginas → Nosotros**), aparece al final, debajo de las secciones.',
      'Usa fotos propias o con permiso de uso: es tu cara ante los clientes.',
    ],
  },
  {
    slug: 'probar-una-reserva',
    nav: 'Probar una reserva',
    title: 'Prueba una reserva',
    minutes: 10,
    lead: 'Antes de abrir el sitio, haz una reserva como si fueras un cliente. Así compruebas el catálogo, el pago y los correos.',
    blocks: [
      { p: 'Tus clientes pueden reservar de dos formas:' },
      {
        list: [
          '**Desde el catálogo:** eligen un vehículo → **Reservar este vehículo** → fechas.',
          '**Desde Reservar** (`/reservar/`): eligen oficina y fechas → **Buscar** → ven qué hay disponible.',
        ],
      },
      { p: '**La prueba:**' },
      {
        steps: [
          'Abre tu sitio en una ventana de incógnito (así lo ves como un visitante).',
          'Reserva un vehículo con fechas reales, como invitado, con un correo tuyo.',
          'Elige **Pagar al retirar el vehículo** y finaliza.',
          'Revisa tu correo: debe llegar «¡Hemos recibido tu reserva en <tu negocio>!».',
          'Revisa el correo del sitio: debe llegar el aviso «Nueva reserva n.º …» con el enlace al pedido.',
          'En el panel, la reserva aparece en **WooCommerce → Pedidos**.',
          'Si usas Contratos: en **Contratos → Reservas** aparece un **contrato borrador** con los datos del cliente.',
        ],
      },
      { pending: 'Capturas del catálogo, de /reservar/ y del correo de confirmación con datos ficticios.' },
    ],
    tips: [
      'Si en la ventana de incógnito ves «Tenemos grandes proyectos por anunciar», la tienda sigue en **Próximamente**: cámbiala a **En vivo** en **WooCommerce → Ajustes → Visibilidad del sitio** (paso 2).',
      'Si al finalizar aparece «No hay métodos de pago disponibles», vuelve al paso 10.',
      'Si no llegan los correos, revisa la carpeta de correo no deseado y vuelve al paso 9.',
      'El contrato borrador queda «Sin folio (borrador)» hasta que lo emites. La patente queda vacía: la asignas tú al emitir.',
      'Cuando termines, cancela o borra la reserva de prueba en **WooCommerce → Pedidos** para que no se cuente como real.',
    ],
  },
  {
    slug: 'licencia-y-contratos',
    nav: 'Licencia y Contratos',
    title: 'Licencia y Contratos',
    minutes: 5,
    lead: 'El tema Warp Rent y Warp Rent Core son gratis, para Vehículos y Maquinaria: no necesitan licencia. Lo único que se paga es Contratos Universales, si lo quieres: US$12,90 al año por módulo y sitio, desde tu propio WordPress.',
    blocks: [
      { note: 'Desde el core 0.2.15 no hay licencia de Warp Rent: el sitio recibe reservas y actualizaciones sin pagar. Si ves el aviso de licencia, actualiza el tema y el core a la versión de esta guía.', tone: 'info', title: 'Tema y core sin licencia' },
      { p: '**Contratos Universales** (opcional, de pago):' },
      {
        steps: [
          'Ve a **Contratos Universales → Módulos** e instala **Arriendo de vehículos**.',
          'Pulsa **Activar suscripción** y paga con PayPal.',
          'Pulsa **Actualizar estado**. Ya puedes emitir contratos desde **Contratos → Reservas**.',
        ],
      },
      { note: 'Sin la suscripción de Contratos, las reservas igual crean su **contrato borrador** y puedes consultar y descargar los que ya tienes. Lo que no puedes es **emitir** contratos nuevos (folio y firma): el módulo muestra «Vencida: solo consulta».', tone: 'info', title: 'Qué funciona sin suscripción' },
      { links: [{ label: 'Guía completa de Contratos Universales', href: '/documentacion/contratos-universales' }, { label: 'Precio y condiciones', href: '/warp-rent#precio' }] },
    ],
    tips: [
      'Rifex no cobra en rifex.pro: todas las compras se hacen desde tu panel de WordPress.',
      'La licencia de Contratos sirve para un solo sitio. Si tienes dos sitios, necesitas dos licencias.',
      CONTRATOS_MODULOS.alaVenta ? 'Contratos tiene dos módulos a la venta: **Arriendo de vehículos** y **Arriendo de maquinaria**. Cada uno tiene su propia licencia de US$12,90 al año por módulo y sitio.' : 'Contratos tiene hoy un módulo a la venta: **Arriendo de vehículos**, con licencia de US$12,90 al año por módulo y sitio. **Arriendo de maquinaria** llega pronto, con su propia licencia.',
    ],
  },
  {
    slug: 'asistente-de-ia',
    nav: 'Asistente de IA',
    title: 'Asistente de IA (opcional)',
    minutes: 2,
    lead: 'Un chat para tu sitio que responde a tus visitantes con la información de tus páginas y tu catálogo. Se instala aparte y se paga con saldo prepago.',
    blocks: [
      { p: 'Warp Rent no trae el asistente incorporado. Si lo quieres, sigue su guía oficial: descarga, conexión, qué puede consultar, saldo y activación del chat.' },
      { links: [{ label: 'Guía del Asistente de IA', href: '/documentacion/asistente-ia' }] },
      { list: [
        '**Guía (gratis):** responde las preguntas frecuentes de tus visitantes sin costo, desde la caché de Warp.',
        '**Chat de IA (de pago):** para conversar con inteligencia artificial, carga saldo prepago; pagas solo lo que se usa. Sin saldo, el chat de IA no responde.',
        '**Contratos Universales (aparte, de pago):** el asistente funciona en cualquier sitio; si además tienes Contratos Universales, el asistente puede consultar esa información, según los permisos que autorices.',
      ] },
      { note: 'El asistente **no** consulta tu calendario de reservas: no puede decir si un vehículo está libre en unas fechas. Para eso deriva al visitante a tu catálogo o a la página Reservar.', tone: 'info', title: 'Lo que no hace' },
    ],
    tips: [
      'Instálalo cuando tu sitio ya tenga sus textos y vehículos reales: el asistente responde con lo que encuentra en tu sitio.',
    ],
  },
  {
    slug: 'preguntas-frecuentes',
    nav: 'Cosas a tener en cuenta',
    title: 'Cosas a tener en cuenta y preguntas frecuentes',
    minutes: 5,
    lead: 'Problemas reales que aparecieron al instalar un sitio desde cero, y cómo resolverlos.',
    blocks: [
      {
        faq: [
          ['Al reservar aparece «No hay métodos de pago disponibles».', 'No hay ningún método de pago activo. Ve a **WooCommerce → Ajustes → Pagos** y activa al menos uno, por ejemplo «Pagar al retirar el vehículo» (paso 10).'],
          ['El correo de prueba falla con el error `535 5.7.139`.', 'Estás usando Hotmail u Outlook. Microsoft bloquea este tipo de acceso en cuentas personales. Usa Gmail (paso 9).'],
          ['El correo falla con «Username and Password not accepted».', 'La contraseña de aplicación de Gmail está mal copiada, es de otra cuenta, o cambiaste de proveedor sin volver a escribir el correo y la clave. Crea una nueva y pégala sin espacios.'],
          ['Creé una categoría y no aparece en el catálogo.', 'Una categoría aparece cuando tiene al menos un vehículo. Crea un vehículo en ella (paso 13).'],
          ['No veo mi categoría al crear un vehículo.', 'En la caja de categorías, haz clic en «Todas las categorías». «Más utilizadas» solo muestra las que ya tienen vehículos.'],
          ['Mi vehículo no aparece en el catálogo.', 'Revisa que esté **publicado** (no en borrador) y que tenga marcada la casilla «Es un vehículo de arriendo».'],
          ['Siguen apareciendo vehículos «(ejemplo)».', 'Son del contenido de ejemplo. Bórralos o edítalos (paso 13).'],
          ['Las páginas Requisitos y Términos dicen «Contenido de ejemplo».', 'Es un texto de partida. Reemplázalo por tus condiciones reales, revisadas por un profesional del derecho: son las reglas que aceptan tus clientes.'],
          ['Cambié el ícono y no se ve.', 'El navegador lo guarda. Recarga con Ctrl + F5 o ábrelo en una ventana de incógnito.'],
          ['WordPress escribe «4×4» en vez de «4x4».', 'WordPress cambia la «x» entre números por el signo «×» en algunos lugares. Es solo visual.'],
          ['¿Rifex cobra una comisión por mis reservas?', 'No. El tema y el core son gratis y, si usas Contratos, pagas solo su licencia anual. El dinero de tus arriendos va directo a ti por el método de pago que elijas.'],
        ],
      },
    ],
    tips: [
      '¿Algo no coincide con lo que ves en pantalla? Escríbenos desde la página de contacto. No envíes contraseñas, claves ni datos bancarios.',
    ],
  },
]);

export function warpRentStepPath(slug) {
  const first = WARP_RENT_STEPS[0].slug;
  return !slug || slug === first ? WARP_RENT_GUIDE_BASE : `${WARP_RENT_GUIDE_BASE}/${slug}`;
}

export function findWarpRentStep(slug) {
  const i = WARP_RENT_STEPS.findIndex((s) => s.slug === slug);
  if (i < 0) return null;
  return {
    step: WARP_RENT_STEPS[i],
    number: i + 1,
    total: WARP_RENT_STEPS.length,
    prev: WARP_RENT_STEPS[i - 1] || null,
    next: WARP_RENT_STEPS[i + 1] || null,
  };
}

// Partes de un texto con **negrita** y `código` (para pintar sin HTML crudo).
export function inlineParts(text) {
  const out = [];
  const re = /\*\*(.+?)\*\*|`([^`]+)`/g;
  let last = 0;
  let m;
  while ((m = re.exec(String(text)))) {
    if (m.index > last) out.push({ t: 'text', v: text.slice(last, m.index) });
    out.push(m[1] !== undefined ? { t: 'strong', v: m[1] } : { t: 'code', v: m[2] });
    last = re.lastIndex;
  }
  if (last < String(text).length) out.push({ t: 'text', v: String(text).slice(last) });
  return out;
}
