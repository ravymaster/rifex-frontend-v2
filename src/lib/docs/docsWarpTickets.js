// src/lib/docs/docsWarpTickets.js
// Documentación pública de Warp Tickets (gratis) y Warp Tickets Pro (CIERRE 2026, 2026-12-31).
// Fuente: manuales entregados con Warp Tickets 1.1.0 (WARP_TICKETS/v1.1.0/DOCUMENTACION) y la segunda
// auditoría de la 1.1.1 (laboratorio WordPress 7.2, PHP 8.2, WooCommerce con HPOS, CLP). Pro 1.0.0.
// Reglas: solo lo probado; el plugin gratuito se descarga en /warp-tickets (2027-01-01, DEV) y Pro todavía no se
// vende (falta su producto de licencia) y se dice; sin precios que no estén publicados; sin claves, datos reales ni documentos internos.
// Mismo formato de bloques que docsContent.js. Import relativo y sin JSX.

export const WARP_TICKETS_VERSIONS = Object.freeze({ free: '1.1.1', pro: '1.0.0' });

const V = WARP_TICKETS_VERSIONS;
const AVAILABILITY = {
  note: `Warp Tickets ${V.free} (gratis) se descarga en la página Warp Tickets, con su huella SHA-256 para verificar el archivo.`,
  tone: 'info',
};
const AVAILABILITY_PRO = {
  note: 'Warp Tickets Pro todavía no se descarga desde Rifex: su licencia aún no está a la venta. Cuando esté disponible lo anunciaremos en la página Warp Tickets. Si quieres usarlo antes, escríbenos desde Soporte.',
  tone: 'info',
};

export const WARP_TICKETS_PAGES = Object.freeze([
  {
    slug: 'warp-tickets',
    group: 'Warp Tickets',
    navTitle: 'Warp Tickets',
    title: 'Warp Tickets: venta de entradas en WordPress',
    description: 'Vende entradas con código QR desde tu WordPress con WooCommerce: eventos, funciones, tipos de entrada, compra, correo con PDF y control de acceso.',
    lead: `Warp Tickets ${V.free} es un plugin gratuito para WordPress que vende entradas con WooCommerce. El dinero llega directo a tu medio de pago: Warp Tickets no cobra comisión por entrada ni intermedia el pago.`,
    sections: [
      {
        id: 'disponibilidad',
        title: 'Disponibilidad',
        blocks: [AVAILABILITY, { links: [{ label: 'Ir a la descarga', href: '/warp-tickets#descarga' }, { label: 'Soporte', href: '/soporte' }] }],
      },
      {
        id: 'requisitos',
        title: '1. Requisitos',
        blocks: [
          { list: [
            'WordPress 6.3 o superior y PHP 7.4 o superior.',
            'WooCommerce activo: se usa para el carrito, el pago, los correos y los pedidos. Compatible con el almacenamiento de pedidos de alto rendimiento (HPOS) y con el carrito y pago por bloques.',
          ] },
          { links: [{ label: 'Hosting: qué necesita tu sitio', href: '/hosting' }] },
        ],
      },
      {
        id: 'instalar',
        title: '2. Instalar y configurar',
        blocks: [
          { steps: [
            'En WordPress ve a Plugins › Añadir nuevo › Subir plugin, elige el ZIP de Warp Tickets, pulsa «Instalar ahora» y luego «Activar».',
            'Se abre el Asistente de configuración. Paso Identidad: nombre de la marca, logo y, si tu logo es oscuro, un fondo de cabecera claro (la vista previa avisa si el logo no se va a ver).',
            'Paso Colores: fondo, tarjetas, botones y texto.',
            'Paso Páginas: se crean la cartelera, «Mis entradas» y «Control de acceso». Eliges si la cartelera se integra con tu tema o usa su propia cabecera. Tu página de inicio y tus menús no cambian.',
            'Paso Pagos: revisa WooCommerce, los medios de pago y las compras como invitado, con enlaces para corregir lo que falte.',
            'Paso Primer evento (opcional) y pantalla final con «Ver mi cartelera».',
          ] },
          { note: 'Puedes salir en cualquier paso con «Salir y continuar después»: el avance se guarda. El asistente se vuelve a abrir desde Warp Tickets › Asistente de configuración.', tone: 'info' },
        ],
      },
      {
        id: 'eventos',
        title: '3. Crear eventos, funciones y tipos de entrada',
        blocks: [
          { p: 'Ve a Warp Tickets › Agregar evento. Es un formulario simple, sin el editor de bloques.' },
          { defs: [
            ['Espectáculo', 'Nombre, descripción, categoría y recinto.'],
            ['Afiche', 'Imagen vertical o cuadrada; se muestra completa, sin recortes. La imagen panorámica de portada es opcional.'],
            ['Función', 'Una fecha y hora del espectáculo. Agrega todas las que necesites.'],
            ['Tipo de entrada', 'General, Platea, Estudiante… con precio y cantidad por función. Precio 0 = entrada gratuita. Con «Todas las funciones» se crea el mismo tipo para cada fecha.'],
          ] },
          { list: [
            '«Guardar borrador» deja el evento oculto y sin venta; «Publicar evento» lo pone a la venta de inmediato.',
            'Lo vendido está protegido: una función con ventas no se puede quitar, un tipo con ventas se desactiva en vez de borrarse y la cantidad no baja de lo vendido.',
            'Opciones avanzadas: aforo por función, sector, venta desde y hasta, pausar un tipo, evento destacado y evento cancelado.',
          ] },
        ],
      },
      {
        id: 'compra',
        title: '4. La compra del público',
        blocks: [
          { list: [
            'En la página del evento cada tipo tiene botones − y +; el total se calcula al instante con la moneda, los separadores y los decimales de WooCommerce.',
            'No se puede pedir más de lo disponible ni más del máximo por pedido: se controla en la página y otra vez en el servidor. Dos compras simultáneas no pueden llevarse la misma última entrada.',
            'Las entradas se emiten una sola vez, cuando el pedido queda pagado, y llegan por correo en PDF. También se ven en «Mis entradas».',
            'Un reembolso o una cancelación en WooCommerce anula las entradas automáticamente (el historial se conserva). Un reembolso parcial anula solo lo reembolsado.',
          ] },
          { links: [{ label: 'Guía Warp Rent desde cero: el paso «Instalar WordPress y WooCommerce» sirve igual', href: '/documentacion/warp-rent' }] },
        ],
      },
      {
        id: 'pagos',
        title: '5. Medios de pago y compras de prueba',
        blocks: [
          { steps: [
            'Instala el plugin de tu proveedor de pagos compatible con WooCommerce (por ejemplo Mercado Pago, Stripe, PayPal, Flow o Webpay) y actívalo en WooCommerce › Ajustes › Pagos.',
            'Activa su modo de prueba con las claves de prueba de tu proveedor y haz una compra completa: pedido pagado, correo con PDF, entrada en «Mis entradas» y acceso aceptado una sola vez.',
            'Reembolsa la compra de prueba (las entradas quedan anuladas) y recién entonces pasa el proveedor a modo real.',
          ] },
          { note: 'Nunca uses tarjetas reales en modo de prueba ni compartas tus claves por chat o correo. Sin medio de pago, los eventos gratuitos funcionan igual; los pagados no se pueden comprar.', tone: 'warning' },
        ],
      },
      {
        id: 'acceso',
        title: '6. Control de acceso',
        blocks: [
          { list: [
            'Abre la página «Control de acceso» en el celular, elige el evento y la función y pulsa «Encender cámara» para leer el QR.',
            'Si el QR no se puede leer, escribe el número impreso en la entrada (por ejemplo WT-7K2M-QX9P).',
            'Cada entrada entra una sola vez. El segundo intento muestra «Esta entrada ya fue usada» con la hora del primer ingreso.',
            'Warp Tickets › Entradas y acceso lista todas las entradas: buscar, ver quién ingresó, marcar ingreso a mano, reenviar y exportar a Excel.',
          ] },
          { p: 'Los usuarios con el rol de operador de acceso pueden validar entradas sin entrar a la administración.' },
        ],
      },
      {
        id: 'actualizar',
        title: '7. Actualizar',
        blocks: [
          { p: 'Sube el ZIP nuevo y elige «Reemplazar el actual con el subido». Se conservan eventos, entradas, pedidos y ajustes. Probado desde la 1.0.0 con un pedido pagado y su entrada.' },
          { note: 'Probado con los temas Twenty Twenty-Five, Blocksy y Astra. Otros temas no se probaron todavía.', tone: 'info' },
        ],
      },
    ],
  },
  {
    slug: 'warp-tickets-pro',
    group: 'Warp Tickets',
    navTitle: 'Warp Tickets Pro',
    title: 'Warp Tickets Pro: administración del espectáculo',
    description: 'Extensión de Warp Tickets: finanzas por espectáculo, artistas, proveedores y personal, salas, operadores de acceso, asistencia, informes y auditoría.',
    lead: `Warp Tickets Pro ${V.pro} se instala junto al plugin gratuito y se activa con una licencia Warp. Cada empresa conserva su dominio, sus datos y sus pagos: Rifex no intermedia.`,
    sections: [
      {
        id: 'disponibilidad',
        title: 'Disponibilidad',
        blocks: [AVAILABILITY_PRO, { links: [{ label: 'Licencias Warp', href: '/documentacion/licencias' }, { label: 'Soporte', href: '/soporte' }] }],
      },
      {
        id: 'que-incluye',
        title: '1. Qué incluye',
        blocks: [
          { defs: [
            ['Resumen', 'Entradas vendidas, ingresadas, ingresos, costos, resultado y pagos pendientes de cada espectáculo.'],
            ['Finanzas del espectáculo', 'Gastos, honorarios, comisiones y otros ingresos, planificados o pagados. Resultado = ingresos + otros ingresos − costos, con margen.'],
            ['Artistas, proveedores y personal', 'Fichas de personas vinculadas a cada espectáculo.'],
            ['Salas', 'Recintos con aforo; la ocupación se calcula sobre el aforo.'],
            ['Operadores de acceso', 'Asigna operadores a un espectáculo: solo validan ese espectáculo.'],
            ['Informes', 'Excel (XLSX) y CSV: ventas sin datos personales del comprador, asistencia real, conciliación de pedidos pagados contra entradas y medidor QR con rechazos por motivo.'],
            ['Auditoría', 'Registro de cada cambio y emisión.'],
          ] },
        ],
      },
      {
        id: 'instalar',
        title: '2. Instalar y activar',
        blocks: [
          { steps: [
            'Instala y activa WooCommerce y Warp Tickets (gratis).',
            'Sube y activa el ZIP de Warp Tickets Pro.',
            'Activa la licencia «Warp Tickets Pro» en Ajustes › Licencias Warp.',
            'Abre Warp Tickets › ERP Pro.',
          ] },
          { note: 'Nunca envíes tu clave de licencia por chat, formulario ni correo.', tone: 'warning' },
        ],
      },
      {
        id: 'licencia',
        title: '3. Si la licencia vence',
        blocks: [
          { list: [
            'El ERP queda en solo lectura: no se borra nada y todo el historial se puede ver y exportar.',
            'El plugin gratuito sigue vendiendo, emitiendo QR y validando ingresos igual que siempre.',
            'Al renovar, vuelves a editar con todo el historial.',
          ] },
        ],
      },
    ],
  },
]);
