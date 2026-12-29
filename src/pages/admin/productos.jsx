// src/pages/admin/productos.jsx
// CENTRO DE OPERACIONES — Productos y versiones. Versiones publicadas (warp_plugin_releases,
// contratos_plugin_releases y la lista fija de Warp Rent) con sus descargas por versión.
// Datos de /api/admin/ops/productos (resolveAdmin). Solo lectura: publicar sigue siendo opción A.
import AdminShell from '@/components/admin/AdminShell';
import { useAdminApi, Card, Loading, RefreshButton, Badge, NA, fmtDate, fmtNum, adminStyles as s } from '@/components/admin/ui';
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
    return { redirect: { destination: '/login?next=/admin/productos', permanent: false } };
  }
  if (user.app_metadata?.role !== 'admin') return { redirect: { destination: '/', permanent: false } };
  return { props: {} };
}

const kb = (n) => (typeof n === 'number' ? `${Math.round(n / 1024).toLocaleString('es-CL')} KB` : '—');

export default function AdminProductos() {
  const st = useAdminApi('/api/admin/ops/productos');
  const d = st.data;
  return (
    <AdminShell title="Productos y versiones" subtitle="Temas y plugins que entrega rifex.pro, la versión vigente de cada uno y sus descargas por versión. Publicar una versión nueva sigue el procedimiento de siempre (ZIP + registro)." actions={<RefreshButton state={st} />}>
      <Loading state={st}>
        {d && (
          <>
            {!d.downloads_ok && <div className={s.notice}>El contador de descargas aún no existe en la base de este entorno: las descargas se muestran como no disponibles.</div>}
            <div className={s.grid}>
              {d.products.map((p) => (
                <div key={p.key} className={s.kpi} data-tone={p.current ? 'orange' : undefined} data-testid={`producto-${p.key}`}>
                  <div className={s.kpiLabel}>{p.kind}</div>
                  <div className={s.kpiValue} style={{ fontSize: 18 }}>{p.label}</div>
                  <div className={s.kpiHint}>Versión vigente: <strong>{p.current || 'sin publicar'}</strong></div>
                  <div className={s.kpiHint}>Descargas: {typeof p.total_downloads === 'number' ? fmtNum(p.total_downloads) : <NA />}</div>
                </div>
              ))}
            </div>
            {d.products.map((p) => (
              <Card key={p.key} title={p.label} actions={<Badge tone="info">{p.channel}</Badge>} note={`WordPress.org: ${p.wordpress_org}.`}>
                {p.versions === null ? <NA>No se pudo leer el registro de versiones.</NA> : !p.versions.length ? <p className={s.empty}>Sin versiones registradas.</p> : (
                  <div className={s.tableWrap}>
                    <table className={s.table}>
                      <thead><tr><th>Versión</th><th>Estado</th><th>Tamaño</th><th>Requiere</th><th>Registrada</th><th>Descargas</th></tr></thead>
                      <tbody>
                        {p.versions.map((v) => (
                          <tr key={v.version}>
                            <td><strong>{v.version}</strong>{v.file && <div className={s.mono}>{v.file}</div>}</td>
                            <td>{v.published ? <Badge tone="ok">Publicada</Badge> : <Badge>No publicada</Badge>}{p.current === v.version && <> <Badge tone="orange">Vigente</Badge></>}</td>
                            <td>{kb(v.size)}</td>
                            <td>{v.requires ? `WP ${v.requires} · PHP ${v.requires_php || '—'}` : '—'}</td>
                            <td>{v.created_at ? fmtDate(v.created_at, false) : '—'}</td>
                            <td>{typeof v.downloads === 'number' ? fmtNum(v.downloads) : <NA />}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            ))}
          </>
        )}
      </Loading>
    </AdminShell>
  );
}
