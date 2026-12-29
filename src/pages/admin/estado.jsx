// src/pages/admin/estado.jsx
// CENTRO DE OPERACIONES — Estado de servicios: base de Rifex, rutas de lectura del motor Warp,
// canales de actualización, descargas, contador, bandeja de soporte, aviso de licencias, correo y la
// lectura de Warp PROD. Solo consultas de lectura. API: /api/admin/ops/estado (resolveAdmin).
import AdminShell from '@/components/admin/AdminShell';
import { useAdminApi, Card, Kpi, Loading, RefreshButton, Badge, StatusDot, fmtDate, errorText, adminStyles as s, SERVICE_TONES, SERVICE_LABELS } from '@/components/admin/ui';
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
    return { redirect: { destination: '/login?next=/admin/estado', permanent: false } };
  }
  if (user.app_metadata?.role !== 'admin') return { redirect: { destination: '/', permanent: false } };
  return { props: {} };
}

export default function AdminEstado() {
  const st = useAdminApi('/api/admin/ops/estado');
  const list = st.data?.services || [];
  const count = (k) => list.filter((x) => x.status === k).length;
  return (
    <AdminShell title="Estado de servicios" subtitle="Comprobaciones de solo lectura. Las rutas del motor usan la misma caché de 5 minutos; «Comprobar ahora» la salta." actions={<RefreshButton state={st} label="Comprobar ahora" />}>
      <Loading state={st}>
        {st.data && (
          <>
            <div className={s.grid}>
              <Kpi label="Operativos" value={String(count('ok'))} tone="ok" />
              <Kpi label="Con problemas" value={String(count('error'))} tone={count('error') ? 'bad' : undefined} />
              <Kpi label="Sin configurar" value={String(count('sin_configurar'))} tone={count('sin_configurar') ? 'warn' : undefined} />
            </div>
            <Card title="Servicios">
              <div className={s.tableWrap}>
                <table className={s.table} data-testid="estado-tabla">
                  <thead><tr><th>Servicio</th><th>Estado</th><th>Detalle</th><th>Tiempo</th></tr></thead>
                  <tbody>
                    {list.map((x) => (
                      <tr key={x.key}>
                        <td><span className={s.row}><StatusDot tone={SERVICE_TONES[x.status]} />{x.label}</span></td>
                        <td><Badge tone={SERVICE_TONES[x.status]}>{SERVICE_LABELS[x.status]}</Badge></td>
                        <td>{x.status === 'error' && /^[a-z_]+$/.test(x.detail || '') ? errorText(x.detail) : x.detail}</td>
                        <td>{typeof x.latency_ms === 'number' ? `${x.latency_ms} ms` : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
            <p className={s.cardNote}>Comprobado: {fmtDate(st.data.checked_at)}</p>
          </>
        )}
      </Loading>
    </AdminShell>
  );
}
