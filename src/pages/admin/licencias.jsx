// src/pages/admin/licencias.jsx
// CENTRO DE OPERACIONES — Licencias de Warp Rent y Contratos (motor Warp, solo lectura) y pagos de
// licencias unidos por paymentRef (motor + aviso firmado license.confirmed, sin doble conteo).
// Reutiliza la tabla de /admin/temas; /admin/temas y /admin/contratos siguen disponibles.
import Link from 'next/link';
import { useMemo, useState } from 'react';
import AdminShell from '@/components/admin/AdminShell';
import { useAdminApi, Card, Kpi, Loading, RefreshButton, Badge, NA, fmtDate, fmtNum, errorText, adminStyles as s } from '@/components/admin/ui';
import TemasTable from '@/components/admin/TemasTable';
import LicenseCatalog from '@/components/admin/LicenseCatalog';
import { MODULE_LABELS } from '@/lib/warpLicensingPanel';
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
    return { redirect: { destination: '/login?next=/admin/licencias', permanent: false } };
  }
  if (user.app_metadata?.role !== 'admin') return { redirect: { destination: '/', permanent: false } };
  return { props: {} };
}

// 2026-12-31: pestañas dinámicas según los productos que traen las licencias (catálogo sin lista fija).

export default function AdminLicencias() {
  const lic = useAdminApi('/api/admin/temas/licencias');
  const fin = useAdminApi('/api/admin/ops/finanzas');
  const [filter, setFilter] = useState('todos');
  const filters = useMemo(() => [['todos', 'Todos'], ...[...new Set((lic.data?.rows || []).map((r) => r.module).filter(Boolean))].sort().map((m) => [m, MODULE_LABELS[m] || m])], [lic.data]);
  const [showAll, setShowAll] = useState(false);
  const rows = useMemo(() => (lic.data ? lic.data.rows.filter((r) => filter === 'todos' || r.module === filter) : []), [lic.data, filter]);
  const counts = rows.reduce((a, r) => { a[r.status] = (a[r.status] || 0) + 1; return a; }, {});
  // 2026-12-31: el motor lista cada sitio × cada producto del catálogo; por defecto solo las filas con licencia real.
  const visible = useMemo(() => (showAll ? rows : rows.filter((r) => r.status && r.status !== 'none' && r.status !== 'sin_estado')), [rows, showAll]);
  const hidden = rows.length - visible.length;
  const pays = fin.data?.license_payments || [];
  const sum = fin.data?.licenses;
  return (
    <AdminShell title="Licencias" subtitle="Licencias por sitio y módulo (US$12,90 al año por módulo y sitio), tal como las registra el motor Warp. La compra se hace en el WordPress del cliente; Rifex no cobra." actions={<><RefreshButton state={lic} /><Link href="/admin/contratos" className={`${s.btn} ${s.btnGhost}`}>Reporte de Contratos (histórico)</Link></>}>
      <div className={s.tabs}>
        {filters.map(([k, l]) => <button key={k} type="button" className={s.tab} data-active={filter === k ? 'true' : 'false'} onClick={() => setFilter(k)}>{l}</button>)}
      </div>
      <Loading state={lic}>
        {lic.data && (
          <>
            <div className={s.grid}>
              <Kpi label="Activas" value={fmtNum(counts.active || 0)} tone="ok" />
              <Kpi label="En prueba" value={fmtNum(counts.trial || 0)} />
              <Kpi label="Vencidas" value={fmtNum(counts.expired || 0)} tone={counts.expired ? 'bad' : undefined} />
              <Kpi label="Revocadas" value={fmtNum(counts.revoked || 0)} tone={counts.revoked ? 'bad' : undefined} hint="Reembolso, contracargo o revocación manual" />
              <Kpi label="Sin licencia" value={fmtNum((counts.none || 0) + (counts.sin_estado || 0))} hint="Registradas sin plan de pago" />
            </div>
            <Card title="Licencias por sitio y módulo" note="Fuente: motor Warp (GET /api/v1/admin/licensing), leído en el servidor con el token de solo lectura.">
              {!visible.length && <p className={s.empty}>Ningún sitio tiene licencia{filter !== 'todos' ? ' de este producto' : ''} todavía.</p>}
              {visible.length > 0 && <TemasTable rows={visible} />}
              {(hidden > 0 || showAll) && (
                <button type="button" className={`${s.btn} ${s.btnGhost}`} style={{ marginTop: 12 }} onClick={() => setShowAll((v) => !v)}>
                  {showAll ? 'Mostrar solo sitios con licencia' : `Mostrar todos (${hidden} sin licencia)`}
                </button>
              )}
            </Card>
          </>
        )}
      </Loading>
 <LicenseCatalog />
      <Card title="Pagos de licencias" actions={<RefreshButton state={fin} />} note="Cada pago se cuenta una vez: se unen por su referencia el registro del motor y el aviso firmado que recibe Rifex. Montos brutos; los reembolsos y contracargos que informa el motor (license.revoked) se marcan y no suman al bruto.">
        <Loading state={fin}>
          {fin.data && (
            <>
              {fin.data.sources.licensing && <div className={s.notice}>Motor: {errorText(fin.data.sources.licensing)} Se muestran solo los avisos firmados.</div>}
              {sum ? (
                <div className={s.filters} style={{ marginBottom: 12 }}>
                  <Badge tone="orange">{sum.pagos} pagos</Badge>
                  <Badge tone="ok">En ambas fuentes: {sum.en_ambas_fuentes}</Badge>
                  <Badge>Solo motor: {sum.solo_motor}</Badge>
                  <Badge>Solo aviso: {sum.solo_aviso}</Badge>
                  {sum.discrepancias > 0 && <Badge tone="bad">Montos distintos: {sum.discrepancias}</Badge>}
                  {sum.devueltos > 0 && <Badge tone="bad">Devueltos (no suman al bruto): {sum.devueltos}</Badge>}
                </div>
              ) : <NA />}
              {!pays.length ? <p className={s.empty}>Sin pagos de licencias registrados.</p> : (
                <div className={s.tableWrap}>
                  <table className={s.table}>
                    <thead><tr><th>Referencia</th><th>Módulo</th><th>Sitio</th><th>Monto bruto</th><th>Confirmado</th><th>Fuentes</th></tr></thead>
                    <tbody>
                      {pays.map((p) => (
                        <tr key={p.payment_ref}>
                          <td className={s.mono}>{p.payment_ref}</td>
                          <td title={p.module || undefined}>{p.module ? MODULE_LABELS[p.module] || p.module : '—'}</td>
                          <td>{p.origin || '—'}</td>
                          <td>{typeof p.amount_usd === 'number' ? `USD ${p.amount_usd.toFixed(2)}` : <NA />}{p.discrepancia && <> <Badge tone="bad">difiere</Badge></>}{p.devuelto && <> <Badge tone="bad">{p.devuelto === 'chargeback' ? 'contracargo' : 'reembolsado'}</Badge></>}</td>
                          <td>{fmtDate(p.confirmed_at)}</td>
                          <td>{p.motor && <Badge tone="info">Motor</Badge>} {p.aviso && <Badge tone="ok">Aviso firmado</Badge>}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </Loading>
      </Card>
    </AdminShell>
  );
}
