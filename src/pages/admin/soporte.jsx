// src/pages/admin/soporte.jsx
// CENTRO DE OPERACIONES — Solicitudes y soporte. Bandeja sencilla (nuevo, asignado, en atención,
// resuelto): tomar un caso, cambiar su estado, dejar notas internas y responder al cliente por correo
// sin que necesite una cuenta. Los casos llegan desde /soporte y /contacto. Las solicitudes de
// instalación asistida anteriores siguen en /admin/warp. APIs: /api/admin/ops/soporte/* (resolveAdmin).
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import AdminShell from '@/components/admin/AdminShell';
import { useAdminApi, postAdmin, Card, Loading, RefreshButton, Badge, NA, fmtDate, fmtNum, errorText, adminStyles as s } from '@/components/admin/ui';
import { STATUSES, CATEGORIES, statusLabel, categoryLabel, nextStatuses } from '@/lib/ops/support';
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
    return { redirect: { destination: '/login?next=/admin/soporte', permanent: false } };
  }
  if (user.app_metadata?.role !== 'admin') return { redirect: { destination: '/', permanent: false } };
  return { props: {} };
}

const TONES = { nuevo: 'orange', asignado: 'info', en_atencion: 'warn', resuelto: 'ok' };
const EMAIL = { enviado: ['Correo enviado', 'ok'], fallido: ['Correo NO enviado', 'bad'], desactivado: ['Correo desactivado en este entorno', 'warn'] };
const KIND = { creado: 'Caso creado', asignacion: 'Asignación', estado: 'Cambio de estado', nota: 'Nota interna', respuesta: 'Respuesta al cliente' };

function TicketDetail({ id, onChanged }) {
  const st = useAdminApi(`/api/admin/ops/soporte/${id}`);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const t = st.data?.ticket;

  async function act(body, okText) {
    setBusy(true);
    setMsg(null);
    const r = await postAdmin(`/api/admin/ops/soporte/${id}`, body);
    setBusy(false);
    if (!r.ok) { setMsg({ tone: 'bad', text: r.json?.error === 'invalid_transition' ? 'Ese cambio de estado no está permitido.' : r.json?.error === 'empty_reply' ? 'Escribe un mensaje.' : 'No se pudo guardar. Intenta de nuevo.' }); return; }
    if (body.action === 'nota' || body.action === 'responder') setText('');
    const e = r.json?.email_status;
    setMsg({ tone: e === 'fallido' ? 'bad' : e === 'desactivado' ? 'warn' : 'ok', text: e ? `${okText} · ${EMAIL[e][0]}` : okText });
    await st.reload(true);
    onChanged();
  }

  return (
    <Card title={t ? `${t.code} · ${t.subject}` : 'Caso'} testId="soporte-detalle">
      <Loading state={st}>
        {t && (
          <>
            <div className={s.filters} style={{ marginBottom: 12 }}>
              <Badge tone={TONES[t.status]}>{statusLabel(t.status)}</Badge>
              <Badge>{categoryLabel(t.category)}</Badge>
              <Badge>{t.source === 'contacto' ? 'Formulario de contacto' : 'Formulario de soporte'}</Badge>
            </div>
            <dl className={s.dl}>
              <dt>Cliente</dt><dd>{t.name} · <a href={`mailto:${t.email}`}>{t.email}</a></dd>
              <dt>Sitio</dt><dd>{t.site_url ? <a href={t.site_url} target="_blank" rel="noopener noreferrer nofollow">{t.site_url}</a> : '—'}</dd>
              <dt>Recibido</dt><dd>{fmtDate(t.created_at)}</dd>
              <dt>Asignado a</dt><dd>{t.assigned_to || <NA>Sin asignar</NA>}</dd>
            </dl>
            <div className={s.card} style={{ background: '#fafbfd', marginTop: 12 }}><div className={s.eventBody}>{t.message}</div></div>
            <div className={s.filters} style={{ marginTop: 12 }}>
              <button type="button" className={`${s.btn} ${s.btnDark}`} disabled={busy} onClick={() => act({ action: 'tomar' }, 'Caso tomado')} data-testid="soporte-tomar">Tomar caso</button>
              {nextStatuses(t.status).map((k) => (
                <button key={k} type="button" className={`${s.btn} ${s.btnGhost}`} disabled={busy} onClick={() => act({ action: 'estado', status: k }, `Estado: ${statusLabel(k)}`)}>
                  {k === 'en_atencion' && t.status === 'resuelto' ? 'Reabrir' : `Pasar a «${statusLabel(k)}»`}
                </button>
              ))}
            </div>
            <label htmlFor="soporte-texto" style={{ display: 'block', fontWeight: 700, fontSize: 13, margin: '16px 0 6px' }}>Mensaje</label>
            <textarea id="soporte-texto" className={s.textarea} value={text} onChange={(e) => setText(e.target.value)} placeholder="Escribe la respuesta al cliente o una nota interna" maxLength={6000} />
            <div className={s.filters} style={{ marginTop: 8 }}>
              <button type="button" className={s.btn} disabled={busy || text.trim().length < 2} onClick={() => act({ action: 'responder', body: text }, 'Respuesta registrada')} data-testid="soporte-responder">Responder al cliente por correo</button>
              <button type="button" className={`${s.btn} ${s.btnGhost}`} disabled={busy || text.trim().length < 2} onClick={() => act({ action: 'nota', body: text }, 'Nota guardada')}>Guardar nota interna</button>
            </div>
            {msg && <p className={s.cardNote}><Badge tone={msg.tone}>{msg.text}</Badge></p>}
            <h3 className={s.cardTitle} style={{ margin: '18px 0 8px' }}>Historial</h3>
            <ul className={s.timeline}>
              {st.data.events.map((e) => (
                <li key={e.id} className={s.event} data-kind={e.kind}>
                  <div className={s.eventMeta}>{KIND[e.kind] || e.kind} · {e.author} · {fmtDate(e.created_at)}{e.email_status && <> · <Badge tone={EMAIL[e.email_status]?.[1]}>{EMAIL[e.email_status]?.[0]}</Badge></>}</div>
                  {e.body && <div className={s.eventBody}>{e.body}</div>}
                </li>
              ))}
            </ul>
          </>
        )}
      </Loading>
    </Card>
  );
}

export default function AdminSoporte() {
  const router = useRouter();
  const [estado, setEstado] = useState('abiertos');
  const [categoria, setCategoria] = useState(typeof router.query.categoria === 'string' ? router.query.categoria : '');
  const [q, setQ] = useState('');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  useEffect(() => { if (typeof router.query.categoria === 'string') setCategoria(router.query.categoria); }, [router.query.categoria]);
  const params = new URLSearchParams();
  if (estado !== 'abiertos' && estado !== 'todos') params.set('estado', estado);
  if (categoria) params.set('categoria', categoria);
  if (query) params.set('q', query);
  const st = useAdminApi(`/api/admin/ops/soporte?${params}`);
  const tickets = (st.data?.tickets || []).filter((t) => estado !== 'abiertos' || t.status !== 'resuelto');
  const counts = st.data?.counts;
  return (
    <AdminShell title="Solicitudes y soporte" subtitle="Casos que llegan desde los formularios de Soporte y Contacto. El cliente no necesita cuenta: se le responde por correo y responde a ese mismo correo." actions={<><RefreshButton state={st} /><Link href="/admin/warp" className={`${s.btn} ${s.btnGhost}`}>Instalación asistida (anteriores)</Link></>}>
      <div className={s.grid}>
        {STATUSES.map((x) => (
          <button key={x.key} type="button" className={s.kpi} data-tone={TONES[x.key] === 'orange' ? 'orange' : TONES[x.key] === 'ok' ? 'ok' : TONES[x.key] === 'warn' ? 'warn' : undefined} style={{ textAlign: 'left', cursor: 'pointer' }} onClick={() => setEstado(x.key)}>
            <div className={s.kpiLabel}>{x.label}</div>
            <div className={s.kpiValue} data-na={counts ? 'false' : 'true'}>{counts ? fmtNum(counts[x.key]) : 'No disponible'}</div>
          </button>
        ))}
      </div>
      <Card>
        <div className={s.filters}>
          <div className={s.tabs}>
            {[['abiertos', 'Abiertos'], ...STATUSES.map((x) => [x.key, x.label]), ['todos', 'Todos']].map(([k, l]) => (
              <button key={k} type="button" className={s.tab} data-active={estado === k ? 'true' : 'false'} onClick={() => setEstado(k)}>{l}</button>
            ))}
          </div>
          <span className={s.spacer} />
          <select className={s.select} value={categoria} onChange={(e) => setCategoria(e.target.value)} aria-label="Categoría">
            <option value="">Todas las categorías</option>
            {CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
          </select>
          <form onSubmit={(e) => { e.preventDefault(); setQuery(q); }} className={s.filters}>
            <input className={s.input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Código, asunto o correo" aria-label="Buscar" />
            <button type="submit" className={`${s.btn} ${s.btnGhost}`}>Buscar</button>
          </form>
        </div>
      </Card>
      <div className={s.split}>
        <Card title="Casos">
          <Loading state={st}>
            {!tickets.length ? <p className={s.empty} data-testid="soporte-vacio">No hay casos para este filtro.</p> : (
              <div className={s.tableWrap}>
                <table className={s.table} data-testid="soporte-tabla">
                  <thead><tr><th>Caso</th><th>Cliente</th><th>Estado</th><th>Recibido</th></tr></thead>
                  <tbody>
                    {tickets.map((t) => (
                      <tr key={t.id} data-click="true" data-selected={selected === t.id ? 'true' : 'false'} onClick={() => setSelected(t.id)}>
                        <td><strong>{t.code}</strong><div>{t.subject}</div><div className={s.mono}>{categoryLabel(t.category)}</div></td>
                        <td>{t.name}<div className={s.mono}>{t.email}</div></td>
                        <td><Badge tone={TONES[t.status]}>{statusLabel(t.status)}</Badge>{t.assigned_to && <div className={s.mono}>{t.assigned_to}</div>}</td>
                        <td>{fmtDate(t.created_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Loading>
        </Card>
        {selected ? <TicketDetail key={selected} id={selected} onChanged={() => st.reload(true)} /> : <Card title="Detalle"><p className={s.empty}>Elige un caso para verlo, tomarlo y responder.</p></Card>}
      </div>
      {st.status === 'error' && <div className={s.notice}>{errorText(st.error)}</div>}
    </AdminShell>
  );
}
