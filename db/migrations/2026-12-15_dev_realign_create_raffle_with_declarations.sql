-- DEV REALIGN (2026-12-15, sincronización PROD → DEV)
-- La auditoría de esquema PROD↔DEV encontró que rifex-dev seguía con la
-- versión regresiva de create_raffle_with_declarations (sin
-- requires_transfer_procedures / transfer_expenses_owner / transfer_conditions
-- y sin search_path fijo), defecto ya documentado en
-- 2026-09-07_raffle_slug_features.sql. PROD tiene la versión correcta.
-- Este archivo reaplica, sin cambios, el bloque de la función de esa
-- migración. Idempotente y no destructivo (create or replace; sin datos).
-- Solo para DEV: en PROD es un no-op (misma definición) y no se ejecuta.
-- Reversa: db/rollback/2026-12-15_dev_realign_create_raffle_with_declarations_rollback.sql

create or replace function public.create_raffle_with_declarations(
  p_raffle jsonb,
  p_user_id uuid,
  p_declaration_types text[],
  p_policy_version text default 'v1.0'
) returns public.raffles
language plpgsql
as $$
declare
  v_raffle public.raffles;
  v_type text;
begin
  insert into public.raffles (
    title, price_cents, total_numbers, description, plan, theme,
    prize_type, prize_amount_cents, payout_method, delivery_method,
    prize_photos, start_date, end_date, status, creator_email, creator_id,
    extension_limit, draw_at, sales_end_at, timezone,
    requires_transfer_procedures, transfer_expenses_owner, transfer_conditions,
    slug, features
  )
  select
    p_raffle->>'title',
    (p_raffle->>'price_cents')::int,
    (p_raffle->>'total_numbers')::int,
    p_raffle->>'description',
    p_raffle->>'plan',
    p_raffle->>'theme',
    p_raffle->>'prize_type',
    nullif(p_raffle->>'prize_amount_cents','')::int,
    p_raffle->>'payout_method',
    p_raffle->>'delivery_method',
    (
      select array_agg(x) from jsonb_array_elements_text(
        case when jsonb_typeof(p_raffle->'prize_photos') = 'array' then p_raffle->'prize_photos' else '[]'::jsonb end
      ) x
    ),
    nullif(p_raffle->>'start_date','')::date,
    nullif(p_raffle->>'end_date','')::date,
    p_raffle->>'status',
    p_raffle->>'creator_email',
    p_user_id,
    coalesce((p_raffle->>'extension_limit')::int, 0),
    nullif(p_raffle->>'draw_at','')::timestamptz,
    nullif(p_raffle->>'sales_end_at','')::timestamptz,
    nullif(p_raffle->>'timezone',''),
    coalesce((p_raffle->>'requires_transfer_procedures')::boolean, false),
    p_raffle->>'transfer_expenses_owner',
    p_raffle->>'transfer_conditions',
    p_raffle->>'slug',
    case when jsonb_typeof(p_raffle->'features') = 'array' then p_raffle->'features' else '[]'::jsonb end
  returning * into v_raffle;

  if p_declaration_types is null or array_length(p_declaration_types, 1) is null then
    raise exception 'missing_declarations';
  end if;

  foreach v_type in array p_declaration_types loop
    insert into public.legal_declarations (user_id, entity_type, entity_id, declaration_type, policy_version)
    values (p_user_id, 'raffle', v_raffle.id, v_type, p_policy_version);
  end loop;

  return v_raffle;
end;
$$;

-- 2026-08-26c_event6_fase2_hardening_rifas_search_path_and_revoke.sql ya
-- fijó search_path=public y revocó EXECUTE de public/anon/authenticated
-- sobre esta función — create or replace NO restaura esos GRANT/REVOKE
-- (Postgres los conserva), pero se reafirman igual por transparencia y
-- para que esta migración sea autocontenida si algún día se re-ejecuta
-- sobre una base sin ese historial.
alter function public.create_raffle_with_declarations(jsonb, uuid, text[], text) set search_path = public;
revoke execute on function public.create_raffle_with_declarations(jsonb, uuid, text[], text) from public, anon, authenticated;
