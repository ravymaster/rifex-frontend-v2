// src/pages/api/warp/chat-consultor/index.js
// Chat del agente Consultor (misma URL y clave de Warp; el servidor agrega
// X-Warp-Agent: consultant). Solo si Consultor está visible en /admin/ia;
// si no, 404 AGENT_NOT_AVAILABLE sin llamar a Warp. Ver src/lib/warp/consultorAgent.js.
import { createWarpChatRouteHandler } from '@warp-ai/assistant';
import { createPilotPostRoute } from '@/lib/warp/assistantPilot';
import { consultorFactory, isConsultorVisible } from '@/lib/warp/consultorAgent';

export const config = { api: { bodyParser: false } };

export default createPilotPostRoute(consultorFactory(createWarpChatRouteHandler), { timeoutMs: 120_000 }, { scope: 'chat', gate: isConsultorVisible });
