// src/components/ia/IaAgentsControl.jsx
// /admin/ia — «Agentes habilitados»: qué agentes puede usar Warp para atender
// al visitante del Asistente Rifex (Consultor solo con `auto` si está habilitado).
// Lee y escribe solo por /api/admin/ia/agentes (resolveAdmin en el servidor).
// No toca Warp, saldos ni cobros.
import { useEffect, useState } from 'react';

const box = { background: '#fff', border: '1px solid #E5E7EB', borderRadius: 16, padding: 16, marginBottom: 20 };

export default function IaAgentsControl({ authHeaders }) {
  const [state, setState] = useState({ status: 'loading', agents: [] });
  const [saving, setSaving] = useState('');

  const load = async () => {
    try {
      const res = await fetch('/api/admin/ia/agentes', { headers: await authHeaders() });
      const json = await res.json().catch(() => null);
      if (res.status === 401 || res.status === 403) return setState({ status: 'denied', agents: [] });
      if (!res.ok || !json?.ok) return setState({ status: 'error', agents: [] });
      setState({ status: 'ok', agents: json.agents });
    } catch {
      setState({ status: 'error', agents: [] });
    }
  };
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = async (agent) => {
    setSaving(agent.key);
    try {
      const res = await fetch('/api/admin/ia/agentes', {
        method: 'POST',
        headers: { 'content-type': 'application/json', ...(await authHeaders()) },
        body: JSON.stringify({ agent: agent.key, visible: !agent.visible }),
      });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.ok) setState({ status: 'ok', agents: json.agents });
      else setState((s) => ({ ...s, status: 'save_error' }));
    } catch {
      setState((s) => ({ ...s, status: 'save_error' }));
    } finally {
      setSaving('');
    }
  };

  return (
    <section style={box} aria-labelledby="ia-agentes-title" data-testid="ia-agentes-control">
      <h2 id="ia-agentes-title" style={{ margin: '0 0 4px', fontSize: 18 }}>Agentes habilitados</h2>
      <p style={{ margin: '0 0 12px', color: '#6B7280', fontSize: 13 }}>
        El visitante conversa con Asistente Rifex. Warp decide qué agente habilitado atiende cada consulta.
      </p>
      {state.status === 'loading' && <p style={{ fontSize: 13 }}>Cargando…</p>}
      {state.status === 'denied' && <p style={{ fontSize: 13 }}>Necesitas permisos de administrador.</p>}
      {state.status === 'error' && <p style={{ fontSize: 13 }}>No pudimos leer la configuración de los agentes.</p>}
      {state.status === 'save_error' && <p role="alert" style={{ fontSize: 13, color: '#B91C1C' }}>No se guardó el cambio. Inténtalo de nuevo.</p>}
      {state.agents.length > 0 && (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 10 }}>
          {state.agents.map((a) => (
            <li key={a.key} style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid #F3F4F6', paddingTop: 10 }}>
              <div>
                <strong>{a.title}</strong>
                <span style={{ marginLeft: 8, fontSize: 12, color: a.connected ? '#047857' : '#92400E' }}>
                  {a.connected ? 'Conectado a Warp' : 'Sin conexión con Warp (pendiente de Notebook)'}
                </span>
                <div style={{ fontSize: 13, color: '#6B7280' }}>{a.visible ? 'Habilitado' : 'Deshabilitado'}</div>
              </div>
              <button
                type="button"
                onClick={() => toggle(a)}
                disabled={saving !== ''}
                data-testid={`ia-agente-${a.key}`}
                style={{ padding: '8px 14px', borderRadius: 10, border: '1px solid #D1D5DB', background: a.visible ? '#fff' : '#111827', color: a.visible ? '#111827' : '#fff', fontWeight: 700, cursor: 'pointer' }}
              >
                {saving === a.key ? 'Guardando…' : a.visible ? 'Deshabilitar' : 'Habilitar'}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
