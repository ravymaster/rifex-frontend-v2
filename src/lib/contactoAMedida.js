// Desarrollo a medida: el número de WhatsApp vive SOLO aquí (portada y catálogo del asistente).
// Import relativo y sin JSX: lo usan src/pages/index.js y src/lib/warp/rifexServices.js.
export const WHATSAPP_NUMBER = '56959904311';
export const WHATSAPP_MESSAGE = 'Hola, vi en Rifex que desarrollan software a medida. Quiero conversar sobre un proyecto.';
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
