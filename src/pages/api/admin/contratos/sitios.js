// GET /api/admin/contratos/sitios — instalaciones de Contratos Universales (último reporte por sitio y
// módulo). Solo admins (resolveAdmin). Solo lectura. El pago se muestra solo si lo confirmó el servicio.
import { resolveAdmin } from '@/lib/adminAuth';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { KNOWN_MODULES, paymentView, statusView } from '@/lib/contratosReport';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ ok: false, error: 'method_not_allowed' });
  }
  const auth = await resolveAdmin(req);
  if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });
  const { data, error } = await supabaseAdmin
    .from('contracts_sites')
    .select('site_id,module,site_url,plugin_version,status,trial_ends_at,license_ends_at,payment_ref,payment_status,reported_at,token_source,simulated,first_seen_at,received_at')
    .order('received_at', { ascending: false })
    .limit(500);
  if (error) return res.status(503).json({ ok: false, error: 'no_disponible' });
  const now = new Date();
  const sites = (data || []).map((r) => ({
    site_id: r.site_id,
    site_url: r.site_url,
    module: r.module,
    module_label: KNOWN_MODULES[r.module] || r.module,
    plugin_version: r.plugin_version,
    status: r.status,
    status_view: statusView(r, now),
    payment: paymentView(r),
    simulated: !!r.simulated,
    reported_at: r.reported_at,
    first_seen_at: r.first_seen_at,
    received_at: r.received_at,
  }));
  return res.status(200).json({ ok: true, sites, fetched_at: now.toISOString() });
}
