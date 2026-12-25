alter function public.get_schedule_reserved_seats(uuid) set schema private;
alter function private.get_schedule_reserved_seats(uuid) security definer;
revoke all on private.schedule_seat_holds from anon, authenticated;
revoke all on function private.get_schedule_reserved_seats(uuid) from public;
grant usage on schema private to anon, authenticated;
grant execute on function private.get_schedule_reserved_seats(uuid) to anon, authenticated;

create or replace function public.get_schedule_reserved_seats(p_schedule_id uuid)
returns text[]
language sql
stable
security invoker
set search_path = ''
as $$
  select private.get_schedule_reserved_seats(p_schedule_id);
$$;
revoke all on function public.get_schedule_reserved_seats(uuid) from public;
grant execute on function public.get_schedule_reserved_seats(uuid) to anon, authenticated;
