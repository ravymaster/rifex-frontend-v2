// src/lib/adminPath.js
// Centro de operaciones: en /admin no se monta el asistente flotante ni se envía seguimiento
// publicitario (Meta Pixel), ni se muestra el aviso de cookies (no hay medición que consentir).
export function isAdminPath(pathname) {
  const p = String(pathname || '');
  return p === '/admin' || p.startsWith('/admin/');
}
