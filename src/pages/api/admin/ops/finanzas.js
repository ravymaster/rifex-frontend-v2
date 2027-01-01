// GET /api/admin/ops/finanzas[?fresh=1] — ingresos consolidados sin doble conteo: licencias (motor +
// aviso firmado, unidos por paymentRef) y recargas de IA (por entorno). Bruto, costos conocidos y
// datos no disponibles por separado. Solo admins, solo lectura.
import { isDevStage } from '@/lib/environmentPolicy';
import { adminRoute, isFresh } from '@/lib/ops/apiGuard';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { loadFinance } from '@/lib/ops/server';

export default adminRoute(['GET'], async (req, res) => {
  const r = await loadFinance(supabaseAdmin, { fresh: isFresh(req) });
  return res.status(200).json({ ok: true, test_env: isDevStage(), ...r });
});
