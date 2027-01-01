// GET /api/contratos-universales/package?v=X.Y.Z — ZIP de una versión PUBLICADA de Contratos Universales.
// Recalcula el SHA-256 registrado antes de servirlo; si no coincide, no lo sirve. Mismo archivo que
// descarga el botón de /contratos. Cada entrega se suma al contador de descargas (sin datos de quien descarga).
import { createContratosChannel, CONTRATOS_TABLE, CONTRATOS_BUCKET } from "../../../lib/contratosPluginChannel.js";
import { createSupabaseStore } from "../../../lib/warpPluginChannelSupabase.js";
import { supabaseAdmin } from "../../../lib/supabaseAdmin.js";
import { countDownload } from "../../../lib/ops/countDownload.js";

export const config = { api: { responseLimit: "16mb" } };

export default async function handler(req, res) {
  if (req.method !== "GET") { res.setHeader("allow", "GET"); return res.status(405).json({ ok: false }); }
  const store = createSupabaseStore(null, { table: CONTRATOS_TABLE, bucket: CONTRATOS_BUCKET });
  const version = String(req.query.v || "");
  const r = await createContratosChannel({ store }).package(version);
  // Centro de operaciones: cuenta la descarga entregada (sin identificar a nadie).
  if (r.status === 200) await countDownload(supabaseAdmin, { product: "contratos-universales", version, userAgent: req.headers["user-agent"] });
  Object.entries(r.headers).forEach(([k, v]) => res.setHeader(k, v));
  return res.status(r.status).send(r.body);
}
