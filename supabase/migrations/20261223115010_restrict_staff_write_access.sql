-- Master data may only be changed by administrators, never by sales agents.
drop policy if exists "staff insert routes" on public.routes;
drop policy if exists "staff update routes" on public.routes;
drop policy if exists "staff delete routes" on public.routes;
drop policy if exists "staff manage routes" on public.routes;
drop policy if exists "admin manage routes" on public.routes;
create policy "admin manage routes" on public.routes for all to authenticated
using ((select private.is_admin())) with check ((select private.is_admin()));

drop policy if exists "staff insert buses" on public.buses;
drop policy if exists "staff update buses" on public.buses;
drop policy if exists "staff delete buses" on public.buses;
drop policy if exists "staff manage buses" on public.buses;
drop policy if exists "admin manage buses" on public.buses;
create policy "admin manage buses" on public.buses for all to authenticated
using ((select private.is_admin())) with check ((select private.is_admin()));

drop policy if exists "staff insert schedules" on public.schedules;
drop policy if exists "staff update schedules" on public.schedules;
drop policy if exists "staff delete schedules" on public.schedules;
drop policy if exists "staff manage schedules" on public.schedules;
drop policy if exists "admin manage schedules" on public.schedules;
create policy "admin manage schedules" on public.schedules for all to authenticated
using ((select private.is_admin())) with check ((select private.is_admin()));

drop policy if exists "staff insert fares" on public.fares;
drop policy if exists "staff update fares" on public.fares;
drop policy if exists "staff delete fares" on public.fares;
drop policy if exists "staff manage fares" on public.fares;
drop policy if exists "admin manage fares" on public.fares;
create policy "admin manage fares" on public.fares for all to authenticated
using ((select private.is_admin())) with check ((select private.is_admin()));

drop policy if exists "active routes visible" on public.routes;
create policy "active routes visible" on public.routes for select to anon, authenticated using (active);
drop policy if exists "active buses visible" on public.buses;
create policy "active buses visible" on public.buses for select to anon, authenticated using (active);
drop policy if exists "open schedules visible" on public.schedules;
create policy "open schedules visible" on public.schedules for select to anon, authenticated using (status = 'open');
drop policy if exists "active fares visible" on public.fares;
create policy "active fares visible" on public.fares for select to anon, authenticated using (active);

drop policy if exists "profiles read self or staff" on public.profiles;
drop policy if exists "profiles read self or admin" on public.profiles;
create policy "profiles read self or admin" on public.profiles for select to authenticated
using (id = (select auth.uid()) or (select private.is_admin()));

drop policy if exists "customer create own booking" on public.bookings;
drop policy if exists "staff update bookings" on public.bookings;
drop policy if exists "admin update bookings" on public.bookings;
create policy "admin update bookings" on public.bookings for update to authenticated
using ((select private.is_admin())) with check ((select private.is_admin()));
drop policy if exists "booking owner or staff read" on public.bookings;
drop policy if exists "booking owner agent or admin read" on public.bookings;
create policy "booking owner agent or admin read" on public.bookings for select to authenticated
using (user_id = (select auth.uid()) or agent_id = (select auth.uid()) or (select private.is_admin()));

drop policy if exists "passengers owner or staff read" on public.passengers;
drop policy if exists "staff insert passengers" on public.passengers;
drop policy if exists "staff update passengers" on public.passengers;
drop policy if exists "staff delete passengers" on public.passengers;
drop policy if exists "staff manage passengers" on public.passengers;
drop policy if exists "admin manage passengers" on public.passengers;
create policy "admin manage passengers" on public.passengers for all to authenticated
using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "passengers owner agent or admin read" on public.passengers for select to authenticated
using (exists (select 1 from public.bookings b where b.id = booking_id and
  (b.user_id = (select auth.uid()) or b.agent_id = (select auth.uid()) or (select private.is_admin()))));

drop policy if exists "payments owner or staff read" on public.payments;
drop policy if exists "staff insert payments" on public.payments;
drop policy if exists "staff update payments" on public.payments;
drop policy if exists "staff delete payments" on public.payments;
drop policy if exists "staff manage payments" on public.payments;
drop policy if exists "admin manage payments" on public.payments;
create policy "admin manage payments" on public.payments for all to authenticated
using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "payments owner agent or admin read" on public.payments for select to authenticated
using (exists (select 1 from public.bookings b where b.id = booking_id and
  (b.user_id = (select auth.uid()) or b.agent_id = (select auth.uid()) or (select private.is_admin()))));
