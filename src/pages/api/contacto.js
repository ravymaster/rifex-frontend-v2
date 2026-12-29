// src/pages/api/contacto.js
// RIFEX V4 A4 — el formulario de /contacto no tenía backend (el botón
// "Enviar" no hacía nada). Envía por email.
// CENTRO DE OPERACIONES (2026-12-29): además queda como caso en la bandeja de /admin/soporte
// (origen «contacto»). Si la bandeja no está disponible, el correo se envía igual.
import { sendEmail, __mailer_utils } from '@/lib/mailer';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { validateTicketInput } from '@/lib/ops/support';
import { createTicket, ipFingerprint } from '@/lib/ops/supportServer';
import { enforceRateLimit, resolveClientIp } from '@/lib/rateLimit';
import { CONTACT_EMAIL } from '@/lib/contactoOficial';

// Destino: correo oficial de contacto (2026-12-15). RIFEX_CONTACT_EMAIL sigue permitiendo cambiarlo por entorno.
const CONTACT_TO = process.env.RIFEX_CONTACT_EMAIL || CONTACT_EMAIL;

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'method_not_allowed' });

  const ip = resolveClientIp(req);
  if (await enforceRateLimit(req, res, { key: `contacto:${ipFingerprint('contacto', ip)}`, maxHits: 5, windowSeconds: 3600 })) return;

  const body = req.body || {};
  const name = String(body.name || '').slice(0, 200).trim();
  const email = String(body.email || '').trim();
  const subject = String(body.subject || '').slice(0, 200).trim();
  const message = String(body.message || '').slice(0, 4000).trim();

  if (!name || !subject || !message) return res.status(400).json({ ok: false, error: 'missing_fields' });
  if (!__mailer_utils.isValidEmail(email)) return res.status(400).json({ ok: false, error: 'invalid_email' });

  let code = null;
  const v = validateTicketInput({ name, email, subject, message, category: 'otro' });
  if (v.ok) {
    const created = await createTicket(supabaseAdmin, v.value, 'contacto').catch(() => ({ ok: false }));
    if (created.ok) code = created.ticket.code;
  }

  const esc = __mailer_utils.escapeHtml;
  const html = `
    <h2>Nuevo mensaje de contacto — Rifex</h2>
    <p><strong>Nombre:</strong> ${esc(name)}</p>
    <p><strong>Email:</strong> ${esc(email)}</p>
    <p><strong>Asunto:</strong> ${esc(subject)}</p>
    <p><strong>Mensaje:</strong><br>${esc(message).replace(/\n/g, '<br>')}</p>
  `;

  const result = await sendEmail({
    to: CONTACT_TO,
    subject: `[Contacto Rifex]${code ? ` ${code}` : ''} ${subject}`,
    html,
    text: `Nombre: ${name}\nEmail: ${email}\nAsunto: ${subject}\nMensaje: ${message}`,
    replyTo: email,
  });

  if (!result.ok) return res.status(502).json({ ok: false, error: 'send_failed' });
  return res.status(200).json({ ok: true });
}
