// src/components/ia/ConsultorChat.js
// Widget propio del agente Consultor en /ia: cliente y conversación separados
// del asistente global (otro conversationId), rutas /api/warp/chat-consultor*.
// Se monta solo cuando la persona pulsa «Conversar con Consultor».
//
// Convivencia con el asistente general (2026-12-16):
//   - ambos chats quedan abajo a la derecha; el botón de Consultor va a la
//     izquierda del general y tiene otro color (CONSULTOR_STYLE_OVERRIDES);
//   - solo un panel abierto a la vez (startPanelCoordinator): al abrir uno,
//     el otro se minimiza con su propio botón «Minimizar» y conserva su
//     conversación;
//   - en móvil, con el panel de Consultor abierto, su botón pasa a la
//     izquierda para no tapar el del asistente general.
import { ASSISTANT_STYLE_OVERRIDES, assistantLinkPolicy, createAssistantFetch, readAssistantStatus } from '@/lib/warp/assistantGlobal';
import { CONSULTOR_ENDPOINTS } from '@/lib/warp/consultorAgent';

export const CONSULTOR_COLOR = '#4338ca';

export const CONSULTOR_STYLE_OVERRIDES = `
  .warp-widget.bottom-right { right: 80px; }
  @media (max-width: 520px) {
    .warp-widget.bottom-right { right: 68px; }
    .warp-widget:has(.panel.open) { align-items: flex-start; }
  }
`;

let instance = null;

export function buildConsultorConfig(fetchImpl) {
  return {
    title: 'Consultor Rifex',
    subtitle: 'Te ayuda a elegir el servicio que te conviene',
    launcherLabel: 'Consultor',
    position: 'bottom-right',
    primaryColor: CONSULTOR_COLOR,
    endpoint: CONSULTOR_ENDPOINTS.chat,
    actionsEndpoint: CONSULTOR_ENDPOINTS.actions,
    links: assistantLinkPolicy(),
    fetchImpl,
    pageContext: null,
  };
}

function adopt(host, cssList) {
  const root = host?.shadowRoot;
  if (!root || typeof CSSStyleSheet === 'undefined' || !('adoptedStyleSheets' in root)) return;
  const sheets = cssList.map((css) => {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(css);
    return sheet;
  });
  root.adoptedStyleSheets = [...root.adoptedStyleSheets, ...sheets];
}

export function isPanelOpen(host) {
  return Boolean(host?.shadowRoot?.querySelector('.panel.open'));
}

// Mantiene un solo panel de chat abierto entre los widgets de la página. El
// que se acaba de abrir se queda; los demás se minimizan con su propio botón
// (su conversación se conserva). Devuelve una función para detenerlo.
export function startPanelCoordinator(doc = typeof document !== 'undefined' ? document : null) {
  if (!doc?.body || typeof MutationObserver === 'undefined') return () => {};
  const wasOpen = new WeakMap();
  const watched = new WeakSet();
  const observers = [];
  const check = () => {
    const hosts = [...doc.querySelectorAll('warp-floating-widget')];
    const justOpened = hosts.filter((h) => isPanelOpen(h) && !wasOpen.get(h));
    for (const h of hosts) wasOpen.set(h, isPanelOpen(h));
    if (!justOpened.length) return;
    const keep = justOpened[justOpened.length - 1];
    for (const h of hosts) {
      if (h !== keep && isPanelOpen(h)) {
        h.shadowRoot.querySelector('button.minimize')?.click();
        wasOpen.set(h, false);
      }
    }
  };
  const watchHosts = () => {
    for (const h of doc.querySelectorAll('warp-floating-widget')) {
      if (watched.has(h) || !h.shadowRoot) continue;
      watched.add(h);
      wasOpen.set(h, isPanelOpen(h));
      const mo = new MutationObserver(check);
      mo.observe(h.shadowRoot, { childList: true, subtree: true });
      observers.push(mo);
    }
    check();
  };
  const bodyObserver = new MutationObserver(watchHosts);
  bodyObserver.observe(doc.body, { childList: true });
  observers.push(bodyObserver);
  watchHosts();
  return () => observers.forEach((o) => o.disconnect());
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
      adopt(host, [ASSISTANT_STYLE_OVERRIDES, CONSULTOR_STYLE_OVERRIDES]);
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
