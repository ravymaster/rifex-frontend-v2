// src/lib/warpIaFormat.js
// Formato de celdas del panel «Warp IA» (/ia). Un dato ausente se muestra como
// «No disponible», nunca como cero.
export const NO_DISPONIBLE = 'No disponible';
// Marca de Warp para «sin tope» (null explícito en dailyCapUsd/monthlyCapUsd).
export const SIN_TOPE = 'sin_tope';

const ESTADOS = {
  ok: 'OK',
  sin_saldo: 'Sin saldo',
  tope_diario: 'Tope diario alcanzado',
  tope_mensual: 'Tope mensual alcanzado',
  suspendido: 'Suspendido',
  sin_facturacion: 'Sin facturación',
};
const NOTAS = {
  monto_no_coincide: 'Monto no coincide',
  moneda_no_coincide: 'Moneda no coincide',
  proveedor_no_coincide: 'Proveedor no coincide',
  orden_no_coincide: 'Orden no coincide',
  intencion_ya_acreditada: 'Intención ya acreditada',
};
const PROVIDERS = { mercadopago: 'Mercado Pago', paypal: 'PayPal' };
// Estado de la recarga según Warp (contrato 04-12).
const RECHARGE_STATUS = {
  pending: 'Pendiente',
  credited: 'Acreditada',
  reversed: 'Revertida',
  confirmed_not_credited: 'Pago confirmado, sin abono',
  failed: 'Fallida',
};
// Entorno del pago en el proveedor, según Warp. Sin dato o con un valor
// desconocido, el pago queda «Sin identificar» (nunca se supone Live).
export const SIN_IDENTIFICAR = 'Sin identificar';
const PAYMENT_ENVIRONMENT = { sandbox: 'Sandbox', live: 'Live' };
// Si Warp ya tiene la comisión real de PayPal de esa captura.
const FEE_STATUS = { known: 'Conocida', pending: 'Pendiente', 'n/a': 'No aplica' };

const clp = (v) => `$${Math.round(v).toLocaleString('es-CL')} CLP`;
const usd = (v) => `US$${v.toLocaleString('es-CL', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}`;

// Monto con su moneda, sin convertir. CLP conserva el formato anterior.
function formatMoney(v) {
  if (v === SIN_TOPE) return 'Sin tope';
  if (!v || typeof v !== 'object' || typeof v.amount !== 'number' || !Number.isFinite(v.amount) || !v.currency) return NO_DISPONIBLE;
  if (v.currency === 'CLP') return clp(v.amount);
  if (v.currency === 'USD') return usd(v.amount);
  return `${v.amount.toLocaleString('es-CL')} ${v.currency}`;
}

// Total por moneda (lista de {currency, amount}) de summarizePayments: null =
// faltan datos (con el conteo), lista vacía = no hay cobros.
export function formatTotal(list, missing, collected) {
  if (!collected) return 'Sin cobros';
  if (!Array.isArray(list)) return missing > 0 ? `${NO_DISPONIBLE} (${missing} pago${missing === 1 ? '' : 's'} sin dato)` : NO_DISPONIBLE;
  return list.map(formatMoney).join(' · ');
}

// Columna: [campo, etiqueta, tipo, campoPendientes?]. Con campoPendientes, un
// dato ausente dice cuántos pagos le faltan a Warp (sin inventar el valor).
export function formatCell(row, [field, , kind, pendingField]) {
  const v = row?.[field];
  if (kind === 'payenv') return PAYMENT_ENVIRONMENT[v] || (v ? `${SIN_IDENTIFICAR} (${String(v)})` : SIN_IDENTIFICAR);
  if (v === null || v === undefined || v === '') {
    const n = pendingField ? row?.[pendingField] : null;
    return typeof n === 'number' && n > 0 ? `${NO_DISPONIBLE} (${n} pago${n === 1 ? '' : 's'} sin dato)` : NO_DISPONIBLE;
  }
  switch (kind) {
    case 'date': {
      const d = new Date(v);
      if (Number.isNaN(d.getTime())) return NO_DISPONIBLE;
      return d.toLocaleString('es-CL', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Santiago' });
    }
    case 'bool':
      return typeof v === 'boolean' ? (v ? 'Sí' : 'No') : NO_DISPONIBLE;
    case 'clp':
      return typeof v === 'number' ? clp(v) : NO_DISPONIBLE;
    case 'usd':
      return typeof v === 'number' ? usd(v) : NO_DISPONIBLE;
    case 'money':
      return formatMoney(v);
    case 'markup':
      return typeof v === 'number' ? `${v.toLocaleString('es-CL')}× sobre el costo de IA` : NO_DISPONIBLE;
    case 'rstatus':
      return RECHARGE_STATUS[v] || String(v);
    case 'fee_status':
      return FEE_STATUS[v] || String(v);
    case 'int':
      return typeof v === 'number' ? v.toLocaleString('es-CL') : NO_DISPONIBLE;
    case 'estado':
      return ESTADOS[v] || String(v);
    case 'note':
      return NOTAS[v] || String(v);
    case 'provider':
      return PROVIDERS[v] || String(v);
    default:
      return String(v);
  }
}
