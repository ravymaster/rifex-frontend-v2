// GET|POST /api/admin/ia/agentes — qué agentes muestra la entrada pública /ia.
// Solo admins (resolveAdmin). GET devuelve la lista cerrada con su
// visibilidad; POST { agent, visible } cambia la visibilidad de UN agente.
// Escribe con el service role en ia_public_agents (RLS sin policies).
// No toca Warp, saldos ni cobros. Ver src/lib/iaAgents.js.
import { resolveAdmin } from '@/lib/adminAuth';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { resolveIaAgents, parseVisibilityUpdate } from '@/lib/iaAgents';

async function readRows() {
  const { data, error } = await supabaseAdmin.from('ia_public_agents').select('agent_key, visible, updated_at');
  return error ? null : data;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ ok: false, error: 'method_not_allowed' });
  }
  const auth = await resolveAdmin(req);
  if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });

  if (req.method === 'POST') {
    // JSON obligatorio: un formulario de otro sitio no puede enviarlo sin preflight.
    if (!String(req.headers['content-type'] || '').toLowerCase().startsWith('application/json')) {
      return res.status(415).json({ ok: false, error: 'json_requerido' });
    }
    const parsed = parseVisibilityUpdate(req.body);
    if (!parsed.ok) return res.status(400).json({ ok: false, error: parsed.error });
    const { error } = await supabaseAdmin.from('ia_public_agents').upsert(
      { agent_key: parsed.agent, visible: parsed.visible, updated_at: new Date().toISOString(), updated_by: String(auth.admin.id).slice(0, 64) },
      { onConflict: 'agent_key' }
    );
    if (error) return res.status(500).json({ ok: false, error: 'no_guardado' });
  }

  const rows = await readRows();
  if (rows === null) return res.status(500).json({ ok: false, error: 'no_disponible' });
  return res.status(200).json({ ok: true, agents: resolveIaAgents(rows) });
}
