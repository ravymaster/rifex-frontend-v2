// /api/admin/licencias/catalogo — catálogo dinámico de productos con licencia (Warp License Universal). Solo admins.
//   GET  → productos (integrados + catálogo), instalaciones en uso y auditoría del motor + la de Rifex.
//   POST → crea un producto. PUT → edita o habilita/deshabilita. Los integrados son de solo lectura.
// El token acotado del catálogo queda en el servidor (src/lib/warpLicensingCatalog.js). Cada cambio se registra en
// license_catalog_audit con el administrador que lo hizo.
import { resolveAdmin } from '@/lib/adminAuth';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { catalogEnv, fetchCatalog, saveProduct, validateProduct, BUILTIN_PRODUCTS } from '@/lib/warpLicensingCatalog';

async function audit(actor, action, productId, detail, result) {
  try {
    await supabaseAdmin.from('license_catalog_audit').insert({ actor, action, product_id: productId, detail, result: String(result).slice(0, 60) });
  } catch (_) { /* la auditoría nunca bloquea la respuesta */ }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!['GET', 'POST', 'PUT'].includes(req.method)) {
    res.setHeader('Allow', 'GET, POST, PUT');
    return res.status(405).json({ ok: false, error: 'method_not_allowed' });
  }
  const auth = await resolveAdmin(req);
  if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });
  const env = catalogEnv();
  if (!env) return res.status(503).json({ ok: false, error: 'catalogo_no_configurado' });
  const actor = auth.admin.email || auth.admin.id || 'admin';

  if (req.method === 'GET') {
    const r = await fetchCatalog({ env });
    if (!r.ok) return res.status(r.status === 401 || r.status === 403 ? 502 : 503).json({ ok: false, error: r.error });
    const local = await supabaseAdmin.from('license_catalog_audit').select('at,actor,action,product_id,result').order('at', { ascending: false }).limit(30);
    return res.status(200).json({ ok: true, engine_host: env.host, products: r.products, log: r.log, rifex_log: local.error ? [] : local.data, fetched_at: new Date().toISOString() });
  }

  const creating = req.method === 'POST';
  const v = validateProduct(req.body, { creating });
  if (!v.ok) return res.status(400).json({ ok: false, error: v.error, field: v.field });
  if (!creating && BUILTIN_PRODUCTS.includes(v.product.id)) return res.status(400).json({ ok: false, error: 'PRODUCT_RESERVED', field: 'id' });
  const action = creating ? 'create' : req.body?.toggle === true ? (v.product.enabled ? 'enable' : 'disable') : 'update';
  const r = await saveProduct({ env, product: v.product, creating });
  await audit(actor, action, v.product.id, { product: v.product, status: r.status }, r.ok ? 'ok' : r.error);
  if (!r.ok) return res.status(r.status >= 400 && r.status < 500 && r.status !== 401 && r.status !== 403 ? r.status : 502).json({ ok: false, error: r.error });
  return res.status(creating ? 201 : 200).json({ ok: true, product: v.product });
}
