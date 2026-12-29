// GET /api/admin/ops/resumen[?fresh=1] — indicadores del Resumen general. Solo admins, solo lectura.
import { isDevStage } from '@/lib/environmentPolicy';
import { adminRoute, isFresh } from '@/lib/ops/apiGuard';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { loadInstallations, loadDownloads, loadProducts, loadFinance, loadSupportSummary, loadServiceStatus } from '@/lib/ops/server';

export default adminRoute(['GET'], async (req, res) => {
  const fresh = isFresh(req);
  const [inst, dl, prod, fin, sup, status] = await Promise.all([
    loadInstallations({ fresh }),
    loadDownloads(supabaseAdmin, { days: 30 }),
    loadProducts(supabaseAdmin),
    loadFinance(supabaseAdmin, { fresh }),
    loadSupportSummary(supabaseAdmin),
    loadServiceStatus(supabaseAdmin, { fresh: false }),
  ]);
  const iaSites = inst.sources.billing.ok ? inst.billing : null;
  return res.status(200).json({
    ok: true,
    products: prod.products.map((p) => ({ key: p.key, label: p.label, current: p.current, total_downloads: p.total_downloads })),
    downloads: dl.ok ? { total: dl.total, periodo: dl.periodo, serie: dl.serie, since: dl.since, productos: dl.productos.map((p) => ({ key: p.key, label: p.label, periodo: p.periodo, total: p.total })) } : null,
    installations: { counters: inst.counters, sources: inst.sources },
    licenses: inst.license_counters,
    ia: iaSites ? {
      sitios: iaSites.length,
      con_alerta: iaSites.filter((s) => s.estado && s.estado !== 'ok').length,
      estados: iaSites.reduce((a, s) => { const k = s.estado || 'sin_dato'; a[k] = (a[k] || 0) + 1; return a; }, {}),
    } : null,
    finance: { consolidated: fin.consolidated, licenses: fin.licenses ? { pagos: fin.licenses.pagos, bruto: fin.licenses.bruto } : null, ia_real: fin.ia ? fin.ia.real : null, ia_pruebas: fin.ia ? fin.ia.pruebas : null },
    support: sup,
    services: status.services.map((s) => ({ key: s.key, label: s.label, status: s.status })),
    test_env: isDevStage(),
    fetched_at: new Date().toISOString(),
  });
});
