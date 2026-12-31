// src/components/admin/ui.jsx
// Piezas del centro de operaciones: indicadores, tarjetas, insignias, gráficos SVG y el lector de
// las APIs /api/admin/* (con el token de la sesión; la puerta DEV usa su cookie).
// Regla: un dato sin fuente se muestra «No disponible», nunca como cero.
import { useCallback, useEffect, useRef, useState } from 'react';
import { supabaseBrowser as supabase } from '@/lib/supabaseClient';
import s from '@/styles/admin.module.css';

export const NO_DISPONIBLE = 'No disponible';

export async function authHeaders() {
  const { data } = await supabase.auth.getSession();
  const token = data?.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// Lee una API admin. refresh(true) pide datos frescos (salta la caché del servidor).
export function useAdminApi(url) {
  const [state, setState] = useState({ status: 'loading', data: null, error: null });
  const urlRef = useRef(url);
  urlRef.current = url;
  const load = useCallback(async (fresh = false) => {
    setState((st) => ({ ...st, status: st.data ? 'refreshing' : 'loading' }));
    try {
      const u = urlRef.current;
      const full = fresh ? `${u}${u.includes('?') ? '&' : '?'}fresh=1` : u;
      const res = await fetch(full, { headers: await authHeaders() });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.ok) {
        setState({ status: res.status === 401 || res.status === 403 ? 'denied' : 'error', data: null, error: json?.error || null });
        return null;
      }
      setState({ status: 'ok', data: json, error: null });
      return json;
    } catch {
      setState({ status: 'error', data: null, error: null });
      return null;
    }
  }, []);
  useEffect(() => { load(false); }, [load, url]);
  return { ...state, reload: load };
}

export async function postAdmin(url, body) {
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(await authHeaders()) }, body: JSON.stringify(body) });
  const json = await res.json().catch(() => ({}));
  return { ok: res.ok && json?.ok !== false, status: res.status, json };
}

export function fmtDate(iso, withTime = true) {
  if (!iso) return '—';
  const d = typeof iso === 'number' ? new Date(iso < 1e12 ? iso * 1000 : iso) : new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('es-CL', withTime ? { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Santiago' } : { dateStyle: 'medium', timeZone: 'America/Santiago' });
}

export function fmtMoney(m) {
  if (!m || typeof m.amount !== 'number') return null;
  const digits = m.currency === 'CLP' ? 0 : 2;
  return `${m.currency} ${m.amount.toLocaleString('es-CL', { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
}

export function fmtNum(n) {
  return typeof n === 'number' ? n.toLocaleString('es-CL') : null;
}

export function NA({ children = NO_DISPONIBLE, title }) {
  return <span className={s.na} title={title}>{children}</span>;
}

export function Money({ value, list }) {
  if (list) {
    if (!Array.isArray(list)) return <NA />;
    if (!list.length) return <span className={s.money}>0</span>;
    return <span className={s.money}>{list.map(fmtMoney).join(' · ')}</span>;
  }
  const t = fmtMoney(value);
  return t ? <span className={s.money}>{t}</span> : <NA />;
}

export function Kpi({ label, value, hint, tone, href, testId }) {
  const na = value === null || value === undefined;
  const body = (
    <>
      <div className={s.kpiLabel}>{label}</div>
      <div className={s.kpiValue} data-na={na ? 'true' : 'false'}>{na ? NO_DISPONIBLE : value}</div>
      {hint && <div className={s.kpiHint}>{hint}</div>}
    </>
  );
  return href
    ? <a className={s.kpi} data-tone={tone} href={href} data-testid={testId}>{body}</a>
    : <div className={s.kpi} data-tone={tone} data-testid={testId}>{body}</div>;
}

export function Card({ title, actions, children, note, testId }) {
  return (
    <section className={s.card} data-testid={testId}>
      {(title || actions) && (
        <div className={s.cardHead}>
          {title && <h2 className={s.cardTitle}>{title}</h2>}
          {actions}
        </div>
      )}
      {children}
      {note && <p className={s.cardNote}>{note}</p>}
    </section>
  );
}

export function Badge({ tone, children, title }) {
  return <span className={s.badge} data-tone={tone} title={title}>{children}</span>;
}

export function StatusDot({ tone }) {
  return <span className={s.statusDot} data-tone={tone} />;
}

export const ERROR_TEXT = {
  motor_no_configurado: 'Falta la lectura del motor Warp en este entorno.',
  motor_rechaza_token: 'El motor rechazó el token de lectura.',
  motor_no_responde: 'El motor Warp no respondió.',
  motor_error: 'El motor Warp devolvió un error.',
  ruta_no_disponible: 'El motor de este entorno aún no tiene esta ruta.',
  servicio_apagado: 'El servicio está apagado en el motor.',
  formato_no_reconocido: 'El motor respondió con un formato no reconocido.',
  tabla_no_disponible: 'La tabla aún no existe en la base de este entorno.',
  bandeja_no_disponible: 'La bandeja de soporte aún no existe en la base de este entorno.',
  api_no_configurada: 'Falta la lectura del motor Warp en este entorno.',
  warp_no_responde: 'El motor Warp no respondió.',
  warp_rechaza_credencial: 'El motor rechazó el token de lectura.',
};
export const errorText = (code) => ERROR_TEXT[code] || 'No se pudo consultar. Intenta de nuevo.';

export function Loading({ state, children }) {
  if (state.status === 'loading') return <p className={s.empty}>Cargando…</p>;
  if (state.status === 'denied') return <p className={s.empty}>No tienes acceso a esta vista.</p>;
  if (state.status === 'error') return <p className={s.empty} data-testid="admin-error">{errorText(state.error)}</p>;
  return children;
}

export function RefreshButton({ state, label = 'Actualizar' }) {
  return (
    <button type="button" className={s.btn} onClick={() => state.reload(true)} disabled={state.status === 'loading' || state.status === 'refreshing'}>
      {state.status === 'refreshing' ? 'Actualizando…' : label}
    </button>
  );
}

// Columnas por día (serie [{ day, count }]).
export function BarChart({ series, height = 160, label = 'Descargas por día' }) {
  if (!Array.isArray(series) || !series.length) return <NA />;
  const max = Math.max(1, ...series.map((p) => p.count));
  const w = 720;
  const pad = { l: 28, r: 8, t: 10, b: 22 };
  const innerW = w - pad.l - pad.r;
  const innerH = height - pad.t - pad.b;
  const bw = innerW / series.length;
  const ticks = [...new Set([0, Math.ceil(max / 2), max])];
  return (
    <svg className={s.chart} viewBox={`0 0 ${w} ${height}`} role="img" aria-label={label}>
      {ticks.map((t) => {
        const y = pad.t + innerH - (t / max) * innerH;
        return (
          <g key={t}>
            <line x1={pad.l} x2={w - pad.r} y1={y} y2={y} stroke="#eef1f7" />
            <text x={pad.l - 6} y={y + 3} fontSize="10" textAnchor="end" fill="#8b93a7">{t}</text>
          </g>
        );
      })}
      {series.map((p, i) => {
        const h = (p.count / max) * innerH;
        const x = pad.l + i * bw + bw * 0.15;
        return (
          <g key={p.day}>
            <rect x={x} y={pad.t + innerH - h} width={bw * 0.7} height={Math.max(h, p.count ? 2 : 0)} rx="2" fill={p.count ? '#ff7a1a' : '#eef1f7'}>
              <title>{`${p.day}: ${p.count}`}</title>
            </rect>
            {(i === series.length - 1 || (i % 7 === 0 && series.length - 1 - i >= 4)) && (
              <text x={x + bw * 0.35} y={height - 6} fontSize="10" textAnchor="middle" fill="#8b93a7">{p.day.slice(5)}</text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

// Barras horizontales [{ label, value }]. value null → «No disponible».
export function HBars({ items, tone }) {
  if (!Array.isArray(items) || !items.length) return <NA />;
  const max = Math.max(1, ...items.map((i) => (typeof i.value === 'number' ? i.value : 0)));
  return (
    <ul className={s.list}>
      {items.map((i) => (
        <li key={i.label} className={s.hbar}>
          <span>{i.label}</span>
          <span className={s.hbarTrack}><span className={s.hbarFill} data-tone={tone} style={{ width: `${typeof i.value === 'number' ? (i.value / max) * 100 : 0}%` }} /></span>
          <span style={{ textAlign: 'right', fontWeight: 700 }}>{typeof i.value === 'number' ? fmtNum(i.value) : <NA>—</NA>}</span>
        </li>
      ))}
    </ul>
  );
}

export const LICENSE_TONES = { active: 'ok', trial: 'info', expired: 'bad', revoked: 'bad', none: undefined, sin_estado: undefined };
export const LICENSE_LABELS = { active: 'Licencia activa', trial: 'En prueba', expired: 'Vencida', revoked: 'Revocada', none: 'Sin licencia', sin_estado: 'Sin informar' };
export const SERVICE_TONES = { ok: 'ok', error: 'bad', sin_configurar: 'warn' };
export const SERVICE_LABELS = { ok: 'Operativo', error: 'Con problemas', sin_configurar: 'Sin configurar' };

export { s as adminStyles };
