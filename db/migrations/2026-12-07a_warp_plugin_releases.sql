-- Canal oficial de actualizaciones del plugin Warp Assistant: versiones publicadas + bucket privado de ZIP.
-- Aplicar primero en rifex-dev (canal de prueba) y después en rifex-prod. Idempotente.
-- Sin políticas públicas: RLS activo y SIN policies => solo el service role (endpoints y script de publicación) accede.

create table if not exists public.warp_plugin_releases (
  version      text primary key check (version ~ '^\d+\.\d+\.\d+(-[A-Za-z0-9.]+)?$'),
  file_path    text not null unique check (file_path ~ '^warp-assistant-[A-Za-z0-9.-]+\.zip$'),
  sha256       text not null check (sha256 ~ '^[0-9a-f]{64}$'),
  size         bigint not null check (size > 0),
  requires     text not null default '6.0',
  requires_php text not null default '7.4',
  tested       text not null default '',
  notes        text not null default '' check (length(notes) <= 600),
  published    boolean not null default false,
  created_at   timestamptz not null default now()
);

alter table public.warp_plugin_releases enable row level security;
revoke all on public.warp_plugin_releases from anon, authenticated;

-- Bucket privado (sin acceso público).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('warp-plugin', 'warp-plugin', false, 16777216, array['application/zip'])
on conflict (id) do update set public = false, file_size_limit = 16777216, allowed_mime_types = array['application/zip'];
