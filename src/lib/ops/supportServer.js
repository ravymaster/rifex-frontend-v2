// src/lib/ops/supportServer.js
// Bandeja de soporte — operaciones de servidor (service role). Las usan /api/soporte (público, sin
// cuenta), /api/contacto (el formulario de contacto también queda en la bandeja) y
// /api/admin/ops/soporte/* (solo admins). El historial solo se agrega, nunca se edita.
import { randomBytes, createHash, createHmac } from 'node:crypto';
import { newTicketCode, canTransition, replyEmail, receiptEmail, teamEmail } from './support.js';

const TICKET_FIELDS = 'id, code, source, category, name, email, subject, message, site_url, status, assigned_to, assigned_at, resolved_at, created_at, updated_at';

export async function createTicket(supabase, value, source) {
  for (let i = 0; i < 4; i += 1) {
    const code = newTicketCode(randomBytes);
    const { data, error } = await supabase.from('support_tickets').insert({ ...value, code, source }).select(TICKET_FIELDS).single();
    if (!error) {
      await supabase.from('support_ticket_events').insert({ ticket_id: data.id, kind: 'creado', author: 'cliente', body: '' });
      return { ok: true, ticket: data };
    }
    if (error.code !== '23505') return { ok: false, error: 'db_error' };
  }
  return { ok: false, error: 'db_error' };
}

const emailStatus = (r) => (r?.skipped ? 'desactivado' : r?.ok ? 'enviado' : 'fallido');

// Correos al crear: aviso al equipo y acuse al cliente. Si el correo está apagado no falla nada.
export async function notifyNewTicket(sendEmail, ticket, teamTo) {
  const team = teamEmail(ticket);
  const receipt = receiptEmail(ticket);
  const [a, b] = await Promise.all([
    sendEmail({ to: teamTo, subject: team.subject, text: team.text, html: team.html, replyTo: ticket.email }).catch(() => ({ ok: false })),
    sendEmail({ to: ticket.email, subject: receipt.subject, text: receipt.text, html: receipt.html, replyTo: teamTo }).catch(() => ({ ok: false })),
  ]);
  return { team: emailStatus(a), receipt: emailStatus(b) };
}

export async function getTicket(supabase, id) {
  const { data, error } = await supabase.from('support_tickets').select(TICKET_FIELDS).eq('id', id).maybeSingle();
  if (error) return { ok: false, error: 'db_error' };
  if (!data) return { ok: false, error: 'not_found' };
  const ev = await supabase.from('support_ticket_events').select('id, kind, author, body, email_status, created_at').eq('ticket_id', id).order('created_at', { ascending: true }).limit(500);
  return { ok: true, ticket: data, events: ev.error ? [] : ev.data || [] };
}

export async function listTickets(supabase, { status = null, category = null, q = '' } = {}) {
  let query = supabase.from('support_tickets').select(TICKET_FIELDS).order('created_at', { ascending: false }).limit(300);
  if (status) query = query.eq('status', status);
  if (category) query = query.eq('category', category);
  const s = String(q || '').trim().slice(0, 80).replace(/[%,()]/g, ' ');
  if (s) query = query.or(`code.ilike.%${s}%,subject.ilike.%${s}%,email.ilike.%${s}%,name.ilike.%${s}%`);
  const { data, error } = await query;
  return error ? { ok: false, error: 'db_error' } : { ok: true, tickets: data || [] };
}

async function setStatus(supabase, ticket, to, author, extra = {}) {
  if (ticket.status === to) return { ok: true, ticket };
  if (!canTransition(ticket.status, to)) return { ok: false, error: 'invalid_transition' };
  const now = new Date().toISOString();
  const patch = { status: to, updated_at: now, ...extra };
  if (to === 'resuelto') patch.resolved_at = now;
  if (to !== 'resuelto' && ticket.status === 'resuelto') patch.resolved_at = null;
  const { data, error } = await supabase.from('support_tickets').update(patch).eq('id', ticket.id).eq('status', ticket.status).select(TICKET_FIELDS).maybeSingle();
  if (error) return { ok: false, error: 'db_error' };
  if (!data) return { ok: false, error: 'conflict' };
  await supabase.from('support_ticket_events').insert({ ticket_id: ticket.id, kind: 'estado', author, body: `${ticket.status} → ${to}` });
  return { ok: true, ticket: data };
}

// Tomar el caso: queda asignado a quien lo toma (y pasa a «asignado» si estaba nuevo).
export async function takeTicket(supabase, ticket, author) {
  const now = new Date().toISOString();
  const patch = { assigned_to: author, assigned_at: now, updated_at: now };
  if (ticket.status === 'nuevo') patch.status = 'asignado';
  const { data, error } = await supabase.from('support_tickets').update(patch).eq('id', ticket.id).select(TICKET_FIELDS).maybeSingle();
  if (error || !data) return { ok: false, error: 'db_error' };
  await supabase.from('support_ticket_events').insert({ ticket_id: ticket.id, kind: 'asignacion', author, body: `Asignado a ${author}` });
  return { ok: true, ticket: data };
}

export async function changeStatus(supabase, ticket, to, author) {
  return setStatus(supabase, ticket, to, author);
}

export async function addNote(supabase, ticket, body, author) {
  const { error } = await supabase.from('support_ticket_events').insert({ ticket_id: ticket.id, kind: 'nota', author, body });
  if (error) return { ok: false, error: 'db_error' };
  await supabase.from('support_tickets').update({ updated_at: new Date().toISOString() }).eq('id', ticket.id);
  return { ok: true, ticket };
}

// Responder al cliente por correo (sin cuenta). La respuesta queda en el historial con el estado del
// envío. Un caso nuevo o asignado pasa a «en atención»; si nadie lo había tomado, queda asignado.
export async function replyTicket(supabase, sendEmail, ticket, body, author, replyTo) {
  const mail = replyEmail({ ticket, body });
  const sent = await sendEmail({ to: ticket.email, subject: mail.subject, text: mail.text, html: mail.html, replyTo }).catch(() => ({ ok: false }));
  const status = emailStatus(sent);
  const { error } = await supabase.from('support_ticket_events').insert({ ticket_id: ticket.id, kind: 'respuesta', author, body, email_status: status });
  if (error) return { ok: false, error: 'db_error' };
  let current = ticket;
  if (!current.assigned_to) {
    const t = await takeTicket(supabase, current, author);
    if (t.ok) current = t.ticket;
  }
  if (current.status === 'nuevo' || current.status === 'asignado') {
    const s = await setStatus(supabase, current, 'en_atencion', author);
    if (s.ok) current = s.ticket;
  } else {
    await supabase.from('support_tickets').update({ updated_at: new Date().toISOString() }).eq('id', ticket.id);
  }
  return { ok: true, ticket: current, email_status: status };
}

// Huella de la IP para el limitador de Soporte y Contacto: la IP nunca se guarda tal cual. Con
// RIFEX_RATE_LIMIT_KEY_SECRET es un HMAC (no reversible sin la clave); si faltara, SHA-256.
export function ipFingerprint(scope, ip, env = process.env) {
  const secret = env.RIFEX_RATE_LIMIT_KEY_SECRET || '';
  const h = secret ? createHmac('sha256', secret) : createHash('sha256');
  return h.update(`${scope}:${ip}`).digest('hex').slice(0, 32);
}
