// GET /api/admin/temas/licencias — licencias Warp (Warp Rent y Contratos) leídas del motor. Solo admins
// (resolveAdmin), solo lectura. El token de lectura del motor queda en el servidor (src/lib/warpLicensingPanel.js).
import { resolveAdmin } from '@/lib/adminAuth';
import { fetchLicensing } from '@/lib/warpLicensingPanel';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ ok: false, error: 'method_not_allowed' });
  }
  const auth = await resolveAdmin(req);
  if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });
  const now = new Date();
  const r = await fetchLicensing({ now });
  if (!r.ok) return res.status(503).json({ ok: false, error: r.error });
  return res.status(200).json({ ok: true, rows: r.rows, fetched_at: now.toISOString() });
}
