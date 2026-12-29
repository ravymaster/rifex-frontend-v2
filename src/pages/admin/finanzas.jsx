// src/pages/admin/finanzas.jsx
// CENTRO DE OPERACIONES — Finanzas consolidadas: ingresos brutos reales (licencias + recargas de IA
// reales), costos conocidos y lo que no tiene fuente. Sin doble conteo ni conversión de monedas.
// Datos de /api/admin/ops/finanzas (resolveAdmin). El detalle de IA sigue en /admin/ia.
import Link from 'next/link';
import AdminShell from '@/components/admin/AdminShell';
import { brutoHint } from '@/lib/ops/finance';
import { useAdminApi, Card, Kpi, Loading, RefreshButton, Badge, NA, Money, fmtMoney, fmtDate, errorText, adminStyles as s } from '@/components/admin/ui';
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
    return { redirect: { destination: '/login?next=/admin/finanzas', permanent: false } };
  }
  if (user.app_metadata?.role !== 'admin') return { redirect: { destination: '/', permanent: false } };
  return { props: {} };
}

const listText = (l) => (Array.isArray(l) ? (l.length ? l.map(fmtMoney).join(' · ') : '0') : null);

function EnvRow({ label, g, tone }) {
  if (!g) return null;
  return (
    <tr>
      <td><Badge tone={tone}>{label}</Badge></td>
      <td>{g.collected}</td>
      <td><Money list={g.gross_paid} /></td>
      <td><Money list={g.provider_fee} /></td>
      <td><Money list={g.net_received} /></td>
    </tr>
  );
}

export default function AdminFinanzas() {
  const st = useAdminApi('/api/admin/ops/finanzas');
  const d = st.data;
  const c = d?.consolidated;
  const isDev = Boolean(d?.test_env);
  return (
    <AdminShell title="Finanzas" subtitle="Ingresos reales con fuente verificable, sin contar dos veces el mismo pago. Montos por moneda, sin convertir. Bruto, costos conocidos y datos no disponibles por separado." actions={<><RefreshButton state={st} /><Link href="/admin/ia?vista=ganancias" className={`${s.btn} ${s.btnGhost}`}>Ganancias de IA</Link></>}>
      <Loading state={st}>
        {d && (
          <>
            {isDev && <div className={s.notice}>Entorno de pruebas: el motor de este entorno procesa pagos de prueba (PayPal sandbox). Las cifras no son ingresos reales de Rifex.</div>}
            <div className={s.grid}>
              <Kpi label="Ingresos brutos" value={c.fuentes?.licencias || c.fuentes?.ia ? listText(c.bruto) : null} tone="orange" hint={brutoHint(c.fuentes, d.test_env)} testId="fin-bruto" />
              <Kpi label="Comisiones conocidas" value={c.fuentes?.ia ? listText(c.costos.filter((x) => x.en_neto)) : null} hint={c.fuentes?.ia ? 'PayPal en recargas de IA reales' : 'Las recargas de IA no están disponibles'} />
              <Kpi label="Neto conocido" value={c.fuentes?.licencias || c.fuentes?.ia ? listText(c.neto) : null} hint={c.neto_parcial ? 'Parcial: falta la comisión de licencias' : 'Bruto − comisiones'} tone="ok" />
              <Kpi label="Saldo de IA sin consumir" value={d.ia?.saldo_sin_consumir ? fmtMoney(d.ia.saldo_sin_consumir) : null} hint="Pasivo con los clientes: no es ganancia" tone="warn" />
            </div>
            <div className={s.grid2}>
              <Card title="Licencias (Warp Rent y Contratos)" note="Unidas por referencia de pago entre el motor y el aviso firmado. El motor solo informa el bruto.">
                {d.licenses ? (
                  <dl className={s.dl}>
                    <dt>Pagos</dt><dd>{d.licenses.pagos}</dd>
                    <dt>Bruto</dt><dd><Money list={d.licenses.bruto} /></dd>
                    <dt>En ambas fuentes</dt><dd>{d.licenses.en_ambas_fuentes}</dd>
                    <dt>Solo motor / solo aviso</dt><dd>{d.licenses.solo_motor} / {d.licenses.solo_aviso}</dd>
                    <dt>Montos distintos</dt><dd>{d.licenses.discrepancias ? <Badge tone="bad">{d.licenses.discrepancias}</Badge> : 0}</dd>
                    <dt>Comisión y reembolsos</dt><dd><NA /></dd>
                  </dl>
                ) : <NA>{errorText(d.sources.licensing)}</NA>}
                {d.sources.licensing && d.licenses && <p className={s.cardNote}>Motor: {errorText(d.sources.licensing)} Se usan solo los avisos firmados.</p>}
                <p className={s.cardNote}><Link href="/admin/licencias">Ver pagos de licencias →</Link></p>
              </Card>
              <Card title="Recargas de IA (por entorno de pago)" note={d.ia ? `Filas leídas: ${d.ia.filas_leidas} (máximo 500). Solo suman los cobros reales (live).` : null}>
                {d.ia ? (
                  <div className={s.tableWrap}>
                    <table className={s.table}>
                      <thead><tr><th>Entorno</th><th>Cobros</th><th>Bruto</th><th>Comisión</th><th>Neto</th></tr></thead>
                      <tbody>
                        <EnvRow label="Real" g={d.ia.real} tone="ok" />
                        <EnvRow label="Pruebas (no suma)" g={d.ia.pruebas} />
                        <EnvRow label="Sin identificar (no suma)" g={d.ia.sin_identificar} tone="warn" />
                      </tbody>
                    </table>
                  </div>
                ) : <NA>{errorText(d.ia_errors.recargas)}</NA>}
                {d.ia && (
                  <dl className={s.dl} style={{ marginTop: 12 }}>
                    <dt>Consumo cobrado</dt><dd><Money value={d.ia.consumo_cobrado} /></dd>
                    <dt>Costo de IA</dt><dd><Money value={d.ia.costo_ia} /></dd>
                  </dl>
                )}
              </Card>
            </div>
            <div className={s.grid2}>
              <Card title="Costos conocidos">
                {c.costos.length ? (
                  <ul className={s.list}>{c.costos.map((x) => <li key={x.key + x.currency} className={s.row}><span className={s.spacer}>{x.label}</span><Money value={x} />{!x.en_neto && <Badge title="No se resta del neto">informativo</Badge>}</li>)}</ul>
                ) : <NA>Sin costos informados.</NA>}
              </Card>
              <Card title="No disponible" testId="fin-no-disponible">
                <ul className={s.list}>{c.no_disponible.map((x) => <li key={x.key}><strong>{x.label}.</strong> <span className={s.na}>{x.motivo}</span></li>)}</ul>
              </Card>
            </div>
            <p className={s.cardNote}>Consultado: {fmtDate(d.fetched_at)}</p>
          </>
        )}
      </Loading>
    </AdminShell>
  );
}
