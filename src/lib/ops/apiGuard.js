// src/lib/ops/apiGuard.js
// Envoltura común de /api/admin/ops/*: método permitido, autorización real con resolveAdmin
// (app_metadata.role = 'admin', más la puerta temporal DEV que es código muerto en PROD) y sin caché
// en el navegador. Los datos del motor se cachean en el servidor (src/lib/ops/server.js).
import { resolveAdmin } from '../adminAuth.js';

export function adminRoute(methods, handler) {
  return async function route(req, res) {
    res.setHeader('Cache-Control', 'no-store');
    if (!methods.includes(req.method)) {
      res.setHeader('Allow', methods.join(', '));
      return res.status(405).json({ ok: false, error: 'method_not_allowed' });
    }
    const auth = await resolveAdmin(req);
    if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });
    try {
      return await handler(req, res, auth.admin);
    } catch (e) {
      console.error('[admin/ops]', req.url, e?.message);
      return res.status(500).json({ ok: false, error: 'server_error' });
    }
  };
}

export const isFresh = (req) => req.query?.fresh === '1';
