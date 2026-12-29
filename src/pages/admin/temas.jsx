// src/pages/admin/temas.jsx
// TEMAS (2026-12-25) — instalaciones de Warp Rent y licencias Warp leídas del motor (solo lectura):
// sitio, módulo, estado de la licencia y vencimiento. Rifex no cobra. Boundary SSR idéntico a
// /admin/contratos; la autoridad real vive en /api/admin/temas/licencias vía resolveAdmin, y el token
// de lectura del motor nunca llega al navegador.
import Link from 'next/link';
import AdminShell from '@/components/admin/AdminShell';
import TemasTable, { card, btn, badge, fmtDate, FILTERS, ERRORS } from '@/components/admin/TemasTable';
import { useCallback, useEffect, useState } from 'react';
import { supabaseBrowser as supabase } from '@/lib/supabaseClient';
import { getSupabaseServer } from '@/lib/supabaseServer';
import { isDevDoorEligible, validateDevDoorSession, devDoorCookieName } from '@/lib/devAdminDoor';

export async function getServerSideProps(ctx) {
  const s = getSupabaseServer(ctx.req, ctx.res);
  let user = null;
  try {
    const { data } = await s.auth.getUser();
    user = data?.user || null;
  } catch (_) {
    user = null;
  }
  if (!user) {
    if (isDevDoorEligible()) {
      const sessionId = ctx.req.cookies?.[devDoorCookieName()];
      if (sessionId && (await validateDevDoorSession(sessionId))) return { props: {} };
    }
    return { redirect: { destination: '/login?next=/admin/temas', permanent: false } };
  }
  if (user.app_metadata?.role !== 'admin') return { redirect: { destination: '/', permanent: false } };
  return { props: {} };
}

async function authHeaders() {
  const { data } = await supabase.auth.getSession();
  const token = data?.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export default function AdminTemas() {
  const [state, setState] = useState({ status: 'loading', rows: [], fetchedAt: null, error: null });
  const [filter, setFilter] = useState('warp-rent');

  const load = useCallback(async () => {
    setState((s) => ({ ...s, status: 'loading' }));
    try {
      const res = await fetch('/api/admin/temas/licencias', { headers: await authHeaders() });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.ok) {
        setState({ status: res.status === 401 || res.status === 403 ? 'denied' : 'error', rows: [], fetchedAt: null, error: json?.error || null });
        return;
      }
      setState({ status: 'ok', rows: json.rows || [], fetchedAt: json.fetched_at || null, error: null });
    } catch {
      setState({ status: 'error', rows: [], fetchedAt: null, error: null });
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const rows = filter === 'todos' ? state.rows : state.rows.filter((r) => r.module === filter);
  const counts = rows.reduce((acc, r) => { acc[r.status] = (acc[r.status] || 0) + 1; return acc; }, {});

  return (
    <AdminShell title="Licencias por módulo" subtitle="Vista anterior de licencias (Temas · Warp Rent y Contratos). La vista principal está en Licencias.">
      <div>
        <p style={{ margin: 0 }}><Link href="/admin/licencias">← Licencias</Link></p>
        <p style={{ margin: '0 0 16px', color: '#4B5563', fontSize: 14 }}>
          Sitios registrados en el motor Warp con su licencia (US$12,90 al año por módulo y sitio). Solo lectura: la compra se hace en el panel de WordPress de cada sitio y Rifex no cobra.
        </p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 16 }}>
          {FILTERS.map((f) => (
            <button key={f.key} type="button" onClick={() => setFilter(f.key)} style={{ ...btn, background: filter === f.key ? '#0f1b3d' : '#E5E7EB', color: filter === f.key ? '#fff' : '#111827' }}>{f.label}</button>
          ))}
          <span style={{ flex: 1 }} />
          <span style={badge('#DCFCE7', '#166534')}>Activas: {counts.active || 0}</span>
          <span style={badge('#FEE2E2', '#991B1B')}>Vencidas: {counts.expired || 0}</span>
          <span style={badge('#F3F4F6', '#374151')}>Sin licencia: {(counts.none || 0) + (counts.sin_estado || 0) + (counts.trial || 0)}</span>
          <button type="button" style={btn} onClick={load}>Actualizar</button>
        </div>
        <section style={card}>
          {state.status === 'loading' && <p style={{ margin: 0 }}>Cargando…</p>}
          {state.status === 'denied' && <p style={{ margin: 0 }}>No tienes acceso a esta vista.</p>}
          {state.status === 'error' && <p style={{ margin: 0 }} data-testid="temas-error">{ERRORS[state.error] || 'No se pudo consultar el motor Warp. Intenta de nuevo.'}</p>}
          {state.status === 'ok' && <TemasTable rows={rows} />}
        </section>
        {state.fetchedAt && <p style={{ fontSize: 12, color: '#9CA3AF' }}>Consultado: {fmtDate(state.fetchedAt)}</p>}
      </div>
    </AdminShell>
  );
}
