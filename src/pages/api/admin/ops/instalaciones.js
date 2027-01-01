// GET /api/admin/ops/instalaciones[?fresh=1] — instalaciones registradas en el motor (licencias +
// sitios del asistente + saldo), cruzadas por origen normalizado. Solo admins, solo lectura.
import { adminRoute, isFresh } from '@/lib/ops/apiGuard';
import { loadInstallations } from '@/lib/ops/server';

export default adminRoute(['GET'], async (req, res) => {
  const r = await loadInstallations({ fresh: isFresh(req) });
  const { billing, ...rest } = r;
  return res.status(200).json({ ok: true, ...rest });
});
