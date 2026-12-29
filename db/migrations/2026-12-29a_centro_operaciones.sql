-- CENTRO DE OPERACIONES RIFEX 2027 (2026-12-29)
-- 1) Contador de descargas por producto, versión, día y canal. Sin identificación:
--    no se guarda IP, sitio, usuario ni agente; solo un número por combinación.
--    canal: 'web' (botón de la página) | 'actualizacion' (actualizador de WordPress).
-- 2) Bandeja de soporte: solicitudes sin cuenta pública (nombre + correo) y su historial
--    (notas internas, respuestas enviadas al cliente, cambios de estado y asignación).
-- Aplicar en rifex-dev. Idempotente. RLS activo y SIN policies: solo el service role accede.
-- Rollback: db/rollback/2026-12-29a_centro_operaciones_rollback.sql

-- 1) Descargas ------------------------------------------------------------------
create table if not exists public.download_counts (
  product    text not null check (product ~ '^[a-z0-9-]{3,48}$'),
  version    text not null check (version ~ '^\d+\.\d+\.\d+(-[A-Za-z0-9.]+)?$'),
  day        date not null,
  channel    text not null check (channel in ('web', 'actualizacion')),
  count      integer not null default 0 check (count >= 0),
  updated_at timestamptz not null default now(),
  primary key (product, version, day, channel)
);

alter table public.download_counts enable row level security;
revoke all on table public.download_counts from anon, authenticated;

-- Suma 1 de forma atómica (día en hora de Chile). Solo el service role puede ejecutarla.
create or replace function public.increment_download(p_product text, p_version text, p_channel text)
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.download_counts (product, version, day, channel, count, updated_at)
  values (p_product, p_version, (now() at time zone 'America/Santiago')::date, p_channel, 1, now())
  on conflict (product, version, day, channel)
  do update set count = public.download_counts.count + 1, updated_at = now();
$$;

revoke all on function public.increment_download(text, text, text) from public, anon, authenticated;
grant execute on function public.increment_download(text, text, text) to service_role;

-- 2) Soporte --------------------------------------------------------------------
create table if not exists public.support_tickets (
  id           uuid primary key default gen_random_uuid(),
  code         text not null unique check (code ~ '^S-[A-Z0-9]{6}$'),
  source       text not null check (source in ('soporte', 'contacto')),
  category     text not null check (category ~ '^[a-z-]{3,32}$'),
  name         text not null check (length(name) between 1 and 200),
  email        text not null check (length(email) between 3 and 254),
  subject      text not null check (length(subject) between 1 and 200),
  message      text not null check (length(message) between 1 and 4000),
  site_url     text check (site_url is null or length(site_url) <= 300),
  status       text not null default 'nuevo' check (status in ('nuevo', 'asignado', 'en_atencion', 'resuelto')),
  assigned_to  text check (assigned_to is null or length(assigned_to) <= 254),
  assigned_at  timestamptz,
  resolved_at  timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists support_tickets_status_idx on public.support_tickets (status, created_at desc);

create table if not exists public.support_ticket_events (
  id           bigint generated always as identity primary key,
  ticket_id    uuid not null references public.support_tickets (id) on delete restrict,
  kind         text not null check (kind in ('creado', 'asignacion', 'estado', 'nota', 'respuesta')),
  author       text not null check (length(author) between 1 and 254),
  body         text not null default '' check (length(body) <= 6000),
  email_status text check (email_status is null or email_status in ('enviado', 'fallido', 'desactivado')),
  created_at   timestamptz not null default now()
);

create index if not exists support_ticket_events_ticket_idx on public.support_ticket_events (ticket_id, created_at);

alter table public.support_tickets enable row level security;
alter table public.support_ticket_events enable row level security;
revoke all on table public.support_tickets from anon, authenticated;
revoke all on table public.support_ticket_events from anon, authenticated;

-- El historial no se borra ni se edita: solo se agregan eventos.
create or replace function public.support_ticket_events_inmutable()
returns trigger language plpgsql as $$
begin
  raise exception 'support_ticket_events es solo de agregado';
end;
$$;

drop trigger if exists support_ticket_events_no_update on public.support_ticket_events;
create trigger support_ticket_events_no_update
  before update or delete on public.support_ticket_events
  for each row execute function public.support_ticket_events_inmutable();
