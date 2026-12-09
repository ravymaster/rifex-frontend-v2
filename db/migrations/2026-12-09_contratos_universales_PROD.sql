-- db/migrations/2026-12-09_contratos_universales_PROD.sql
-- CONTRATOS UNIVERSALES — migración para Rifex PROD (wrdkdfuiwlujfxxijpao). La ejecuta Rodrigo en el
-- SQL Editor de PROD, una sola vez, ANTES de desplegar la rama prod/contratos-universales.
-- Contenido = 2026-12-09a + 2026-12-09b + 2026-12-09c, ya aplicadas y probadas en rifex-dev. Idempotente.
-- Reversa: db/rollback/2026-12-09_contratos_universales_PROD_rollback.sql.
-- Comprobación: db/checks/2026-12-09_contratos_universales_PROD_check.sql.
begin;

-- ===================== 2026-12-09a_contratos_universales.sql =====================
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

-- ===================== 2026-12-09b_contratos_license_payments.sql =====================
-- CONTRATOS UNIVERSALES — pagos confirmados por el servicio de licencias del Notebook.
-- Los llena SOLO el receptor del aviso firmado license.confirmed
-- (POST /api/contratos/v1/licenses/confirmed, HMAC con CONTRATOS_LICENSING_SECRET).
-- Un pago = una fila: payment_ref es la clave primaria, así un aviso repetido no duplica el pago.
-- Solo datos comerciales: sin contratos, firmas, PDF ni Finanzas.
-- Aplicar en rifex-dev. Idempotente. RLS activo y SIN policies: solo el service role accede.

create table if not exists public.contracts_license_payments (
  payment_ref      text primary key check (payment_ref ~ '^paypal:[A-Za-z0-9-]{4,64}$'),
  checkout_id      text not null check (checkout_id ~ '^co_[A-Za-z0-9]{4,64}$'),
  installation_id  text not null check (installation_id ~ '^inst_[A-Za-z0-9]{4,64}$'),
  site_url         text not null check (site_url ~ '^https://[^/]+$' and length(site_url) <= 300),
  site_host        text not null check (length(site_host) between 1 and 255),
  site_name        text not null default '' check (length(site_name) <= 200),
  module           text not null check (module ~ '^[a-z]{3,24}$'),
  service_module   text not null check (service_module ~ '^[a-z-]{3,48}$'),
  state            text not null check (state = 'active'),
  expires_at       timestamptz not null,
  amount_usd       numeric(10,2) not null check (amount_usd > 0),
  currency         text not null check (currency = 'USD'),
  confirmed_at     timestamptz not null,
  received_at      timestamptz not null default now(),
  last_received_at timestamptz not null default now(),
  deliveries       integer not null default 1 check (deliveries >= 1)
);

create index if not exists contracts_license_payments_site_idx
  on public.contracts_license_payments (site_host, module);

alter table public.contracts_license_payments enable row level security;
revoke all on public.contracts_license_payments from anon, authenticated;

-- ===================== 2026-12-09c_contratos_license_payments_inmutable.sql =====================
-- CONTRATOS UNIVERSALES — un pago confirmado es inmutable.
-- Un aviso repetido (mismo paymentRef) solo puede anotar la entrega (last_received_at, deliveries).
-- Cualquier cambio de los datos del pago, incluido el vencimiento, se rechaza en la base.
-- Aplicar después de 2026-12-09b. Idempotente.

create or replace function public.contracts_license_payments_inmutable()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.payment_ref is distinct from old.payment_ref
     or new.checkout_id is distinct from old.checkout_id
     or new.installation_id is distinct from old.installation_id
     or new.site_url is distinct from old.site_url
     or new.site_host is distinct from old.site_host
     or new.site_name is distinct from old.site_name
     or new.module is distinct from old.module
     or new.service_module is distinct from old.service_module
     or new.state is distinct from old.state
     or new.expires_at is distinct from old.expires_at
     or new.amount_usd is distinct from old.amount_usd
     or new.currency is distinct from old.currency
     or new.confirmed_at is distinct from old.confirmed_at
     or new.received_at is distinct from old.received_at then
    raise exception 'contracts_license_payments: un pago confirmado no se modifica (payment_ref %)', old.payment_ref
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

revoke all on function public.contracts_license_payments_inmutable() from public, anon, authenticated;

drop trigger if exists contracts_license_payments_inmutable on public.contracts_license_payments;
create trigger contracts_license_payments_inmutable
  before update on public.contracts_license_payments
  for each row execute function public.contracts_license_payments_inmutable();

commit;
