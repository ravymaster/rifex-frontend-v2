// src/pages/admin/index.jsx
// CENTRO DE OPERACIONES RIFEX 2027 (2026-12-29) — Resumen general. Indicadores de productos,
// descargas, instalaciones registradas, licencias, Warp IA, finanzas, soporte y servicios. Todo sale
// de /api/admin/ops/resumen (resolveAdmin): Supabase de Rifex y el motor Warp leído con el token de
// solo lectura en el servidor. Un dato sin fuente se muestra «No disponible», nunca como cero.
// El panel anterior (módulos de prueba) se conserva en /admin/historico.
import Link from 'next/link';
import AdminShell from '@/components/admin/AdminShell';
import { useAdminApi, Kpi, Card, Loading, RefreshButton, BarChart, HBars, Money, Badge, StatusDot, NA, fmtDate, fmtNum, adminStyles as s, SERVICE_TONES, SERVICE_LABELS } from '@/components/admin/ui';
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
    return { redirect: { destination: '/login?next=/admin', permanent: false } };
  }
  if (user.app_metadata?.role !== 'admin') return { redirect: { destination: '/', permanent: false } };
  return { props: {} };
}

export default function AdminResumen() {
  const st = useAdminApi('/api/admin/ops/resumen');
  const d = st.data;
  const c = d?.installations?.counters;
  const lic = d?.licenses;
  const sup = d?.support;
  const fin = d?.finance?.consolidated;
  const servicesBad = d ? d.services.filter((x) => x.status !== 'ok') : [];
  const instOk = Boolean(c && (d.installations.sources.licensing.ok || d.installations.sources.enrollment.ok));
  return (
    <AdminShell
      title="Resumen general"
      subtitle="Estado de productos, instalaciones, licencias, ingresos y soporte. Los datos del motor Warp se leen en modo solo lectura y se guardan 5 minutos."
      actions={<RefreshButton state={st} />}
    >
      <Loading state={st}>
        {d && (
          <>
            <div className={s.grid}>
              <Kpi label="Productos publicados" value={fmtNum(d.products.filter((p) => p.current).length)} hint={d.products.map((p) => `${p.label.split(' (')[0]} ${p.current || '—'}`).join(' · ')} href="/admin/productos" testId="kpi-productos" />
              <Kpi label="Descargas (30 días)" value={d.downloads ? fmtNum(d.downloads.periodo) : null} hint={d.downloads ? `Se cuentan desde el ${d.downloads.since}` : 'Falta el contador en la base de este entorno'} tone="orange" href="/admin/descargas" testId="kpi-descargas" />
              <Kpi label="Instalaciones registradas" value={instOk ? fmtNum(c.total) : null} hint={instOk ? `${c.licencias_registradas} con licencias · ${c.asistente_enlazados} con el asistente · ${c.ambos} en ambos` : 'El motor Warp no respondió'} href="/admin/instalaciones" testId="kpi-instalaciones" />
              <Kpi label="Licencias activas" value={lic ? fmtNum(lic.active) : null} hint={lic ? `${lic.trial} en prueba · ${lic.expired} vencidas · ${lic.none + lic.sin_estado} sin licencia` : null} tone="ok" href="/admin/licencias" testId="kpi-licencias" />
              <Kpi label="Sitios con Warp IA" value={d.ia ? fmtNum(d.ia.sitios) : null} hint={d.ia ? `${d.ia.con_alerta} sin saldo, en tope o suspendidos` : null} tone={d.ia?.con_alerta ? 'warn' : undefined} href="/admin/ia" testId="kpi-ia" />
              <Kpi label="Ingresos brutos confirmados" value={fin && fin.bruto.length ? fin.bruto.map((m) => `${m.currency} ${m.amount.toLocaleString('es-CL', { minimumFractionDigits: 2 })}`).join(' · ') : (fin && (d.finance.licenses || d.finance.ia_real) ? '0' : null)} hint={d.test_env ? 'Entorno DEV: son pagos de prueba (sandbox), no ingresos reales' : 'Licencias + recargas de IA reales, sin doble conteo'} tone="orange" href="/admin/finanzas" testId="kpi-ingresos" />
              <Kpi label="Solicitudes abiertas" value={sup?.tickets ? fmtNum(sup.tickets.abiertos) : null} hint={sup?.tickets ? `${sup.tickets.nuevo} nuevas · ${sup.tickets.en_atencion} en atención` : 'Falta la bandeja en la base de este entorno'} tone={sup?.tickets?.nuevo ? 'warn' : undefined} href="/admin/soporte" testId="kpi-soporte" />
              <Kpi label="Servicios" value={`${d.services.length - servicesBad.length}/${d.services.length}`} hint={servicesBad.length ? `${servicesBad.length} con problemas o sin configurar` : 'Todos operativos'} tone={servicesBad.some((x) => x.status === 'error') ? 'bad' : 'ok'} href="/admin/estado" testId="kpi-servicios" />
            </div>

            <div className={s.grid2}>
              <Card title="Descargas por día (últimos 30 días)" actions={<Link href="/admin/descargas" className={s.tab}>Ver detalle</Link>} note={d.downloads ? `Sin identificar a quien descarga. Contador activo desde el ${d.downloads.since}: antes de esa fecha no hay datos.` : null}>
                {d.downloads ? <BarChart series={d.downloads.serie} /> : <NA>Falta el contador en la base de este entorno.</NA>}
              </Card>
              <Card title="Descargas por producto (30 días)">
                {d.downloads ? <HBars items={d.downloads.productos.map((p) => ({ label: p.label, value: p.periodo }))} tone="orange" /> : <NA />}
              </Card>
            </div>

            <div className={s.grid2}>
              <Card title="Instalaciones registradas" actions={<Link href="/admin/instalaciones" className={s.tab}>Ver sitios</Link>} note="Solo existen para el motor las instalaciones registradas (Warp Rent con «Registrar mi sitio», Contratos, el asistente enlazado). Las de Warp Rent gratis sin registrar no se ven.">
                {instOk ? (
                  <HBars items={[
                    { label: 'Licencias y asistente', value: c.ambos },
                    { label: 'Solo licencias', value: c.solo_licencias },
                    { label: 'Solo asistente', value: c.solo_asistente },
                    { label: 'Coincidencia ambigua', value: c.ambiguo },
                    { label: 'Sin origen', value: c.sin_origen },
                  ]} />
                ) : <NA />}
                <div className={s.legend}>
                  {['licensing', 'enrollment', 'billing'].map((k) => (
                    <span key={k}><StatusDot tone={d.installations.sources[k].ok ? 'ok' : 'bad'} /> {k === 'licensing' ? 'Licencias' : k === 'enrollment' ? 'Sitios del asistente' : 'Saldo de IA'}</span>
                  ))}
                </div>
              </Card>
              <Card title="Finanzas" actions={<Link href="/admin/finanzas" className={s.tab}>Ver finanzas</Link>} note="Montos por moneda, sin convertir. Lo que no tiene fuente se lista como no disponible.">
                {fin ? (
                  <dl className={s.dl}>
                    <dt>Bruto confirmado</dt><dd><Money list={fin.bruto} />{d.test_env && <> <Badge tone="warn">pagos de prueba</Badge></>}</dd>
                    <dt>Costos conocidos</dt><dd>{fin.costos.length ? fin.costos.map((x) => <div key={x.key + x.currency}>{x.label}: <Money value={x} /></div>) : <NA />}</dd>
                    <dt>Neto conocido</dt><dd><Money list={fin.neto} />{fin.neto_parcial && <> <Badge tone="warn">parcial</Badge></>}</dd>
                    <dt>No disponible</dt><dd>{fin.no_disponible.map((x) => x.label).join(' · ')}</dd>
                  </dl>
                ) : <NA />}
              </Card>
            </div>

            <div className={s.grid2}>
              <Card title="Solicitudes y soporte" actions={<Link href="/admin/soporte" className={s.tab}>Abrir bandeja</Link>}>
                {sup?.tickets ? (
                  <HBars items={[
                    { label: 'Nuevas', value: sup.tickets.nuevo },
                    { label: 'Asignadas', value: sup.tickets.asignado },
                    { label: 'En atención', value: sup.tickets.en_atencion },
                    { label: 'Resueltas', value: sup.tickets.resuelto },
                  ]} tone="orange" />
                ) : <NA>Falta la bandeja en la base de este entorno.</NA>}
                <p className={s.cardNote}>Instalación asistida del asistente (solicitudes anteriores): {sup?.pilot_open ?? '—'} abiertas · Hosting: {sup?.hosting_open ?? '—'} abiertas.</p>
              </Card>
              <Card title="Estado de servicios" actions={<Link href="/admin/estado" className={s.tab}>Ver detalle</Link>}>
                <ul className={s.list}>
                  {d.services.map((x) => (
                    <li key={x.key} className={s.row}><StatusDot tone={SERVICE_TONES[x.status]} /><span className={s.spacer}>{x.label}</span><Badge tone={SERVICE_TONES[x.status]}>{SERVICE_LABELS[x.status]}</Badge></li>
                  ))}
                </ul>
              </Card>
            </div>
            <p className={s.cardNote}>Consultado: {fmtDate(d.fetched_at)}</p>
          </>
        )}
      </Loading>
    </AdminShell>
  );
}
