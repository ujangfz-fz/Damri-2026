-- The helper is safe for anonymous catalog filtering: auth.uid() is null for anon.
grant execute on function private.is_admin() to anon;

-- Combine catalog visibility into one SELECT policy, while keeping writes admin-only.
drop policy if exists "admin manage routes" on public.routes;
drop policy if exists "active routes visible" on public.routes;
create policy "active routes visible" on public.routes for select to anon, authenticated
using (active or (select private.is_admin()));
create policy "admin insert routes" on public.routes for insert to authenticated
with check ((select private.is_admin()));
create policy "admin update routes" on public.routes for update to authenticated
using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin delete routes" on public.routes for delete to authenticated
using ((select private.is_admin()));

drop policy if exists "admin manage buses" on public.buses;
drop policy if exists "active buses visible" on public.buses;
create policy "active buses visible" on public.buses for select to anon, authenticated
using (active or (select private.is_admin()));
create policy "admin insert buses" on public.buses for insert to authenticated
with check ((select private.is_admin()));
create policy "admin update buses" on public.buses for update to authenticated
using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin delete buses" on public.buses for delete to authenticated
using ((select private.is_admin()));

drop policy if exists "admin manage schedules" on public.schedules;
drop policy if exists "open schedules visible" on public.schedules;
create policy "open schedules visible" on public.schedules for select to anon, authenticated
using (status = 'open' or (select private.is_admin()));
create policy "admin insert schedules" on public.schedules for insert to authenticated
with check ((select private.is_admin()));
create policy "admin update schedules" on public.schedules for update to authenticated
using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin delete schedules" on public.schedules for delete to authenticated
using ((select private.is_admin()));

drop policy if exists "admin manage fares" on public.fares;
drop policy if exists "active fares visible" on public.fares;
create policy "active fares visible" on public.fares for select to anon, authenticated
using (active or (select private.is_admin()));
create policy "admin insert fares" on public.fares for insert to authenticated
with check ((select private.is_admin()));
create policy "admin update fares" on public.fares for update to authenticated
using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin delete fares" on public.fares for delete to authenticated
using ((select private.is_admin()));

drop policy if exists "admin manage passengers" on public.passengers;
create policy "admin insert passengers" on public.passengers for insert to authenticated
with check ((select private.is_admin()));
create policy "admin update passengers" on public.passengers for update to authenticated
using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin delete passengers" on public.passengers for delete to authenticated
using ((select private.is_admin()));

drop policy if exists "admin manage payments" on public.payments;
create policy "admin insert payments" on public.payments for insert to authenticated
with check ((select private.is_admin()));
create policy "admin update payments" on public.payments for update to authenticated
using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin delete payments" on public.payments for delete to authenticated
using ((select private.is_admin()));

create index if not exists bookings_schedule_created_idx on public.bookings(schedule_id, created_at desc);
create index if not exists bookings_user_created_idx on public.bookings(user_id, created_at desc) where user_id is not null;
create index if not exists payments_booking_created_idx on public.payments(booking_id, created_at desc);
create index if not exists schedules_bus_idx on public.schedules(bus_id);
