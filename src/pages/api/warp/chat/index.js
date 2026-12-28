// src/pages/api/warp/chat/index.js
// Piloto local: proxy del chat del asistente de Warp (src/lib/warp/assistantPilot.js).
// La key de Warp vive solo en el servidor. Sin RIFEX_WARP_PILOT=on responde 404.
import { createWarpChatRouteHandler } from '@warp-ai/assistant';
import { createPilotPostRoute } from '@/lib/warp/assistantPilot';
import { agentFactory, chooseAutoAgent } from '@/lib/warp/consultorAgent';

export const config = { api: { bodyParser: false } };

// Tiempo de espera de salida hacia Warp: una respuesta con lecturas puede
// tardar más que el valor por defecto del paquete.
// Agente: el servidor envía X-Warp-Agent: auto solo si Consultor está
// habilitado en /admin/ia (src/lib/warp/consultorAgent.js#chooseAutoAgent);
// si no, sin cabecera (Conversacional). Reenvía X-Warp-Agent-Served.
export default createPilotPostRoute(agentFactory(createWarpChatRouteHandler, () => chooseAutoAgent()), { timeoutMs: 120_000 });
