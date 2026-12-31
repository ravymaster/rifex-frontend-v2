// src/pages/admin/contratos.jsx
// CONTRATOS UNIVERSALES — instalaciones del plugin (admin). Solo lectura: muestra el último reporte de
// cada sitio y módulo (sitio, versión, módulo, prueba o licencia, vencimiento). Rifex no guarda
// contratos, firmas, PDF ni Finanzas, no crea pagos y no cobra: el pago viene SOLO del aviso firmado
// license.confirmed del servicio de licencias (contracts_license_payments); si no, «Sin informar».
// Boundary SSR idéntico a /admin/warp (app_metadata.role = 'admin', más la puerta temporal DEV, que es
// código muerto en PROD). La autoridad real vive en /api/admin/contratos/sitios vía resolveAdmin.
import Link from 'next/link';
import AdminShell from '@/components/admin/AdminShell';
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
    return { redirect: { destination: '/login?next=/admin/contratos', permanent: false } };
  }
  if (user.app_metadata?.role !== 'admin') return { redirect: { destination: '/', permanent: false } };
  return { props: {} };
}

const card = { background: '#fff', border: '1px solid #E5E7EB', borderRadius: 16, padding: 16 };
const th = { textAlign: 'left', padding: '10px 12px', fontSize: 12, color: '#6B7280', borderBottom: '1px solid #E5E7EB', whiteSpace: 'nowrap' };
const td = { padding: '10px 12px', fontSize: 13, borderBottom: '1px solid #F3F4F6', verticalAlign: 'top' };
const btn = { minHeight: 40, padding: '8px 16px', borderRadius: 999, border: 'none', background: '#0f766e', color: '#fff', fontWeight: 700, cursor: 'pointer' };
const badge = (bg, fg) => ({ display: 'inline-block', padding: '2px 8px', borderRadius: 999, background: bg, color: fg, fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap' });
const STATUS_COLORS = { trial: ['#E0F2FE', '#075985'], active: ['#DCFCE7', '#166534'], expired: ['#FEE2E2', '#991B1B'], revoked: ['#FEE2E2', '#991B1B'], none: ['#F3F4F6', '#374151'], sin_estado: ['#F3F4F6', '#374151'] };

export function fmtDate(iso, withTime = true) {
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

export function ContratosTable({ sites }) {
  if (!sites.length) {
    return (
      <p style={{ color: '#6B7280', margin: 0 }} data-testid="contratos-vacio">
        Aún no hay instalaciones reportadas. El primer reporte llega en la siguiente consulta de licencia del sitio o al pulsar «Actualizar estado» en el plugin.
      </p>
    );
  }
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }} data-testid="contratos-tabla">
        <thead>
          <tr>
            <th style={th}>Sitio</th>
            <th style={th}>Versión</th>
            <th style={th}>Módulo</th>
            <th style={th}>Estado</th>
            <th style={th}>Vencimiento</th>
            <th style={th}>Pago</th>
            <th style={th}>Última actividad</th>
          </tr>
        </thead>
        <tbody>
          {sites.map((s) => {
            const [bg, fg] = STATUS_COLORS[s.status] || STATUS_COLORS.sin_estado;
            return (
              <tr key={`${s.site_url}|${s.module}`}>
                <td style={td}>
                  <a href={s.site_url} target="_blank" rel="noopener noreferrer nofollow">{s.site_url}</a>
                  {s.site_name && <div style={{ fontSize: 12, color: '#4B5563' }}>{s.site_name}</div>}
                  <div style={{ fontSize: 11, color: '#9CA3AF', fontFamily: 'monospace' }}>{s.installation_id || s.site_id}</div>
                  {s.simulated && <span style={{ ...badge('#FEF3C7', '#92400E'), marginTop: 4 }}>Datos simulados</span>}
                </td>
                <td style={td}>{s.plugin_version || <span style={{ color: '#6B7280' }}>Sin informar</span>}</td>
                <td style={td}>{s.module_label}</td>
                <td style={td}><span style={badge(bg, fg)}>{s.status_view.label}</span>{s.revocation?.reason && <div style={{ fontSize: 12, color: '#6B7280' }}>Motivo: {s.revocation.reason}</div>}</td>
                <td style={td}>
                  {fmtDate(s.status_view.ends, false)}
                  {s.status_view.ends && <div style={{ fontSize: 12, color: '#6B7280' }}>{daysLabel(s.status_view.days)}</div>}
                </td>
                <td style={td}>
                  {s.payment.informed ? (
                    <div data-testid="contratos-pago-confirmado">
                      <span style={badge('#DCFCE7', '#166534')}>{s.payment.label}</span>
                      <div style={{ fontSize: 11, color: '#4B5563', fontFamily: 'monospace', marginTop: 4 }}>{s.payment.ref}</div>
                      <div style={{ fontSize: 12, color: '#4B5563' }}>USD {s.payment.amount_usd} · {fmtDate(s.payment.confirmed_at)}</div>
                      {s.payment.count > 1 && <div style={{ fontSize: 11, color: '#6B7280' }}>{s.payment.count} pagos confirmados</div>}
                    </div>
                  ) : (
                    <span style={{ color: '#6B7280' }}>Sin informar</span>
                  )}
                </td>
                <td style={td}>{fmtDate(s.last_activity)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function AdminContratos() {
  const [state, setState] = useState({ status: 'loading', sites: [], fetchedAt: null });

  const load = useCallback(async () => {
    setState((s) => ({ ...s, status: 'loading' }));
    try {
      const res = await fetch('/api/admin/contratos/sitios', { headers: await authHeaders() });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.ok) {
        setState({ status: res.status === 401 || res.status === 403 ? 'denied' : 'error', sites: [], fetchedAt: null });
        return;
      }
      setState({ status: 'ok', sites: json.sites || [], fetchedAt: json.fetched_at || null });
    } catch {
      setState({ status: 'error', sites: [], fetchedAt: null });
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const counts = state.sites.reduce((acc, s) => { acc[s.status] = (acc[s.status] || 0) + 1; return acc; }, {});

  return (
    <AdminShell title="Contratos Universales · Reporte del plugin" subtitle="Histórico: Contratos Universales 0.9.0 ya no envía este reporte; los sitios actuales y sus licencias se ven en Licencias e Instalaciones. Los pagos confirmados por aviso firmado siguen siendo reales.">
      <div>
        <p style={{ margin: 0 }}><Link href="/admin/licencias">← Licencias</Link></p>
        <p style={{ margin: '0 0 16px', color: '#4B5563', fontSize: 14 }}>
          Instalaciones por sitio y módulo. El pago y el vencimiento de la licencia vienen del aviso firmado del servicio de licencias; la versión, del reporte del plugin. Los contratos, firmas, PDF y Finanzas quedan en el WordPress del cliente.
        </p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 16 }}>
          <span style={badge('#E0F2FE', '#075985')}>Prueba: {counts.trial || 0}</span>
          <span style={badge('#DCFCE7', '#166534')}>Licencia activa: {counts.active || 0}</span>
          <span style={badge('#FEE2E2', '#991B1B')}>Vencidas: {counts.expired || 0}</span>
          <span style={{ flex: 1 }} />
          <button type="button" style={btn} onClick={load}>Actualizar</button>
        </div>
        <section style={card}>
          {state.status === 'loading' && <p style={{ margin: 0 }}>Cargando…</p>}
          {state.status === 'denied' && <p style={{ margin: 0 }}>No tienes acceso a esta vista.</p>}
          {state.status === 'error' && <p style={{ margin: 0 }}>No se pudo cargar la información. Intenta de nuevo.</p>}
          {state.status === 'ok' && <ContratosTable sites={state.sites} />}
        </section>
        {state.fetchedAt && <p style={{ fontSize: 12, color: '#9CA3AF' }}>Consultado: {fmtDate(state.fetchedAt)}</p>}
      </div>
    </AdminShell>
  );
}
