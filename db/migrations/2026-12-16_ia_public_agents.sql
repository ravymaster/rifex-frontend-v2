-- ENTRADA PÚBLICA /ia — visibilidad de agentes (Conversacional, Consultor).
-- La decide un administrador desde /admin/ia (POST /api/admin/ia/agentes, resolveAdmin).
-- /ia la lee en el servidor con el service role. Sin datos personales: solo
-- la clave del agente, si se muestra y quién lo cambió (id de admin o 'dev-door').
-- Aplicar en rifex-dev. Idempotente. RLS activo y SIN policies: solo el service role accede.

create table if not exists public.ia_public_agents (
  agent_key  text primary key check (agent_key in ('conversacional', 'consultor')),
  visible    boolean not null,
  updated_at timestamptz not null default now(),
  updated_by text not null default 'migration' check (length(updated_by) between 1 and 64)
);

alter table public.ia_public_agents enable row level security;
revoke all on table public.ia_public_agents from anon, authenticated;

-- Valores iniciales: Conversacional visible (ya validado en DEV); Consultor oculto
-- hasta que Notebook confirme su conexión y Rodrigo lo valide.
insert into public.ia_public_agents (agent_key, visible) values
  ('conversacional', true),
  ('consultor', false)
on conflict (agent_key) do nothing;
