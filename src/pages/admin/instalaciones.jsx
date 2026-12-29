// src/pages/admin/instalaciones.jsx
// CENTRO DE OPERACIONES — Instalaciones registradas en el motor Warp: licencias (Warp Rent,
// Contratos) y sitios del asistente, cruzados por origen normalizado solo cuando la coincidencia es
// inequívoca. Al abrir un sitio del asistente se consulta su consumo individual (una llamada).
// Datos de /api/admin/ops/instalaciones y /api/admin/ops/sitio (resolveAdmin, solo lectura).
import { useMemo, useState } from 'react';
import AdminShell from '@/components/admin/AdminShell';
import { useAdminApi, Card, Kpi, Loading, RefreshButton, Badge, NA, Money, fmtDate, fmtNum, errorText, adminStyles as s, LICENSE_TONES, LICENSE_LABELS } from '@/components/admin/ui';
import { getSupabaseServer } from '@/lib/supabaseServer';
import { isDevDoorEligible, validateDevDoorSession, devDoorCookieName } from '@/lib/devAdminDoor';

// Boundary SSR idéntico a /admin/ia, /admin/temas y /admin/contratos (app_metadata.role = 'admin', más
// la puerta temporal DEV, código muerto en PROD). La autoridad real vive en cada API vía resolveAdmin.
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
    return { redirect: { destination: '/login?next=/admin/instalaciones', permanent: false } };
  }
  if (user.app_metadata?.role !== 'admin') return { redirect: { destination: '/', permanent: false } };
  return { props: {} };
}

const MATCH = {
  ambos: ['Licencias y asistente', 'ok'],
  solo_licencias: ['Solo licencias', 'info'],
  solo_asistente: ['Solo asistente', 'info'],
  ambiguo: ['Coincidencia ambigua', 'warn'],
  sin_origen: ['Sin origen', undefined],
};
const FILTERS = [['todas', 'Todas'], ['ambos', 'Licencias y asistente'], ['solo_licencias', 'Solo licencias'], ['solo_asistente', 'Solo asistente'], ['ambiguo', 'Ambiguas']];
const IA_ESTADOS = { ok: ['Con saldo', 'ok'], sin_saldo: ['Sin saldo', 'bad'], tope_diario: ['Tope diario', 'warn'], tope_mensual: ['Tope mensual', 'warn'], suspendido: ['Suspendido', 'bad'] };

function SiteDetail({ siteId, onClose }) {
  const st = useAdminApi(`/api/admin/ops/sitio?siteId=${encodeURIComponent(siteId)}`);
  const d = st.data;
  const months = d?.consumption ? d.consumption.filter((r) => r.kind && r.kind.startsWith('Mes')) : [];
  const days = d?.consumption ? d.consumption.filter((r) => r.kind === 'Día') : [];
  return (
    <Card title={`Sitio del asistente · ${siteId}`} actions={<><RefreshButton state={st} /><button type="button" className={`${s.btn} ${s.btnGhost}`} onClick={onClose}>Cerrar</button></>} testId="detalle-sitio">
      <Loading state={st}>
        {d && (
          <>
            <dl className={s.dl}>
              <dt>Saldo</dt><dd>{d.site ? <Money value={d.site.balance} /> : <NA>{errorText(d.site_error)}</NA>}</dd>
              <dt>Consumo hoy</dt><dd>{d.site ? <Money value={d.site.day_consumption} /> : <NA />}</dd>
              <dt>Consumo del mes</dt><dd>{d.site ? <Money value={d.site.month_consumption} /> : <NA />}</dd>
              <dt>Estado de cobro</dt><dd>{d.site?.estado ? <Badge tone={IA_ESTADOS[d.site.estado]?.[1]}>{IA_ESTADOS[d.site.estado]?.[0] || d.site.estado}</Badge> : <NA />}</dd>
            </dl>
            <h3 className={s.cardTitle} style={{ marginTop: 16 }}>Consumo (últimos 30 días)</h3>
            {d.consumption === null ? <NA>{errorText(d.consumption_error)}</NA> : (
              <div className={s.tableWrap}>
                <table className={s.table}>
                  <thead><tr><th>Periodo</th><th>Tipo</th><th>Costo de IA (USD)</th><th>Cobrado al cliente</th></tr></thead>
                  <tbody>
                    {[...months, ...days].filter((r) => r.period).map((r) => (
                      <tr key={r.kind + r.period}><td>{r.period}</td><td>{r.kind}</td><td>{typeof r.openai_cost_usd === 'number' ? r.openai_cost_usd.toFixed(4) : <NA />}</td><td><Money value={r.charged} /></td></tr>
                    ))}
                    {![...months, ...days].some((r) => r.period) && <tr><td colSpan={4}><NA>Warp no informa consumo para este sitio.</NA></td></tr>}
                  </tbody>
                </table>
              </div>
            )}
            <h3 className={s.cardTitle} style={{ marginTop: 16 }}>Recargas</h3>
            {d.recharges === null ? <NA>{errorText(d.recharges_error)}</NA> : !d.recharges.length ? <p className={s.empty}>Sin recargas.</p> : (
              <div className={s.tableWrap}>
                <table className={s.table}>
                  <thead><tr><th>Fecha</th><th>Monto</th><th>Entorno</th><th>Estado</th></tr></thead>
                  <tbody>
                    {d.recharges.map((r) => (
                      <tr key={r.topup_id || r.created_at}><td>{fmtDate(r.created_at)}</td><td><Money value={r.gross_paid || r.requested_amount} /></td><td>{r.payment_env === 'live' ? <Badge tone="ok">Real</Badge> : r.payment_env === 'sandbox' ? <Badge>Pruebas</Badge> : <Badge tone="warn">Sin identificar</Badge>}</td><td>{r.counts_as_payment ? <Badge tone="ok">Cobrada</Badge> : <Badge>{r.status || 'pendiente'}</Badge>}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </Loading>
    </Card>
  );
}

export default function AdminInstalaciones() {
  const st = useAdminApi('/api/admin/ops/instalaciones');
  const [filter, setFilter] = useState('todas');
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState(null);
  const d = st.data;
  const rows = useMemo(() => {
    if (!d) return [];
    const term = q.trim().toLowerCase();
    return d.rows.filter((r) => (filter === 'todas' || r.match === filter) && (!term || `${r.origin || ''} ${r.site_name || ''}`.toLowerCase().includes(term)));
  }, [d, filter, q]);
  const c = d?.counters;
  return (
    <AdminShell title="Instalaciones registradas" subtitle="Sitios que el motor Warp conoce: registrados en licencias (Warp Rent, Contratos) o enlazados al asistente. Se unen por dominio solo si la coincidencia es única; si no, se muestran por separado." actions={<RefreshButton state={st} />}>
      <Loading state={st}>
        {d && (
          <>
            {['licensing', 'enrollment', 'billing'].filter((k) => !d.sources[k].ok).map((k) => (
              <div key={k} className={s.notice}>{k === 'licensing' ? 'Licencias' : k === 'enrollment' ? 'Sitios del asistente' : 'Saldo de IA'}: {errorText(d.sources[k].error)}</div>
            ))}
            <div className={s.grid}>
              <Kpi label="Instalaciones" value={d.sources.licensing.ok || d.sources.enrollment.ok ? fmtNum(c.total) : null} hint={d.sources.licensing.ok && d.sources.enrollment.ok ? null : (d.sources.licensing.ok || d.sources.enrollment.ok ? 'Parcial: falta una fuente del motor' : 'El motor Warp no respondió')} tone="orange" />
              <Kpi label="Con licencias" value={d.sources.licensing.ok ? fmtNum(c.licencias_registradas) : null} hint="Warp Rent registrado o Contratos" />
              <Kpi label="Con el asistente" value={d.sources.enrollment.ok ? fmtNum(c.asistente_enlazados) : null} hint={d.sources.enrollment.ok ? `${c.chat_activo} con chat activo` : null} />
              <Kpi label="Cruzadas por dominio" value={d.sources.licensing.ok && d.sources.enrollment.ok ? fmtNum(c.ambos) : null} hint={d.sources.licensing.ok && d.sources.enrollment.ok ? `${c.ambiguo} ambiguas · ${c.sin_origen} sin dominio` : 'Requiere licencias y sitios del asistente'} tone="ok" />
            </div>
            <div className={s.notice + ' ' + s.noticeInfo}>Warp Rent gratis sin «Registrar mi sitio» no informa nada: esas instalaciones no aparecen. El motor tampoco recibe versiones de WordPress o PHP ni señales de vida.</div>
            <Card title="Sitios" actions={
              <div className={s.filters}>
                <input className={s.input} placeholder="Buscar dominio o nombre" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar" />
              </div>
            }>
              <div className={s.tabs} style={{ marginBottom: 12 }}>
                {FILTERS.map(([k, l]) => <button key={k} type="button" className={s.tab} data-active={filter === k ? 'true' : 'false'} onClick={() => setFilter(k)}>{l}</button>)}
              </div>
              {!rows.length ? <p className={s.empty} data-testid="instalaciones-vacio">No hay instalaciones para este filtro.</p> : (
                <div className={s.tableWrap}>
                  <table className={s.table} data-testid="instalaciones-tabla">
                    <thead><tr><th>Sitio</th><th>Cruce</th><th>Licencias</th><th>Asistente</th><th>Saldo de IA</th><th>Registro</th></tr></thead>
                    <tbody>
                      {rows.map((r) => {
                        const a = r.assistant;
                        const clickable = Boolean(a?.site_id);
                        return (
                          <tr key={r.key} data-click={clickable ? 'true' : 'false'} data-selected={selected && a?.site_id === selected ? 'true' : 'false'} onClick={clickable ? () => setSelected(a.site_id) : undefined}>
                            <td>
                              {r.origin ? <a href={r.origin} target="_blank" rel="noopener noreferrer nofollow" onClick={(e) => e.stopPropagation()}>{r.origin.replace('https://', '')}</a> : <NA>Sin dominio</NA>}
                              {r.site_name && <div style={{ fontSize: 12, color: '#5b6478' }}>{r.site_name}</div>}
                              <div className={s.mono}>{[r.licensing?.installation_id, a?.site_id].filter(Boolean).join(' · ')}</div>
                            </td>
                            <td><Badge tone={MATCH[r.match]?.[1]}>{MATCH[r.match]?.[0] || r.match}</Badge></td>
                            <td>{r.licensing ? (r.licensing.modules.length ? r.licensing.modules.map((m) => <div key={m.module}><Badge tone={LICENSE_TONES[m.status]}>{m.label}: {LICENSE_LABELS[m.status]}</Badge>{m.ends && <span className={s.mono}> {fmtDate(m.ends, false)}</span>}</div>) : <NA>Sin módulos</NA>) : '—'}</td>
                            <td>{a ? (
                              <>
                                <Badge tone={a.status === 'connected' || a.status === 'active' ? 'ok' : undefined}>{a.status || 'sin estado'}</Badge>
                                <div style={{ fontSize: 12 }}>Chat: {a.chat_enabled === null ? <NA /> : a.chat_enabled ? 'activo' : 'apagado'}</div>
                                <div style={{ fontSize: 12 }}>Versión al enlazar: {a.plugin_version || <NA />}</div>
                                {a.connected_at && <div className={s.mono}>Conectado {fmtDate(a.connected_at, false)}</div>}
                              </>
                            ) : '—'}</td>
                            <td>{a?.billing ? (<><Money value={a.billing.balance} />{a.billing.estado && <div><Badge tone={IA_ESTADOS[a.billing.estado]?.[1]}>{IA_ESTADOS[a.billing.estado]?.[0] || a.billing.estado}</Badge></div>}</>) : a ? <NA /> : '—'}</td>
                            <td>{fmtDate(r.licensing?.registered_at || a?.created_at, false)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
              <p className={s.cardNote}>Pulsa un sitio con asistente para ver su consumo y recargas. «Versión al enlazar» es la del último enlace: el motor no la actualiza después.</p>
            </Card>
            {selected && <SiteDetail key={selected} siteId={selected} onClose={() => setSelected(null)} />}
            <p className={s.cardNote}>Consultado: {fmtDate(d.fetched_at)} · datos del motor guardados 5 minutos.</p>
          </>
        )}
      </Loading>
    </AdminShell>
  );
}
