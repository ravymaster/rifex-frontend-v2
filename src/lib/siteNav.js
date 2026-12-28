// src/lib/siteNav.js
// Menús de Layout (2026-12-27): menú público, menú de cuenta, menú de la
// portada y columna «Soluciones» del pie. Los módulos anteriores siguen el
// interruptor central (src/lib/moduleVisibility.js). Con TODOS visibles
// (NEXT_PUBLIC_RIFEX_VISIBLE_MODULES=all) cada lista es exactamente la de
// antes; con todos ocultos (por defecto) aparecen los productos actuales.
// `raw` (opcional) reemplaza el valor de la variable: lo usan las pruebas.
// Pura y sin JSX: la usa node:test.
import { isModuleVisible, LEGACY_MODULE_KEYS } from './moduleVisibility.js';
import { MAIN_NAV, FOOTER_PRODUCTS, META_DESCRIPTION } from './rifexCatalog.js';

// NUEVA ETAPA (2026-12-28): con los módulos anteriores ocultos, el menú es
// Inicio · Temas · Plugins · Hosting · Integraciones · Documentación · Mi cuenta
// en TODAS las páginas (también la portada) y el pie lista los productos
// nuevos (src/lib/rifexCatalog.js). Con NEXT_PUBLIC_RIFEX_VISIBLE_MODULES=all
// todo vuelve a ser como antes.

function visibility(raw) {
  const visible = (k) => (raw === undefined ? isModuleVisible(k) : isModuleVisible(k, raw));
  const all = LEGACY_MODULE_KEYS.every(visible);
  const any = LEGACY_MODULE_KEYS.some(visible);
  // `module`: ítem de un módulo anterior; `newOnly`: producto actual que se
  // omite solo con todo lo anterior visible (= menú de antes).
  const keep = (it) => (it.module ? visible(it.module) : !(it.newOnly && all));
  const strip = ({ module, newOnly, sessionOnly, ...it }) => it;
  return { visible, all, any, keep, strip };
}

// Menú superior público (navbar). Rifas nunca aparece aquí.
const NAV = [
  { label: 'Eventos', href: '/eventos', module: 'eventos' },
  { label: 'Campañas', href: '/campanas', module: 'campanas' },
  { label: 'Inscripciones', href: '/inscripciones', module: 'inscripciones' },
  { label: 'Medidor QR', href: '/medidor-qr', module: 'medidor-qr' },
  { label: 'Warp Rent', href: '/warp-rent', newOnly: true },
  { label: 'Contratos', href: '/contratos', newOnly: true },
  // WARP CONVERSACIONAL (Sprint 2): landing propia PUBLIC_INDEXABLE.
  { label: 'Asistente de IA', href: '/warp-conversacional' },
  { label: 'WordPress', href: '/wordpress', newOnly: true },
];

export function publicNavItems(raw) {
  const v = visibility(raw);
  if (!v.any) return MAIN_NAV.map((it) => ({ ...it }));
  return NAV.filter(v.keep).map(v.strip);
}

// Menú de cuenta. «Mi cuenta» (/mi-cuenta) reemplaza a «Mis iniciativas»;
// esta y «Difusión» (guías para difundir los módulos anteriores) vuelven
// solo si algún módulo anterior está visible. «Mi cuenta» se omite con todo
// visible (= menú de antes). Bancos & Pagos (/panel/bancos, Mercado Pago) solo con algún módulo
// anterior visible (cierre comercial 2026-12-28); lo mismo para «Perfil» (/perfil, ficha de creador).
// El código, las APIs y los datos se conservan.
export function accountMenuItems(raw) {
  const v = visibility(raw);
  return [
    ...(v.all ? [] : [{ label: 'Mi cuenta', href: '/mi-cuenta' }]),
    ...(v.any ? [{ label: 'Mis iniciativas', href: '/mis-iniciativas' }, { label: 'Difusión', href: '/difusion' }] : []),
    ...(v.any ? [{ label: 'Bancos & Pagos', href: '/panel/bancos' }, { label: 'Perfil', href: '/perfil' }] : []),
  ];
}

// Menú de la portada (anclas). Un área sin productos visibles se omite
// (la portada también la omite, ver visibleAreas en src/pages/index.js).
export function homeAreaNavItems(raw) {
  const v = visibility(raw);
  if (!v.any) return MAIN_NAV.map((it) => ({ ...it }));
  return [
    ...(['campanas', 'eventos', 'inscripciones'].some(v.visible) ? [{ label: 'Recaudación y eventos', href: '/#recaudacion' }] : []),
    ...(v.visible('medidor-qr') ? [{ label: 'Inteligencia comercial', href: '/#inteligencia' }] : []),
    { label: 'Asistente IA', href: '/#asistente' },
    { label: 'WordPress e integraciones', href: '/#integraciones' },
  ];
}

// Columna «Soluciones» del pie. `sessionOnly`: solo con sesión iniciada
// (la landing de Rifas sigue protegida por su propio boundary SSR).
const FOOTER = [
  { label: 'Cómo funciona Eventos', href: '/eventos', module: 'eventos' },
  { label: 'Cómo funcionan las Campañas', href: '/campanas', module: 'campanas' },
  { label: 'Cómo funcionan las Inscripciones', href: '/inscripciones', module: 'inscripciones' },
  { label: 'Cómo funciona Medidor QR', href: '/medidor-qr', module: 'medidor-qr' },
  { label: 'Warp Rent para rent a car', href: '/warp-rent', newOnly: true },
  { label: 'Contratos Universales', href: '/contratos', newOnly: true },
  { label: 'Cómo funciona el Asistente de IA', href: '/warp-conversacional' },
  { label: 'Asistente IA para WordPress', href: '/wordpress' },
  { label: 'Cómo funcionan las Rifas', href: '/soluciones/rifas', module: 'rifas', sessionOnly: true },
];

export function footerSolutionLinks({ user = false, raw } = {}) {
  const v = visibility(raw);
  if (!v.any) return FOOTER_PRODUCTS.map((it) => ({ ...it }));
  const pricing = v.visible('eventos') || v.visible('campanas') ? 'Comisión' : 'Precios';
  return [
    ...FOOTER.filter(v.keep).filter((it) => !it.sessionOnly || user).map(v.strip),
    { label: pricing, href: '/planes' },
  ];
}

export function defaultDescription(raw) {
  return visibility(raw).all
    ? 'Crea eventos, vende entradas digitales y administra campañas de recaudación desde una sola plataforma.'
    : META_DESCRIPTION;
}
