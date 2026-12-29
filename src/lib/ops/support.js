// src/lib/ops/support.js
// CENTRO DE OPERACIONES — bandeja de soporte (2026-12-29). Funciones puras (node:test).
// El cliente escribe sin cuenta (nombre + correo); el equipo toma el caso, lo atiende y le responde
// por correo desde /admin/soporte. Estados: nuevo → asignado → en atención → resuelto (se puede
// reabrir). El historial (support_ticket_events) es solo de agregado.

export const STATUSES = Object.freeze([
  { key: 'nuevo', label: 'Nuevo' },
  { key: 'asignado', label: 'Asignado' },
  { key: 'en_atencion', label: 'En atención' },
  { key: 'resuelto', label: 'Resuelto' },
]);
export const STATUS_KEYS = Object.freeze(STATUSES.map((s) => s.key));
export const statusLabel = (k) => STATUSES.find((s) => s.key === k)?.label || k;

export const CATEGORIES = Object.freeze([
  { key: 'warp-rent', label: 'Warp Rent (tema y core)' },
  { key: 'contratos', label: 'Contratos Universales' },
  { key: 'asistente-ia', label: 'Asistente de IA' },
  { key: 'licencias-pagos', label: 'Licencias y pagos' },
  { key: 'hosting', label: 'Hosting y requisitos' },
  { key: 'integraciones', label: 'Integraciones' },
  { key: 'desarrollo', label: 'Desarrollo a medida' },
  { key: 'otro', label: 'Otro' },
]);
export const CATEGORY_KEYS = Object.freeze(CATEGORIES.map((c) => c.key));
export const categoryLabel = (k) => CATEGORIES.find((c) => c.key === k)?.label || k;

// Transiciones permitidas (incluye reabrir un caso resuelto).
const NEXT = Object.freeze({
  nuevo: ['asignado', 'en_atencion', 'resuelto'],
  asignado: ['nuevo', 'en_atencion', 'resuelto'],
  en_atencion: ['asignado', 'resuelto'],
  resuelto: ['en_atencion'],
});
export const canTransition = (from, to) => Boolean(NEXT[from]?.includes(to));
export const nextStatuses = (from) => NEXT[from] || [];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const clean = (v, max) => String(v ?? '').replace(/\r\n/g, '\n').trim().slice(0, max);

export function validateTicketInput(body = {}) {
  const v = {
    name: clean(body.name, 200),
    email: clean(body.email, 254).toLowerCase(),
    category: CATEGORY_KEYS.includes(body.category) ? body.category : 'otro',
    subject: clean(body.subject, 200),
    message: clean(body.message, 4000),
    site_url: clean(body.site_url, 300) || null,
  };
  if (!v.name || !v.subject || !v.message) return { ok: false, error: 'missing_fields' };
  if (!EMAIL_RE.test(v.email)) return { ok: false, error: 'invalid_email' };
  if (v.site_url && !/^https?:\/\/[^\s]+$/i.test(v.site_url)) v.site_url = /^[a-z0-9.-]+\.[a-z]{2,}(\/\S*)?$/i.test(v.site_url) ? `https://${v.site_url}` : null;
  return { ok: true, value: v };
}

// Código corto legible para el cliente (sin O/0/I/1 para evitar confusiones).
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export function newTicketCode(randomBytes) {
  const bytes = randomBytes(6);
  let out = 'S-';
  for (let i = 0; i < 6; i += 1) out += ALPHABET[bytes[i] % ALPHABET.length];
  return out;
}

export function validateReply(text) {
  const t = clean(text, 6000);
  return t.length >= 2 ? { ok: true, value: t } : { ok: false, error: 'empty_reply' };
}

export function countByStatus(tickets = []) {
  const out = Object.fromEntries(STATUS_KEYS.map((k) => [k, 0]));
  for (const t of tickets) if (out[t.status] !== undefined) out[t.status] += 1;
  out.abiertos = out.nuevo + out.asignado + out.en_atencion;
  return out;
}

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Correo al cliente con la respuesta del equipo. Sin enlaces a cuentas: responde a este correo.
export function replyEmail({ ticket, body }) {
  const subject = `[Rifex Soporte ${ticket.code}] ${ticket.subject}`.slice(0, 200);
  const text = `Hola ${ticket.name}:\n\n${body}\n\n—\nEquipo Rifex · Soporte\nCaso ${ticket.code}. Para continuar, responde este correo.`;
  const html = `<p>Hola ${esc(ticket.name)}:</p><p>${esc(body).replace(/\n/g, '<br>')}</p><hr><p style="color:#6B7280;font-size:13px">Equipo Rifex · Soporte<br>Caso ${esc(ticket.code)}. Para continuar, responde este correo.</p>`;
  return { subject, text, html };
}

// Acuse de recibo al cliente al crear el caso.
export function receiptEmail(ticket) {
  const subject = `[Rifex Soporte ${ticket.code}] Recibimos tu solicitud`;
  const text = `Hola ${ticket.name}:\n\nRecibimos tu solicitud «${ticket.subject}». Te responderemos a este correo.\nTu número de caso es ${ticket.code}.\n\n—\nEquipo Rifex · Soporte`;
  const html = `<p>Hola ${esc(ticket.name)}:</p><p>Recibimos tu solicitud «${esc(ticket.subject)}». Te responderemos a este correo.</p><p>Tu número de caso es <strong>${esc(ticket.code)}</strong>.</p><hr><p style="color:#6B7280;font-size:13px">Equipo Rifex · Soporte</p>`;
  return { subject, text, html };
}

// Aviso interno al equipo (correo oficial de contacto).
export function teamEmail(ticket) {
  const subject = `[Soporte ${ticket.code}] ${categoryLabel(ticket.category)} · ${ticket.subject}`.slice(0, 200);
  const lines = [`Nombre: ${ticket.name}`, `Correo: ${ticket.email}`, `Categoría: ${categoryLabel(ticket.category)}`, ticket.site_url ? `Sitio: ${ticket.site_url}` : null, `Asunto: ${ticket.subject}`, '', ticket.message, '', 'Atiéndelo en /admin/soporte.'].filter((l) => l !== null);
  return { subject, text: lines.join('\n'), html: `<pre style="font-family:inherit;white-space:pre-wrap">${esc(lines.join('\n'))}</pre>` };
}
