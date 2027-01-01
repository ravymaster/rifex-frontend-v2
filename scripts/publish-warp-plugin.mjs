#!/usr/bin/env node
// Publica / retira / lista versiones del plugin Warp Assistant en el canal oficial.
//   node --env-file=.env.local scripts/publish-warp-plugin.mjs publish <zip> --version 1.0.33 --notes "texto" [--tested 6.8] [--yes]
//   node --env-file=.env.local scripts/publish-warp-plugin.mjs yank <version>      (retira del canal; no instala nada hacia atrás)
//   node --env-file=.env.local scripts/publish-warp-plugin.mjs list
// Sin --yes el script solo valida y muestra qué haría (dry-run). Usa NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY del entorno: apunta a DEV o a PROD según el .env que cargues.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createSupabaseStore } from "../src/lib/warpPluginChannelSupabase.js";
import { inspectPluginZip, compareVersions, VERSION_RE } from "../src/lib/warpPluginChannel.js";

const [cmd, ...rest] = process.argv.slice(2);
const flags = {}; const pos = [];
for (let i = 0; i < rest.length; i++) { if (rest[i].startsWith("--")) { const k = rest[i].slice(2); flags[k] = (rest[i + 1] && !rest[i + 1].startsWith("--")) ? rest[++i] : true; } else pos.push(rest[i]); }
const fail = (m) => { console.error("ERROR: " + m); process.exit(1); };
if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) fail("Faltan NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY en el entorno.");
const host = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).host;
console.log("Destino Supabase:", host);
const store = createSupabaseStore();

if (cmd === "list") {
  for (const r of await store.listAll()) console.log(`${r.published ? "PUBLICADA " : "retirada  "} ${r.version}  ${r.sha256.slice(0, 12)}…  ${r.created_at}`);
} else if (cmd === "yank") {
  const v = pos[0]; if (!VERSION_RE.test(String(v))) fail("Indica la versión a retirar.");
  if (!flags.yes) { console.log(`[dry-run] retiraría ${v}. Agrega --yes para ejecutar.`); process.exit(0); }
  await store.setPublished(v, false); console.log(`Retirada ${v}. El canal ofrecerá la versión publicada más alta que quede.`);
} else if (cmd === "publish") {
  const zip = pos[0]; const version = String(flags.version || "");
  if (!zip || !fs.existsSync(zip)) fail("Indica la ruta del ZIP.");
  if (!VERSION_RE.test(version)) fail("--version debe ser X.Y.Z.");
  const notes = String(flags.notes || ""); if (!notes) fail("--notes es obligatorio (qué cambia, máx. 600 caracteres)."); if (notes.length > 600) fail("--notes supera 600 caracteres.");
  const bytes = fs.readFileSync(zip);
  const chk = inspectPluginZip(bytes, version); if (!chk.ok) fail(chk.error);
  const existing = await store.listAll();
  if (existing.some((r) => r.version === version)) fail(`La versión ${version} ya existe: las versiones publicadas no se sobrescriben. Usa una versión nueva.`);
  const top = existing.filter((r) => r.published).map((r) => r.version).sort(compareVersions).pop();
  if (top && compareVersions(version, top) <= 0) fail(`${version} no es superior a la publicada (${top}). WordPress solo actualiza hacia versiones mayores.`);
  const sha256 = crypto.createHash("sha256").update(bytes).digest("hex");
  const file_path = `warp-assistant-${version}.zip`;
  console.log(`ZIP ${path.basename(zip)}  versión ${version}  SHA-256 ${sha256}  ${bytes.length} bytes`);
  if (!flags.yes) { console.log("[dry-run] el ZIP es válido. Agrega --yes para subirlo y publicarlo."); process.exit(0); }
  await store.upload(file_path, bytes);
  await store.insertRelease({ version, file_path, sha256, size: bytes.length, tested: String(flags.tested || ""), notes, published: true });
  console.log(`Publicada ${version}. Verifica: GET /api/warp-plugin/manifest debe mostrar ${version} y el SHA-256 de arriba.`);
} else fail("Comando: publish | yank | list");
