// GET /api/admin/ops/descargas?dias=7|30|90 — descargas por producto, versión, canal y día. Solo admins.
import { adminRoute } from '@/lib/ops/apiGuard';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { loadDownloads } from '@/lib/ops/server';

export default adminRoute(['GET'], async (req, res) => {
  const days = [7, 30, 90].includes(Number(req.query.dias)) ? Number(req.query.dias) : 30;
  const r = await loadDownloads(supabaseAdmin, { days });
  return res.status(200).json({ ok: true, available: r.ok, ...r, fetched_at: new Date().toISOString() });
});
