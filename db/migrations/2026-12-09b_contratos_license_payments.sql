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
