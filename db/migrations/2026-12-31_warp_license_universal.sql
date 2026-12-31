-- WARP LICENSE UNIVERSAL (2026-12-31) — receptor de avisos con catálogo dinámico.
-- Aplicar primero en rifex-dev; en PROD solo con GO de Rodrigo. Idempotente. NO borra ni modifica filas existentes.
-- 1. contracts_license_payments acepta cualquier id de producto del catálogo (antes solo [a-z]{3,24}) y guarda su nombre.
-- 2. contracts_license_revocations: avisos license.revoked (un evento = una fila, clave event_ref).
-- 3. license_catalog_audit: quién cambió qué en el catálogo desde el Centro de Operaciones.
-- RLS activo y SIN policies: solo el service role accede.

alter table public.contracts_license_payments drop constraint if exists contracts_license_payments_module_check;
alter table public.contracts_license_payments add constraint contracts_license_payments_module_check
  check (module ~ '^[a-z0-9][a-z0-9-]{2,39}$');
alter table public.contracts_license_payments drop constraint if exists contracts_license_payments_service_module_check;
alter table public.contracts_license_payments add constraint contracts_license_payments_service_module_check
  check (service_module ~ '^[a-z0-9][a-z0-9-]{2,39}$');
alter table public.contracts_license_payments add column if not exists product_name text not null default ''
  check (length(product_name) <= 120);

create table if not exists public.contracts_license_revocations (
  event_ref        text primary key check (event_ref ~ '^[A-Za-z0-9][A-Za-z0-9_:.-]{3,99}$'),
  reason           text not null check (length(reason) between 1 and 200),
  installation_id  text not null check (installation_id ~ '^inst_[A-Za-z0-9]{4,64}$'),
  site_url         text not null check (site_url ~ '^https://[^/]+$' and length(site_url) <= 300),
  site_host        text not null check (length(site_host) between 1 and 255),
  module           text not null check (module ~ '^[a-z0-9][a-z0-9-]{2,39}$'),
  service_module   text not null check (service_module ~ '^[a-z0-9][a-z0-9-]{2,39}$'),
  state            text not null check (state in ('revoked','expired','active','trial','none')),
  expires_at       timestamptz,
  payment_ref      text check (payment_ref is null or payment_ref ~ '^paypal:[A-Za-z0-9-]{4,64}$'),
  revoked_at       timestamptz not null,
  received_at      timestamptz not null default now(),
  last_received_at timestamptz not null default now(),
  deliveries       integer not null default 1 check (deliveries >= 1)
);
create index if not exists contracts_license_revocations_site_idx on public.contracts_license_revocations (site_host, module);
create index if not exists contracts_license_revocations_payment_idx on public.contracts_license_revocations (payment_ref);
alter table public.contracts_license_revocations enable row level security;
revoke all on public.contracts_license_revocations from anon, authenticated;

create table if not exists public.license_catalog_audit (
  id          bigserial primary key,
  at          timestamptz not null default now(),
  actor       text not null check (length(actor) between 1 and 200),
  action      text not null check (action in ('create','update','enable','disable','revoke')),
  product_id  text check (product_id is null or product_id ~ '^[a-z0-9][a-z0-9-]{2,39}$'),
  detail      jsonb not null default '{}'::jsonb,
  result      text not null check (length(result) between 1 and 60)
);
create index if not exists license_catalog_audit_at_idx on public.license_catalog_audit (at desc);
alter table public.license_catalog_audit enable row level security;
revoke all on public.license_catalog_audit from anon, authenticated;
