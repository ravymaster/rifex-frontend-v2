// CENTRO DE OPERACIONES — Catálogo de productos con licencia (Warp License Universal, 2026-12-31).
// Crear, editar, habilitar/deshabilitar productos del motor del propio entorno sin redesplegarlo. Los integrados
// (Vehículos, Maquinaria, Warp Rent) son de solo lectura: su precio se define por entorno en el motor.
import { useState } from 'react';
import { useAdminApi, Card, Loading, RefreshButton, Badge, NA, fmtDate, authHeaders, errorText, adminStyles as s } from '@/components/admin/ui';

const EMPTY = { id: '', name: '', priceUsd: '', durationMonths: 12, trialDays: 0, maxInstallations: '', enabled: true, earlyRenewalWindowDays: '', stackOnActive: true };
const FIELD_ERRORS = {
  id_invalido: 'El identificador debe tener de 3 a 40 caracteres: minúsculas, números y guiones, sin empezar por guion.',
  PRODUCT_RESERVED: 'Ese identificador es de un producto integrado y no se puede usar.',
  nombre_invalido: 'El nombre debe tener entre 2 y 80 caracteres.',
  precio_invalido: 'El precio debe ser mayor que cero y con dos decimales, por ejemplo 12.90.',
  CURRENCY_UNSUPPORTED: 'Solo se admite USD.',
  duracion_invalida: 'La duración debe ser de 1 a 60 meses.',
  prueba_invalida: 'La prueba gratis debe ser de 0 a 365 días.',
  cupo_invalido: 'El cupo debe ser un número entero mayor que cero, o vacío para no limitar.',
  ventana_invalida: 'La ventana de renovación debe ser de 1 a 365 días, o vacía para renovar cuando quiera.',
  catalogo_no_configurado: 'El catálogo no está configurado en este entorno (falta el token del catálogo).',
};
const msg = (code) => FIELD_ERRORS[code] || errorText(code) || code;

async function send(method, body) {
  const res = await fetch('/api/admin/licencias/catalogo', { method, headers: { 'Content-Type': 'application/json', ...(await authHeaders()) }, body: JSON.stringify(body) });
  const json = await res.json().catch(() => ({}));
  return { ok: res.ok && json?.ok !== false, json };
}

function toPayload(f) {
  return {
    id: f.id.trim(), name: f.name.trim(), priceUsd: String(f.priceUsd).trim(), currency: 'USD',
    durationMonths: Number(f.durationMonths), trialDays: Number(f.trialDays || 0),
    maxInstallations: f.maxInstallations === '' || f.maxInstallations === null ? null : Number(f.maxInstallations),
    enabled: !!f.enabled,
    renewal: { earlyRenewalWindowDays: f.earlyRenewalWindowDays === '' || f.earlyRenewalWindowDays === null ? null : Number(f.earlyRenewalWindowDays), stackOnActive: !!f.stackOnActive },
  };
}

export default function LicenseCatalog() {
  const cat = useAdminApi('/api/admin/licencias/catalogo');
  const [form, setForm] = useState(null);
  const [creating, setCreating] = useState(true);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState(null);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const edit = (p) => {
    setCreating(false);
    setNote(null);
    setForm({ id: p.id, name: p.name, priceUsd: p.price_usd || '', durationMonths: p.duration_months || 12, trialDays: p.trial_days || 0, maxInstallations: p.max_installations ?? '', enabled: p.enabled, earlyRenewalWindowDays: p.early_renewal_window_days ?? '', stackOnActive: p.stack_on_active });
  };
  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    const r = await send(creating ? 'POST' : 'PUT', toPayload(form));
    setBusy(false);
    if (!r.ok) { setNote({ tone: 'bad', text: msg(r.json?.error) }); return; }
    setNote({ tone: 'ok', text: creating ? 'Producto creado.' : 'Producto actualizado. El precio nuevo vale para compras futuras; no cambia lo ya cobrado.' });
    setForm(null);
    cat.reload(true);
  };
  const toggle = async (p) => {
    setBusy(true);
    const r = await send('PUT', { ...toPayload({ id: p.id, name: p.name, priceUsd: p.price_usd, durationMonths: p.duration_months, trialDays: p.trial_days, maxInstallations: p.max_installations ?? '', enabled: !p.enabled, earlyRenewalWindowDays: p.early_renewal_window_days ?? '', stackOnActive: p.stack_on_active }), toggle: true });
    setBusy(false);
    setNote(r.ok ? { tone: 'ok', text: p.enabled ? `«${p.name}» deshabilitado: deja de venderse; las licencias vigentes siguen.` : `«${p.name}» habilitado.` } : { tone: 'bad', text: msg(r.json?.error) });
    cat.reload(true);
  };

  return (
    <Card title="Catálogo de productos con licencia" testId="license-catalog"
      actions={<><RefreshButton state={cat} /><button type="button" className={s.btn} onClick={() => { setCreating(true); setNote(null); setForm({ ...EMPTY }); }}>Nuevo producto</button></>}
      note={cat.data ? `Motor de este entorno: ${cat.data.engine_host}. Cambiar precio o duración vale para compras futuras: no cambia lo ya cobrado ni las licencias vigentes. Deshabilitar deja de vender, no revoca.` : 'Productos que el motor Warp puede vender, con su precio, duración, prueba y disponibilidad.'}>
      {note && <div className={s.notice} data-tone={note.tone} role="status">{note.text}</div>}
      {form && (
        <form onSubmit={save} className={s.form} aria-label={creating ? 'Nuevo producto' : `Editar ${form.id}`}>
          <label>Identificador<input value={form.id} onChange={set('id')} disabled={!creating} required pattern="[a-z0-9][a-z0-9-]{2,39}" placeholder="mi-plugin-pro" /></label>
          <label>Nombre<input value={form.name} onChange={set('name')} required maxLength={80} /></label>
          <label>Precio (USD)<input value={form.priceUsd} onChange={set('priceUsd')} required inputMode="decimal" placeholder="12.90" /></label>
          <label>Duración (meses)<input type="number" min={1} max={60} value={form.durationMonths} onChange={set('durationMonths')} required /></label>
          <label>Prueba gratis (días)<input type="number" min={0} max={365} value={form.trialDays} onChange={set('trialDays')} /></label>
          <label>Cupo de sitios (vacío = sin límite)<input type="number" min={1} value={form.maxInstallations} onChange={set('maxInstallations')} /></label>
          <label>Renovar solo dentro de N días del vencimiento (vacío = cuando quiera)<input type="number" min={1} max={365} value={form.earlyRenewalWindowDays} onChange={set('earlyRenewalWindowDays')} /></label>
          <label><input type="checkbox" checked={form.stackOnActive} onChange={set('stackOnActive')} /> Permitir renovar con la licencia vigente (suma el período)</label>
          <label><input type="checkbox" checked={form.enabled} onChange={set('enabled')} /> Habilitado para la venta</label>
          <div className={s.filters}>
            <button type="submit" className={s.btn} disabled={busy}>{busy ? 'Guardando…' : creating ? 'Crear producto' : 'Guardar cambios'}</button>
            <button type="button" className={`${s.btn} ${s.btnGhost}`} onClick={() => setForm(null)} disabled={busy}>Cancelar</button>
          </div>
        </form>
      )}
      <Loading state={cat}>
        {cat.data && (
          <>
            <div className={s.tableWrap}>
              <table className={s.table}>
                <thead><tr><th>Producto</th><th>Precio</th><th>Duración</th><th>Prueba</th><th>Cupo</th><th>En uso</th><th>Estado</th><th></th></tr></thead>
                <tbody>
                  {cat.data.products.map((p) => (
                    <tr key={p.id}>
                      <td><strong>{p.name}</strong><div className={s.mono}>{p.id}</div>{p.readonly && <Badge>Integrado</Badge>}</td>
                      <td>{p.price_usd ? `USD ${p.price_usd}` : <NA />}{!p.price_configured && <> <Badge tone="warn">sin precio</Badge></>}</td>
                      <td>{p.duration_months ? `${p.duration_months} meses` : <NA />}</td>
                      <td>{p.trial_days ? `${p.trial_days} días` : 'Sin prueba'}</td>
                      <td>{p.max_installations ?? 'Sin límite'}</td>
                      <td>{p.installations ?? <NA />}</td>
                      <td>{p.enabled ? <Badge tone="ok">A la venta</Badge> : <Badge tone="bad">Deshabilitado</Badge>}</td>
                      <td>{!p.readonly && (
                        <span className={s.filters}>
                          <button type="button" className={`${s.btn} ${s.btnGhost}`} onClick={() => edit(p)} disabled={busy}>Editar</button>
                          <button type="button" className={`${s.btn} ${s.btnGhost}`} onClick={() => toggle(p)} disabled={busy}>{p.enabled ? 'Deshabilitar' : 'Habilitar'}</button>
                        </span>
                      )}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <details style={{ marginTop: 12 }}>
              <summary>Auditoría de cambios</summary>
              {!(cat.data.rifex_log || []).length && !(cat.data.log || []).length ? <p className={s.empty}>Sin cambios registrados.</p> : (
                <ul>
                  {(cat.data.rifex_log || []).map((e, i) => <li key={`r${i}`}>{fmtDate(e.at)} · {e.actor} · {e.action} {e.product_id || ''} · {e.result}</li>)}
                  {(cat.data.log || []).map((e, i) => <li key={`m${i}`}>{fmtDate(e.at)} · motor ({e.actor || 'catalog-token'}) · {e.action} {e.product_id}</li>)}
                </ul>
              )}
            </details>
          </>
        )}
      </Loading>
    </Card>
  );
}
