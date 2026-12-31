// GET /api/admin/contratos/sitios — instalaciones de Contratos Universales. Solo admins (resolveAdmin).
// Solo lectura. Une el reporte del plugin con los pagos confirmados por el servicio de licencias
// (ver src/lib/contratosPanel.js). El pago sale SOLO del aviso firmado license.confirmed.
import { resolveAdmin } from '@/lib/adminAuth';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { mergeSites } from '@/lib/contratosPanel';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ ok: false, error: 'method_not_allowed' });
  }
  const auth = await resolveAdmin(req);
  if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });
  const [reports, payments, revocations] = await Promise.all([
    supabaseAdmin
      .from('contracts_sites')
      .select('site_id,module,site_url,plugin_version,status,trial_ends_at,license_ends_at,reported_at,simulated,first_seen_at,received_at')
      .order('received_at', { ascending: false })
      .limit(500),
    supabaseAdmin
      .from('contracts_license_payments')
      .select('payment_ref,checkout_id,installation_id,site_url,site_host,site_name,module,expires_at,amount_usd,confirmed_at,last_received_at')
      .order('confirmed_at', { ascending: false })
      .limit(2000),
    supabaseAdmin
      .from('contracts_license_revocations')
      .select('event_ref,site_host,module,state,expires_at,reason,payment_ref,revoked_at')
      .order('revoked_at', { ascending: false })
      .limit(2000),
  ]);
  if (reports.error || payments.error) return res.status(503).json({ ok: false, error: 'no_disponible' });
  const now = new Date();
  // Sin la tabla de revocaciones (migración 2026-12-31 aún no aplicada) se sigue mostrando lo de antes.
  const revs = revocations.error ? [] : revocations.data;
  return res.status(200).json({ ok: true, sites: mergeSites(reports.data, payments.data, now, revs), fetched_at: now.toISOString() });
}
