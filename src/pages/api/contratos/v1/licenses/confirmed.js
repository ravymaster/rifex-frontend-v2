// POST /api/contratos/v1/licenses/confirmed — receptor del aviso firmado license.confirmed del
// servicio de licencias del Notebook (spec: contratos-universales d593faa,
// docs/integracion-rifex/aviso-firmado-licencia.md).
//
// 1. Lee el cuerpo crudo (sin re-serializar): la firma cubre los bytes exactos.
// 2. Firma HMAC-SHA256 de "<timestamp>.<cuerpo>" con CONTRATOS_LICENSING_SECRET → si no, 401.
// 3. Vigencia: |ahora − x-warp-timestamp| ≤ 300 s → si no, 401.
// 4. Valida el aviso → si no, 400.
// 5. Idempotente por paymentRef: un pago = una fila. Si ya existe, 200 sin duplicar y sin cambiar el
//    pago (tampoco el vencimiento); solo se anota la entrega. La base lo refuerza con un trigger.
// Sin secreto configurado (o < 32 caracteres): 503 y no se procesa nada.
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import {
  NOTICE_MAX_BYTES,
  MIN_SECRET_LENGTH,
  verifySignature,
  checkTimestamp,
  validateNotice,
  duplicateUpdate,
} from '@/lib/contratosLicenseNotice';

export const config = { api: { bodyParser: false } };

function readRaw(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) {
        reject(Object.assign(new Error('too_large'), { code: 'too_large' }));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'method_not_allowed' });
  }
  const secret = process.env.CONTRATOS_LICENSING_SECRET || '';
  if (secret.length < MIN_SECRET_LENGTH) return res.status(503).json({ ok: false, error: 'no_configurado' });

  let raw;
  try {
    raw = await readRaw(req, NOTICE_MAX_BYTES);
  } catch (e) {
    return res.status(e?.code === 'too_large' ? 413 : 400).json({ ok: false, error: e?.code === 'too_large' ? 'demasiado_grande' : 'cuerpo_invalido' });
  }

  const timestamp = String(req.headers['x-warp-timestamp'] || '').trim();
  if (!verifySignature(secret, timestamp, raw, req.headers['x-warp-signature'])) {
    return res.status(401).json({ ok: false, error: 'firma_invalida' });
  }
  if (!checkTimestamp(timestamp)) return res.status(401).json({ ok: false, error: 'aviso_vencido' });

  let body;
  try {
    body = JSON.parse(raw.toString('utf8'));
  } catch {
    return res.status(400).json({ ok: false, error: 'json_invalido' });
  }
  const v = validateNotice(body, req.headers['idempotency-key']);
  if (!v.ok) return res.status(400).json({ ok: false, error: v.error });
  const n = v.notice;

  // Alta: la clave primaria payment_ref impide duplicados aunque lleguen dos avisos a la vez.
  const now = new Date();
  const { data: inserted, error: insErr } = await supabaseAdmin
    .from('contracts_license_payments')
    .upsert({ ...n, received_at: now.toISOString(), last_received_at: now.toISOString(), deliveries: 1 }, { onConflict: 'payment_ref', ignoreDuplicates: true })
    .select('payment_ref');
  if (insErr) return res.status(503).json({ ok: false, error: 'no_disponible' });
  if (inserted && inserted.length) return res.status(200).json({ ok: true, payment_ref: n.payment_ref, duplicate: false });

  // Repetido: no se duplica ni cambia el pago (tampoco el vencimiento). Solo se anota la entrega.
  const { data: existing, error: selErr } = await supabaseAdmin
    .from('contracts_license_payments')
    .select('payment_ref,deliveries,site_host,module')
    .eq('payment_ref', n.payment_ref)
    .maybeSingle();
  if (selErr || !existing) return res.status(503).json({ ok: false, error: 'no_disponible' });
  if (existing.site_host !== n.site_host || existing.module !== n.module) {
    return res.status(409).json({ ok: false, error: 'payment_ref_de_otro_sitio' });
  }
  const { error: updErr } = await supabaseAdmin
    .from('contracts_license_payments')
    .update(duplicateUpdate(existing, n, now))
    .eq('payment_ref', n.payment_ref);
  if (updErr) return res.status(503).json({ ok: false, error: 'no_disponible' });
  return res.status(200).json({ ok: true, payment_ref: n.payment_ref, duplicate: true });
}
