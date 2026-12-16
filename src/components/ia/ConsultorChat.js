// src/components/ia/ConsultorChat.js
// Widget propio del agente Consultor en /ia: cliente y conversación separados
// del asistente global (otro conversationId), rutas /api/warp/chat-consultor*.
// Se monta solo cuando la persona pulsa «Conversar con Consultor».
import { ASSISTANT_STYLE_OVERRIDES, assistantLinkPolicy, createAssistantFetch, readAssistantStatus } from '@/lib/warp/assistantGlobal';
import { CONSULTOR_ENDPOINTS } from '@/lib/warp/consultorAgent';

let instance = null;

export function buildConsultorConfig(fetchImpl) {
  return {
    title: 'Consultor Rifex',
    subtitle: 'Te ayuda a elegir el servicio que te conviene',
    launcherLabel: 'Consultor',
    position: 'bottom-left',
    endpoint: CONSULTOR_ENDPOINTS.chat,
    actionsEndpoint: CONSULTOR_ENDPOINTS.actions,
    links: assistantLinkPolicy(),
    fetchImpl,
    pageContext: null,
  };
}

// Abre (y la primera vez monta) el widget de Consultor. Devuelve true si
// quedó abierto; false si el asistente está apagado o no se pudo cargar.
export async function openConsultorChat() {
  if (typeof window === 'undefined') return false;
  if (instance && !instance.getState().destroyed) {
    instance.open();
    return true;
  }
  const on = await readAssistantStatus(window.fetch.bind(window));
  if (!on) return false;
  try {
    const { createWarpWidgetGlobal } = await import('@warp-ai/assistant');
    const widget = createWarpWidgetGlobal();
    widget.init(buildConsultorConfig(createAssistantFetch(window.fetch.bind(window), CONSULTOR_ENDPOINTS)));
    const hosts = document.querySelectorAll('warp-floating-widget');
    const host = hosts[hosts.length - 1];
    if (host) {
      host.setAttribute('data-rifex-agent', 'consultor');
      const root = host.shadowRoot;
      if (root && typeof CSSStyleSheet !== 'undefined' && 'adoptedStyleSheets' in root) {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(ASSISTANT_STYLE_OVERRIDES);
        root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
      }
    }
    widget.open();
    instance = widget;
    return true;
  } catch {
    return false;
  }
}

export function closeConsultorChat() {
  if (instance) instance.destroy();
  instance = null;
}
