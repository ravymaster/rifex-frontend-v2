// src/lib/ops/downloads.js
// CENTRO DE OPERACIONES — contador de descargas (2026-12-29). Funciones puras (node:test).
// Se cuenta una descarga cuando una ruta de descarga entrega el ZIP verificado (HTTP 200). No se
// guarda nada que identifique a quien descarga: ni IP, ni sitio, ni usuario, ni agente. Solo
// producto, versión, día (hora de Chile) y canal:
//   'actualizacion' = la pidió el actualizador de WordPress (agente «WordPress/…», sin guardarlo);
//   'web'           = cualquier otra (botón de la página, enlace directo).
// No hay contador anterior al 29-12-2026: antes de esa fecha las descargas son «No disponible».
export const DOWNLOADS_SINCE = '2026-12-28';

export const PRODUCTS = Object.freeze([
  { key: 'warp-rent-theme', label: 'Tema Warp Rent', kind: 'Tema', source: 'warp-rent' },
  { key: 'warp-rent-core', label: 'Warp Rent Core', kind: 'Plugin', source: 'warp-rent' },
  { key: 'warp-assistant', label: 'Warp Assistant (Asistente de IA)', kind: 'Plugin', source: 'warp_plugin_releases' },
  { key: 'contratos-universales', label: 'Contratos Universales', kind: 'Plugin', source: 'contratos_plugin_releases' },
  { key: 'warp-tickets', label: 'Warp Tickets', kind: 'Plugin', source: 'warp-tickets' },
]);
export const PRODUCT_KEYS = Object.freeze(PRODUCTS.map((p) => p.key));
export const productLabel = (k) => PRODUCTS.find((p) => p.key === k)?.label || k;

const VERSION_RE = /^\d+\.\d+\.\d+(-[A-Za-z0-9.]+)?$/;
export const isVersion = (v) => typeof v === 'string' && VERSION_RE.test(v);

export function channelOf(userAgent) {
  return /^WordPress\//i.test(String(userAgent || '')) ? 'actualizacion' : 'web';
}

// Archivo de Warp Rent (lista fija de src/lib/warpRentDownloads.js) → producto.
export function warpRentProductOf(file) {
  const f = String(file || '');
  if (f.startsWith('warp-rent-theme-')) return 'warp-rent-theme';
  if (f.startsWith('warp-rent-core-')) return 'warp-rent-core';
  return null;
}

export function isValidCount({ product, version, channel }) {
  return PRODUCT_KEYS.includes(product) && isVersion(version) && (channel === 'web' || channel === 'actualizacion');
}

// Fecha YYYY-MM-DD en hora de Chile.
export function chileDay(d = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santiago', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}

export function dayRange(days, now = new Date()) {
  const out = [];
  for (let i = days - 1; i >= 0; i -= 1) out.push(chileDay(new Date(now.getTime() - i * 86400000)));
  return out;
}

// rows: [{ product, version, day, channel, count }] → totales por producto, versión, canal y día.
export function aggregateDownloads(rows = [], { days = 30, now = new Date() } = {}) {
  const range = dayRange(days, now);
  const inRange = new Set(range);
  const byDay = Object.fromEntries(range.map((d) => [d, 0]));
  const byProduct = Object.fromEntries(PRODUCTS.map((p) => [p.key, { key: p.key, label: p.label, total: 0, periodo: 0, web: 0, actualizacion: 0, versiones: {} }]));
  let total = 0;
  let periodo = 0;
  for (const r of rows) {
    const c = Number(r?.count) || 0;
    if (!c || !byProduct[r.product]) continue;
    const p = byProduct[r.product];
    total += c;
    p.total += c;
    p[r.channel === 'actualizacion' ? 'actualizacion' : 'web'] += c;
    p.versiones[r.version] = (p.versiones[r.version] || 0) + c;
    const day = String(r.day).slice(0, 10);
    if (inRange.has(day)) { byDay[day] += c; periodo += c; p.periodo += c; }
  }
  return {
    since: DOWNLOADS_SINCE,
    total,
    periodo,
    dias: days,
    serie: range.map((d) => ({ day: d, count: byDay[d] })),
    productos: Object.values(byProduct).map((p) => ({ ...p, versiones: Object.entries(p.versiones).map(([version, count]) => ({ version, count })).sort((a, b) => b.count - a.count) })),
  };
}
