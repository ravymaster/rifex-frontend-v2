-- db/checks/2026-12-09_contratos_universales_PROD_check.sql — solo lectura.
-- Comprueba la migración de Contratos Universales en PROD: tablas, RLS, privilegios, trigger y bucket.
select c.relname as tabla,
       c.relrowsecurity as rls,
       has_table_privilege('anon', 'public.' || c.relname, 'select') as anon_select,
       has_table_privilege('authenticated', 'public.' || c.relname, 'select') as auth_select,
       (select count(*) from pg_policies p where p.tablename = c.relname) as policies
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
 where n.nspname = 'public'
   and c.relname in ('contratos_plugin_releases', 'contracts_site_tokens', 'contracts_sites', 'contracts_license_payments')
 order by 1;
-- Esperado: 4 filas, rls = true, anon_select = false, auth_select = false, policies = 0.

select tgname from pg_trigger where tgrelid = 'public.contracts_license_payments'::regclass and not tgisinternal;
-- Esperado: contracts_license_payments_inmutable.

select id, public, file_size_limit, allowed_mime_types,
       (select count(*) from storage.objects o where o.bucket_id = b.id) as archivos
  from storage.buckets b where id = 'contratos-plugin';
-- Esperado: public = false, 16777216, {application/zip}.

select (select count(*) from public.contratos_plugin_releases) as versiones,
       (select count(*) from public.contracts_sites) as instalaciones_reportadas,
       (select count(*) from public.contracts_license_payments) as pagos_confirmados;
