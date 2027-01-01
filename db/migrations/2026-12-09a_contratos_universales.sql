-- CONTRATOS UNIVERSALES — distribución del plugin y panel de instalaciones. Idempotente.
-- Aplicar primero en rifex-dev; PROD queda para después (con OK).
-- Todo con RLS activo y SIN policies, y sin privilegios para anon/authenticated: solo el service role
-- (endpoints del servidor y scripts) accede. Rifex NO guarda contratos, firmas, PDF ni Finanzas:
-- solo versiones del plugin y el último estado reportado por cada instalación.

-- 1) Versiones publicadas del plugin (canal separado del de Warp).
create table if not exists public.contratos_plugin_releases (
  version      text primary key check (version ~ '^\d+\.\d+\.\d+(-[A-Za-z0-9.]+)?$' and version <> '0.6.2'),
  file_path    text not null unique check (file_path ~ '^contratos-universales-[A-Za-z0-9.-]+\.zip$'),
  sha256       text not null check (sha256 ~ '^[0-9a-f]{64}$'),
  size         bigint not null check (size > 0),
  requires     text not null default '6.0',
  requires_php text not null default '7.4',
  tested       text not null default '',
  notes        text not null default '' check (length(notes) <= 600),
  published    boolean not null default false,
  created_at   timestamptz not null default now()
);
alter table public.contratos_plugin_releases enable row level security;
revoke all on public.contratos_plugin_releases from anon, authenticated;

-- Bucket privado de los ZIP (sin acceso público; se sirven por /api/contratos-universales/package).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('contratos-plugin', 'contratos-plugin', false, 16777216, array['application/zip'])
on conflict (id) do update set public = false, file_size_limit = 16777216, allowed_mime_types = array['application/zip'];

-- 2) Tokens de sitio aceptados para el reporte del panel. Solo se guarda el SHA-256 del token.
--    source = 'servicio': emitido por el servicio de licencias del Notebook (cuando exista).
--    source = 'simulado': registrado a mano para probar con el servicio SIMULADO del plugin.
create table if not exists public.contracts_site_tokens (
  token_sha256 text primary key check (token_sha256 ~ '^[0-9a-f]{64}$'),
  site_id      text not null check (site_id ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'),
  site_host    text not null check (site_host ~ '^[a-z0-9.-]+(:[0-9]{1,5})?$'),
  module       text not null check (module ~ '^[a-z]{3,24}$'),
  source       text not null check (source in ('servicio', 'simulado')),
  label        text not null default '' check (length(label) <= 120),
  created_at   timestamptz not null default now(),
  revoked_at   timestamptz
);
alter table public.contracts_site_tokens enable row level security;
revoke all on public.contracts_site_tokens from anon, authenticated;

-- 3) Último reporte por instalación y módulo (lo que muestra /admin/contratos).
create table if not exists public.contracts_sites (
  site_id          text not null check (site_id ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'),
  module           text not null check (module ~ '^[a-z]{3,24}$'),
  site_url         text not null check (length(site_url) <= 300),
  plugin_version   text not null check (plugin_version ~ '^\d+\.\d+\.\d+(-[A-Za-z0-9.]+)?$'),
  status           text not null check (status in ('trial', 'active', 'expired', 'none', 'sin_estado')),
  trial_ends_at    timestamptz,
  license_ends_at  timestamptz,
  payment_ref      text check (payment_ref is null or length(payment_ref) <= 80),
  payment_status   text check (payment_status is null or payment_status in ('pendiente', 'confirmado', 'cancelado')),
  reported_at      timestamptz not null,
  token_source     text not null check (token_source in ('servicio', 'simulado')),
  simulated        boolean not null default false,
  first_seen_at    timestamptz not null default now(),
  received_at      timestamptz not null default now(),
  primary key (site_id, module)
);
alter table public.contracts_sites enable row level security;
revoke all on public.contracts_sites from anon, authenticated;
