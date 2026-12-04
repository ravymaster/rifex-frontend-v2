// src/pages/ia/index.jsx
// «Warp IA» — panel privado de operación, independiente de /admin.
// Vistas: Clientes y sitios, Recargas, Consumo e Instalaciones. Todo se lee de la API
// de operación de Warp a través del servidor de Rifex (/api/ia/[vista]); Rifex
// no guarda ni duplica saldos y no procesa cobros. Un dato que Warp no
// entrega se muestra como «No disponible», nunca como cero.
// Boundary SSR igual a /admin/warp (app_metadata.role = 'admin', más la puerta
// temporal DEV, código muerto en PROD). La autoridad real vive en
// /api/ia/[vista] vía resolveAdmin.
import Head from 'next/head';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { supabaseBrowser as supabase } from '@/lib/supabaseClient';
import { getSupabaseServer } from '@/lib/supabaseServer';
import { NO_DISPONIBLE, formatCell } from '@/lib/warpIaFormat';
import {
  CONNECTION_GROUPS, DEMO_INSTALLATIONS_SITES, groupInstallations, installationCounters, normalizeInstallation,
} from '@/lib/warpIaInstallations';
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
    return { redirect: { destination: '/login?next=/ia', permanent: false } };
  }
  if (user.app_metadata?.role !== 'admin') return { redirect: { destination: '/', permanent: false } };
  return { props: {} };
}

const VIEWS = [
  {
    key: 'clientes',
    label: 'Clientes y sitios',
    columns: [
      ['site_name', 'Sitio', 'site_link'], ['site_id', 'Id del sitio'], ['estado', 'Estado', 'estado'], ['billing_enabled', 'Facturación activa', 'bool'],
      ['wallet_currency', 'Moneda de la billetera'],
      ['balance', 'Saldo disponible', 'money'], ['reserved', 'Reservado', 'money'], ['day_consumption', 'Consumo hoy', 'money'],
      ['month_consumption', 'Consumo del mes', 'money'], ['daily_cap', 'Tope diario', 'money'], ['monthly_cap', 'Tope mensual', 'money'],
      ['min_balance', 'Saldo mínimo', 'money'], ['providers', 'Medios de pago'],
    ],
  },
  {
    key: 'recargas',
    label: 'Recargas',
    columns: [
      ['created_at', 'Creada', 'date'], ['site_name', 'Sitio'], ['topup_id', 'Recarga'], ['provider', 'Proveedor', 'provider'],
      ['payment_environment', 'Entorno de pago', 'payenv'], ['status', 'Estado de la recarga', 'rstatus'],
      ['requested_amount', 'Monto pedido', 'money'], ['credit_expected', 'Crédito esperado', 'money'],
      ['payment_confirmed', 'Pago confirmado', 'bool'], ['confirmed_at', 'Confirmado el', 'date'],
      ['balance_credited', 'Saldo acreditado', 'bool'], ['credited_at', 'Acreditado el', 'date'],
      ['gross_paid', 'Bruto cobrado', 'money'], ['provider_fee', 'Comisión real de PayPal', 'money'], ['net_received', 'Neto recibido', 'money'],
      ['fee_status', 'Dato de comisión', 'fee_status'], ['reversed_amount', 'Revertido', 'money'],
      ['provider_status', 'Estado del proveedor'], ['failure_code', 'Código de falla'], ['note', 'Observación', 'note'],
    ],
  },
  {
    key: 'consumo',
    label: 'Consumo',
    columns: [
      ['site_name', 'Sitio'], ['kind', 'Tipo'], ['period', 'Período'], ['charged', 'Consumo cobrado al cliente', 'money'],
      ['openai_cost_usd', 'Costo de IA (OpenAI)', 'usd'], ['wallet_billing', 'Billetera activa', 'bool'],
    ],
  },
  {
    key: 'finanzas',
    label: 'Finanzas (interno)',
    columns: [
      ['site_name', 'Sitio'], ['gross_collected', 'Bruto cobrado', 'money'], ['payments_credited', 'Pagos acreditados', 'int'],
      ['reversed', 'Revertido', 'money'], ['provider_fee', 'Comisión real de PayPal', 'money', 'provider_fee_pending'],
      ['net_received', 'Neto recibido', 'money', 'net_received_pending'], ['charged_consumption', 'Consumo cobrado', 'money'],
      ['ai_cost', 'Costo de IA', 'money'], ['consumption_margin', 'Margen sobre consumo', 'money'],
      ['unconsumed_balance', 'Saldo sin consumir (del cliente)', 'money'], ['markup', 'Tarifa', 'markup'],
    ],
  },
  {
    key: 'instalaciones',
    label: 'Instalaciones',
    columns: [
      ['site_name', 'Sitio'], ['domain', 'Dominio'], ['last_signal_at', 'Última señal recibida', 'date'], ['chat_enabled', 'Chat habilitado', 'bool'],
    ],
  },
];

function demoInstallationsState() {
  const items = DEMO_INSTALLATIONS_SITES.map(normalizeInstallation);
  return { status: 'ok', items, available: true, demo: true, meta: { counters: installationCounters(items) } };
}

const card = { background: '#fff', border: '1px solid #E5E7EB', borderRadius: 16, padding: 16 };
const th = { textAlign: 'left', padding: '10px 12px', fontSize: 12, color: '#6B7280', borderBottom: '1px solid #E5E7EB', whiteSpace: 'nowrap' };
const td = { padding: '10px 12px', fontSize: 13, borderBottom: '1px solid #F3F4F6', verticalAlign: 'top' };
const muted = { color: '#9CA3AF' };

async function authHeaders() {
  const { data } = await supabase.auth.getSession();
  const token = data?.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export default function WarpIaPanel() {
  const router = useRouter();
  const current = VIEWS.find((v) => v.key === router.query.vista) || VIEWS[0];
  const demo = current.key === 'instalaciones' && router.query.demo === '1';
  const sitio = (current.key === 'recargas' || current.key === 'finanzas') && typeof router.query.sitio === 'string' ? router.query.sitio : null;
  const [state, setState] = useState({ status: 'loading', items: [], available: false });

  useEffect(() => {
    if (!router.isReady) return undefined;
    let cancelled = false;
    if (demo) {
      setState(demoInstallationsState());
      return undefined;
    }
    setState({ status: 'loading', items: [], available: false });
    (async () => {
      try {
        const qs = sitio ? `?sitio=${encodeURIComponent(sitio)}` : '';
        const res = await fetch(`/api/ia/${current.key}${qs}`, { headers: await authHeaders() });
        const json = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (res.status === 401 || res.status === 403) return setState({ status: 'denied', items: [], available: false });
        if (!res.ok || !json?.ok) return setState({ status: 'error', items: [], available: false });
        setState({ status: 'ok', items: json.items || [], available: Boolean(json.available), meta: json.meta || {}, fetchedAt: json.fetched_at });
      } catch {
        if (!cancelled) setState({ status: 'error', items: [], available: false });
      }
    })();
    return () => { cancelled = true; };
  }, [router.isReady, current.key, demo, sitio]);

  return (
    <>
      <Head><title>Warp IA — Rifex</title><meta name="robots" content="noindex, nofollow" /></Head>
      <main style={{ padding: '32px 16px 80px', background: '#F9FAFB', minHeight: '100vh' }}>
        <div style={{ maxWidth: 1180, margin: '0 auto' }}>
          <h1 style={{ margin: '0 0 4px', fontSize: 26 }}>Warp IA</h1>
          <p style={{ margin: '0 0 20px', color: '#6B7280', fontSize: 14 }}>
            Datos de facturación leídos de Warp DEV (solo lectura). Rifex no guarda saldos, no procesa cobros y no cambia la facturación desde este panel.
          </p>
          <nav aria-label="Vistas de Warp IA" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
            {VIEWS.map((v) => (
              <Link
                key={v.key}
                href={{ pathname: '/ia', query: { vista: v.key } }}
                aria-current={v.key === current.key ? 'page' : undefined}
                style={{
                  padding: '8px 16px', borderRadius: 999, fontWeight: 700, fontSize: 14, textDecoration: 'none',
                  background: v.key === current.key ? '#1E3A8A' : '#fff', color: v.key === current.key ? '#fff' : '#1E3A8A',
                  border: '1px solid #1E3A8A',
                }}
              >
                {v.label}
              </Link>
            ))}
          </nav>
          <section style={card} aria-live="polite">
            <h2 style={{ margin: '0 0 12px', fontSize: 18 }}>{current.label}</h2>
            {state.status === 'loading' && <p style={muted}>Cargando…</p>}
            {state.status === 'denied' && <p>No tienes acceso a este panel.</p>}
            {state.status === 'error' && <p>{NO_DISPONIBLE}: no se pudo consultar el panel.</p>}
            {current.key === 'instalaciones' && (
              <p style={{ margin: '0 0 12px', fontSize: 13 }}>
                {demo ? (
                  <Link href={{ pathname: '/ia', query: { vista: 'instalaciones' } }}>Volver a los datos reales de Warp</Link>
                ) : (
                  <Link href={{ pathname: '/ia', query: { vista: 'instalaciones', demo: '1' } }}>Ver demostración con datos ficticios</Link>
                )}
              </p>
            )}
            {state.status === 'ok' && !state.available && (
              <p data-testid="ia-no-disponible">{NO_DISPONIBLE}: Warp todavía no entrega estos datos.</p>
            )}
            {sitio && (
              <p style={{ margin: '0 0 12px', fontSize: 13 }} data-testid="ia-filtro-sitio">
                Filtrado por el sitio <code>{sitio}</code> ·{' '}
                <Link href={{ pathname: '/ia', query: { vista: current.key } }}>Ver todos los sitios</Link>
              </p>
            )}
            {state.status === 'ok' && state.available && current.key === 'finanzas' && (
              <div style={{ margin: '0 0 12px', fontSize: 13, color: '#374151' }} data-testid="ia-finanzas-nota">
                <p style={{ margin: '0 0 4px' }}>
                  <strong>El saldo sin consumir es dinero del cliente por un servicio aún no entregado: es un pasivo, no ganancia.</strong>{' '}
                  No se suma al margen.
                </p>
                <p style={{ margin: 0 }}>
                  «Margen sobre consumo» = consumo cobrado − costo de IA, calculado por Warp. La comisión de PayPal se muestra aparte y solo cuando Warp la tiene.
                  {state.meta?.as_of ? ` Datos de Warp al ${formatCell(state.meta, ['as_of', '', 'date'])}.` : ''}
                </p>
              </div>
            )}
            {state.status === 'ok' && state.available && current.key === 'recargas' && (
              <p style={{ margin: '0 0 12px', fontSize: 13 }}>
                Pagos sin recarga asociada:{' '}
                <strong>{typeof state.meta?.unmatched_payments === 'number' ? state.meta.unmatched_payments.toLocaleString('es-CL') : NO_DISPONIBLE}</strong>
              </p>
            )}
            {state.status === 'ok' && state.available && current.key === 'consumo' && (
              <p style={{ margin: '0 0 12px', fontSize: 13, color: '#6B7280' }}>
                El consumo cobrado al cliente y el costo de IA (OpenAI) se muestran por separado. Sin billetera activa, Warp solo observa el costo y el cobro queda «No disponible».
              </p>
            )}
            {state.status === 'ok' && state.available && state.items.length === 0 && <p style={muted}>Warp no informa registros.</p>}
            {state.status === 'ok' && state.available && current.key === 'instalaciones' && state.items.length > 0 && (
              <InstallationsView items={state.items} counters={state.meta?.counters} demo={Boolean(state.demo)} />
            )}
            {state.status === 'ok' && state.available && current.key !== 'instalaciones' && state.items.length > 0 && (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead><tr>{current.columns.map((c) => <th key={c[0]} style={th}>{c[1]}</th>)}</tr></thead>
                  <tbody>
                    {state.items.map((row, i) => (
                      <tr key={i}>
                        {current.columns.map((c) => {
                          const text = formatCell(row, c);
                          if (c[2] === 'site_link' && row.site_id && text !== NO_DISPONIBLE) {
                            return (
                              <td key={c[0]} style={td}>
                                {text}
                                <br />
                                <Link href={{ pathname: '/ia', query: { vista: 'recargas', sitio: row.site_id } }} style={{ fontSize: 12 }}>
                                  Ver recargas
                                </Link>
                              </td>
                            );
                          }
                          return <td key={c[0]} style={{ ...td, ...(text.startsWith(NO_DISPONIBLE) ? muted : null) }}>{text}</td>;
                        })}
                      </tr>
                    ))}
                    {current.key === 'finanzas' && !sitio && state.meta?.totals && (
                      <tr data-testid="ia-finanzas-total">
                        {current.columns.map((c) => {
                          const text = c[0] === 'markup' || c[0] === 'payments_credited' ? '' : formatCell(state.meta.totals, c);
                          return <td key={c[0]} style={{ ...td, fontWeight: 700, borderTop: '2px solid #E5E7EB', ...(text.startsWith(NO_DISPONIBLE) ? muted : null) }}>{text}</td>;
                        })}
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  );
}

function Counter({ label, value, note }) {
  return (
    <div style={{ ...card, flex: '1 1 220px' }}>
      <div style={{ fontSize: 13, color: '#6B7280' }}>{label}</div>
      <div style={{ fontSize: 28, fontWeight: 800, marginTop: 4, ...(typeof value === 'number' ? null : { fontSize: 18, color: '#9CA3AF' }) }}>
        {typeof value === 'number' ? value.toLocaleString('es-CL') : NO_DISPONIBLE}
      </div>
      {note && <div style={{ fontSize: 12, color: '#6B7280', marginTop: 4 }}>{note}</div>}
    </div>
  );
}

function InstallationTable({ rows, columns }) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead><tr>{columns.map((c) => <th key={c[0]} style={th}>{c[1]}</th>)}</tr></thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.site_id || row.site_name}>
              {columns.map((c) => {
                const text = formatCell(row, c);
                return <td key={c[0]} style={{ ...td, ...(text === NO_DISPONIBLE ? muted : null) }}>{text}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Warp decide el estado de conexión; Rifex solo lo muestra. Los sitios sin
// estado informado van aparte y nunca se cuentan como activos.
function InstallationsView({ items, counters, demo }) {
  const columns = VIEWS.find((v) => v.key === 'instalaciones').columns;
  const { groups, unknown } = groupInstallations(items);
  const c = counters || {};
  return (
    <div data-testid={demo ? 'ia-instalaciones-demo' : 'ia-instalaciones'}>
      {demo && (
        <p role="note" style={{ margin: '0 0 12px', padding: '10px 12px', borderRadius: 10, background: '#FEF3C7', color: '#92400E', fontWeight: 700, fontSize: 13 }}>
          DATOS FICTICIOS — demostración de la interfaz. No vienen de Warp y no representan instalaciones reales.
        </p>
      )}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
        <Counter
          label="Instalaciones activas"
          value={c.active}
          note={c.active !== null && c.without_connection ? `${c.without_connection} sitio(s) sin estado de conexión informado por Warp` : null}
        />
        <Counter
          label="De ellas, con chat habilitado"
          value={c.active_with_chat}
          note={c.active_with_chat !== null && c.active_without_chat_data ? `${c.active_without_chat_data} activa(s) sin dato de chat` : null}
        />
      </div>
      {CONNECTION_GROUPS.map((g) => (
        <section key={g.key} style={{ marginBottom: 16 }} aria-label={g.label}>
          <h3 style={{ margin: '0 0 8px', fontSize: 15 }}>{g.label} <span style={muted}>({groups[g.key].length})</span></h3>
          {groups[g.key].length ? <InstallationTable rows={groups[g.key]} columns={columns} /> : <p style={{ ...muted, margin: 0, fontSize: 13 }}>Ninguna.</p>}
        </section>
      ))}
      {unknown.length > 0 && (
        <section aria-label="Sin dato de conexión">
          <h3 style={{ margin: '0 0 4px', fontSize: 15 }}>Estado de conexión: {NO_DISPONIBLE} <span style={muted}>({unknown.length})</span></h3>
          <p style={{ ...muted, margin: '0 0 8px', fontSize: 12 }}>Warp todavía no informa la conexión de estos sitios. No se infiere por tener siteId, saldo o consumo.</p>
          <InstallationTable rows={unknown} columns={columns} />
        </section>
      )}
    </div>
  );
}
