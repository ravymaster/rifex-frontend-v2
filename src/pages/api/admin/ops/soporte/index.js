// GET /api/admin/ops/soporte?estado=&categoria=&q= — bandeja de soporte. Solo admins.
import { adminRoute } from '@/lib/ops/apiGuard';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { listTickets } from '@/lib/ops/supportServer';
import { STATUS_KEYS, CATEGORY_KEYS, countByStatus } from '@/lib/ops/support';

export default adminRoute(['GET'], async (req, res) => {
  const status = STATUS_KEYS.includes(req.query.estado) ? req.query.estado : null;
  const category = CATEGORY_KEYS.includes(req.query.categoria) ? req.query.categoria : null;
  const [list, all] = await Promise.all([
    listTickets(supabaseAdmin, { status, category, q: req.query.q }),
    supabaseAdmin.from('support_tickets').select('status').limit(5000),
  ]);
  if (!list.ok) return res.status(503).json({ ok: false, error: 'bandeja_no_disponible' });
  return res.status(200).json({ ok: true, tickets: list.tickets, counts: all.error ? null : countByStatus(all.data || []) });
});
