alter table private.schedule_seat_holds enable row level security;
drop policy if exists "read active seat holds" on private.schedule_seat_holds;
create policy "read active seat holds" on private.schedule_seat_holds
for select to anon, authenticated
using (expires_at is null or expires_at > now());
grant usage on schema private to anon, authenticated;
grant select on private.schedule_seat_holds to anon, authenticated;

create or replace function public.get_schedule_reserved_seats(p_schedule_id uuid)
returns text[]
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(array_agg(h.seat_number order by h.seat_number), array[]::text[])
  from private.schedule_seat_holds h
  where h.schedule_id = p_schedule_id
    and (h.expires_at is null or h.expires_at > pg_catalog.now());
$$;
revoke all on function public.get_schedule_reserved_seats(uuid) from public;
grant execute on function public.get_schedule_reserved_seats(uuid) to anon, authenticated;
