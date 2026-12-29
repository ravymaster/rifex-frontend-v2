// src/components/admin/TemasTable.jsx
// Tabla de licencias por sitio y módulo (antes dentro de /admin/temas). La usan /admin/temas y
// /admin/licencias. Solo presentación.
export const card = { background: '#fff', border: '1px solid #E5E7EB', borderRadius: 16, padding: 16 };
export const th = { textAlign: 'left', padding: '10px 12px', fontSize: 12, color: '#6B7280', borderBottom: '1px solid #E5E7EB', whiteSpace: 'nowrap' };
export const td = { padding: '10px 12px', fontSize: 13, borderBottom: '1px solid #F3F4F6', verticalAlign: 'top' };
export const btn = { minHeight: 40, padding: '8px 16px', borderRadius: 999, border: 'none', background: '#0f766e', color: '#fff', fontWeight: 700, cursor: 'pointer' };
export const badge = (bg, fg) => ({ display: 'inline-block', padding: '2px 8px', borderRadius: 999, background: bg, color: fg, fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap' });
export const STATUS_COLORS = { trial: ['#E0F2FE', '#075985'], active: ['#DCFCE7', '#166534'], expired: ['#FEE2E2', '#991B1B'], none: ['#F3F4F6', '#374151'], sin_estado: ['#F3F4F6', '#374151'] };

export function fmtDate(iso, withTime = true) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString('es-CL', withTime ? { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Santiago' } : { dateStyle: 'medium', timeZone: 'America/Santiago' });
  } catch {
    return '—';
  }
}

export function daysLabel(days) {
  if (days === null || days === undefined) return '';
  if (days < 0) return `venció hace ${Math.abs(days)} d`;
  if (days === 0) return 'vence hoy';
  return `en ${days} d`;
}


export const FILTERS = [
  { key: 'warp-rent', label: 'Warp Rent' },
  { key: 'arriendo-vehiculos', label: 'Contratos' },
  { key: 'todos', label: 'Todos' },
];
export const STATUS_LABELS = { trial: 'En prueba', active: 'Licencia activa', expired: 'Vencida', none: 'Sin licencia', sin_estado: 'Sin informar' };
export const ERRORS = {
  no_configurado: 'Falta configurar la conexión con el motor Warp en este entorno.',
  motor_rechaza_token: 'El motor rechazó el token de lectura.',
  licencias_apagadas: 'Las licencias están apagadas en el motor.',
};

export default function TemasTable({ rows }) {
  if (!rows.length) return <p style={{ color: '#6B7280', margin: 0 }} data-testid="temas-vacio">Aún no hay instalaciones registradas en el motor para este filtro.</p>;
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }} data-testid="temas-tabla">
        <thead>
          <tr><th style={th}>Sitio</th><th style={th}>Módulo</th><th style={th}>Estado</th><th style={th}>Vencimiento</th><th style={th}>Registro</th><th style={th}>Última actividad</th></tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const [bg, fg] = STATUS_COLORS[r.status] || STATUS_COLORS.sin_estado;
            return (
              <tr key={`${r.installation_id}|${r.site_url}|${r.module}`}>
                <td style={td}>
                  {r.site_url ? <a href={r.site_url} target="_blank" rel="noopener noreferrer nofollow">{r.site_url}</a> : '—'}
                  <div style={{ fontSize: 11, color: '#9CA3AF', fontFamily: 'monospace' }}>{r.installation_id}</div>
                </td>
                <td style={td}>{r.module_label}</td>
                <td style={td}><span style={badge(bg, fg)}>{STATUS_LABELS[r.status] || STATUS_LABELS.sin_estado}</span></td>
                <td style={td}>{fmtDate(r.ends, false)}{r.ends && <div style={{ fontSize: 12, color: '#6B7280' }}>{daysLabel(r.days)}</div>}</td>
                <td style={td}>{fmtDate(r.registered_at)}</td>
                <td style={td}>{fmtDate(r.last_seen_at)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

