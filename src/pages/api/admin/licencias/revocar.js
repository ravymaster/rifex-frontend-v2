// POST /api/admin/licencias/revocar — revoca una licencia en el motor (Warp License Universal). Solo admins.
// Por sitio + módulo, o por pago concreto (devuelve el período de ese pago). El motor avisa luego a Rifex con
// license.revoked (firmado), que es lo que actualiza el estado en el Centro de Operaciones.
import { resolveAdmin } from '@/lib/adminAuth';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { catalogEnv, validateRevoke, revokeLicense } from '@/lib/warpLicensingCatalog';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'method_not_allowed' });
  }
  const auth = await resolveAdmin(req);
  if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });
  const env = catalogEnv();
  if (!env) return res.status(503).json({ ok: false, error: 'catalogo_no_configurado' });
  const v = validateRevoke(req.body);
  if (!v.ok) return res.status(400).json({ ok: false, error: v.error });
  const r = await revokeLicense({ env, body: v.body });
  try {
    await supabaseAdmin.from('license_catalog_audit').insert({
      actor: auth.admin.email || auth.admin.id || 'admin', action: 'revoke', product_id: v.body.module || null,
      detail: v.body, result: r.ok ? 'ok' : String(r.error).slice(0, 60),
    });
  } catch (_) { /* no bloquea */ }
  if (!r.ok) return res.status(r.status >= 400 && r.status < 500 && r.status !== 401 && r.status !== 403 ? r.status : 502).json({ ok: false, error: r.error });
  return res.status(200).json({ ok: true });
}
