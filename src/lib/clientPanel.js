// src/lib/clientPanel.js
// PANEL DE CLIENTE (/mi-cuenta, 2026-12-27) — reemplaza a «Mis iniciativas».
// Contenido estático de productos (temas, plugins, IA) con enlaces a páginas
// que ya existen, y la lista de «herramientas anteriores» que se muestra solo
// a quien tiene datos en ellas. Import relativo y sin JSX: lo usa node:test.
import { LEGACY_MODULES, LEGACY_MODULE_KEYS } from './moduleVisibility.js';
import { LICENCIA } from './licenciaWarp.js';

export const PRODUCTS = Object.freeze([
  {
    key: 'warp-rent',
    title: 'Warp Rent',
    tag: 'Tema + plugins',
    text: 'Sitio completo para rent a car en WordPress: catálogo, reservas y cuenta del cliente.',
    links: [
      { label: 'Descargas', href: '/warp-rent#descarga' },
      { label: 'Guía de instalación', href: '/documentacion/warp-rent' },
    ],
  },
  {
    key: 'contratos',
    title: 'Contratos Universales',
    tag: 'Plugin',
    text: 'Contratos y arriendos desde WordPress, con firma y gestión de flota.',
    links: [
      { label: 'Descargar plugin', href: '/contratos#descarga' },
      { label: 'Guía', href: '/documentacion/contratos-universales' },
    ],
  },
  {
    key: 'asistente-wp',
    title: 'Asistente de IA para WordPress',
    tag: 'Plugin gratis · IA prepago',
    text: 'Responde a tus visitantes con la información que autorizas. La IA se paga con saldo prepago.',
    links: [
      { label: 'Descargar plugin', href: '/wordpress#descarga' },
      { label: 'Recargar saldo', href: '/wordpress#saldo' },
      { label: 'Guía', href: '/documentacion/asistente-ia' },
    ],
  },
  {
    key: 'asistente-otros',
    title: 'Asistente de IA en otros sitios',
    tag: 'Instalación asistida',
    text: 'Next.js, PHP y otras plataformas. Revisa el estado de tus solicitudes de instalación.',
    links: [
      { label: 'Mis solicitudes', href: '/panel/warp' },
      { label: 'Solicitar instalación', href: '/warp-conversacional#solicitar' },
    ],
  },
]);

export const LICENSE_POINTS = Object.freeze([
  'Warp Rent (tema y core): gratis, sin licencia.',
  `Contratos Universales: ${LICENCIA.precio} ${LICENCIA.periodo}.`,
  LICENCIA.dondeComprar,
  LICENCIA.alVencer,
  'Los plugins se actualizan desde el panel de WordPress (Escritorio › Actualizaciones).',
]);

// PANEL NUEVO (2026-12-28): las 7 secciones de Doris. Cada una enlaza a lo
// que ya funciona; donde todavía no hay lista por usuario se dice con
// claridad (nunca se inventan datos).
export const PANEL_SECTIONS = Object.freeze([
  {
    id: 'sitios', title: 'Mis sitios',
    text: 'Los sitios donde instalaste Warp Rent, Contratos Universales o el Asistente de IA quedan registrados al activar el plugin. Muy pronto los verás listados aquí.',
    links: [{ label: 'Instalar en un sitio nuevo', href: '/documentacion' }],
  },
  {
    id: 'licencias', title: 'Mis licencias',
    points: LICENSE_POINTS,
    links: [{ label: 'Cómo comprar una licencia', href: '/documentacion/contratos-universales' }],
  },
  {
    id: 'descargas', title: 'Descargas',
    text: 'Descarga siempre la última versión desde aquí; después se actualiza sola desde WordPress.',
    links: [
      { label: 'Warp Rent (tema + core)', href: '/warp-rent#descarga' },
      { label: 'Contratos Universales', href: '/contratos#descarga' },
      { label: 'Asistente de IA para WordPress', href: '/wordpress#descarga' },
    ],
  },
  {
    id: 'saldo-ia', title: 'Saldo y recargas de IA',
    text: 'La IA del asistente se paga con saldo prepago: sin mensualidad. Revisa tu saldo y recarga desde el plugin o desde aquí.',
    links: [{ label: 'Recargar saldo', href: '/wordpress#saldo' }, { label: 'Cómo funciona el saldo', href: '/documentacion/asistente-ia' }],
  },
  {
    id: 'integraciones', title: 'Integraciones',
    text: 'Asistente de IA en sitios Next.js, PHP y otras plataformas, con instalación asistida.',
    requests: true,
    links: [{ label: 'Mis solicitudes', href: '/panel/warp' }, { label: 'Solicitar instalación', href: '/warp-conversacional#solicitar' }],
  },
  {
    id: 'pagos', title: 'Conexiones de pago',
    text: 'Conecta tu cuenta de Mercado Pago para recibir pagos directo en los módulos que lo usan.',
    links: [{ label: 'Administrar conexiones de pago', href: '/panel/bancos' }, { label: 'Perfil', href: '/perfil' }],
  },
  {
    id: 'soporte', title: 'Soporte',
    support: true,
    links: [{ label: 'Contacto', href: '/contacto' }, { label: 'Documentación', href: '/documentacion' }, { label: 'Preguntas frecuentes', href: '/preguntas-frecuentes' }],
  },
]);

// Datos para «herramientas anteriores»: counts = { clave: número | null }.
// null = no se pudo leer → se muestra igual (nunca se le quita el acceso a
// alguien con datos por un error de lectura).
export function legacyTools(counts = {}) {
  return LEGACY_MODULE_KEYS
    .filter((k) => counts[k] === null || counts[k] > 0)
    .map((k) => ({ key: k, label: LEGACY_MODULES[k].label, href: LEGACY_MODULES[k].panel, count: counts[k] }));
}

// Lectura de conteos por usuario (solo servidor). `db` = cliente con
// service role; cada consulta filtra por el id del usuario autenticado.
const COUNTERS = {
  eventos: (db, u) => db.from('events').select('id', { count: 'exact', head: true }).eq('organizer_id', u.id),
  campanas: (db, u) => db.from('colectas').select('id', { count: 'exact', head: true }).eq('creator_id', u.id),
  inscripciones: (db, u) => db.from('registration_activities').select('id', { count: 'exact', head: true }).eq('organizer_id', u.id),
  'medidor-qr': (db, u) => db.from('medidores_qr').select('id', { count: 'exact', head: true }).eq('organizer_id', u.id),
  rifas: async (db, u) => {
    const byId = await db.from('raffles').select('id', { count: 'exact', head: true }).eq('creator_id', u.id);
    if (byId.error || byId.count || !u.email) return byId;
    return db.from('raffles').select('id', { count: 'exact', head: true }).eq('creator_email', String(u.email).toLowerCase());
  },
};

export async function readLegacyCounts(db, user) {
  const entries = await Promise.all(LEGACY_MODULE_KEYS.map(async (k) => {
    if (!db) return [k, null];
    try {
      const { count, error } = await COUNTERS[k](db, user);
      return [k, error ? null : (count || 0)];
    } catch {
      return [k, null];
    }
  }));
  return Object.fromEntries(entries);
}
