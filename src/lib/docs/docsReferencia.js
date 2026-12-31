// src/lib/docs/docsReferencia.js
// Documentación de referencia de Warp Rent y Contratos Universales (2026-12-29).
// Fuente: armado y prueba real de un sitio de demostración de Maquinaria (marca ficticia «ProMaq Rental»)
// entregados por Notebook en DOC_WARP_RENT_2026-12-29, contrastados con el código de las versiones vigentes:
// tema Warp Rent 0.2.17, Warp Rent Core 0.2.19, Contratos Universales 0.9.2 y Asistente de IA 1.18.8.
// Reglas: solo lo probado o leído en el código; lo que no está probado se dice; nada de funciones futuras
// como disponibles (el «paquete de sitio» por ZIP NO existe); sin datos reales, claves ni documentos internos.
// Mismo formato de bloques que docsContent.js. Import relativo y sin JSX.
import { CONTRATOS_MODULOS } from '../contratosModulos.js';

export const REFERENCE_VERSIONS = Object.freeze({ theme: '0.2.17', core: '0.2.19', contracts: '0.9.2', assistant: '1.18.8' });
export const PROMPTS_DOWNLOAD = Object.freeze({
  href: '/descargas/rifex-hazlo-con-tu-ia.txt',
  fileName: 'rifex-hazlo-con-tu-ia.txt',
});

const GUIDE = '/documentacion/warp-rent';
const V = REFERENCE_VERSIONS;

export const REFERENCE_PAGES = Object.freeze([
  {
    slug: 'maquinaria',
    group: 'Referencia',
    navTitle: 'Warp Rent para Maquinaria',
    title: 'Warp Rent para Maquinaria',
    description: 'Configura Warp Rent para arrendar maquinaria: rubro, cobro por hora, día o jornada, códigos de cada equipo, reservas, disponibilidad, contratos, entrega y devolución.',
    lead: `Cómo se arma un sitio de arriendo de maquinaria con Warp Rent (tema ${V.theme} y core ${V.core}, gratis) y, si lo necesitas, Contratos Universales ${V.contracts}. Todo lo de esta página se probó en un sitio de demostración con datos ficticios.`,
    sections: [
      {
        id: 'rubro',
        title: '1. Elegir el rubro Maquinaria',
        blocks: [
          { steps: [
            'Instala y activa WooCommerce, el tema Warp Rent y Warp Rent Core (guía «Warp Rent desde cero», pasos 2 y 3).',
            'Activa el tema en Apariencia › Temas. Si no lo activas, el sitio se ve con el tema por omisión de WordPress.',
            'En el menú «Warp Rent», elige el rubro «Maquinaria» y pulsa el botón para aplicar el perfil.',
            'Crea las páginas básicas que ofrece la pantalla (Reservar, Nosotros, Contacto).',
          ] },
          { note: 'El perfil Maquinaria es gratis: no necesita licencia. La licencia solo aplica a Contratos Universales.', tone: 'info' },
          { links: [{ label: 'Guía «Warp Rent desde cero»', href: GUIDE }] },
        ],
      },
      {
        id: 'cobro',
        title: '2. Cómo se cobra cada equipo',
        blocks: [
          { p: 'Con el perfil Maquinaria la unidad de cobro por omisión es la hora. Cada producto puede usar otra modalidad:' },
          { defs: [
            ['Por hora', 'Ejemplo probado: 4 horas a $95 = $380.'],
            ['Por día', 'Se cobra por día de arriendo.'],
            ['Por jornada', 'Un bloque de horas que tú defines (por ejemplo, 8 horas = 1 jornada).'],
            ['Fijo', 'Un monto por una duración fija en minutos.'],
          ] },
          { p: 'En la ficha del producto se muestran los campos técnicos del rubro: marca, modelo, año, potencia, capacidad de trabajo y operador incluido (sí/no).' },
          { note: 'La moneda no se define en el producto: se configura en WooCommerce › Ajustes › General. Revísala antes de cargar tarifas.', tone: 'warning' },
        ],
      },
      {
        id: 'codigos',
        title: '3. Un código por cada equipo',
        blocks: [
          { p: 'Cada máquina física tiene su propio identificador (N.º de serie o código interno). Si tienes dos excavadoras iguales, el producto tiene 2 unidades y dos códigos, por ejemplo EXC-001 y EXC-002.' },
          { list: [
            'En el producto, escribe un código por línea en «N.º de serie de cada máquina». Las unidades disponibles son tantas como líneas.',
            'Usa siempre el mismo código en la tienda y en Contratos: es la clave con que cada reserva encuentra su equipo.',
            'Los guiones se conservan: EXC-001 y EXC001 no son lo mismo.',
          ] },
        ],
      },
      {
        id: 'reservas',
        title: '4. Reservas y disponibilidad',
        blocks: [
          { list: [
            'Un equipo reservado se bloquea solo en las fechas y horas reservadas; en otras fechas sigue disponible.',
            'Una máquina con 2 unidades acepta 2 reservas en el mismo horario. La tercera ve «No disponible en esas fechas».',
            'Las reservas llegan como pedidos de WooCommerce. Con Contratos Universales también aparecen en Contratos › Reservas.',
          ] },
          { note: 'Las fechas y horas se muestran en la zona horaria de WordPress (Ajustes › Generales). Configúrala antes de recibir reservas: si la cambias después, las reservas que ya existen se verán corridas.', tone: 'warning' },
          { p: 'Probado como administrador con «Pagar al retirar». No probado en la demostración: pagos en línea y vista en celular.' },
        ],
      },
      {
        id: 'contratos-e-inventario',
        title: '5. Contratos e inventario de equipos',
        blocks: [
          { note: `Módulo «Arriendo de maquinaria» de Contratos Universales: ${CONTRATOS_MODULOS.maquinariaEstado}`, tone: 'info' },
          { steps: [
            'En Contratos Universales › Módulos, elige «Arriendo de maquinaria» y pulsa «Instalar módulo».',
            'Abre «Maquinaria» (página /contratos/maquinaria de tu sitio). Pulsa «Sincronizar equipos ahora»: el plugin crea un equipo por cada código de tus productos, guiones incluidos. También se sincroniza solo al cambiar un producto y una vez al día.',
            'En cada equipo completa estado, horómetro y mantención. La sincronización nunca cambia esos datos.',
            'En Contratos › Reservas, abre la reserva y crea el contrato: los datos del cliente y del arriendo vienen cargados y el equipo reservado queda asignado; puedes cambiarlo antes de firmar.',
          ] },
          { p: 'Mientras falte asignar equipos, el borrador muestra «Faltan N unidad(es) por asignar de …». Esa nota se quita sola cuando los equipos cuadran con la reserva.' },
          { defs: [
            ['Total de la reserva', 'Lo que suma el pedido de la tienda.'],
            ['Pagado en la tienda', 'Lo que el pedido ya recibió. Si el pedido no está pagado dice «Pendiente de pago».'],
            ['Saldo por pagar', 'Total − pagado − abono. La garantía va aparte.'],
          ] },
        ],
      },
      {
        id: 'entrega-y-devolucion',
        title: '6. Entrega y devolución',
        blocks: [
          { steps: [
            'Con el contrato firmado, en «Entrega y devolución de equipos» pulsa «Registrar entrega»: fecha y hora, horómetro de salida, combustible, accesorios y notas.',
            'Al volver el equipo, pulsa «Registrar devolución»: horómetro de llegada (no puede ser menor que el de salida), combustible, accesorios, estado y notas.',
            'El contrato muestra las horas de uso y la ficha del equipo queda con el horómetro nuevo.',
          ] },
          { note: 'Un contrato firmado no se modifica. Para corregirlo, usa «Corregir: preparar nueva versión»: la versión anterior queda como «Sustituido por otra versión» con su historial y su PDF intactos.', tone: 'danger' },
        ],
      },
    ],
  },
  {
    slug: 'imagenes-y-fotos',
    group: 'Referencia',
    navTitle: 'Identidad visual e imágenes',
    title: 'Identidad visual, medidas de imágenes y fotografías',
    description: 'Medidas y pesos recomendados para el logo, el ícono, la portada y las fotos de categorías y productos de un sitio Warp Rent.',
    lead: 'Imágenes livianas y con la medida correcta hacen que tu sitio cargue rápido y se vea completo. Estas medidas se probaron con el tema Warp Rent.',
    sections: [
      {
        id: 'medidas',
        title: 'Medidas y pesos',
        blocks: [
          { defs: [
            ['Logo', 'PNG con fondo transparente y letras claras (la cabecera es oscura). Recomendado 791 × 175 px. El tema lo muestra con hasta 80 px de alto y ajusta el ancho.'],
            ['Ícono del sitio', '512 × 512 px, cuadrado.'],
            ['Portada (imagen de fondo)', 'Desde 1920 × 800 px, JPG, menos de 400 KB. Lo importante al centro: en el celular se recorta.'],
            ['Fotos de categoría', '1200 × 900 px (4:3), menos de 150 KB.'],
            ['Fotos de producto', '1600 × 1000 px (16:10), menos de 250 KB.'],
          ] },
          { note: 'Una portada de 2,5 MB hace lento el sitio, sobre todo en el celular. Guarda las fotos como JPG de calidad media: un PNG de una foto casi nunca baja de 400 KB.', tone: 'warning' },
        ],
      },
      {
        id: 'logo',
        title: 'Subir el logo sin cortarlo',
        blocks: [
          { p: 'Al subir el logo, WordPress puede mostrar «Recortar la imagen» con un recuadro punteado. Lo que queda fuera del recuadro se corta.' },
          { list: [
            'Arrastra las esquinas o los bordes del recuadro hasta que encierre todo el logo.',
            'Si el logo ya tiene la forma correcta, pulsa «Omitir recorte».',
            'Después de publicar, mira la cabecera del sitio y confirma que el logo se ve entero.',
          ] },
        ],
      },
      {
        id: 'fotos',
        title: 'Fotografías de categorías y productos',
        blocks: [
          { list: [
            'Nombra cada archivo así: «cat-nombre-de-la-categoria.jpg» y «prod-nombre-del-producto.jpg», en minúsculas, sin tildes ni espacios (con guiones).',
            'Súbelas en bloque en Medios › Añadir nuevo y asígnalas: imagen destacada en cada producto y miniatura en cada categoría.',
            'Las tarjetas del catálogo recortan la foto a su formato. Deja aire arriba y abajo: una máquina muy alta puede verse cortada.',
            'Si muestras equipos reales, usa fotos reales. Una imagen generada por IA es solo ilustrativa y puede confundir a tus clientes.',
          ] },
          { p: 'Para revisar el peso en Windows: clic derecho sobre el archivo › Propiedades › «Tamaño». Si pesa más de lo indicado, comprímelo con una herramienta gratuita antes de subirlo.' },
        ],
      },
    ],
  },
  {
    slug: 'importar-csv',
    group: 'Referencia',
    navTitle: 'Importar productos (CSV)',
    title: 'Importar categorías y productos con CSV',
    description: 'Carga muchos productos de una vez con el importador CSV de Warp Rent Core: columnas, reglas y qué no hace.',
    lead: `El importador de Warp Rent Core ${V.core} crea categorías y productos desde una planilla CSV. En la prueba se cargaron 8 productos y 4 categorías en una sola importación.`,
    sections: [
      {
        id: 'pasos',
        title: 'Pasos',
        blocks: [
          { steps: [
            'Elige primero el rubro en el menú «Warp Rent»: las columnas de la plantilla cambian según el rubro.',
            'Ve a Warp Rent › Importar artículos y descarga la plantilla.',
            'Completa la planilla y guárdala como CSV en UTF-8. El separador puede ser punto y coma (;) o coma (,): se detecta solo.',
            'Sube el archivo. Al terminar verás cuántos artículos se crearon y cuántos se actualizaron.',
          ] },
        ],
      },
      {
        id: 'columnas',
        title: 'Columnas (rubro Maquinaria)',
        blocks: [
          { defs: [
            ['Nombre', 'Nombre del producto.'],
            ['Tarifa por unidad de cobro', 'Número sin símbolo de moneda.'],
            ['Unidades', 'Cantidad de equipos iguales. Debe coincidir con la cantidad de números de serie.'],
            ['Mínimo y máximo de unidades', 'Opcionales.'],
            ['N.º de serie', 'Uno por equipo, separados por «|» o uno por línea. Cada uno es una unidad.'],
            ['Modalidad de cobro', 'día, hora, jornada o fijo.'],
            ['Horas por jornada y Duración fija (minutos)', 'Solo si usas jornada o fijo.'],
            ['Campos del rubro', 'Marca, modelo, año, potencia, capacidad y operador incluido, cada uno con su columna «mostrar (sí/no)».'],
            ['Descripción y Categoría', 'Las categorías que no existen se crean solas.'],
          ] },
          { p: 'En el rubro Vehículos la plantilla usa «Tarifa por día», «Mínimo de días», «Máximo de días» y «Patente». Descarga siempre la plantilla del rubro activo.' },
        ],
      },
      {
        id: 'reglas',
        title: 'Qué hace y qué no hace',
        blocks: [
          { list: [
            'Crea las categorías que no existen y los productos.',
            'Al actualizar, una celda vacía no borra un dato que ya existe.',
            'No importa imágenes: se suben aparte (ver «Identidad visual e imágenes»).',
            'La moneda no va en el CSV: se configura en WooCommerce.',
          ] },
          { note: 'Volver a importar el mismo archivo para actualizar productos no se probó en la demostración. Antes de hacerlo en tu sitio, haz un respaldo.', tone: 'warning' },
        ],
      },
    ],
  },
  {
    slug: 'licencias',
    group: 'Referencia',
    navTitle: 'Licencias',
    title: 'Licencias: qué es gratis y qué se paga',
    description: 'Qué productos de Rifex son gratis, cómo funciona la licencia de Contratos Universales por módulo y sitio, renovación, vencimiento y garantía.',
    lead: 'El tema Warp Rent, Warp Rent Core y el plugin del Asistente de IA son gratis. Lo único que tiene licencia es Contratos Universales.',
    sections: [
      {
        id: 'resumen',
        title: 'Resumen',
        blocks: [
          { defs: [
            ['Tema Warp Rent y Warp Rent Core', 'Gratis, sin licencia, para Vehículos y Maquinaria.'],
            ['Contratos Universales', 'US$12,90 al año por módulo y por sitio (US$10 + IVA 19 % + comisión de pago ≈US$1). Sin prueba gratis, con garantía de devolución de 14 días.'],
            ['Asistente de IA', 'Plugin gratis. Las respuestas del modelo se pagan con saldo prepago en USD; el modo guía no gasta saldo.'],
          ] },
        ],
      },
      {
        id: 'contratos',
        title: 'Licencia de Contratos Universales',
        blocks: [
          { list: [
            `Módulos a la venta: ${CONTRATOS_MODULOS.nombres}. Cada módulo tiene su propia licencia, con su pago y su vencimiento.`,
            'Un sitio trabaja con un rubro a la vez.',
            'Se compra con PayPal desde el panel de WordPress, en Ajustes › Licencias Warp. Rifex.pro no cobra ni procesa pagos.',
            'El precio lo fija el servicio de licencias, nunca el navegador.',
            'Renovar antes del vencimiento suma 12 meses desde el vencimiento; si ya venció, 12 meses desde el pago. Un pago repetido no se cuenta dos veces.',
          ] },
          { note: 'Si la licencia vence, el sitio sigue funcionando y los contratos que ya tienes quedan para consulta y descarga. Para emitir contratos nuevos hay que renovarla.', tone: 'info' },
          { links: [{ label: 'Ver Contratos Universales', href: '/contratos' }, { label: 'Política de reembolsos', href: '/reembolsos' }] },
        ],
      },
    ],
  },
  {
    slug: 'solucion-de-problemas',
    group: 'Referencia',
    navTitle: 'Solución de problemas',
    title: 'Solución de problemas y preguntas frecuentes',
    description: 'Respuestas a los problemas más comunes al armar un sitio Warp Rent: tienda oculta, diseño equivocado, textos de ejemplo, logo cortado, mapa en blanco, correos y contratos.',
    lead: 'Los problemas que aparecieron al armar sitios reales, con su causa y cómo resolverlos.',
    sections: [
      {
        id: 'sitio',
        title: 'El sitio',
        blocks: [
          { defs: [
            ['Mis clientes ven «Tenemos grandes proyectos por anunciar»', 'La tienda está en modo «Próximamente» y solo la ve el administrador. Enciéndela en WooCommerce › Ajustes › Visibilidad del sitio y compruébalo en una ventana privada. Encenderla equivale a publicar: hazlo al terminar.'],
            ['El sitio se ve con otro diseño', 'Falta activar el tema Warp Rent en Apariencia › Temas.'],
            ['Escribí en un campo y no cambia, o veo texto gris', 'El texto gris es un ejemplo, no un valor guardado. Escribe el tuyo y pulsa «Publicar».'],
            ['Aparecen corchetes como [ZONA] en el sitio', 'Es un dato de ejemplo sin reemplazar. Búscalo y escribe el tuyo.'],
            ['La página Nosotros habla de vehículos y arriendo maquinaria', 'Es un texto por omisión del tema. Reescríbelo con tus datos.'],
            ['El logo se ve cortado', 'Súbelo de nuevo y, al recortar, estira el recuadro o pulsa «Omitir recorte».'],
            ['La portada carga lento', 'La imagen pesa demasiado. Déjala en menos de 400 KB (JPG, desde 1920 × 800).'],
            ['El mapa sale en blanco', 'El mapa usa latitud y longitud, no la dirección. Revisa las coordenadas y prueba en otro navegador o en una ventana privada: un bloqueador de contenido puede ocultarlo.'],
          ] },
        ],
      },
      {
        id: 'reservas-y-correos',
        title: 'Reservas y correos',
        blocks: [
          { defs: [
            ['No llegan los correos de confirmación', 'Falta configurar el correo (SMTP). Es obligatorio antes de publicar: ver el paso 9 de la guía.'],
            ['«No disponible en esas fechas»', 'Todas las unidades de ese producto ya están reservadas en ese horario.'],
            ['Las horas de las reservas aparecen corridas', 'Se cambió la zona horaria de WordPress después de crear las reservas. Configúrala al comienzo.'],
            ['«No hay métodos de pago disponibles»', 'Activa al menos un medio de pago en WooCommerce (paso 10 de la guía).'],
          ] },
        ],
      },
      {
        id: 'contratos',
        title: 'Contratos Universales',
        blocks: [
          { defs: [
            ['Una reserva no encuentra su equipo', 'El código del producto y el del equipo deben ser iguales, guiones incluidos. En Maquinaria, pulsa «Sincronizar equipos ahora».'],
            ['El borrador dice «Faltan N unidad(es) por asignar»', 'Asigna los equipos que pide la reserva y guarda: la nota se quita sola.'],
            ['Quiero corregir un contrato firmado', 'Usa «Corregir: preparar nueva versión». El contrato firmado no se modifica; la nueva versión se firma de nuevo.'],
            ['No puedo crear contratos nuevos', 'La licencia venció o no está activa. Los contratos anteriores siguen disponibles para consulta y descarga.'],
          ] },
        ],
      },
      {
        id: 'mas-ayuda',
        title: '¿Sigues con dudas?',
        blocks: [
          { links: [{ label: 'Preguntas frecuentes de Rifex', href: '/preguntas-frecuentes' }, { label: 'Soporte', href: '/soporte' }] },
        ],
      },
    ],
  },
  {
    slug: 'hazlo-con-tu-ia',
    group: 'Referencia',
    navTitle: 'Hazlo con tu IA',
    title: 'Hazlo con tu IA',
    description: 'Prompts para pedirle a ChatGPT, Gemini, Claude u otra IA los textos, el CSV de productos y las imágenes de tu sitio Warp Rent. Descarga incluida.',
    lead: 'Cualquier IA puede prepararte los textos, la planilla de productos y los nombres de las imágenes. Copia un prompt, completa los [CORCHETES] y revisa el resultado antes de subirlo.',
    sections: [
      {
        id: 'descarga',
        title: 'Descarga los prompts',
        blocks: [
          { p: 'Todos los prompts de esta página en un archivo de texto para guardar o pegar en tu IA.' },
          { links: [{ label: 'Descargar prompts (TXT)', href: PROMPTS_DOWNLOAD.href, download: PROMPTS_DOWNLOAD.fileName }] },
        ],
      },
      {
        id: 'reglas',
        title: 'Reglas antes de empezar',
        blocks: [
          { list: [
            'Todo lo que está entre [CORCHETES] es un dato tuyo. Si ves corchetes en tu sitio publicado, quedó algo sin completar.',
            'Pide a la IA que no invente teléfonos, direcciones, cifras, tarifas ni testimonios.',
            'Una IA de imágenes escribe mal las letras: pídele solo el símbolo del logo y escribe el nombre aparte.',
          ] },
          { note: 'Una IA no debe hacer sola: escribir contraseñas ni claves SMTP, conectar PayPal, activar licencias de pago, conectar el Asistente de IA (gasta saldo) ni encender la tienda. Eso lo confirmas tú.', tone: 'danger' },
        ],
      },
      {
        id: 'prompts',
        title: 'Prompts por paso',
        blocks: [
          { defs: [
            ['Logo (paso 4)', 'Crea un logo horizontal para un negocio de arriendo llamado "[NOMBRE]" que arrienda [RUBRO]. Estilo [ESTILO], colores [COLOR 1] y [COLOR 2]. PNG con fondo transparente, proporción 791 × 175 px, símbolo a la izquierda y nombre a la derecha, letras blancas o muy claras porque irá sobre fondo oscuro.'],
            ['Ícono (paso 4)', 'Crea un ícono cuadrado de 512 × 512 px para "[NOMBRE]" con solo el símbolo del logo, centrado, con margen del 10 %, fondo de color sólido. Debe verse claro reducido a 32 px.'],
            ['Portada (paso 6)', 'Genera una imagen horizontal de 1920 × 800 px para un negocio de arriendo de [RUBRO]: [ESCENA]. Estilo fotográfico, sin texto, sin marcas, sin personas reconocibles, espacio libre al centro. Entrégala en JPG de menos de 400 KB o dime cómo comprimirla.'],
            ['Textos de la portada (paso 6)', 'Para "[NOMBRE]", que arrienda [RUBRO] en [ZONA], escribe un título de máximo 8 palabras, una línea bajo el título y los 3 pasos de «Cómo funciona». Tono [TONO]. No inventes cifras ni promesas.'],
            ['Pie de página (paso 7)', 'Escribe una descripción breve (máx. 100 caracteres), hasta 3 columnas de enlaces en formato «Texto | página» y 2 líneas de derechos. Usa solo estos datos: [CORREO], [DIRECCIÓN].'],
            ['Productos en CSV (paso 13)', 'Te pego los encabezados exactos de la plantilla de Warp Rent. Crea un CSV con esos encabezados, separador punto y coma y UTF-8. «Modalidad de cobro» solo admite día, hora, jornada o fijo; «Unidades» debe coincidir con los números de serie separados por «|»; tarifas como números sin símbolo. Si no sé un dato, déjalo vacío. [ENCABEZADOS]'],
            ['Fotos con nombre fijo', 'Genera las imágenes de mi catálogo y nómbralas «cat-[categoría].jpg» (1200 × 900 px, menos de 150 KB) y «prod-[producto].jpg» (1600 × 1000 px, menos de 250 KB), en minúsculas, sin tildes ni espacios. Sin texto ni marcas.'],
            ['Página Nosotros (paso 14)', 'Escribe la página «Nosotros» de "[NOMBRE]" en 120 a 180 palabras: quiénes somos, qué arrendamos, cómo trabajamos y cómo reservar. Usa solo estos datos: [DATOS].'],
          ] },
        ],
      },
      {
        id: 'control-final',
        title: 'Control final antes de publicar',
        blocks: [
          { list: [
            'Sin corchetes ni textos de ejemplo visibles.',
            'Tema activo y perfil del rubro aplicado.',
            'Logo completo, ícono, título y descripción.',
            'Portada con foto liviana y título propio.',
            'Pie con descripción, contacto y enlaces a páginas que existen.',
            'Mapa con coordenadas reales, o desactivado.',
            'Correo de prueba enviado y una reserva de prueba completa.',
            'Moneda y país de WooCommerce correctos.',
          ] },
          { note: 'Armar el sitio completo de forma automática desde un archivo no existe hoy. Esta página te ayuda a preparar el contenido para cargarlo tú.', tone: 'info' },
        ],
      },
    ],
  },
]);
