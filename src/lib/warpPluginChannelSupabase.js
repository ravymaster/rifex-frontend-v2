// Adaptador de Supabase para el canal de actualizaciones: tabla public.warp_plugin_releases + bucket privado "warp-plugin".
// Solo servidor (service role). La tabla y el bucket no tienen políticas públicas: nada se lee sin pasar por los endpoints.
import { createClient } from "@supabase/supabase-js";

export const BUCKET = "warp-plugin";
export const TABLE = "warp_plugin_releases";

export function createSupabaseStore(client, { table = TABLE, bucket = BUCKET } = {}) {
  const TABLE_ = table, BUCKET_ = bucket;
  const sb = client || createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  return Object.freeze({
    async listPublished() {
      const { data, error } = await sb.from(TABLE_).select("version,file_path,sha256,size,requires,requires_php,tested,notes").eq("published", true);
      if (error) throw new Error("releases_unavailable");
      return data || [];
    },
    async read(filePath) {
      const { data, error } = await sb.storage.from(BUCKET_).download(filePath);
      if (error || !data) throw new Error("package_unavailable");
      return Buffer.from(await data.arrayBuffer());
    },
    // Uso del script de publicación.
    async upload(filePath, bytes) {
      const { error } = await sb.storage.from(BUCKET_).upload(filePath, bytes, { contentType: "application/zip", upsert: false });
      if (error) throw new Error("upload_failed: " + error.message);
    },
    async insertRelease(row) {
      const { error } = await sb.from(TABLE_).insert(row);
      if (error) throw new Error("insert_failed: " + error.message);
    },
    async setPublished(version, published) {
      const { data, error } = await sb.from(TABLE_).update({ published }).eq("version", version).select("version");
      if (error) throw new Error("update_failed: " + error.message);
      if (!data || !data.length) throw new Error("version_not_found");
    },
    async listAll() {
      const { data, error } = await sb.from(TABLE_).select("version,sha256,published,created_at,notes").order("created_at", { ascending: false });
      if (error) throw new Error("list_failed: " + error.message);
      return data || [];
    },
  });
}
