// src/pages/api/warp/chat-consultor/actions.js
// «Ver más» del agente Consultor (X-Warp-Agent: consultant). Mismo control
// de visibilidad que su chat. Ver src/lib/warp/consultorAgent.js.
import { createWarpReadActionRouteHandler } from '@warp-ai/assistant';
import { createPilotPostRoute } from '@/lib/warp/assistantPilot';
import { consultorFactory, isConsultorVisible } from '@/lib/warp/consultorAgent';

export const config = { api: { bodyParser: false } };

export default createPilotPostRoute(consultorFactory(createWarpReadActionRouteHandler), {}, { scope: 'actions', gate: isConsultorVisible });
