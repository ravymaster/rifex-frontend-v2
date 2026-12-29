// POST /api/soporte — solicitud de soporte pública, SIN cuenta (nombre + correo). Crea un caso en la
// bandeja de /admin/soporte, avisa al equipo y envía un acuse con el número de caso al cliente.
// Límite: 5 solicitudes por hora por IP. La IP no se guarda: el limitador recibe solo una huella HMAC
// (ver ipFingerprint en src/lib/ops/supportServer.js). El caso no guarda IP ni datos del navegador.
import { sendEmail } from '@/lib/mailer';
import { enforceRateLimit, resolveClientIp } from '@/lib/rateLimit';
import { CONTACT_EMAIL } from '@/lib/contactoOficial';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { validateTicketInput } from '@/lib/ops/support';
import { createTicket, notifyNewTicket, ipFingerprint } from '@/lib/ops/supportServer';

const TEAM_TO = process.env.RIFEX_CONTACT_EMAIL || CONTACT_EMAIL;

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'method_not_allowed' });
  const ip = resolveClientIp(req);
  if (await enforceRateLimit(req, res, { key: `soporte:${ipFingerprint('soporte', ip)}`, maxHits: 5, windowSeconds: 3600 })) return;
  const v = validateTicketInput(req.body || {});
  if (!v.ok) return res.status(400).json({ ok: false, error: v.error });
  const created = await createTicket(supabaseAdmin, v.value, 'soporte');
  if (!created.ok) {
    // Sin bandeja disponible, la solicitud igual llega al equipo por correo.
    const fallback = await sendEmail({ to: TEAM_TO, subject: `[Soporte] ${v.value.subject}`, text: `${v.value.name} <${v.value.email}>\n${v.value.site_url || ''}\n\n${v.value.message}`, replyTo: v.value.email }).catch(() => ({ ok: false }));
    return fallback.ok ? res.status(200).json({ ok: true, code: null }) : res.status(502).json({ ok: false, error: 'send_failed' });
  }
  await notifyNewTicket(sendEmail, created.ticket, TEAM_TO);
  return res.status(200).json({ ok: true, code: created.ticket.code });
}
