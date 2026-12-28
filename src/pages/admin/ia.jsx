// src/pages/admin/ia.jsx
// «Warp IA» — panel privado de operación (antes en /ia; desde 2026-12-16 /ia es
// la entrada pública para elegir agente y el panel vive aquí, en /admin/ia).
// Además de las vistas, controla qué agentes muestra /ia (IaAgentsControl).
// Vistas: Clientes y sitios, Recargas, Consumo, Finanzas, Ganancias e Instalaciones. Todo se lee de la API
// de operación de Warp a través del servidor de Rifex (/api/ia/[vista]); Rifex
// no guarda ni duplica saldos y no procesa cobros. Un dato que Warp no
// entrega se muestra como «No disponible», nunca como cero.
// Boundary SSR igual a /admin/warp de PROD (app_metadata.role = 'admin'; sin la
// puerta temporal DEV). La autoridad real vive en
// /api/ia/[vista] vía resolveAdmin.
import Head from 'next/head';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { supabaseBrowser as supabase } from '@/lib/supabaseClient';
import { getSupabaseServer } from '@/lib/supabaseServer';
import { NO_DISPONIBLE, SIN_IDENTIFICAR, formatCell, formatTotal } from '@/lib/warpIaFormat';
import {
  CONNECTION_GROUPS, DEMO_INSTALLATIONS_SITES, groupInstallations, installationCounters, normalizeInstallation,
} from '@/lib/warpIaInstallations';
import { PERIOD_ALL } from '@/lib/warpIaEarnings';
import IaAgentsControl from '@/components/ia/IaAgentsControl';
import { sourceModeOf } from '@/lib/warpIaSourceMode';

export async function getServerSideProps(ctx) {
  const s = getSupabaseServer(ctx.req, ctx.res);
  let user = null;
  try {
    const { data } = await s.auth.getUser();
    user = data?.user || null;
  } catch (_) {
    user = null;
  }
  if (!user) return { redirect: { destination: '/login?next=/admin/ia', permanent: false } };
  if (user.app_metadata?.role !== 'admin') return { redirect: { destination: '/', permanent: false } };
  // Solo el modo (no secreto): 'selector' en Rifex DEV, 'prod' en rifex.pro (src/lib/warpIaSourceMode.js).
  return { props: { sourceMode: sourceModeOf() } };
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
    // Columnas principales: caben sin desplazamiento horizontal. El resto va al detalle de cada recarga.
    columns: [
      ['created_at', 'Fecha', 'date'], ['site_name', 'Sitio'], ['status', 'Estado de la recarga', 'rstatus'],
      ['payment_environment', 'Entorno del pago', 'payenv'], ['gross_paid', 'Bruto cobrado', 'money'],
      ['provider_fee', 'Comisión real de PayPal', 'money'], ['net_received', 'Neto PayPal', 'money'],
    ],
    detail: [
      ['topup_id', 'ID de recarga'], ['site_id', 'Id del sitio'], ['provider', 'Proveedor', 'provider'],
      ['requested_amount', 'Monto pedido', 'money'], ['credit_expected', 'Crédito al saldo del cliente', 'money'],
      ['payment_confirmed', 'Pago confirmado', 'bool'], ['confirmed_at', 'Confirmado el', 'date'],
      ['balance_credited', 'Saldo acreditado', 'bool'], ['credited_at', 'Acreditado el', 'date'],
      ['fee_status', 'Dato de comisión', 'fee_status'], ['reversed_amount', 'Revertido', 'money'],
      ['provider_status', 'Estado del proveedor'], ['failure_code', 'Código de falla'], ['note', 'Observación', 'note'],
    ],
  },
  {
    key: 'consumo',
    label: 'Consumo',
    columns: [
      ['site_name', 'Sitio'], ['kind', 'Ventana'], ['period', 'Período'], ['charged', 'Consumo cobrado al cliente (descontado del saldo)', 'money'],
      ['openai_cost_usd', 'Costo de IA (OpenAI)', 'usd'], ['wallet_billing', 'Billetera activa', 'bool'],
    ],
  },
  {
    key: 'finanzas',
    label: 'Finanzas (interno)',
    columns: [
      ['site_name', 'Sitio'], ['gross_collected', 'Bruto cobrado', 'money'], ['payments_credited', 'Pagos acreditados', 'int'],
      ['reversed', 'Revertido', 'money'], ['provider_fee', 'Comisión real de PayPal', 'money', 'provider_fee_pending'],
      ['net_received', 'Neto PayPal', 'money', 'net_received_pending'], ['charged_consumption', 'Consumo cobrado', 'money'],
      ['ai_cost', 'Costo de IA', 'money'], ['consumption_margin', 'Margen sobre consumo', 'money'],
      ['unconsumed_balance', 'Saldo sin consumir (del cliente)', 'money'], ['markup', 'Tarifa', 'markup'],
    ],
  },
  {
    key: 'ganancias',
    label: 'Ganancias',
    columns: [],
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

export default function WarpIaPanel({ sourceMode = 'prod' }) {
  const selector = sourceMode === 'selector';
  const router = useRouter();
  const current = VIEWS.find((v) => v.key === router.query.vista) || VIEWS[0];
  const demo = current.key === 'instalaciones' && router.query.demo === '1';
  const sitio = (current.key === 'recargas' || current.key === 'finanzas') && typeof router.query.sitio === 'string' ? router.query.sitio : null;
  const periodo = current.key === 'ganancias' && typeof router.query.periodo === 'string' ? router.query.periodo : null;
  // Fuente de Ganancias: solo las claves de EARNINGS_SOURCES; cualquier otro valor vuelve a Warp DEV.
  // rifex.pro: Warp PROD en todas las pestañas. Rifex DEV: Ganancias elige entre
  // las claves de EARNINGS_SOURCES; cualquier otro valor vuelve a Warp DEV.
  const fuente = !selector ? 'prod' : current.key === 'ganancias' && EARNINGS_SOURCES.some((x) => x.key === router.query.fuente) ? router.query.fuente : 'dev';
  const [state, setState] = useState({ status: 'loading', items: [], available: false });

  useEffect(() => {
    if (!router.isReady) return undefined;
    let cancelled = false;
    if (demo) {
      setState(demoInstallationsState());
      return undefined;
    }
    setState({ status: 'loading', items: [], available: false, source: fuente });
    (async () => {
      try {
        const params = new URLSearchParams();
        if (sitio) params.set('sitio', sitio);
        if (periodo) params.set('periodo', periodo);
        if (selector && fuente !== 'dev') params.set('fuente', fuente);
        const qs = params.toString() ? `?${params}` : '';
        const res = await fetch(`/api/ia/${current.key}${qs}`, { headers: await authHeaders() });
        const json = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (res.status === 401 || res.status === 403) return setState({ status: 'denied', items: [], available: false });
        if (!res.ok || !json?.ok) return setState({ status: 'error', items: [], available: false, source: fuente });
        // Nunca se muestran datos de un motor bajo el rótulo de otro.
        if ((json.source || 'dev') !== fuente) return setState({ status: 'error', items: [], available: false, source: fuente });
        setState({ status: 'ok', items: json.items || [], available: Boolean(json.available), reason: json.reason || null, source: fuente, meta: json.meta || {}, fetchedAt: json.fetched_at });
      } catch {
        if (!cancelled) setState({ status: 'error', items: [], available: false });
      }
    })();
    return () => { cancelled = true; };
  }, [router.isReady, current.key, demo, sitio, periodo, fuente, selector]);
  const sourceLabel = (EARNINGS_SOURCES.find((x) => x.key === fuente) || EARNINGS_SOURCES[0]).label;
  const prodDown = fuente === 'prod' && !demo && (state.status === 'error' || (state.status === 'ok' && !state.available));

  return (
    <>
      <Head><title>Warp IA — Rifex</title><meta name="robots" content="noindex, nofollow" /></Head>
      <main style={{ padding: '32px 16px 80px', background: '#F9FAFB', minHeight: '100vh' }}>
        <div style={{ maxWidth: 1180, margin: '0 auto' }}>
          <h1 style={{ margin: '0 0 4px', fontSize: 26 }}>Warp IA</h1>
          <p style={{ margin: '0 0 20px', color: '#6B7280', fontSize: 14 }}>
            <strong data-testid="ia-fuente-actual">Fuente: {sourceLabel}</strong>{fuente === 'dev' ? ' (solo lectura)' : ''}. Es el servidor del que Rifex lee los datos, no el entorno de los pagos: cada pago dice si es
            Sandbox, Live o «{SIN_IDENTIFICAR}». Rifex no guarda saldos, no procesa cobros y no mueve dinero desde este panel.
          </p>
          <IaAgentsControl authHeaders={authHeaders} />
          <nav aria-label="Vistas de Warp IA" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
            {VIEWS.map((v) => (
              <Link
                key={v.key}
                href={{ pathname: '/admin/ia', query: { vista: v.key } }}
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
            {selector && current.key === 'ganancias' && state.status !== 'denied' && <SourceSelector fuente={fuente} periodo={periodo} />}
            {state.status === 'loading' && <p style={muted}>Cargando…</p>}
            {state.status === 'denied' && <p>No tienes acceso a este panel.</p>}
            {prodDown && (
              <p role="alert" data-testid="ia-prod-no-disponible" style={{ margin: '0 0 12px', padding: '10px 12px', borderRadius: 10, background: '#FEE2E2', color: '#991B1B', fontSize: 14 }}>
                <strong>Warp PROD no disponible.</strong> {PROD_REASON[state.reason] || 'La fuente no respondió.'} No se muestran datos de Warp DEV en su lugar.
              </p>
            )}
            {state.status === 'error' && !prodDown && <p>{NO_DISPONIBLE}: no se pudo consultar el panel.</p>}
            {current.key === 'instalaciones' && (
              <p style={{ margin: '0 0 12px', fontSize: 13 }}>
                {demo ? (
                  <Link href={{ pathname: '/admin/ia', query: { vista: 'instalaciones' } }}>Volver a los datos reales de Warp</Link>
                ) : (
                  <Link href={{ pathname: '/admin/ia', query: { vista: 'instalaciones', demo: '1' } }}>Ver demostración con datos ficticios</Link>
                )}
              </p>
            )}
            {state.status === 'ok' && !state.available && !prodDown && (
              <p data-testid="ia-no-disponible">{NO_DISPONIBLE}: Warp todavía no entrega estos datos.</p>
            )}
            {sitio && (
              <p style={{ margin: '0 0 12px', fontSize: 13 }} data-testid="ia-filtro-sitio">
                Filtrado por el sitio <code>{sitio}</code> ·{' '}
                <Link href={{ pathname: '/admin/ia', query: { vista: current.key } }}>Ver todos los sitios</Link>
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
                  «Neto PayPal» es lo que PayPal informa después de su comisión: no es saldo bancario ni ganancia.
                  Warp no separa estos totales por entorno de pago (mezclan Sandbox, Live y {SIN_IDENTIFICAR.toLowerCase()}): no son un total Live; para eso, ver Recargas.
                  {state.meta?.as_of ? ` Datos de Warp al ${formatCell(state.meta, ['as_of', '', 'date'])}` : ''}
                </p>
              </div>
            )}
            {state.status === 'ok' && state.available && current.key === 'ganancias' && (
              <EarningsView items={state.items} meta={state.meta || {}} source={fuente} />
            )}
            {state.status === 'ok' && state.available && current.key === 'recargas' && (
              <RechargesView items={state.items} meta={state.meta || {}} filtered={Boolean(sitio)} view={current} />
            )}
            {state.status === 'ok' && state.available && current.key === 'consumo' && (
              <p style={{ margin: '0 0 12px', fontSize: 13, color: '#6B7280' }}>
                El consumo cobrado al cliente (lo que se descuenta de su saldo) y el costo de IA (OpenAI) se muestran por separado. Sin billetera activa, Warp solo observa el costo y el cobro queda «No disponible».
                <br />
                <strong>Día y Mes no se suman entre sí:</strong> son dos ventanas sobre el mismo consumo y el día ya está incluido en el mes.
              </p>
            )}
            {state.status === 'ok' && state.available && current.key !== 'ganancias' && state.items.length === 0 && <p style={muted}>Warp no informa registros.</p>}
            {state.status === 'ok' && state.available && current.key === 'instalaciones' && state.items.length > 0 && (
              <InstallationsView items={state.items} counters={state.meta?.counters} demo={Boolean(state.demo)} />
            )}
            {state.status === 'ok' && state.available && !['instalaciones', 'recargas', 'ganancias'].includes(current.key) && state.items.length > 0 && (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', ...(current.key === 'consumo' ? { tableLayout: 'fixed' } : null) }}>
                  <thead><tr>{current.columns.map((c) => <th key={c[0]} style={current.key === 'consumo' ? { ...th, whiteSpace: 'normal' } : th}>{c[1]}</th>)}</tr></thead>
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
                                <Link href={{ pathname: '/admin/ia', query: { vista: 'recargas', sitio: row.site_id } }} style={{ fontSize: 12 }}>
                                  Ver recargas
                                </Link>
                              </td>
                            );
                          }
                          return <td key={c[0]} style={{ ...td, ...(current.key === 'consumo' ? { overflowWrap: 'anywhere' } : null), ...(text.startsWith(NO_DISPONIBLE) ? muted : null) }}>{text}</td>;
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

// ---------- Ganancias ----------
function usd(v) {
  const sign = v < 0 ? '−' : '';
  return `${sign}US$${Math.abs(v).toLocaleString('es-CL', { minimumFractionDigits: 2, maximumFractionDigits: 6 })}`;
}
// Total de cobros {usd, known, missing}: si falta algún dato no hay total;
// se dice qué parte de los pagos del período tiene el dato.
function paymentTotalText(t, payments) {
  if (!payments) return 'Sin cobros';
  if (!t) return NO_DISPONIBLE;
  if (typeof t.usd === 'number') return usd(t.usd);
  return `${NO_DISPONIBLE}: con dato ${t.known} de ${payments} pago${payments === 1 ? '' : 's'}`;
}
// Total por sitio {usd, known, missing}: los sitios sin dato se cuentan.
function siteTotalText(t, sites) {
  if (!sites) return 'Sin sitios atribuidos';
  if (!t) return NO_DISPONIBLE;
  if (typeof t.usd === 'number') return usd(t.usd);
  return `${NO_DISPONIBLE}: falta en ${t.missing} de ${sites} sitio${sites === 1 ? '' : 's'}`;
}
const valueText = (v) => (typeof v === 'number' && Number.isFinite(v) ? usd(v) : NO_DISPONIBLE);
const periodLabel = (p) => {
  if (p === PERIOD_ALL) return 'Todo el historial disponible';
  const [y, m] = String(p).split('-').map(Number);
  if (!y || !m) return String(p);
  const name = new Date(Date.UTC(y, m - 1, 1)).toLocaleString('es-CL', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  return `${name.charAt(0).toUpperCase()}${name.slice(1)} (UTC)`;
};

const PAYMENT_LINES = [['gross', 'Recargas brutas'], ['reversed', 'Reversos'], ['fee', 'Comisiones de PayPal (aparte)'], ['net', 'Neto recibido']];
const SERVICE_LINES = [
  ['unconsumed_balance', 'Saldo actual (prepago pendiente de consumir)'],
  ['charged', 'Consumo cobrado'],
  ['ai_cost', 'Costo real de IA'],
  ['absorbed', '· de lo cual, costo absorbido por Warp'],
  ['margin', 'Margen del servicio antes de comisiones'],
];

const SEGMENT_NOTES = {
  live_commercial: 'Pagos Live que Warp registró explícitamente como comerciales.',
  live_test: 'Pagos Live que Warp registró como prueba (paymentPurpose «test», sitio autorizado por el operador).',
  live_unclassified: 'Pagos Live con propósito null: recarga normal o histórico sin evidencia. No se suman a Live comercial.',
  sandbox: 'Pagos de prueba de PayPal: no es dinero real.',
  unknown: `Warp no informa el entorno del pago («${SIN_IDENTIFICAR}»).`,
  mixed: 'Sitios con cobros de varios segmentos o sin cobros que permitan atribuirlos. Solo consumo, saldo y margen.',
};
const SITE_REASON = { segmentos_mezclados: 'cobros de varios segmentos', sin_evidencia: 'sin cobros que lo atribuyan' };

function Line({ label, text, strong }) {
  const off = text.startsWith(NO_DISPONIBLE) || text === 'Sin cobros' || text === 'Sin sitios atribuidos';
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 13, padding: '2px 0', ...(strong ? { borderTop: '1px solid #E5E7EB', marginTop: 4, paddingTop: 6 } : null) }}>
      <span style={{ color: '#6B7280' }}>{label}</span>
      <strong style={{ textAlign: 'right', ...(off ? { ...muted, fontWeight: 600 } : null) }}>{text}</strong>
    </div>
  );
}

function ServiceLines({ g }) {
  return (
    <>
      {SERVICE_LINES.map(([k, label]) => <Line key={k} label={label} text={siteTotalText(g[k], g.sites)} strong={k === 'margin'} />)}
      <div style={{ fontSize: 12, color: '#6B7280', marginTop: 4 }}>
        {g.absorbed_partial && (
          <div><strong style={{ color: '#92400E' }}>Costo absorbido de este mes: dato parcial (solo los últimos 50 movimientos por sitio); el costo real y el margen quedan no disponibles.</strong></div>
        )}
        shortfallUsd (saldo insuficiente; su costo ya está en el costo real de IA): {siteTotalText(g.shortfall, g.sites)}
        {g.shortfall_partial && <strong style={{ color: '#92400E' }}> · dato parcial: solo los últimos 50 movimientos por sitio</strong>}
      </div>
    </>
  );
}

// Fuentes de Ganancias. El navegador solo envía la clave; la URL y la
// credencial de cada motor viven en variables privadas del servidor.
export const EARNINGS_SOURCES = [
  { key: 'dev', label: 'Warp DEV' },
  { key: 'prod', label: 'Warp PROD · solo lectura' },
];
const PROD_REASON = {
  prod_no_configurado: 'Falta configurar su lectura en el servidor de Rifex.',
  prod_igual_a_dev: 'Su configuración coincide con la de Warp DEV y se bloqueó para no mezclar motores.',
  warp_rechaza_credencial: 'Warp PROD rechazó la credencial de lectura.',
  warp_no_responde: 'Warp PROD no respondió.',
  formato_no_reconocido: 'Warp PROD respondió con un formato no reconocido.',
};

export function SourceSelector({ fuente, periodo }) {
  return (
    <nav aria-label="Motor de Warp" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '0 0 12px' }} data-testid="ia-fuente-selector">
      {EARNINGS_SOURCES.map((x) => (
        <Link
          key={x.key}
          href={{ pathname: '/admin/ia', query: { vista: 'ganancias', ...(x.key !== 'dev' ? { fuente: x.key } : null), ...(periodo ? { periodo } : null) } }}
          aria-current={x.key === fuente ? 'page' : undefined}
          style={{
            padding: '6px 12px', borderRadius: 8, fontSize: 13, fontWeight: 700, textDecoration: 'none',
            border: `1px solid ${x.key === 'prod' ? '#7C2D12' : '#1E3A8A'}`,
            background: x.key === fuente ? (x.key === 'prod' ? '#7C2D12' : '#1E3A8A') : '#fff',
            color: x.key === fuente ? '#fff' : (x.key === 'prod' ? '#7C2D12' : '#1E3A8A'),
          }}
        >
          {x.label}
        </Link>
      ))}
    </nav>
  );
}

export function EarningsView({ items, meta, source = 'dev' }) {
  const engine = (EARNINGS_SOURCES.find((x) => x.key === source) || EARNINGS_SOURCES[0]).label;
  const periods = Array.isArray(meta.periods) ? meta.periods : [];
  const options = [...new Set([meta.period, ...periods].filter((p) => p && p !== PERIOD_ALL))].sort().reverse();
  const segLabel = Object.fromEntries([...(meta.segments || []), meta.mixed || {}].map((g) => [g.key, g.label]));
  const siteCols = [
    ['site', 'Sitio'], ['segment', 'Segmento'], ['payments', 'Cobros'],
    ['gross', 'Recargas brutas'], ['reversed', 'Reversos'], ['fee', 'Comisión PayPal'], ['net', 'Neto recibido'],
    ['unconsumed_balance', 'Saldo actual'], ['charged', 'Consumo cobrado'], ['ai_cost', 'Costo real de IA'], ['absorbed', 'De lo cual, absorbido'],
    ['margin', 'Margen antes de comisiones'], ['shortfall', 'shortfallUsd'],
  ];
  return (
    <div data-testid="ia-ganancias" data-fuente={source}>
      <p style={{ margin: '0 0 10px', padding: '8px 12px', borderRadius: 10, fontSize: 13, background: source === 'prod' ? '#FFF7ED' : '#EFF6FF', color: source === 'prod' ? '#7C2D12' : '#1E3A8A' }} data-testid="ia-ganancias-motor">
        <strong>Motor: {engine}.</strong> Todas las cifras de esta vista salen solo de ese motor; no se suman ni se mezclan con el otro.
      </p>
      <nav aria-label="Período" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '0 0 12px' }}>
        {[...options, PERIOD_ALL].map((p) => (
          <Link
            key={p}
            href={{ pathname: '/admin/ia', query: { vista: 'ganancias', ...(source !== 'dev' ? { fuente: source } : null), periodo: p } }}
            aria-current={p === meta.period ? 'page' : undefined}
            style={{
              padding: '6px 12px', borderRadius: 999, fontSize: 13, fontWeight: 700, textDecoration: 'none',
              border: '1px solid #1E3A8A', background: p === meta.period ? '#1E3A8A' : '#fff', color: p === meta.period ? '#fff' : '#1E3A8A',
            }}
          >
            {periodLabel(p)}
          </Link>
        ))}
      </nav>
      <div style={{ margin: '0 0 12px', fontSize: 13, color: '#374151' }} data-testid="ia-ganancias-nota">
        <p style={{ margin: '0 0 4px' }}>
          <strong>Margen del servicio antes de comisiones = consumo cobrado − costo real de IA.</strong> El costo real de IA incluye una sola vez el costo
          absorbido por Warp (turnos de piloto cortados por el tope, que no se cobran); coincide con «margen después de absorbido» de Warp.
          shortfallUsd (cuando el saldo no alcanzó y se cobró menos) ya está dentro del costo real: se muestra aparte y no se resta otra vez.
          Un sitio sin billetera cobra US$0 y su costo observado entra completo, solo en los meses que Warp informa.
        </p>
        <p style={{ margin: '0 0 4px' }}>
          Las <strong>comisiones de PayPal</strong> van separadas y no se descuentan del margen. Si a algún pago le falta la comisión, no se muestra un total:
          se indica cuántos pagos del período tienen el dato. El <strong>saldo actual</strong> es dinero del cliente por un servicio aún no entregado
          (pasivo, no ganancia) y es el de hoy, no el del período.
        </p>
        <p style={{ margin: 0 }}>
          Recargas de PayPal leídas fila por fila; un reverso sigue en el bruto y su monto se muestra en «Reversos». Meses en UTC; las recargas se ubican
          por la fecha de confirmación del pago. Consumo, saldo y margen son por sitio y van a un segmento solo si todos
          los cobros del sitio son de ese segmento. No hay un total que mezcle segmentos.
          {meta.undated_payments > 0 ? ` ${meta.undated_payments} cobro(s) sin fecha de confirmación: solo cuentan en «Todo el historial».` : ''}
          {meta.recharges_partial ? ' Cobros calculados sobre las últimas 500 recargas leídas.' : ''}
          {meta.finance_available === false ? ' La vista interna de Warp no respondió: el saldo actual se toma del saldo de cada sitio.' : ''}
        </p>
      </div>
      {meta.purpose_reported === true && meta.commercial_reported === false && (
        <p role="note" style={{ margin: '0 0 12px', padding: '10px 12px', borderRadius: 10, background: '#FEF3C7', color: '#92400E', fontSize: 13 }} data-testid="ia-ganancias-comercial-pendiente">
          <strong>Warp solo marca las pruebas (paymentPurpose «test»).</strong> Los pagos Live con propósito null quedan en «Live sin clasificar»
          y «Live comercial» queda como «{NO_DISPONIBLE}» hasta que Warp registre un propósito comercial explícito.
        </p>
      )}
      {meta.purpose_reported === false && (
        <p role="note" style={{ margin: '0 0 12px', padding: '10px 12px', borderRadius: 10, background: '#FEF3C7', color: '#92400E', fontSize: 13 }} data-testid="ia-ganancias-proposito-pendiente">
          <strong>Warp todavía no informa el propósito del pago (paymentPurpose).</strong> Todo lo Live aparece en «Live sin clasificar», y las cifras de
          «Live comercial» y «Pruebas Live» quedan como «{NO_DISPONIBLE}».
        </p>
      )}
      <h3 style={{ margin: '0 0 8px', fontSize: 15 }}>{periodLabel(meta.period)} por segmento</h3>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
        {(meta.segments || []).map((g) => (
          <div key={g.key} style={{ ...card, padding: 12, flex: '1 1 250px' }} data-testid={`ia-ganancias-${g.key}`}>
            <div style={{ fontWeight: 800, fontSize: 15 }}>{g.label}</div>
            <div style={{ fontSize: 12, color: '#6B7280', margin: '2px 0 6px' }}>{SEGMENT_NOTES[g.key]}</div>
            {g.available === false ? (
              <p style={{ ...muted, margin: 0, fontSize: 13 }}>
                {NO_DISPONIBLE}: {g.reason === 'comercial_no_registrado' ? 'Warp no registra un propósito comercial explícito; los pagos Live con propósito null están en «Live sin clasificar».' : 'Warp aún no informa el propósito del pago.'}
              </p>
            ) : (
              <>
                <div style={{ fontSize: 13, padding: '2px 0' }}>
                  Cobros en el período: <strong>{g.payments.toLocaleString('es-CL')}</strong> · Sitios atribuidos: <strong>{g.sites.toLocaleString('es-CL')}</strong>
                </div>
                {PAYMENT_LINES.map(([k, label]) => <Line key={k} label={label} text={paymentTotalText(g[k], g.payments)} />)}
                <ServiceLines g={g} />
              </>
            )}
          </div>
        ))}
        {meta.mixed && (
          <div style={{ ...card, padding: 12, flex: '1 1 250px', borderStyle: 'dashed' }} data-testid="ia-ganancias-mixed">
            <div style={{ fontWeight: 800, fontSize: 15 }}>{meta.mixed.label}</div>
            <div style={{ fontSize: 12, color: '#6B7280', margin: '2px 0 6px' }}>{SEGMENT_NOTES.mixed}</div>
            <div style={{ fontSize: 13, padding: '2px 0' }}>Sitios: <strong>{meta.mixed.sites.toLocaleString('es-CL')}</strong></div>
            <ServiceLines g={meta.mixed} />
          </div>
        )}
      </div>
      <h3 style={{ margin: '0 0 8px', fontSize: 15 }}>Por sitio</h3>
      {items.length === 0 ? (
        <p style={muted} data-testid="ia-ganancias-vacio">
          {engine} no informa sitios.
          {source === 'prod' ? ' La prueba de Renacar (recarga Live de US$5 marcada como «Prueba Live») aparecerá aquí cuando Warp PROD la registre.' : ''}
        </p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr>{siteCols.map((c) => <th key={c[0]} style={{ ...th, whiteSpace: 'normal' }}>{c[1]}</th>)}</tr></thead>
            <tbody>
              {items.map((r) => (
                <tr key={r.site_id}>
                  {siteCols.map(([k]) => {
                    if (k === 'site') {
                      return (
                        <td key={k} style={td}>
                          {r.site_name || r.site_id}
                          <div style={{ fontSize: 11, color: '#9CA3AF', overflowWrap: 'anywhere' }}>{r.site_id}</div>
                        </td>
                      );
                    }
                    if (k === 'segment') {
                      const why = SITE_REASON[r.segment_reason];
                      return <td key={k} style={td}>{segLabel[r.segment] || r.segment}{why && <div style={{ fontSize: 11, color: '#9CA3AF' }}>{why}</div>}</td>;
                    }
                    let text;
                    if (k === 'payments') text = r.payments.toLocaleString('es-CL');
                    else if (k === 'gross' || k === 'reversed' || k === 'fee' || k === 'net') text = paymentTotalText(r[k], r.payments);
                    else text = valueText(r[k]);
                    if (k === 'shortfall' && r.shortfall_partial && !text.startsWith(NO_DISPONIBLE)) text += ' (parcial)';
                    if (k === 'absorbed' && r.absorbed_partial) text = `${NO_DISPONIBLE} (libro parcial)`;
                    const off = text.startsWith(NO_DISPONIBLE) || text === 'Sin cobros';
                    return <td key={k} style={{ ...td, ...(off ? muted : null) }}>{text}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const ENV_CARDS = [
  { key: 'live', title: 'Live', note: 'Pagos con dinero real, identificados por Warp como Live.' },
  { key: 'sandbox', title: 'Sandbox', note: 'Pagos de prueba de PayPal: no es dinero real.' },
  { key: 'unknown', title: SIN_IDENTIFICAR, note: 'Warp no informa el entorno de estos pagos. No entran en el total Live.' },
];

// Recargas: historial completo (los intentos pendientes también) y totales de
// cobros por entorno. Solo los pagos identificados como Live suman en Live.
function RechargesView({ items, meta, filtered, view }) {
  const totals = meta.payment_totals || {};
  const columns = view.columns.filter((c) => !(filtered && c[0] === 'site_name'));
  return (
    <div data-testid="ia-recargas">
      <h3 style={{ margin: '0 0 8px', fontSize: 15 }}>Pagos cobrados por entorno</h3>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 8 }}>
        {ENV_CARDS.map((e) => {
          const t = totals[e.key];
          const line = (label, k) => {
            const text = t ? formatTotal(t[k], t.missing?.[k], t.collected) : NO_DISPONIBLE;
            return (
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 13, padding: '2px 0' }}>
                <span style={{ color: '#6B7280' }}>{label}</span>
                <strong style={text.startsWith(NO_DISPONIBLE) || text === 'Sin cobros' ? { ...muted, fontWeight: 600 } : null}>{text}</strong>
              </div>
            );
          };
          return (
            <div key={e.key} style={{ ...card, padding: 12, flex: '1 1 200px' }} data-testid={`ia-total-${e.key}`}>
              <div style={{ fontWeight: 800, fontSize: 15 }}>{e.title}</div>
              <div style={{ fontSize: 12, color: '#6B7280', margin: '2px 0 6px' }}>{e.note}</div>
              <div style={{ fontSize: 13, padding: '2px 0' }}>
                Cobros confirmados: <strong>{t ? t.collected.toLocaleString('es-CL') : NO_DISPONIBLE}</strong>
              </div>
              {line('Bruto cobrado', 'gross_paid')}
              {line('Comisión PayPal', 'provider_fee')}
              {line('Neto PayPal', 'net_received')}
              {t && t.not_collected > 0 && (
                <div style={{ fontSize: 12, color: '#6B7280', marginTop: 4 }}>
                  {t.not_collected} intento(s) sin cobro en el historial: no suman.
                </div>
              )}
            </div>
          );
        })}
      </div>
      <p style={{ margin: '0 0 12px', fontSize: 12, color: '#6B7280' }} data-testid="ia-recargas-nota">
        Cobro = pago confirmado por el proveedor, sin revertir. «Neto PayPal» es lo que PayPal informa después de su comisión: no es saldo bancario
        (no incluye retiros ni conversión) ni ganancia (el saldo acreditado es del cliente hasta que lo consume).
        Pagos sin recarga asociada:{' '}
        <strong>{typeof meta.unmatched_payments === 'number' ? meta.unmatched_payments.toLocaleString('es-CL') : NO_DISPONIBLE}</strong>.
        {meta.rows_read >= 500 ? ' Totales calculados sobre las últimas 500 recargas leídas.' : ''}
      </p>
      <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
        <thead>
          <tr>{columns.map((c) => <th key={c[0]} style={{ ...th, whiteSpace: 'normal' }}>{c[1]}</th>)}</tr>
        </thead>
        {items.map((row, i) => (
          <tbody key={row.topup_id || i}>
            <tr>
              {columns.map((c) => {
                const text = formatCell(row, c);
                const dim = text.startsWith(NO_DISPONIBLE) || text.startsWith(SIN_IDENTIFICAR);
                return (
                  <td key={c[0]} style={{ ...td, borderBottom: 'none', overflowWrap: 'anywhere', ...(dim ? muted : null) }}>
                    {text}
                    {c[0] === 'status' && !row.counts_as_payment && (
                      <div style={{ fontSize: 11, color: '#9CA3AF' }}>Intento sin cobro: no suma</div>
                    )}
                  </td>
                );
              })}
            </tr>
            <tr>
              <td colSpan={columns.length} style={{ ...td, paddingTop: 0 }}>
                <details>
                  <summary style={{ cursor: 'pointer', fontSize: 12, color: '#1E3A8A' }}>Detalle</summary>
                  <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '6px 16px', margin: '8px 0 0', fontSize: 12 }}>
                    {view.detail.map((c) => (
                      <div key={c[0]}>
                        <dt style={{ color: '#6B7280' }}>{c[1]}</dt>
                        <dd style={{ margin: 0, overflowWrap: 'anywhere' }}>{formatCell(row, c)}</dd>
                      </div>
                    ))}
                  </dl>
                </details>
              </td>
            </tr>
          </tbody>
        ))}
      </table>
    </div>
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
