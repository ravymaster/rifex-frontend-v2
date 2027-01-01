// GET /api/warp-tickets/descarga?f=<archivo> — ZIP del plugin gratuito Warp Tickets (lista fija en
// src/lib/warpTicketsDownloads.js). Lee el bucket privado con service role y verifica el SHA-256 antes de servir.
// Cada entrega se suma al contador de descargas (producto, versión, día, canal; sin datos de quien descarga).
import { WARP_TICKETS_BUCKET, WARP_TICKETS_PREFIX, TICKETS_DOWNLOADS } from "../../../lib/warpTicketsDownloads.js";
import { supabaseAdmin } from "../../../lib/supabaseAdmin.js";
import { countDownload } from "../../../lib/ops/countDownload.js";
import { serveDownload } from "../../../lib/warpRentServe.js";
import { createSupabaseStore } from "../../../lib/warpPluginChannelSupabase.js";

export const config = { api: { responseLimit: "16mb" } };

export default async function handler(req, res) {
  if (req.method !== "GET") { res.setHeader("allow", "GET"); return res.status(405).json({ ok: false }); }
  const store = createSupabaseStore(null, { bucket: WARP_TICKETS_BUCKET });
  const file = String(req.query.f || "");
  const r = await serveDownload(file, (p) => store.read(p), { list: TICKETS_DOWNLOADS, prefix: WARP_TICKETS_PREFIX });
  // Centro de operaciones: cuenta la descarga entregada (sin identificar a nadie).
  const entry = TICKETS_DOWNLOADS.find((d) => d.file === file);
  if (r.status === 200 && entry) await countDownload(supabaseAdmin, { product: "warp-tickets", version: entry.version, userAgent: req.headers["user-agent"] });
  Object.entries(r.headers).forEach(([k, v]) => res.setHeader(k, v));
  return res.status(r.status).send(r.body);
}
