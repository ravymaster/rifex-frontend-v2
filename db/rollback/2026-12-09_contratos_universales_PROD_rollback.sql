-- db/rollback/2026-12-09_contratos_universales_PROD_rollback.sql
-- Revierte db/migrations/2026-12-09_contratos_universales_PROD.sql en Rifex PROD.
-- ATENCIÓN: borra los pagos confirmados recibidos por el aviso firmado, los reportes de instalaciones,
-- los tokens y el registro de versiones del plugin. Los pagos siguen existiendo en el servicio de
-- licencias del Notebook (se pueden volver a pedir con su lectura GET /api/v1/admin/licensing).
-- Antes de ejecutarlo:
--   1. Revertir o retirar el despliegue de Rifex que usa estas tablas (si no, los endpoints responden 503).
--   2. Correr db/checks/2026-12-09_contratos_universales_PROD_check.sql y guardar el resultado.
--   3. Vaciar el bucket «contratos-plugin» desde Storage (Supabase no permite borrar sus archivos con SQL).
-- No toca Warp (warp_plugin_releases, bucket warp-plugin) ni ninguna otra tabla.
begin;

drop trigger if exists contracts_license_payments_inmutable on public.contracts_license_payments;
drop function if exists public.contracts_license_payments_inmutable();
drop table if exists public.contracts_license_payments;
drop table if exists public.contracts_sites;
drop table if exists public.contracts_site_tokens;
drop table if exists public.contratos_plugin_releases;

-- El bucket solo se borra si ya está vacío (paso 3); si aún tiene archivos, falla y se revierte todo.
do $$
begin
  if exists (select 1 from storage.objects where bucket_id = 'contratos-plugin') then
    raise exception 'El bucket contratos-plugin todavía tiene archivos: vacíalo desde Storage y vuelve a ejecutar.';
  end if;
end $$;
delete from storage.buckets where id = 'contratos-plugin';

commit;
