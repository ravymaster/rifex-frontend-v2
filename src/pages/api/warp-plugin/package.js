// GET /api/warp-plugin/package?v=X.Y.Z — ZIP de una versión PUBLICADA. Verifica el SHA-256 registrado antes de servirlo.
import { createWarpPluginChannel } from "../../../lib/warpPluginChannel.js";
import { createSupabaseStore } from "../../../lib/warpPluginChannelSupabase.js";

export const config = { api: { responseLimit: "16mb" } };

export default async function handler(req, res) {
  if (req.method !== "GET") { res.setHeader("allow", "GET"); return res.status(405).json({ ok: false }); }
  const r = await createWarpPluginChannel({ store: createSupabaseStore() }).package(String(req.query.v || ""));
  Object.entries(r.headers).forEach(([k, v]) => res.setHeader(k, v));
  return res.status(r.status).send(r.body);
}
