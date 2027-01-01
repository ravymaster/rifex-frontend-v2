// GET /api/warp-rent/descarga?f=<archivo> — ZIP del tema o del core de Warp Rent (lista fija en
// src/lib/warpRentDownloads.js). Lee el bucket privado con service role y verifica el SHA-256 antes de servir.
// Cada entrega se suma al contador de descargas (producto, versión, día, canal; sin datos de quien descarga).
import { WARP_RENT_BUCKET, DOWNLOADS } from "../../../lib/warpRentDownloads.js";
import { supabaseAdmin } from "../../../lib/supabaseAdmin.js";
import { countDownload } from "../../../lib/ops/countDownload.js";
import { warpRentProductOf } from "../../../lib/ops/downloads.js";
import { serveDownload } from "../../../lib/warpRentServe.js";
import { createSupabaseStore } from "../../../lib/warpPluginChannelSupabase.js";

export const config = { api: { responseLimit: "16mb" } };

export default async function handler(req, res) {
  if (req.method !== "GET") { res.setHeader("allow", "GET"); return res.status(405).json({ ok: false }); }
  const store = createSupabaseStore(null, { bucket: WARP_RENT_BUCKET });
  const file = String(req.query.f || "");
  const r = await serveDownload(file, (p) => store.read(p));
  // Centro de operaciones: cuenta la descarga entregada (sin identificar a nadie).
  const entry = DOWNLOADS.find((d) => d.file === file);
  if (r.status === 200 && entry) await countDownload(supabaseAdmin, { product: warpRentProductOf(file), version: entry.version, userAgent: req.headers["user-agent"] });
  Object.entries(r.headers).forEach(([k, v]) => res.setHeader(k, v));
  return res.status(r.status).send(r.body);
}
