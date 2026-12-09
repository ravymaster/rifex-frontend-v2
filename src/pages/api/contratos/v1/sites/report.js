// POST /api/contratos/v1/sites/report — reporte de una instalación de Contratos Universales.
// Lo envía el plugin (CU_License::report_panel) con Authorization: Bearer <site_token>, sin esperar
// respuesta. Solo se acepta si el SHA-256 del token está registrado para ese site_id, host y módulo
// (public.contracts_site_tokens). Se guarda solo el último estado; nunca contratos, firmas ni Finanzas.
// Ver src/lib/contratosReport.js.
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { bearerToken, sha256Hex, validateReport, checkTokenRow, rowFromReport } from '@/lib/contratosReport';

export const config = { api: { bodyParser: { sizeLimit: '4kb' } } };

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'method_not_allowed' });
  }
  const token = bearerToken(req.headers.authorization);
  if (!token) return res.status(401).json({ ok: false, error: 'token_requerido' });
  const v = validateReport(req.body);
  if (!v.ok) return res.status(400).json({ ok: false, error: v.error });
  let tokenRow = null;
  try {
    const { data, error } = await supabaseAdmin
      .from('contracts_site_tokens')
      .select('site_id,site_host,module,source,revoked_at')
      .eq('token_sha256', sha256Hex(token))
      .maybeSingle();
    if (error) return res.status(503).json({ ok: false, error: 'no_disponible' });
    tokenRow = data;
  } catch {
    return res.status(503).json({ ok: false, error: 'no_disponible' });
  }
  const chk = checkTokenRow(tokenRow, v.report);
  if (!chk.ok) return res.status(401).json({ ok: false, error: chk.error });
  const row = rowFromReport(v.report, chk.source);
  const { error } = await supabaseAdmin.from('contracts_sites').upsert(row, { onConflict: 'site_id,module' });
  if (error) return res.status(503).json({ ok: false, error: 'no_disponible' });
  return res.status(200).json({ ok: true });
}
