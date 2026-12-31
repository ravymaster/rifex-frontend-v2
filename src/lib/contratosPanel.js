// CONTRATOS UNIVERSALES — filas del panel /admin/contratos. Une dos orígenes por host + módulo:
// - contracts_sites: último reporte del plugin (instalación y versión);
// - contracts_license_payments: pagos confirmados por el servicio de licencias (aviso firmado
//   license.confirmed). Es la ÚNICA fuente del pago: sin aviso, el pago queda «Sin informar».
// Un sitio con pago confirmado y sin reporte del plugin (la 0.7.0 ya no reporta) aparece igual, con la
// versión «sin informar». Imports relativos: se prueba con node:test.
import { KNOWN_MODULES, statusView, siteHost } from "./contratosReport.js";
import { HISTORICAL_MODULES } from "./contratosLicenseNotice.js";
import { licensePaymentView, licenseEnds } from "./contratosLicenseNotice.js";

function view(r, pays, now) {
  const payment = licensePaymentView(pays);
  const paidUntil = licenseEnds(pays);
  let status = r.status;
  let status_view = statusView(r, now);
  if (paidUntil) {
    status = Date.parse(paidUntil) > now.getTime() ? "active" : "expired";
    status_view = statusView({ status, license_ends_at: paidUntil }, now);
  }
  const lastPay = pays.reduce((m, p) => (!m || Date.parse(p.last_received_at) > Date.parse(m) ? p.last_received_at : m), null);
  return {
    site_id: r.site_id,
    site_url: r.site_url,
    site_name: pays[0]?.site_name || "",
    installation_id: pays[0]?.installation_id || null,
    module: r.module,
    module_label: KNOWN_MODULES[r.module] || r.module,
    plugin_version: r.plugin_version || null,
    status,
    status_view,
    payment,
    simulated: !!r.simulated,
    reported_at: r.reported_at,
    first_seen_at: r.first_seen_at,
    received_at: r.received_at,
    last_activity: [r.received_at, lastPay].filter(Boolean).sort((a, b) => Date.parse(a) - Date.parse(b)).pop() || null,
  };
}

export function mergeSites(reports, payments, now = new Date()) {
  const byKey = new Map();
  for (const p of payments || []) {
    if (HISTORICAL_MODULES.includes(p.module)) continue;   // p. ej. warp-rent histórico: no es un módulo de Contratos
    const k = `${p.site_host}|${p.module}`;
    if (!byKey.has(k)) byKey.set(k, []);
    byKey.get(k).push(p);
  }
  const out = [];
  const used = new Set();
  for (const r of reports || []) {
    const k = `${siteHost(r.site_url)}|${r.module}`;
    used.add(k);
    out.push(view(r, byKey.get(k) || [], now));
  }
  for (const [k, pays] of byKey) {
    if (used.has(k)) continue;
    const p = pays[0];
    out.push(view({ site_id: null, site_url: p.site_url, module: p.module, plugin_version: null, status: "sin_estado", simulated: false, reported_at: null, first_seen_at: null, received_at: null }, pays, now));
  }
  return out.sort((a, b) => (Date.parse(b.last_activity) || 0) - (Date.parse(a.last_activity) || 0));
}
