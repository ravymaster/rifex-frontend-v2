// src/pages/admin/descargas.jsx
// CENTRO DE OPERACIONES — Descargas por producto, versión, canal y día (download_counts). Se cuentan
// sin identificar a quien descarga. Datos de /api/admin/ops/descargas (resolveAdmin).
import { useState } from 'react';
import AdminShell from '@/components/admin/AdminShell';
import { useAdminApi, Card, Kpi, Loading, RefreshButton, BarChart, HBars, NA, fmtNum, adminStyles as s } from '@/components/admin/ui';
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
    return { redirect: { destination: '/login?next=/admin/descargas', permanent: false } };
  }
  if (user.app_metadata?.role !== 'admin') return { redirect: { destination: '/', permanent: false } };
  return { props: {} };
}

export default function AdminDescargas() {
  const [dias, setDias] = useState(30);
  const st = useAdminApi(`/api/admin/ops/descargas?dias=${dias}`);
  const d = st.data;
  return (
    <AdminShell title="Descargas" subtitle="ZIP entregados por rifex.pro: botón de la página (web) y actualizador de WordPress (actualización). No se guarda quién descarga: ni IP, ni sitio, ni usuario." actions={<RefreshButton state={st} />}>
      <div className={s.tabs}>
        {[7, 30, 90].map((n) => <button key={n} type="button" className={s.tab} data-active={dias === n ? 'true' : 'false'} onClick={() => setDias(n)}>{n} días</button>)}
      </div>
      <Loading state={st}>
        {d && !d.available && <div className={s.notice}>El contador de descargas aún no existe en la base de este entorno (migración 2026-12-29a pendiente).</div>}
        {d && d.available && (
          <>
            <div className={s.notice + ' ' + s.noticeInfo}>Contador activo desde el {d.since}. Antes de esa fecha las descargas no se registraban: no hay datos históricos.</div>
            <div className={s.grid}>
              <Kpi label={`Descargas (${d.dias} días)`} value={fmtNum(d.periodo)} tone="orange" />
              <Kpi label="Descargas desde el inicio" value={fmtNum(d.total)} hint={`Desde el ${d.since}`} />
              <Kpi label="Por la web" value={fmtNum(d.productos.reduce((a, p) => a + p.web, 0))} hint="Botón de descarga o enlace directo" />
              <Kpi label="Por actualización" value={fmtNum(d.productos.reduce((a, p) => a + p.actualizacion, 0))} hint="Actualizador de WordPress" />
            </div>
            <Card title={`Descargas por día (${d.dias} días)`}><BarChart series={d.serie} /></Card>
            <div className={s.grid2}>
              <Card title={`Por producto (${d.dias} días)`}><HBars items={d.productos.map((p) => ({ label: p.label, value: p.periodo }))} tone="orange" /></Card>
              <Card title="Por producto y versión (desde el inicio)">
                <div className={s.tableWrap}>
                  <table className={s.table}>
                    <thead><tr><th>Producto</th><th>Versión</th><th>Descargas</th></tr></thead>
                    <tbody>
                      {d.productos.flatMap((p) => (p.versiones.length ? p.versiones.map((v) => (
                        <tr key={p.key + v.version}><td>{p.label}</td><td>{v.version}</td><td>{fmtNum(v.count)}</td></tr>
                      )) : [<tr key={p.key}><td>{p.label}</td><td>—</td><td>0</td></tr>]))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
            <Card title="Web y actualización por producto (desde el inicio)">
              <div className={s.tableWrap}>
                <table className={s.table}>
                  <thead><tr><th>Producto</th><th>Web</th><th>Actualización</th><th>Total</th></tr></thead>
                  <tbody>{d.productos.map((p) => <tr key={p.key}><td>{p.label}</td><td>{fmtNum(p.web)}</td><td>{fmtNum(p.actualizacion)}</td><td><strong>{fmtNum(p.total)}</strong></td></tr>)}</tbody>
                </table>
              </div>
              <p className={s.cardNote}>WordPress.org (cuando se publique Warp Rent) tendrá sus propias estadísticas: <NA>aún no disponible</NA>.</p>
            </Card>
          </>
        )}
      </Loading>
    </AdminShell>
  );
}
