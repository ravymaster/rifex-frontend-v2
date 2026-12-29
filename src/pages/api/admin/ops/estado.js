// GET /api/admin/ops/estado[?fresh=1] — estado de los servicios de Rifex y del motor. Solo admins.
import { adminRoute, isFresh } from '@/lib/ops/apiGuard';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { loadServiceStatus } from '@/lib/ops/server';

export default adminRoute(['GET'], async (req, res) => {
  const r = await loadServiceStatus(supabaseAdmin, { fresh: isFresh(req) });
  return res.status(200).json({ ok: true, ...r });
});
