// GET /api/admin/ops/sitio?siteId=… — detalle de un sitio del asistente: saldo, consumo de los
// últimos 30 días (una sola consulta al motor, solo al abrir el sitio) y sus recargas. Solo admins.
import { adminRoute, isFresh } from '@/lib/ops/apiGuard';
import { loadSiteDetail } from '@/lib/ops/server';

export default adminRoute(['GET'], async (req, res) => {
  const r = await loadSiteDetail(String(req.query.siteId || ''), { fresh: isFresh(req) });
  if (!r.ok) return res.status(400).json(r);
  return res.status(200).json(r);
});
