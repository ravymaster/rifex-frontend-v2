// GET  /api/admin/ops/soporte/[id] — caso + historial.
// POST /api/admin/ops/soporte/[id] { action: 'tomar' | 'estado' | 'nota' | 'responder', status?, body? }
// Solo admins. «responder» envía el correo al cliente (sin cuenta) y lo deja en el historial.
import { adminRoute } from '@/lib/ops/apiGuard';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { sendEmail } from '@/lib/mailer';
import { CONTACT_EMAIL } from '@/lib/contactoOficial';
import { getTicket, takeTicket, changeStatus, addNote, replyTicket } from '@/lib/ops/supportServer';
import { STATUS_KEYS, validateReply } from '@/lib/ops/support';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const REPLY_TO = process.env.RIFEX_CONTACT_EMAIL || CONTACT_EMAIL;

export default adminRoute(['GET', 'POST'], async (req, res, admin) => {
  const id = String(req.query.id || '');
  if (!UUID_RE.test(id)) return res.status(400).json({ ok: false, error: 'invalid_id' });
  const current = await getTicket(supabaseAdmin, id);
  if (!current.ok) return res.status(current.error === 'not_found' ? 404 : 503).json({ ok: false, error: current.error });
  if (req.method === 'GET') return res.status(200).json(current);

  const author = admin.email || (admin.viaDevDoor ? 'dev-door' : admin.id);
  const body = req.body || {};
  let r;
  if (body.action === 'tomar') r = await takeTicket(supabaseAdmin, current.ticket, author);
  else if (body.action === 'estado') {
    if (!STATUS_KEYS.includes(body.status)) return res.status(400).json({ ok: false, error: 'invalid_status' });
    r = await changeStatus(supabaseAdmin, current.ticket, body.status, author);
  } else if (body.action === 'nota' || body.action === 'responder') {
    const v = validateReply(body.body);
    if (!v.ok) return res.status(400).json({ ok: false, error: v.error });
    r = body.action === 'nota'
      ? await addNote(supabaseAdmin, current.ticket, v.value, author)
      : await replyTicket(supabaseAdmin, sendEmail, current.ticket, v.value, author, REPLY_TO);
  } else return res.status(400).json({ ok: false, error: 'invalid_action' });

  if (!r.ok) return res.status(r.error === 'invalid_transition' || r.error === 'conflict' ? 409 : 503).json({ ok: false, error: r.error });
  const fresh = await getTicket(supabaseAdmin, id);
  return res.status(200).json({ ...fresh, email_status: r.email_status || null });
});
