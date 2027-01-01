// GET /api/contratos-universales/manifest — versión publicada más alta de Contratos Universales (con su
// SHA-256). Canal separado del de Warp: tabla contratos_plugin_releases, bucket privado contratos-plugin.
import { createContratosChannel, CONTRATOS_TABLE, CONTRATOS_BUCKET } from "../../../lib/contratosPluginChannel.js";
import { createSupabaseStore } from "../../../lib/warpPluginChannelSupabase.js";

export default async function handler(req, res) {
  if (req.method !== "GET") { res.setHeader("allow", "GET"); return res.status(405).json({ ok: false }); }
  const store = createSupabaseStore(null, { table: CONTRATOS_TABLE, bucket: CONTRATOS_BUCKET });
  const r = await createContratosChannel({ store }).manifest();
  Object.entries(r.headers).forEach(([k, v]) => res.setHeader(k, v));
  return res.status(r.status).send(r.body);
}
