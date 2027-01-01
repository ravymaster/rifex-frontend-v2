#!/usr/bin/env node
// Registra el token de un sitio de Contratos Universales para que su reporte al panel sea aceptado.
// Guarda SOLO el SHA-256 del token (public.contracts_site_tokens); nunca lo imprime ni lo guarda en claro.
//   node --env-file=.env.local scripts/contratos-registrar-token.mjs registrar \
//     --token-file <archivo con el token> --site-id <uuid> --site-url <https://sitio/> --module vehiculos \
//     --source simulado --label "Clon Hostinger (servicio simulado)" [--yes]
//   node --env-file=.env.local scripts/contratos-registrar-token.mjs revocar --site-id <uuid> --module vehiculos [--yes]
// source=simulado: token del servicio SIMULADO del plugin (pruebas). source=servicio: emitido por el
// servicio de licencias del Notebook. Sin --yes solo valida (dry-run).
import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { sha256Hex, siteHost, UUID_RE, MODULE_RE } from "../src/lib/contratosReport.js";

const [cmd, ...rest] = process.argv.slice(2);
const flags = {};
for (let i = 0; i < rest.length; i++) { if (rest[i].startsWith("--")) { const k = rest[i].slice(2); flags[k] = (rest[i + 1] && !rest[i + 1].startsWith("--")) ? rest[++i] : true; } }
const fail = (m) => { console.error("ERROR: " + m); process.exit(1); };
if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) fail("Faltan NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY en el entorno.");
console.log("Destino Supabase:", new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).host);
const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });

const siteId = String(flags["site-id"] || "").toLowerCase();
const module = String(flags.module || "");
if (!UUID_RE.test(siteId)) fail("--site-id debe ser el UUID del sitio (opción cu_site_id).");
if (!MODULE_RE.test(module)) fail("--module inválido (p. ej. vehiculos).");

if (cmd === "registrar") {
  const host = siteHost(flags["site-url"]);
  if (!host) fail("--site-url debe ser la URL http(s) del sitio.");
  const source = String(flags.source || "");
  if (!["simulado", "servicio"].includes(source)) fail("--source debe ser simulado o servicio.");
  if (!flags["token-file"] || !fs.existsSync(flags["token-file"])) fail("--token-file no existe.");
  const token = fs.readFileSync(flags["token-file"], "utf8").trim();
  if (token.length < 16) fail("El token es demasiado corto.");
  const row = { token_sha256: sha256Hex(token), site_id: siteId, site_host: host, module, source, label: String(flags.label || "").slice(0, 120) };
  console.log(`Registraría token (sha256 ${row.token_sha256.slice(0, 12)}…) para ${host} · ${siteId} · ${module} · ${source}`);
  if (!flags.yes) { console.log("[dry-run] Agrega --yes para registrar."); process.exit(0); }
  const { error } = await sb.from("contracts_site_tokens").upsert(row, { onConflict: "token_sha256" });
  if (error) fail("No se pudo registrar: " + error.message);
  console.log("Token registrado (solo su SHA-256).");
} else if (cmd === "revocar") {
  if (!flags.yes) { console.log(`[dry-run] revocaría los tokens de ${siteId} · ${module}. Agrega --yes.`); process.exit(0); }
  const { data, error } = await sb.from("contracts_site_tokens").update({ revoked_at: new Date().toISOString() }).eq("site_id", siteId).eq("module", module).is("revoked_at", null).select("token_sha256");
  if (error) fail("No se pudo revocar: " + error.message);
  console.log(`Revocados: ${data.length}`);
} else fail("Comando: registrar | revocar");
