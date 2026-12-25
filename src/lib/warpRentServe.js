// src/lib/warpRentServe.js — solo servidor: sirve un ZIP de Warp Rent si su SHA-256 coincide con DOWNLOADS.
import crypto from "node:crypto";
import { DOWNLOADS, WARP_RENT_PREFIX } from "./warpRentDownloads.js";

export async function serveDownload(file, read) {
  const d = DOWNLOADS.find((x) => x.file === file);
  if (!d) return { status: 404, headers: { "content-type": "application/json" }, body: JSON.stringify({ ok: false, error: "not_found" }) };
  let bytes;
  try { bytes = await read(WARP_RENT_PREFIX + d.file); } catch { return { status: 503, headers: { "content-type": "application/json" }, body: JSON.stringify({ ok: false, error: "package_unavailable" }) }; }
  const sha = crypto.createHash("sha256").update(bytes).digest("hex");
  if (sha !== d.sha256) return { status: 503, headers: { "content-type": "application/json" }, body: JSON.stringify({ ok: false, error: "integrity_mismatch" }) };
  return { status: 200, headers: { "content-type": "application/zip", "content-disposition": `attachment; filename="${d.file}"`, "content-length": String(bytes.length), "cache-control": "public, max-age=300", "x-sha256": sha }, body: bytes };
}
