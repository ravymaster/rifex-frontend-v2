// GET /api/warp-rent/descarga?f=<archivo> — ZIP del tema o del core de Warp Rent (lista fija en
// src/lib/warpRentDownloads.js). Lee el bucket privado con service role y verifica el SHA-256 antes de servir.
import { WARP_RENT_BUCKET } from "../../../lib/warpRentDownloads.js";
import { serveDownload } from "../../../lib/warpRentServe.js";
import { createSupabaseStore } from "../../../lib/warpPluginChannelSupabase.js";

export const config = { api: { responseLimit: "16mb" } };

export default async function handler(req, res) {
  if (req.method !== "GET") { res.setHeader("allow", "GET"); return res.status(405).json({ ok: false }); }
  const store = createSupabaseStore(null, { bucket: WARP_RENT_BUCKET });
  const r = await serveDownload(String(req.query.f || ""), (p) => store.read(p));
  Object.entries(r.headers).forEach(([k, v]) => res.setHeader(k, v));
  return res.status(r.status).send(r.body);
}
