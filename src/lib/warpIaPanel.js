// src/lib/warpIaPanel.js
// Panel «Warp IA» (/ia) — cliente de SOLO LECTURA hacia la API de billing de
// Warp DEV (contrato del Note: ENTREGA_LENOVO_WARP_BILLING_API, 2026-11-27).
// Solo se usa en el servidor de Rifex (src/pages/api/ia/[vista].js); la URL y
// la credencial nunca llegan al navegador.
//
// Reglas:
// - Warp es la fuente de verdad. Rifex no guarda ni duplica saldos, recargas
//   ni consumo, y no procesa cobros: solo GET a las rutas de lectura.
// - Nunca se usa la credencial admin de Warp ni la ruta v1 de resumen.
// - Un dato que Warp no entrega queda en null y la UI muestra «No disponible».
// - Solo pasan los campos de la lista blanca; ids de pago del proveedor y el
//   resto de la respuesta se descartan.
//
// Variables privadas del servidor (nunca NEXT_PUBLIC_*):
//   WARP_BILLING_API_URL          — base de Warp DEV
//   WARP_BILLING_READ_TOKEN       — credencial de solo lectura (Bearer)
//   WARP_PROD_BILLING_API_URL     — base de Warp PROD (solo Ganancias, https)
//   WARP_PROD_BILLING_READ_TOKEN  — credencial de solo lectura de Warp PROD
//
// Fuentes: 'dev' y 'prod'. Con WARP_IA_SOURCE_MODE=selector (Rifex DEV) solo
// Ganancias elige fuente y la predeterminada es 'dev'; sin esa variable
// (rifex.pro) todas las pestañas leen únicamente 'prod' (src/lib/warpIaSourceMode.js). Cada fuente usa
// únicamente sus propias variables; nunca hay respaldo de una a otra. Si PROD
// no está configurado, apunta a la misma base o usa la misma credencial que
// DEV, se responde «no disponible» en vez de mostrar datos de DEV como PROD.

import { normalizeInstallation, installationCounters } from './warpIaInstallations.js';
import { SIN_TOPE } from './warpIaFormat.js';
import { computeEarnings, isValidPeriod, monthOf } from './warpIaEarnings.js';
import { sourceModeOf, defaultSourceFor, SOURCE_MODE_SELECTOR } from './warpIaSourceMode.js';

const ROUTES = Object.freeze({
  sites: '/api/v1/admin/billing/sites',
  recharges: '/api/v1/admin/billing/recharges',
  consumption: '/api/v1/admin/billing/consumption',
  finance: '/api/v1/admin/billing/finance',
});

// Id de sitio aceptado como filtro (se reenvía a Warp como `siteId`).
export const SITE_ID_RE = /^[A-Za-z0-9_.:-]{1,120}$/;

export const WARP_IA_VIEWS = Object.freeze({
  clientes: { title: 'Clientes y sitios' },
  recargas: { title: 'Recargas' },
  consumo: { title: 'Consumo' },
  finanzas: { title: 'Finanzas (interno)' },
  ganancias: { title: 'Ganancias (interno)' },
  instalaciones: { title: 'Instalaciones' },
});

const TIMEOUT_MS = 8000;
const MAX_ROWS = 500;
const MAX_SITES_CONSUMPTION = 50;
const CONSUMPTION_DAYS = 30;

export function warpIaConfigured(env = process.env) {
  return Boolean(env.WARP_BILLING_API_URL && env.WARP_BILLING_READ_TOKEN);
}

// Lista cerrada de fuentes. El navegador solo elige una clave; la URL y la
// credencial salen siempre de variables del servidor.
export const WARP_IA_SOURCES = Object.freeze({
  dev: { key: 'dev', label: 'Warp DEV' },
  prod: { key: 'prod', label: 'Warp PROD · solo lectura' },
});
export const DEFAULT_SOURCE = 'dev';
export function isValidSource(v) {
  return typeof v === 'string' && Object.prototype.hasOwnProperty.call(WARP_IA_SOURCES, v);
}

const baseOf = (u) => String(u || '').trim().replace(/\/+$/, '').toLowerCase();

// Devuelve { env } con la forma que usa getJson, o { reason } si la fuente
// no puede leerse. PROD exige https y no puede coincidir con DEV.
export function resolveSourceEnv(source, env = process.env) {
  if (source === 'dev') {
    return warpIaConfigured(env)
      ? { env: { WARP_BILLING_API_URL: env.WARP_BILLING_API_URL, WARP_BILLING_READ_TOKEN: env.WARP_BILLING_READ_TOKEN } }
      : { reason: 'api_no_configurada' };
  }
  if (source === 'prod') {
    const url = env.WARP_PROD_BILLING_API_URL;
    const token = env.WARP_PROD_BILLING_READ_TOKEN;
    if (!url || !token) return { reason: 'prod_no_configurado' };
    if (!/^https:\/\//i.test(String(url).trim())) return { reason: 'prod_no_configurado' };
    if (baseOf(url) === baseOf(env.WARP_BILLING_API_URL) || token === env.WARP_BILLING_READ_TOKEN) return { reason: 'prod_igual_a_dev' };
    return { env: { WARP_BILLING_API_URL: String(url).trim(), WARP_BILLING_READ_TOKEN: token } };
  }
  return { reason: 'fuente_desconocida' };
}

const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const str = (v) => (v === undefined || v === null || v === '' ? null : String(v).slice(0, 200));
const bool = (v) => (typeof v === 'boolean' ? v : null);

// Montos con moneda explícita (contrato USD del 28-11): { currency, amount }.
// Rifex nunca convierte: cada monto se muestra en la moneda que trae Warp.
// Los campos antiguos `*Clp` solo se leen en billeteras CLP; en billeteras USD
// se ignoran (Warp los manda en null o como referencia que no se muestra).
const CURRENCY = /^[A-Z]{3}$/;
const cur = (v) => (typeof v === 'string' && CURRENCY.test(v) ? v : null);
const moneyOf = (currency, amount) => (cur(currency) && num(amount) !== null ? { currency, amount } : null);
const money = (o) => (o && typeof o === 'object' ? moneyOf(o.currency, o.amount) : null);
const has = (o, k) => Boolean(o) && Object.prototype.hasOwnProperty.call(o, k);

// Moneda de la billetera: `walletCurrency`; en la forma anterior al 28-11
// solo existía `currency` (siempre CLP).
export function walletCurrencyOf(x) {
  return cur(x?.walletCurrency) || cur(x?.currency);
}

// Tope de gasto: en USD, `null` explícito de Warp = sin tope; campo ausente =
// no disponible. En CLP se conserva el comportamiento anterior.
function capOf(s, wallet, usdKey, clpKey) {
  if (wallet === 'USD') {
    if (!has(s, usdKey)) return null;
    return s[usdKey] === null ? SIN_TOPE : moneyOf('USD', s[usdKey]);
  }
  if (wallet === 'CLP') return moneyOf('CLP', s?.[clpKey]);
  return null;
}

class WarpIaError extends Error {
  constructor(reason) {
    super(reason);
    this.reason = reason;
  }
}

async function getJson(env, fetchImpl, route, query = {}) {
  const base = String(env.WARP_BILLING_API_URL).replace(/\/+$/, '');
  const qs = new URLSearchParams(
    Object.entries(query)
      .filter(([, v]) => v !== undefined && v !== null && v !== '')
      .map(([k, v]) => [k, String(v)])
  ).toString();
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetchImpl(`${base}${route}${qs ? `?${qs}` : ''}`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${env.WARP_BILLING_READ_TOKEN}`, Accept: 'application/json' },
      cache: 'no-store',
      signal: ctrl.signal,
    });
    if (res.status === 401 || res.status === 403) throw new WarpIaError('warp_rechaza_credencial');
    if (!res.ok) throw new WarpIaError('warp_no_responde');
    const json = await res.json().catch(() => null);
    if (!json || json.ok !== true) throw new WarpIaError('formato_no_reconocido');
    return json;
  } catch (e) {
    if (e instanceof WarpIaError) throw e;
    throw new WarpIaError('warp_no_responde');
  } finally {
    clearTimeout(timer);
  }
}

export function normalizeSite(s) {
  const providers = Array.isArray(s?.providers)
    ? s.providers.map((p) => str(typeof p === 'string' ? p : p?.provider || p?.name)).filter(Boolean)
    : null;
  const wallet = walletCurrencyOf(s);
  const clp = wallet === 'CLP';
  const amountOf = (key, legacyClpKey) => money(s?.[key]) || (clp ? moneyOf('CLP', s?.[legacyClpKey]) : null);
  return {
    site_id: str(s?.siteId),
    site_name: str(s?.name),
    estado: str(s?.estado),
    billing_enabled: bool(s?.billingEnabled),
    wallet_currency: wallet,
    balance: amountOf('balance', 'balanceClp'),
    reserved: amountOf('reserved', 'reservedClp'),
    day_consumption: amountOf('dayConsumption', 'dayConsumptionClp'),
    month_consumption: amountOf('monthConsumption', 'monthConsumptionClp'),
    daily_cap: capOf(s, wallet, 'dailyCapUsd', 'dailyCapClp'),
    monthly_cap: capOf(s, wallet, 'monthlyCapUsd', 'monthlyCapClp'),
    min_balance: amountOf('minBalance', 'minBalanceClp'),
    providers: providers === null ? null : providers.length ? providers.join(', ') : 'Ninguno configurado',
  };
}

export function normalizeRecharge(r) {
  const out = {
    topup_id: str(r?.topupId),
    site_id: str(r?.siteId),
    site_name: str(r?.siteName),
    provider: str(r?.provider),
    // Entorno del pago en el proveedor ('sandbox' | 'live'), tal como lo informe
    // Warp. Sin el campo queda null («No disponible»): no se deduce del sitio.
    payment_environment: str(r?.paymentEnvironment),
    // Propósito del pago, registrado por Warp al crear la orden (contrato v2,
    // 05-12: "test" | null; null = recarga normal o histórico sin evidencia).
    // Mientras Warp no exponga la clave, `payment_purpose_reported` es false.
    payment_purpose: str(r?.paymentPurpose),
    payment_purpose_reported: has(r, 'paymentPurpose'),
    status: str(r?.status),
    failure_code: str(r?.failureCode),
    requested_amount: moneyOf(r?.currency, r?.requestedAmount),
    // Lo que se acredita, en la moneda de la billetera. `creditExpectedClp`
    // solo cuenta si Warp no manda el objeto (recargas CLP anteriores al 28-11).
    credit_expected: money(r?.creditExpected) || moneyOf('CLP', r?.creditExpectedClp),
    created_at: num(r?.createdAt),
    provider_status: str(r?.providerStatus),
    payment_confirmed: bool(r?.paymentConfirmed),
    confirmed_at: num(r?.confirmedAt),
    balance_credited: bool(r?.balanceCredited),
    credited_at: num(r?.creditedAt),
    note: str(r?.note),
    // Captura PayPal (contrato Warp 04-12): bruto, comisión real y neto, cada
    // uno {currency, amount} o null mientras Warp no lo tenga.
    gross_paid: money(r?.grossPaid),
    provider_fee: money(r?.providerFee),
    net_received: money(r?.netReceived),
    fee_status: str(r?.feeStatus),
    reversed_amount: money(r?.reversedAmount),
  };
  out.payment_env = paymentEnvironmentOf(out);
  out.counts_as_payment = isCollected(out);
  return out;
}

// Entorno del pago en el proveedor. Solo 'live' y 'sandbox' identifican un
// pago; null, ausente o un valor desconocido queda «sin identificar» y nunca
// entra en el total Live. Que la fuente sea Warp DEV no dice nada del entorno.
export const PAYMENT_ENVIRONMENTS = Object.freeze(['live', 'sandbox', 'unknown']);
export function paymentEnvironmentOf(r) {
  const v = r?.payment_environment;
  return v === 'live' || v === 'sandbox' ? v : 'unknown';
}

// Cobro = pago confirmado por el proveedor, no revertido ni fallido. Los
// intentos pendientes siguen en el historial pero no suman.
export function isCollected(r) {
  return r?.payment_confirmed === true && r?.status !== 'reversed' && r?.status !== 'failed';
}

// Totales de pagos por entorno, por moneda y sin convertir. Si a un cobro le
// falta el dato, el total de ese campo es null con el conteo de pagos sin dato
// (nunca una suma parcial ni un cero). El neto es lo que informa PayPal
// después de su comisión: no es saldo bancario ni ganancia.
export function summarizePayments(items) {
  const out = {};
  for (const env of PAYMENT_ENVIRONMENTS) {
    out[env] = { environment: env, collected: 0, not_collected: 0, gross_paid: [], provider_fee: [], net_received: [], missing: { gross_paid: 0, provider_fee: 0, net_received: 0 } };
  }
  for (const r of Array.isArray(items) ? items : []) {
    const g = out[r?.payment_env || paymentEnvironmentOf(r)];
    if (!isCollected(r)) {
      g.not_collected += 1;
      continue;
    }
    g.collected += 1;
    for (const k of ['gross_paid', 'provider_fee', 'net_received']) {
      const m = money(r[k]);
      if (!m) {
        g.missing[k] += 1;
        continue;
      }
      let e = g[k].find((x) => x.currency === m.currency);
      if (!e) g[k].push((e = { currency: m.currency, units: 0 }));
      e.units += Math.round(m.amount * 1e6);
    }
  }
  for (const g of Object.values(out)) {
    for (const k of ['gross_paid', 'provider_fee', 'net_received']) {
      g[k] = g.missing[k] > 0 ? null : g[k].map((e) => ({ currency: e.currency, amount: e.units / 1e6 }));
    }
  }
  return out;
}

// Vista interna de finanzas (GET /finance). Los campos *Usd son números en
// USD; un null de Warp queda null («No disponible»). El saldo sin consumir es
// un pasivo con el cliente, no ganancia: se muestra aparte y nunca se suma.
export function normalizeFinance(x) {
  const usd = (k) => moneyOf('USD', x?.[k]);
  return {
    site_id: str(x?.siteId),
    site_name: str(x?.siteName),
    gross_collected: usd('grossCollectedUsd'),
    payments_credited: num(x?.paymentsCredited),
    reversed: usd('reversedUsd'),
    provider_fee: usd('providerFeeUsd'),
    provider_fee_pending: num(x?.providerFeePendingPayments),
    net_received: usd('netReceivedUsd'),
    net_received_pending: num(x?.netReceivedPendingPayments),
    charged_consumption: usd('chargedConsumptionUsd'),
    ai_cost: usd('aiCostUsd'),
    consumption_margin: usd('consumptionMarginUsd'),
    unconsumed_balance: usd('unconsumedBalanceUsd'),
    markup: num(x?.markup),
  };
}

// Consumo de un sitio → filas por mes y por día. Si Warp solo observa el gasto
// (source governor_only, sin billetera), el costo de OpenAI del mes viene de
// observedByGovernor y el monto descontado queda «No disponible».
export function normalizeConsumption(site, c) {
  const wallet = walletCurrencyOf(c) || site.wallet_currency;
  const base = {
    site_id: str(c?.siteId) || site.site_id,
    site_name: site.site_name,
    source: str(c?.source),
    wallet_billing: bool(c?.walletBilling),
    wallet_currency: wallet,
  };
  const charged = (x) => money(x?.charged) || (wallet === 'CLP' ? moneyOf('CLP', x?.chargedClp) : null);
  const rows = [];
  for (const m of Array.isArray(c?.months) ? c.months : []) {
    rows.push({ ...base, kind: 'Mes', period: str(m?.month), openai_cost_usd: num(m?.openaiCostUsd), charged: charged(m) });
  }
  for (const d of Array.isArray(c?.days) ? c.days : []) {
    rows.push({ ...base, kind: 'Día', period: str(d?.day), openai_cost_usd: num(d?.openaiCostUsd), charged: charged(d) });
  }
  const g = c?.observedByGovernor;
  if (!rows.length && g) {
    rows.push({ ...base, kind: 'Mes (observado)', period: str(g.month), openai_cost_usd: num(g.monthSpentUsd), charged: null });
  }
  if (!rows.length) rows.push({ ...base, kind: null, period: null, openai_cost_usd: null, charged: null });
  return rows;
}

// Consumo de /consumption reducido a lo que usa Ganancias (USD).
export function earningsConsumption(c) {
  if (!c || typeof c !== 'object') return { ok: false };
  const usdAmount = (x) => {
    const m = money(x?.charged);
    return m && m.currency === 'USD' ? m.amount : null;
  };
  const g = c.observedByGovernor;
  return {
    ok: true,
    wallet_billing: bool(c.walletBilling),
    months: Array.isArray(c.months)
      ? c.months.map((m) => ({ month: str(m?.month), charged_usd: usdAmount(m), ai_cost_usd: num(m?.openaiCostUsd) }))
      : null,
    observed: g ? { month: str(g.month), spent_usd: num(g.monthSpentUsd) } : null,
  };
}

// Libro de un sitio: solo los campos que usa Ganancias.
export function earningsLedger(site) {
  const l = site?.ledger;
  if (!Array.isArray(l)) return null;
  return l.map((mv) => ({ type: str(mv?.type), at: num(mv?.at), shortfallUsd: num(mv?.shortfallUsd), openaiCostUsd: num(mv?.openaiCostUsd) }));
}

async function readEarnings(env, fetchImpl, period) {
  const [s, r, f] = await Promise.all([
    getJson(env, fetchImpl, ROUTES.sites),
    // Fila por fila desde /recharges, solo PayPal (contrato de ganancias 05-12).
    getJson(env, fetchImpl, ROUTES.recharges, { provider: 'paypal', limit: MAX_ROWS }),
    getJson(env, fetchImpl, ROUTES.finance).catch(() => null),
  ]);
  if (!Array.isArray(s.sites) || !Array.isArray(r.recharges)) throw new WarpIaError('formato_no_reconocido');
  const sites = s.sites.slice(0, MAX_SITES_CONSUMPTION).map(normalizeSite).filter((x) => x.site_id);
  const recharges = r.recharges.slice(0, MAX_ROWS).map(normalizeRecharge);
  const consumption = {};
  const ledgers = {};
  await Promise.all(
    sites.map(async (site) => {
      const [c, one] = await Promise.all([
        getJson(env, fetchImpl, ROUTES.consumption, { siteId: site.site_id, days: CONSUMPTION_DAYS }).catch(() => null),
        getJson(env, fetchImpl, ROUTES.sites, { siteId: site.site_id }).catch(() => null),
      ]);
      consumption[site.site_id] = earningsConsumption(c?.consumption);
      ledgers[site.site_id] = earningsLedger(one?.site);
    })
  );
  const unconsumed = {};
  const absorbed = {};
  const financeService = {};
  for (const x of Array.isArray(f?.finance?.sites) ? f.finance.sites : []) {
    const id = str(x?.siteId);
    if (!id) continue;
    unconsumed[id] = num(x?.unconsumedBalanceUsd);
    absorbed[id] = num(x?.absorbedAiCostUsd);
    financeService[id] = { charged: num(x?.chargedConsumptionUsd), ai_cost: num(x?.aiCostUsd) };
  }
  const out = computeEarnings({ sites, recharges, consumption, ledgers, unconsumed, absorbed, financeService, period, rowsRead: recharges.length, rowsLimit: MAX_ROWS });
  return {
    items: out.sites,
    meta: {
      period: out.period,
      periods: out.periods,
      segments: out.segments,
      mixed: out.mixed,
      purpose_reported: out.purpose_reported,
      commercial_reported: out.commercial_reported,
      undated_payments: out.undated_payments,
      recharges_partial: out.recharges_partial,
      finance_available: Boolean(f),
      as_of: str(f?.finance?.asOf),
    },
  };
}

export function defaultEarningsPeriod(now = Date.now()) {
  return monthOf(now);
}

async function readView(view, env, fetchImpl, siteId, period) {
  if (view === 'ganancias') return readEarnings(env, fetchImpl, period);
  if (view === 'finanzas') {
    const j = await getJson(env, fetchImpl, ROUTES.finance, { siteId });
    const f = j.finance;
    if (!f || !Array.isArray(f.sites)) throw new WarpIaError('formato_no_reconocido');
    return {
      items: f.sites.slice(0, MAX_ROWS).map(normalizeFinance),
      meta: {
        totals: f.totals && typeof f.totals === 'object' ? { ...normalizeFinance(f.totals), site_name: 'Total' } : null,
        as_of: str(f.asOf),
        site_id: siteId || null,
      },
    };
  }
  if (view === 'instalaciones') {
    // Mismo GET de sitios; solo se leen los campos de `installation` que
    // entregue Warp (ver src/lib/warpIaInstallations.js). Sin inferencias.
    const j = await getJson(env, fetchImpl, ROUTES.sites);
    if (!Array.isArray(j.sites)) throw new WarpIaError('formato_no_reconocido');
    const items = j.sites.slice(0, MAX_ROWS).map(normalizeInstallation);
    return { items, meta: { counters: installationCounters(items) } };
  }
  if (view === 'clientes') {
    const j = await getJson(env, fetchImpl, ROUTES.sites);
    if (!Array.isArray(j.sites)) throw new WarpIaError('formato_no_reconocido');
    return { items: j.sites.slice(0, MAX_ROWS).map(normalizeSite), meta: {} };
  }
  if (view === 'recargas') {
    const j = await getJson(env, fetchImpl, ROUTES.recharges, { siteId, limit: MAX_ROWS });
    if (!Array.isArray(j.recharges)) throw new WarpIaError('formato_no_reconocido');
    const items = j.recharges.slice(0, MAX_ROWS).map(normalizeRecharge);
    return {
      items,
      meta: {
        unmatched_payments: num(j.unmatchedPayments),
        site_id: siteId || null,
        rows_read: items.length,
        payment_totals: summarizePayments(items),
      },
    };
  }
  // consumo: siteId es obligatorio en Warp → se leen los sitios y luego cada uno.
  const s = await getJson(env, fetchImpl, ROUTES.sites);
  if (!Array.isArray(s.sites)) throw new WarpIaError('formato_no_reconocido');
  const sites = s.sites.slice(0, MAX_SITES_CONSUMPTION).map(normalizeSite).filter((x) => x.site_id);
  const parts = await Promise.all(
    sites.map(async (site) => {
      try {
        const j = await getJson(env, fetchImpl, ROUTES.consumption, { siteId: site.site_id, days: CONSUMPTION_DAYS });
        return normalizeConsumption(site, j.consumption);
      } catch {
        return normalizeConsumption(site, null);
      }
    })
  );
  return { items: parts.flat().slice(0, MAX_ROWS), meta: {} };
}

// `siteId` (opcional) filtra Recargas y Finanzas por sitio; se ignora en las
// demás vistas y solo se acepta si cumple SITE_ID_RE.
// Fuente que corresponde a una vista según el modo. Devuelve null si la
// fuente pedida no está permitida (nunca se cae a otra fuente).
export function sourceForView(view, requested, mode) {
  const def = defaultSourceFor(mode);
  if (requested === null || requested === undefined) return def;
  if (!isValidSource(requested)) return null;
  if (mode !== SOURCE_MODE_SELECTOR) return requested === 'prod' ? 'prod' : null;
  if (view !== 'ganancias') return requested === def ? def : null;
  return requested;
}

// Modo selector (Rifex DEV): `source` solo aplica a Ganancias y las demás
// vistas leen Warp DEV. Modo PROD (rifex.pro): todo lee Warp PROD. La
// respuesta lleva `source` y `source_mode` para que la UI rotule el motor.
export async function fetchWarpIaView(view, { env = process.env, fetchImpl = globalThis.fetch, siteId = null, period = null, source = null, mode = sourceModeOf(env) } = {}) {
  const wanted = sourceForView(view, source, mode);
  const src = wanted || defaultSourceFor(mode);
  const base = { source: src, source_label: WARP_IA_SOURCES[src].label, source_mode: mode };
  if (!Object.prototype.hasOwnProperty.call(WARP_IA_VIEWS, view)) {
    return { ...base, available: false, reason: 'vista_desconocida', items: [], meta: {} };
  }
  if (!wanted) return { ...base, available: false, reason: 'fuente_desconocida', items: [], meta: {} };
  const site = (view === 'recargas' || view === 'finanzas') && typeof siteId === 'string' && SITE_ID_RE.test(siteId) ? siteId : null;
  const resolved = resolveSourceEnv(src, env);
  if (!resolved.env) return { ...base, available: false, reason: resolved.reason, items: [], meta: {} };
  try {
    const per = view === 'ganancias' ? (isValidPeriod(period) ? period : defaultEarningsPeriod()) : null;
    const out = await readView(view, resolved.env, fetchImpl, site, per);
    return { ...base, available: true, reason: null, ...out };
  } catch (e) {
    return { ...base, available: false, reason: e?.reason || 'warp_no_responde', items: [], meta: {} };
  }
}
