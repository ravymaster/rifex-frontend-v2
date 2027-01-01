// Datos oficiales de contacto público de Rifex (2026-12-15). Única fuente para
// correo, teléfono y WhatsApp que se muestran en el sitio y en el asistente.
// Import relativo y sin JSX: lo usan páginas, Layout y src/lib/warp/*.
// No confundir con correos técnicos (remitente de Resend, EMAIL_FROM) ni con
// destinatarios internos configurables por variable de entorno.
export const CONTACT_EMAIL = 'rifex.contacto@gmail.com';
export const CONTACT_MAILTO = `mailto:${CONTACT_EMAIL}`;
export const CONTACT_PHONE_DISPLAY = '+56 9 6132 4873';
export const CONTACT_PHONE_E164 = '+56961324873';
export const CONTACT_TEL = `tel:${CONTACT_PHONE_E164}`;
export const WHATSAPP_NUMBER = '56961324873';
export const WHATSAPP_URL_BASE = `https://wa.me/${WHATSAPP_NUMBER}`;
