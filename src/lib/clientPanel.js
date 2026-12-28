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
  `Warp Rent y Contratos Universales: ${LICENCIA.precio} ${LICENCIA.periodo}.`,
  LICENCIA.dondeComprar,
  LICENCIA.alVencer,
  'Los plugins se actualizan desde el panel de WordPress (Escritorio › Actualizaciones) con la licencia activa.',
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
