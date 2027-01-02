// src/lib/rifexCatalog.js
// CATÁLOGO DE LA NUEVA ETAPA (2026-12-28) — Rifex como fábrica de software:
// temas, plugins, integraciones, asistentes de IA y hosting. Una sola fuente
// para la portada (secciones) y para /temas, /plugins, /integraciones y
// /hosting (páginas de categoría). Solo productos que existen y enlaces a
// rutas que existen. Hosting: sin convenios todavía, nada de enlaces
// comerciales ni nombres de proveedores. Import relativo y sin JSX: lo usa
// node:test.
import { LICENCIA } from './licenciaWarp.js';
import { CONTRATOS_MODULOS } from './contratosModulos.js';

export const SLOGAN = Object.freeze({
  title: 'Si lo puedes imaginar, lo podemos programar.',
  titleLines: ['Si lo puedes imaginar,', 'lo podemos programar'],
  lead: 'Temas, plugins, inteligencia artificial, automatización y módulos que puedes integrar directamente en tu propia web. Creamos soluciones digitales para transformar tus ideas en realidad.',
  signature: 'Rifex — De tu idea a la realidad.',
});

export const META_DESCRIPTION = 'Temas, plugins, inteligencia artificial, automatización y módulos para integrar en tu propia web. Rifex — De tu idea a la realidad.';

const LIC = `${LICENCIA.precio} ${LICENCIA.periodo}`;

export const CATEGORIES = [
  {
    id: 'temas',
    href: '/temas',
    title: 'Temas',
    eyebrow: 'Temas para WordPress',
    pitch: 'Sitios completos listos para tu rubro, con diseño, catálogo y reservas.',
    lead: 'Temas de WordPress pensados para un negocio real: se instalan en tu hosting, se cargan tus productos y el sitio queda listo para vender.',
    tone: 'light',
    items: [
      {
        key: 'warp-rent',
        wide: true,
        title: 'Warp Rent',
        status: 'Gratis · Tema + core',
        statusTone: 'accent',
        text: 'Sitio completo para negocios de arriendo, con rubros de Vehículos y Maquinaria: catálogo, buscador por fechas, reservas con WooCommerce y cuenta del cliente. Trae la guía de IA gratis, sin consumo de tokens. Contratos Universales se suma como complemento opcional.',
        available: 'Vehículos · Maquinaria',
        actions: [
          { label: 'Ver Warp Rent', href: '/warp-rent', primary: true },
          { label: 'Ver la demo en vivo', href: '/warp-rent#demo' },
          { label: 'Guía paso a paso', href: '/documentacion/warp-rent' },
        ],
      },
    ],
    note: 'Próximos temas: más rubros sobre el mismo motor. Los anunciaremos aquí cuando estén listos.',
  },
  {
    id: 'plugins',
    href: '/plugins',
    title: 'Plugins',
    eyebrow: 'Plugins para WordPress',
    pitch: 'Funciones que se suman a tu sitio: contratos, gestión y asistentes de IA.',
    lead: 'Plugins que se instalan en tu WordPress y trabajan con tus propios productos y pedidos de WooCommerce, sin volver a cargar nada.',
    tone: 'soft',
    items: [
      {
        key: 'contratos',
        title: 'Contratos Universales',
        status: `Complemento de pago · ${LIC}`,
        statusTone: 'accent',
        text: 'Convierte tu tienda en un sistema de gestión: contratos con firma en pantalla y PDF, flota o equipos, entregas, devoluciones, mantenciones y resultados. ' + CONTRATOS_MODULOS.ventaFrase,
        available: CONTRATOS_MODULOS.chip,
        actions: [
          { label: 'Ver Contratos', href: '/contratos', primary: true },
          { label: 'Descargar plugin', href: '/contratos#descarga' },
        ],
      },
      {
        key: 'warp-tickets',
        title: 'Warp Tickets',
        status: 'Plugin gratis · Pro próximamente',
        text: 'Vende entradas desde tu WordPress con WooCommerce: funciones, tipos de entrada, entradas con QR en PDF por correo y control de acceso desde el celular. Sin comisión por entrada.',
        actions: [
          { label: 'Ver Warp Tickets', href: '/warp-tickets', primary: true },
          { label: 'Descargar', href: '/warp-tickets#descarga' },
        ],
      },
      {
        key: 'warp-delivery',
        title: 'Warp Delivery',
        status: 'Próximamente · en desarrollo',
        text: 'Despacho a domicilio y retiro en tienda para WooCommerce: zonas y tarifas, estados de entrega, avisos y seguimiento para tus clientes.',
        actions: [
          { label: 'Ver Warp Delivery', href: '/warp-delivery', primary: true },
        ],
      },
      {
        key: 'asistente-wp',
        title: 'Asistente de IA para WordPress',
        status: 'Plugin gratis · IA prepago',
        text: 'Responde a tus visitantes con la información que autorizas y los lleva al producto o al WhatsApp de tu equipo. La IA se paga con saldo prepago.',
        actions: [
          { label: 'Ver el plugin', href: '/wordpress', primary: true },
          { label: 'Descargar', href: '/wordpress#descarga' },
        ],
      },
      {
        key: 'warp-rent-core',
        title: 'Warp Rent Core',
        status: 'Gratis · Incluido con Warp Rent',
        text: 'El motor de reservas para Vehículos y Maquinaria: tarifas por día, hora o jornada, disponibilidad por fechas y extras, sobre WooCommerce.',
        actions: [
          { label: 'Ver Warp Rent', href: '/warp-rent#descarga', primary: true },
        ],
      },
    ],
  },
  {
    id: 'integraciones',
    href: '/integraciones',
    title: 'Integraciones',
    eyebrow: 'Integraciones y módulos',
    pitch: 'Lleva nuestras herramientas a cualquier sitio: Next.js, PHP y otras plataformas.',
    lead: 'Módulos que se integran directamente en tu propia web, aunque no sea WordPress, y conexiones con tus pasarelas de pago.',
    tone: 'light',
    items: [
      {
        key: 'asistente-otros',
        title: 'Asistente de IA en otros sitios',
        status: 'Integración personalizada',
        text: 'Integramos el Asistente de IA en sitios Next.js, PHP y otras plataformas desde $150.000 CLP para sitios básicos; los proyectos complejos se cotizan. La IA se paga con saldo prepago.',
        actions: [
          { label: 'Ver el asistente', href: '/warp-conversacional', primary: true },
          { label: 'Solicitar instalación', href: '/warp-conversacional#solicitar' },
        ],
      },
      {
        key: 'woocommerce',
        title: 'WooCommerce',
        status: 'Integrado',
        text: 'Warp Rent y Contratos leen tus productos, pedidos y reservas de WooCommerce: no se ingresan dos veces.',
        actions: [
          { label: 'Ver Contratos', href: '/contratos', primary: true },
        ],
      },
      {
        key: 'embebidos',
        title: 'Módulos embebidos',
        status: 'A cotizar',
        text: 'Módulos a la medida que se integran en tu sitio y cobran directo a tu pasarela de pago. Se cotizan según lo que necesites.',
        actions: [
          { label: 'Cuéntanos qué necesitas', href: '/contacto', primary: true },
        ],
      },
    ],
  },
  {
    id: 'hosting',
    href: '/hosting',
    title: 'Hosting',
    eyebrow: 'Hosting',
    pitch: 'Dónde alojar tu sitio para que nuestros temas y plugins funcionen bien.',
    lead: 'Nuestros temas y plugins funcionan en cualquier hosting con WordPress y WooCommerce. Pronto recomendaremos proveedores probados por nosotros.',
    tone: 'soft',
    items: [
      {
        key: 'requisitos',
        title: 'Requisitos',
        status: 'Para cualquier hosting',
        bullets: ['WordPress 6.0 o superior', 'PHP 7.4 o superior (recomendado 8.2)', 'WooCommerce activo', 'Certificado HTTPS'],
        actions: [
          { label: 'Guía de instalación', href: '/documentacion', primary: true },
        ],
      },
      {
        key: 'proveedores',
        title: 'Proveedores recomendados',
        status: 'Próximamente',
        text: 'Estamos probando proveedores de hosting con nuestros temas y plugins. Cuando tengamos recomendaciones, las publicaremos aquí.',
        actions: [
          { label: 'Contáctanos', href: '/contacto', primary: true },
        ],
      },
    ],
  },
];

export function category(id) {
  return CATEGORIES.find((c) => c.id === id) || null;
}

// Menú superior público (mismo en todas las páginas, también la portada).
export const MAIN_NAV = Object.freeze([
  { label: 'Inicio', href: '/' },
  { label: 'Temas', href: '/temas' },
  { label: 'Plugins', href: '/plugins' },
  { label: 'Hosting', href: '/hosting' },
  { label: 'Integraciones', href: '/integraciones' },
  { label: 'Documentación', href: '/documentacion' },
  // CENTRO DE OPERACIONES (2026-12-29): la web pública ya no ofrece cuenta (Mi cuenta, Ingresar,
  // Registrarse salen del menú; las páginas y las cuentas existentes se conservan). Entra Soporte.
  { label: 'Soporte', href: '/soporte' },
]);

// Columna «Productos» del pie.
export const FOOTER_PRODUCTS = Object.freeze([
  { label: 'Temas', href: '/temas' },
  { label: 'Plugins', href: '/plugins' },
  { label: 'Integraciones', href: '/integraciones' },
  { label: 'Hosting', href: '/hosting' },
  { label: 'Asistente de IA', href: '/warp-conversacional' },
  { label: 'Precios', href: '/planes' },
]);
