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
