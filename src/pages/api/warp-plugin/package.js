// GET /api/warp-plugin/package?v=X.Y.Z — ZIP de una versión PUBLICADA. Verifica el SHA-256 registrado antes de servirlo.
// Cada entrega se suma al contador de descargas (producto, versión, día, canal; sin datos de quien descarga).
import { createWarpPluginChannel } from "../../../lib/warpPluginChannel.js";
import { createSupabaseStore } from "../../../lib/warpPluginChannelSupabase.js";
import { supabaseAdmin } from "../../../lib/supabaseAdmin.js";
import { countDownload } from "../../../lib/ops/countDownload.js";

export const config = { api: { responseLimit: "16mb" } };

export default async function handler(req, res) {
  if (req.method !== "GET") { res.setHeader("allow", "GET"); return res.status(405).json({ ok: false }); }
  const version = String(req.query.v || "");
  const r = await createWarpPluginChannel({ store: createSupabaseStore() }).package(version);
  // Centro de operaciones: cuenta la descarga entregada (sin identificar a nadie).
  if (r.status === 200) await countDownload(supabaseAdmin, { product: "warp-assistant", version, userAgent: req.headers["user-agent"] });
  Object.entries(r.headers).forEach(([k, v]) => res.setHeader(k, v));
  return res.status(r.status).send(r.body);
}
