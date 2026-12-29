// GET /api/admin/ops/productos — productos, versiones publicadas y descargas por versión. Solo admins.
import { adminRoute } from '@/lib/ops/apiGuard';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { loadProducts } from '@/lib/ops/server';

export default adminRoute(['GET'], async (_req, res) => {
  const r = await loadProducts(supabaseAdmin);
  return res.status(200).json({ ok: true, ...r, fetched_at: new Date().toISOString() });
});
