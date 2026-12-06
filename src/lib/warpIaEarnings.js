// src/lib/warpIaEarnings.js
// Vista «Ganancias» de /ia — cálculo puro (sin red) sobre los contratos de
// Warp (CONTRATO_RECARGAS_WARP_PARA_RIFEX.md, 04-12; CONTRATO_GANANCIAS_RIFEX/
// CONTRATO_DATOS_GANANCIAS.md, 05-12) y la decisión de Doris del 2026-12-05
// (opción 2: `paymentPurpose` registrado en Warp; sin anotaciones en Rifex).
//
// Qué muestra, por período (mes UTC) y por sitio, en USD y sin convertir:
// - Cobros, fila por fila desde /recharges (PayPal): recargas brutas,
//   reversos, comisiones de PayPal (aparte) y neto recibido.
// - Servicio: consumo cobrado, costo real de IA y margen del servicio antes de
//   comisiones = consumo cobrado − costo real de IA.
// - Costo real de IA = costo de los turnos cobrados + costo absorbido por Warp
//   (`absorbedAiCostUsd` / movimientos `absorbed`: turnos de piloto cortados por
//   el tope, que no se cobran y no van en `aiCostUsd`). Así el absorbido entra
//   UNA vez y el margen coincide con `marginAfterAbsorbedUsd` de Warp.
// - Saldo actual (prepago pendiente de consumir): pasivo, no del período.
//
// Reglas:
// - Dato que Warp no informa = null («No disponible»), nunca 0. Un total con
//   datos faltantes no se muestra: se indica cuántos pagos tienen el dato.
// - `shortfallUsd` (el saldo no alcanzó y se cobró menos): el costo completo
//   ya está en el costo de IA, así que se muestra aparte y nunca se resta.
// - Cobro = pago confirmado y no fallido. Un reverso (`reversed`, puede ser
//   parcial) sigue en el bruto, como en /finance, y su monto va en «Reversos».
// - Clasificación de cada cobro (solo con datos de Warp, nada se deduce del
//   sitio): live + test → Pruebas Live; live + null u otro valor → Live sin
//   clasificar (instrucción de Rodrigo, 05-12); live + commercial → Live
//   comercial; sandbox → Sandbox; entorno null u otro → Sin entorno identificado.
// - Contrato v2 de Warp (05-12): `paymentPurpose` = "test" | null, sin valor
//   comercial explícito. Por eso:
//   · Pruebas Live existe en cuanto Warp expone la clave `paymentPurpose`.
//   · Live comercial queda «No disponible» hasta que alguna recarga traiga
//     "commercial" (no se trata null como comercial).
//   · Sin la clave, todo lo Live va a «Live sin clasificar».
// - Consumo, saldo y margen son por sitio. Van a un segmento solo si todos los
//   cobros del sitio son de ese segmento; si el sitio mezcla segmentos o no hay
//   evidencia (sin cobros), van a «Mixto / sin atribución».
// - Sitio sin billetera: US$0 cobrado y costo observado solo en los meses que
//   Warp informa.

export const EARNINGS_SEGMENTS = Object.freeze([
  { key: 'live_commercial', label: 'Live comercial' },
  { key: 'live_test', label: 'Pruebas Live' },
  { key: 'live_unclassified', label: 'Live sin clasificar' },
  { key: 'sandbox', label: 'Sandbox' },
  { key: 'unknown', label: 'Sin entorno identificado' },
]);
// Solo para métricas por sitio (consumo, saldo, margen): no recibe cobros.
export const MIXED = Object.freeze({ key: 'mixed', label: 'Mixto / sin atribución' });

export const PERIOD_ALL = 'todo';
const PERIOD_RE = /^\d{4}-(0[1-9]|1[0-2])$/;
// El libro de un sitio (`sites?siteId=`) trae solo los últimos 50 movimientos.
export const LEDGER_LIMIT = 50;

const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const micro = (v) => Math.round(v * 1e6);
const fromMicro = (u) => u / 1e6;

export function isValidPeriod(p) {
  return p === PERIOD_ALL || (typeof p === 'string' && PERIOD_RE.test(p));
}

export function monthOf(ms) {
  if (num(ms) === null) return null;
  const d = new Date(ms);
  if (Number.isNaN(d.getTime())) return null;
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

const inPeriod = (month, period) => period === PERIOD_ALL || month === period;

// Mes del cobro: fecha de confirmación del pago (UTC). Sin fecha de
// confirmación no se ubica en ningún mes (sí cuenta en «todo»).
export function paymentMonth(r) {
  return monthOf(r?.confirmed_at);
}

export function paymentSegment(r) {
  const env = r?.payment_environment;
  if (env === 'sandbox') return 'sandbox';
  if (env !== 'live') return 'unknown';
  if (r?.payment_purpose === 'commercial') return 'live_commercial';
  if (r?.payment_purpose === 'test') return 'live_test';
  return 'live_unclassified';
}

// Cobro para Ganancias: confirmado y no fallido (los reversos se muestran aparte).
export function earningsCollected(r) {
  return r?.payment_confirmed === true && r?.status !== 'failed';
}

// Monto revertido de un cobro: 0 si no está revertido; null si está revertido
// y Warp no informa el monto.
export function reversedOf(r) {
  if (r?.status !== 'reversed') return 0;
  return r?.reversed_amount && r.reversed_amount.currency === 'USD' ? num(r.reversed_amount.amount) : null;
}

// Acumulador en micro-dólares con conteo de faltantes.
const acc = () => ({ units: 0, known: 0, missing: 0 });
function add(a, v) {
  const n = num(v);
  if (n === null) a.missing += 1;
  else {
    a.units += micro(n);
    a.known += 1;
  }
}
const usdOf = (m) => (m && m.currency === 'USD' ? num(m.amount) : null);
// Total: null si falta algún dato; `known`/`missing` dicen qué parte tiene dato.
const total = (a) => ({ usd: a.missing > 0 ? null : fromMicro(a.units), known: a.known, missing: a.missing });

// Consumo de un sitio en el período. `c` viene normalizado por warpIaPanel:
// { ok, wallet_billing, months: [{ month, charged_usd, ai_cost_usd }], observed }.
export function siteConsumption(c, period) {
  if (!c || c.ok !== true) return { charged: null, ai_cost: null };
  if (c.wallet_billing === false) {
    // Sin billetera: no se cobra nada; Warp solo observa el costo de un mes.
    const g = c.observed;
    const ai = g && g.month && period !== PERIOD_ALL && g.month === period ? num(g.spent_usd) : null;
    return { charged: 0, ai_cost: ai };
  }
  if (!Array.isArray(c.months)) return { charged: null, ai_cost: null };
  const ch = acc();
  const ai = acc();
  for (const m of c.months) {
    if (!inPeriod(m.month, period)) continue;
    add(ch, m.charged_usd);
    add(ai, m.ai_cost_usd);
  }
  return { charged: total(ch).usd, ai_cost: total(ai).usd };
}

// Costo absorbido por Warp en el período. `financeAbsorbed` es el total del
// sitio en /finance (todo el historial); los movimientos `absorbed` del libro
// dan la fecha, pero son solo los últimos 50.
export function siteAbsorbed(ledger, financeAbsorbed, period) {
  const fin = num(financeAbsorbed);
  if (fin === 0) return { absorbed: 0, partial: false }; // nada absorbido nunca
  if (period === PERIOD_ALL) return { absorbed: fin, partial: false };
  if (!Array.isArray(ledger)) return { absorbed: null, partial: false };
  let units = 0;
  let oldest = null;
  let missing = false;
  for (const mv of ledger) {
    const at = num(mv?.at);
    if (at !== null) oldest = oldest === null ? at : Math.min(oldest, at);
    if (mv?.type !== 'absorbed' || monthOf(at) !== period) continue;
    const c = num(mv?.openaiCostUsd);
    if (c === null) missing = true;
    else units += micro(c);
  }
  const partial = ledger.length >= LEDGER_LIMIT && oldest !== null && monthOf(oldest) >= period;
  // Libro incompleto para el período o movimiento sin costo: no se adivina.
  if (partial || missing) return { absorbed: null, partial };
  return { absorbed: fromMicro(units), partial: false };
}

// Faltante (shortfallUsd) del período desde los últimos movimientos del libro.
// Parcial si el libro llegó lleno y su movimiento más antiguo no es anterior
// al período (pudo haber movimientos del período que no se leyeron).
export function siteShortfall(ledger, period) {
  if (!Array.isArray(ledger)) return { shortfall: null, partial: false };
  let units = 0;
  let oldest = null;
  for (const mv of ledger) {
    const at = num(mv?.at);
    if (at !== null) oldest = oldest === null ? at : Math.min(oldest, at);
    if (mv?.type !== 'debit' || !inPeriod(monthOf(at), period)) continue;
    const s = num(mv?.shortfallUsd);
    if (s !== null) units += micro(s); // null = el saldo cubrió todo
  }
  const full = ledger.length >= LEDGER_LIMIT;
  const partial = full && (period === PERIOD_ALL || (oldest !== null && monthOf(oldest) >= period));
  return { shortfall: fromMicro(units), partial };
}

// Segmento de un sitio para consumo, saldo y margen (según todos sus cobros).
export function siteSegment(siteId, collected) {
  const segs = new Set(collected.filter((r) => r.site_id === siteId).map(paymentSegment));
  if (segs.size === 1) return { segment: [...segs][0], reason: null };
  return { segment: MIXED.key, reason: segs.size === 0 ? 'sin_evidencia' : 'segmentos_mezclados' };
}

function paymentTotals(rows) {
  const gross = acc();
  const reversed = acc();
  const fee = acc();
  const net = acc();
  for (const r of rows) {
    add(gross, usdOf(r.gross_paid));
    add(reversed, reversedOf(r));
    add(fee, usdOf(r.provider_fee));
    add(net, usdOf(r.net_received));
  }
  return { payments: rows.length, gross: total(gross), reversed: total(reversed), fee: total(fee), net: total(net) };
}

const SERVICE_KEYS = ['charged', 'ai_cost_billed', 'absorbed', 'ai_cost', 'margin', 'unconsumed_balance', 'shortfall'];

function serviceTotals(rows) {
  const out = {};
  for (const k of SERVICE_KEYS) {
    const a = acc();
    for (const s of rows) add(a, s[k]);
    out[k] = total(a);
  }
  out.shortfall_partial = rows.some((s) => s.shortfall_partial);
  out.absorbed_partial = rows.some((s) => s.absorbed_partial);
  return out;
}

// Entrada (normalizada por warpIaPanel):
//   sites:       [{ site_id, site_name, balance }]
//   recharges:   filas de normalizeRecharge (con payment_purpose_reported)
//   consumption: { [siteId]: consumo normalizado }
//   ledgers:     { [siteId]: ledger[] | null }
//   unconsumed:  { [siteId]: USD | null } (de /finance)
//   absorbed:    { [siteId]: USD | null } (absorbedAiCostUsd de /finance)
//   financeService: { [siteId]: { charged, ai_cost } } (chargedConsumptionUsd y
//                aiCostUsd de /finance): en «todo» se usan en lugar de sumar los
//                meses de /consumption (opción A del Notebook, 05-12).
export function computeEarnings({ sites = [], recharges = [], consumption = {}, ledgers = {}, unconsumed = {}, absorbed = {}, financeService = {}, period = PERIOD_ALL, rowsRead = 0, rowsLimit = 500 } = {}) {
  // ¿Warp ya expone paymentPurpose? Basta que una recarga traiga la clave.
  const purposeReported = recharges.some((r) => r?.payment_purpose_reported === true);
  // ¿Warp marca pagos comerciales de forma explícita? (contrato v2: todavía no)
  const commercialReported = recharges.some((r) => r?.payment_purpose === 'commercial');
  const collected = recharges.filter(earningsCollected);
  const periodPayments = collected.filter((r) => period === PERIOD_ALL || paymentMonth(r) === period);
  const undated = collected.filter((r) => paymentMonth(r) === null).length;

  const months = new Set();
  for (const r of collected) {
    const m = paymentMonth(r);
    if (m) months.add(m);
  }
  for (const c of Object.values(consumption)) {
    for (const m of Array.isArray(c?.months) ? c.months : []) if (PERIOD_RE.test(m.month || '')) months.add(m.month);
    if (c?.observed?.month && PERIOD_RE.test(c.observed.month)) months.add(c.observed.month);
  }

  const byId = new Map();
  for (const s of sites) if (s?.site_id) byId.set(s.site_id, { site_id: s.site_id, site_name: s.site_name || null, balance: usdOf(s.balance) });
  for (const r of recharges) if (r?.site_id && !byId.has(r.site_id)) byId.set(r.site_id, { site_id: r.site_id, site_name: r.site_name || null, balance: null });

  const siteRows = [...byId.values()].map((s) => {
    const { segment, reason } = siteSegment(s.site_id, collected);
    const pay = paymentTotals(periodPayments.filter((r) => r.site_id === s.site_id));
    const c = consumption[s.site_id];
    // Historial completo con billetera: acumulados de /finance (el absorbido ya
    // viene aparte, en `absorbed`). Por mes: /consumption (solo turnos cobrados).
    const fs = financeService[s.site_id];
    const useFinance = period === PERIOD_ALL && fs && !(c?.ok === true && c.wallet_billing === false);
    const cons = useFinance ? { charged: num(fs.charged), ai_cost: num(fs.ai_cost) } : siteConsumption(c, period);
    // Sin billetera, el costo observado ya es el gasto total: no se suma absorbido.
    const ab = c?.ok === true && c.wallet_billing === false
      ? { absorbed: 0, partial: false }
      : siteAbsorbed(ledgers[s.site_id], Object.prototype.hasOwnProperty.call(absorbed, s.site_id) ? absorbed[s.site_id] : null, period);
    const aiCost = cons.ai_cost !== null && ab.absorbed !== null ? fromMicro(micro(cons.ai_cost) + micro(ab.absorbed)) : null;
    const margin = cons.charged !== null && aiCost !== null ? fromMicro(micro(cons.charged) - micro(aiCost)) : null;
    const sf = siteShortfall(ledgers[s.site_id], period);
    const fromFinance = Object.prototype.hasOwnProperty.call(unconsumed, s.site_id) ? num(unconsumed[s.site_id]) : null;
    return {
      site_id: s.site_id,
      site_name: s.site_name,
      segment,
      segment_reason: reason,
      payments: pay.payments,
      gross: pay.gross,
      reversed: pay.reversed,
      fee: pay.fee,
      net: pay.net,
      charged: cons.charged,
      ai_cost_billed: cons.ai_cost,
      absorbed: ab.absorbed,
      absorbed_partial: ab.partial,
      ai_cost: aiCost,
      margin,
      unconsumed_balance: fromFinance ?? s.balance,
      shortfall: sf.shortfall,
      shortfall_partial: sf.partial,
    };
  });

  const segments = EARNINGS_SEGMENTS.map(({ key, label }) => {
    if (key === 'live_test' && !purposeReported) return { key, label, available: false, reason: 'proposito_no_informado' };
    if (key === 'live_commercial' && !commercialReported) {
      return { key, label, available: false, reason: purposeReported ? 'comercial_no_registrado' : 'proposito_no_informado' };
    }
    const pay = paymentTotals(periodPayments.filter((r) => paymentSegment(r) === key));
    const rows = siteRows.filter((s) => s.segment === key);
    return { key, label, available: true, payments: pay.payments, gross: pay.gross, reversed: pay.reversed, fee: pay.fee, net: pay.net, sites: rows.length, ...serviceTotals(rows) };
  });
  const mixedRows = siteRows.filter((s) => s.segment === MIXED.key);
  const mixed = { key: MIXED.key, label: MIXED.label, available: true, sites: mixedRows.length, ...serviceTotals(mixedRows) };

  return {
    period,
    periods: [...months].sort().reverse(),
    segments,
    mixed,
    sites: siteRows.sort((a, b) => String(a.site_name || a.site_id).localeCompare(String(b.site_name || b.site_id), 'es')),
    purpose_reported: purposeReported,
    commercial_reported: commercialReported,
    undated_payments: undated,
    recharges_partial: rowsRead >= rowsLimit,
  };
}
