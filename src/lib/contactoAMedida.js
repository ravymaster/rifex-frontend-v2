// Desarrollo a medida: el número de WhatsApp viene de la fuente oficial (src/lib/contactoOficial.js).
// Import relativo y sin JSX: lo usan src/pages/index.js y src/lib/warp/rifexServices.js.
import { WHATSAPP_NUMBER } from './contactoOficial.js';

export { WHATSAPP_NUMBER };
export const WHATSAPP_MESSAGE = 'Hola, vi en Rifex que desarrollan software a medida. Quiero conversar sobre un proyecto.';
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
