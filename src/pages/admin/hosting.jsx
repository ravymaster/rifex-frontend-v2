// src/pages/admin/hosting.jsx
// CENTRO DE OPERACIONES — Hosting. Rifex no vende hosting: esta sección reúne las consultas de
// hosting que llegan a la bandeja (categoría «hosting») y los requisitos que se publican en /hosting.
// No hay datos de los servidores de los clientes (el motor no los recibe): se rotulan no disponibles.
import Link from 'next/link';
import AdminShell from '@/components/admin/AdminShell';
import { useAdminApi, Card, Kpi, Loading, RefreshButton, Badge, NA, fmtDate, fmtNum, adminStyles as s } from '@/components/admin/ui';
import { statusLabel } from '@/lib/ops/support';
import { CATEGORIES as CATALOG } from '@/lib/rifexCatalog';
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
    return { redirect: { destination: '/login?next=/admin/hosting', permanent: false } };
  }
  if (user.app_metadata?.role !== 'admin') return { redirect: { destination: '/', permanent: false } };
  return { props: {} };
}

// Requisitos: los mismos de la página pública /hosting (src/lib/rifexCatalog.js).
const REQUISITOS = (CATALOG.find((c) => c.id === 'hosting')?.items || []).find((i) => i.key === 'requisitos')?.bullets || [];

const TONES = { nuevo: 'orange', asignado: 'info', en_atencion: 'warn', resuelto: 'ok' };

export default function AdminHosting() {
  const st = useAdminApi('/api/admin/ops/soporte?categoria=hosting');
  const tickets = st.data?.tickets || [];
  const open = tickets.filter((t) => t.status !== 'resuelto').length;
  return (
    <AdminShell title="Hosting" subtitle="Rifex no vende hosting: orienta sobre requisitos y recomienda. Aquí se ven las consultas de hosting de la bandeja de soporte." actions={<><RefreshButton state={st} /><a href="/hosting" target="_blank" rel="noopener noreferrer" className={`${s.btn} ${s.btnGhost}`}>Ver página pública ↗</a></>}>
      <Loading state={st}>
        <div className={s.grid}>
          <Kpi label="Consultas de hosting abiertas" value={st.data ? fmtNum(open) : null} tone="orange" href="/admin/soporte?categoria=hosting" />
          <Kpi label="Consultas de hosting (total)" value={st.data ? fmtNum(tickets.length) : null} />
          <Kpi label="Servidores de los clientes" value={null} hint="El motor no recibe datos de hosting, WordPress ni PHP de los sitios" />
        </div>
        <div className={s.grid2}>
          <Card title="Consultas de hosting" actions={<Link href="/admin/soporte?categoria=hosting" className={s.tab}>Abrir en la bandeja</Link>}>
            {!tickets.length ? <p className={s.empty}>Sin consultas de hosting.</p> : (
              <div className={s.tableWrap}>
                <table className={s.table}>
                  <thead><tr><th>Caso</th><th>Sitio</th><th>Estado</th><th>Recibido</th></tr></thead>
                  <tbody>{tickets.map((t) => <tr key={t.id}><td><strong>{t.code}</strong><div>{t.subject}</div></td><td>{t.site_url || '—'}</td><td><Badge tone={TONES[t.status]}>{statusLabel(t.status)}</Badge></td><td>{fmtDate(t.created_at)}</td></tr>)}</tbody>
                </table>
              </div>
            )}
          </Card>
          <Card title="Requisitos publicados" note="Los mismos que muestra la página pública /hosting.">
            {REQUISITOS.length ? <ul className={s.list}>{REQUISITOS.map((r) => <li key={r}>{r}</li>)}</ul> : <NA />}
            <p className={s.cardNote}>Datos de hosting por instalación: <NA /></p>
          </Card>
        </div>
      </Loading>
    </AdminShell>
  );
}
