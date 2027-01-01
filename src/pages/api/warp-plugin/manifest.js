// GET /api/warp-plugin/manifest — versión oficial más alta publicada del plugin Warp Assistant (con su SHA-256).
import { createWarpPluginChannel } from "../../../lib/warpPluginChannel.js";
import { createSupabaseStore } from "../../../lib/warpPluginChannelSupabase.js";

export default async function handler(req, res) {
  if (req.method !== "GET") { res.setHeader("allow", "GET"); return res.status(405).json({ ok: false }); }
  const r = await createWarpPluginChannel({ store: createSupabaseStore() }).manifest();
  Object.entries(r.headers).forEach(([k, v]) => res.setHeader(k, v));
  return res.status(r.status).send(r.body);
}
