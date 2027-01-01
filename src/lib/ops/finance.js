// src/lib/ops/finance.js
// CENTRO DE OPERACIONES — finanzas consolidadas (2026-12-29). Funciones puras (node:test).
//
// Reglas:
//   - Solo ingresos REALES con fuente verificable. Lo que no tiene fuente se lista como «No disponible»
//     con su motivo, nunca como cero.
//   - Sin doble conteo: un pago de licencia puede venir del motor (admin/licensing → payments[]) y del
//     aviso firmado license.confirmed (Supabase contracts_license_payments). Se unen por paymentRef y
//     cuentan UNA vez. Si los montos difieren, se marca la discrepancia y se usa el del motor.
//   - Bruto, costos conocidos y neto por separado. Montos por moneda, sin convertir.
//   - Recargas de IA: solo pagos cobrados (confirmados, no revertidos). Las de entorno sandbox o sin
//     identificar se muestran aparte y no suman al bruto real.
//   - El saldo de IA sin consumir es un pasivo con el cliente: se muestra aparte y nunca se suma.
import { summarizePayments } from '../warpIaPanel.js';

const refKey = (r) => (typeof r === 'string' && r.trim() ? r.trim().toLowerCase() : null);
const n = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : (v !== null && v !== undefined && v !== '' && Number.isFinite(Number(v)) ? Number(v) : null));
const round2 = (v) => Math.round(v * 100) / 100;

// Une los pagos de licencias de ambas fuentes por paymentRef.
// 2026-12-31 (Warp License Universal): `refunds` (Map paymentRef → 'refund' | 'chargeback', de los avisos
// license.revoked) marca el pago como devuelto: sigue listado pero NO suma al bruto.
export function mergeLicensePayments(enginePayments = [], noticePayments = [], refunds = new Map()) {
  const map = new Map();
  for (const p of enginePayments) {
    const k = refKey(p?.payment_ref);
    if (!k) continue;
    map.set(k, { payment_ref: p.payment_ref, module: p.module || null, amount_usd: n(p.amount_usd), confirmed_at: p.confirmed_at || null, origin: p.origin || null, motor: true, aviso: false, discrepancia: false });
  }
  for (const a of noticePayments) {
    const k = refKey(a?.payment_ref);
    if (!k) continue;
    const amount = n(a.amount_usd);
    const cur = map.get(k);
    if (cur) {
      cur.aviso = true;
      if (cur.amount_usd === null) cur.amount_usd = amount;
      else if (amount !== null && round2(amount) !== round2(cur.amount_usd)) cur.discrepancia = true;
      cur.confirmed_at = cur.confirmed_at || a.confirmed_at || null;
      cur.module = cur.module || a.service_module || a.module || null;
      cur.origin = cur.origin || a.site_url || null;
    } else {
      map.set(k, { payment_ref: a.payment_ref, module: a.service_module || a.module || null, amount_usd: amount, confirmed_at: a.confirmed_at || null, origin: a.site_url || null, motor: false, aviso: true, discrepancia: false });
    }
  }
  const refundBy = new Map([...(refunds || new Map())].map(([k, v]) => [refKey(k), v]));
  for (const p of map.values()) p.devuelto = refundBy.get(refKey(p.payment_ref)) || null;
  return [...map.values()].sort((x, y) => String(y.confirmed_at || '').localeCompare(String(x.confirmed_at || '')));
}

export function summarizeLicenses(payments, { engineAvailable = true, noticeAvailable = true } = {}) {
  const withAmount = payments.filter((p) => p.amount_usd !== null && !p.devuelto);
  const gross = withAmount.reduce((s, p) => s + p.amount_usd, 0);
  const refunded = payments.filter((p) => p.devuelto);
  return {
    pagos: payments.length,
    devueltos: refunded.length,
    monto_devuelto: refunded.length ? [{ currency: 'USD', amount: round2(refunded.reduce((s, p) => s + (p.amount_usd || 0), 0)) }] : [],
    sin_monto: payments.filter((p) => p.amount_usd === null).length,
    bruto: payments.length ? [{ currency: 'USD', amount: round2(gross) }] : [],
    en_ambas_fuentes: payments.filter((p) => p.motor && p.aviso).length,
    solo_motor: payments.filter((p) => p.motor && !p.aviso).length,
    solo_aviso: payments.filter((p) => !p.motor && p.aviso).length,
    discrepancias: payments.filter((p) => p.discrepancia).length,
    fuentes: { motor: engineAvailable, aviso: noticeAvailable },
  };
}

// Recargas de IA ya normalizadas (normalizeRecharge) + totales de /finance (normalizeFinance).
export function summarizeIa(recharges = [], financeTotals = null) {
  const byEnv = summarizePayments(recharges);
  return {
    real: byEnv.live,
    pruebas: byEnv.sandbox,
    sin_identificar: byEnv.unknown,
    costo_ia: financeTotals?.ai_cost || null,
    consumo_cobrado: financeTotals?.charged_consumption || null,
    saldo_sin_consumir: financeTotals?.unconsumed_balance || null,
    filas_leidas: recharges.length,
  };
}

function addTo(list, m) {
  if (!m || typeof m.amount !== 'number' || !m.currency) return;
  const e = list.find((x) => x.currency === m.currency);
  if (e) e.amount = round2(e.amount + m.amount); else list.push({ currency: m.currency, amount: round2(m.amount) });
}

// Consolidado. `licenses` y `ia` vienen de summarizeLicenses / summarizeIa; cada uno puede ser null
// si su fuente no respondió (entonces queda en `no_disponible`).
export function consolidate({ licenses = null, ia = null, assistedRequests = null } = {}) {
  const bruto = [];
  const costos = [];
  const no_disponible = [];
  if (licenses) for (const m of licenses.bruto) addTo(bruto, m);
  else no_disponible.push({ key: 'licencias', label: 'Licencias (Warp Rent y Contratos)', motivo: 'El motor y el aviso firmado no respondieron.' });
  if (licenses) no_disponible.push({ key: 'comision_licencias', label: 'Comisión de PayPal y reembolsos de licencias', motivo: 'El motor solo informa el monto bruto de cada pago de licencia.' });
  if (ia) {
    if (ia.real?.gross_paid) for (const m of ia.real.gross_paid) addTo(bruto, m);
    else if (ia.real?.collected) no_disponible.push({ key: 'ia_bruto', label: 'Bruto de recargas de IA', motivo: `${ia.real.missing?.gross_paid || 0} cobro(s) sin monto bruto informado por Warp.` });
    if (ia.real?.provider_fee) for (const m of ia.real.provider_fee) costos.push({ ...m, key: 'ia_comision', label: 'Comisión de PayPal (recargas de IA reales)', en_neto: true });
    else if (ia.real?.collected) no_disponible.push({ key: 'ia_comision', label: 'Comisión de PayPal en recargas de IA', motivo: 'Warp aún no informa la comisión de algunos cobros.' });
    // El costo de IA de Warp incluye todo el consumo (también el de sitios de prueba): se informa
    // como costo conocido, pero no se resta del neto de los cobros reales.
    if (ia.costo_ia) costos.push({ ...ia.costo_ia, key: 'ia_costo', label: 'Costo del proveedor de IA (todo el consumo registrado)', en_neto: false });
    else no_disponible.push({ key: 'ia_costo', label: 'Costo del proveedor de IA', motivo: 'Warp no lo informó.' });
  } else {
    no_disponible.push({ key: 'ia', label: 'Recargas de IA', motivo: 'Warp no respondió.' });
  }
  no_disponible.push({ key: 'instalacion_asistida', label: 'Instalación asistida del asistente', motivo: `Se paga por WhatsApp, fuera del sistema; Rifex solo registra la solicitud${typeof assistedRequests === 'number' ? ` (${assistedRequests} solicitud(es))` : ''}.` });
  no_disponible.push({ key: 'desarrollo', label: 'Desarrollo a medida e integraciones', motivo: 'Se cotiza y cobra fuera de Rifex.' });
  // Neto por moneda = bruto − comisiones conocidas de esos mismos cobros. Si falta alguna comisión
  // (p. ej. la de licencias), el neto se rotula «parcial».
  const neto = bruto.map((b) => {
    const c = costos.filter((x) => x.en_neto && x.currency === b.currency).reduce((s, x) => s + x.amount, 0);
    return { currency: b.currency, amount: round2(b.amount - c) };
  });
  // fuentes: qué parte del bruto tiene respaldo; la interfaz lo dice en vez de suponer que están todas.
  return { bruto, costos, neto, neto_parcial: no_disponible.some((x) => /comision/.test(x.key)), no_disponible, fuentes: { licencias: Boolean(licenses), ia: Boolean(ia) } };
}

// Texto de respaldo del bruto según las fuentes que respondieron (nunca «licencias + IA» si falta una).
export function brutoHint(fuentes, testEnv = false) {
  if (testEnv) return 'Entorno DEV: son pagos de prueba (sandbox), no ingresos reales';
  const f = fuentes || {};
  if (f.licencias && f.ia) return 'Licencias + recargas de IA reales, sin doble conteo';
  if (f.licencias) return 'Solo licencias: las recargas de IA no están disponibles';
  if (f.ia) return 'Solo recargas de IA: las licencias no están disponibles';
  return 'Sin fuentes disponibles';
}
