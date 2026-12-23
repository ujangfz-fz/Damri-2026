alter function public.create_booking(uuid,jsonb,text,text) set schema private;
revoke all on function private.create_booking(uuid,jsonb,text,text) from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.create_booking(uuid,jsonb,text,text) to authenticated;

create or replace function public.create_booking(
  p_schedule_id uuid, p_passengers jsonb, p_payment_method text, p_sales_channel text default 'web'
)
returns jsonb
language sql
security invoker
set search_path = ''
as $$
  select private.create_booking(p_schedule_id,p_passengers,p_payment_method,p_sales_channel);
$$;
revoke all on function public.create_booking(uuid,jsonb,text,text) from public, anon;
grant execute on function public.create_booking(uuid,jsonb,text,text) to authenticated;
