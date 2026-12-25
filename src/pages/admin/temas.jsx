// src/pages/admin/temas.jsx
// TEMAS (2026-12-25) — instalaciones de Warp Rent y licencias Warp leídas del motor (solo lectura):
// sitio, módulo, estado de la licencia y vencimiento. Rifex no cobra. Boundary SSR idéntico a
// /admin/contratos; la autoridad real vive en /api/admin/temas/licencias vía resolveAdmin, y el token
// de lectura del motor nunca llega al navegador.
import Head from 'next/head';
import Link from 'next/link';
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

const card = { background: '#fff', border: '1px solid #E5E7EB', borderRadius: 16, padding: 16 };
const th = { textAlign: 'left', padding: '10px 12px', fontSize: 12, color: '#6B7280', borderBottom: '1px solid #E5E7EB', whiteSpace: 'nowrap' };
const td = { padding: '10px 12px', fontSize: 13, borderBottom: '1px solid #F3F4F6', verticalAlign: 'top' };
const btn = { minHeight: 40, padding: '8px 16px', borderRadius: 999, border: 'none', background: '#0f766e', color: '#fff', fontWeight: 700, cursor: 'pointer' };
const badge = (bg, fg) => ({ display: 'inline-block', padding: '2px 8px', borderRadius: 999, background: bg, color: fg, fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap' });
const STATUS_COLORS = { trial: ['#E0F2FE', '#075985'], active: ['#DCFCE7', '#166534'], expired: ['#FEE2E2', '#991B1B'], none: ['#F3F4F6', '#374151'], sin_estado: ['#F3F4F6', '#374151'] };

function fmtDate(iso, withTime = true) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString('es-CL', withTime ? { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Santiago' } : { dateStyle: 'medium', timeZone: 'America/Santiago' });
  } catch {
    return '—';
  }
}

function daysLabel(days) {
  if (days === null || days === undefined) return '';
  if (days < 0) return `venció hace ${Math.abs(days)} d`;
  if (days === 0) return 'vence hoy';
  return `en ${days} d`;
}

async function authHeaders() {
  const { data } = await supabase.auth.getSession();
  const token = data?.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

const FILTERS = [
  { key: 'warp-rent', label: 'Warp Rent' },
  { key: 'arriendo-vehiculos', label: 'Contratos' },
  { key: 'todos', label: 'Todos' },
];
const STATUS_LABELS = { trial: 'En prueba', active: 'Licencia activa', expired: 'Vencida', none: 'Sin licencia', sin_estado: 'Sin informar' };
const ERRORS = {
  no_configurado: 'Falta configurar la conexión con el motor Warp en este entorno.',
  motor_rechaza_token: 'El motor rechazó el token de lectura.',
  licencias_apagadas: 'Las licencias están apagadas en el motor.',
};

export function TemasTable({ rows }) {
  if (!rows.length) return <p style={{ color: '#6B7280', margin: 0 }} data-testid="temas-vacio">Aún no hay instalaciones registradas en el motor para este filtro.</p>;
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }} data-testid="temas-tabla">
        <thead>
          <tr><th style={th}>Sitio</th><th style={th}>Módulo</th><th style={th}>Estado</th><th style={th}>Vencimiento</th><th style={th}>Registro</th><th style={th}>Última actividad</th></tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const [bg, fg] = STATUS_COLORS[r.status] || STATUS_COLORS.sin_estado;
            return (
              <tr key={`${r.installation_id}|${r.site_url}|${r.module}`}>
                <td style={td}>
                  {r.site_url ? <a href={r.site_url} target="_blank" rel="noopener noreferrer nofollow">{r.site_url}</a> : '—'}
                  <div style={{ fontSize: 11, color: '#9CA3AF', fontFamily: 'monospace' }}>{r.installation_id}</div>
                </td>
                <td style={td}>{r.module_label}</td>
                <td style={td}><span style={badge(bg, fg)}>{STATUS_LABELS[r.status] || STATUS_LABELS.sin_estado}</span></td>
                <td style={td}>{fmtDate(r.ends, false)}{r.ends && <div style={{ fontSize: 12, color: '#6B7280' }}>{daysLabel(r.days)}</div>}</td>
                <td style={td}>{fmtDate(r.registered_at)}</td>
                <td style={td}>{fmtDate(r.last_seen_at)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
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
    <>
      <Head>
        <title>Temas · Admin · Rifex</title>
        <meta name="robots" content="noindex, nofollow, noarchive" />
      </Head>
      <main style={{ maxWidth: 1200, margin: '0 auto', padding: '24px 16px', fontFamily: 'system-ui, sans-serif', background: '#F9FAFB', minHeight: '100vh' }}>
        <p style={{ margin: 0 }}><Link href="/admin">← Admin</Link></p>
        <h1 style={{ margin: '8px 0 4px', fontSize: 24 }}>Temas · Instalaciones de Warp Rent</h1>
        <p style={{ margin: '0 0 16px', color: '#4B5563', fontSize: 14 }}>
          Sitios registrados en el motor Warp con su licencia (US$12,90 al año por sitio). Solo lectura: la compra se hace en el panel de WordPress de cada sitio y Rifex no cobra.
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
      </main>
    </>
  );
}
