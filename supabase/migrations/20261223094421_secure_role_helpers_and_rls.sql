create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

drop policy if exists "profiles read self or staff" on public.profiles;
drop policy if exists "admin manage profiles" on public.profiles;
drop policy if exists "active routes visible" on public.routes;
drop policy if exists "active buses visible" on public.buses;
drop policy if exists "open schedules visible" on public.schedules;
drop policy if exists "active fares visible" on public.fares;
drop policy if exists "staff manage routes" on public.routes;
drop policy if exists "staff manage buses" on public.buses;
drop policy if exists "staff manage schedules" on public.schedules;
drop policy if exists "staff manage fares" on public.fares;
drop policy if exists "booking owner or staff read" on public.bookings;
drop policy if exists "staff update bookings" on public.bookings;
drop policy if exists "passengers owner or staff read" on public.passengers;
drop policy if exists "staff manage passengers" on public.passengers;
drop policy if exists "payments owner or staff read" on public.payments;
drop policy if exists "staff manage payments" on public.payments;

drop function if exists public.is_staff();
drop function if exists public.is_admin();
drop function if exists public.current_app_role();

create or replace function private.current_app_role()
returns public.app_role language sql stable security definer set search_path=''
as $$ select p.role from public.profiles p where p.id=(select auth.uid()) and p.active=true $$;
create or replace function private.is_admin()
returns boolean language sql stable security definer set search_path=''
as $$ select coalesce(private.current_app_role()='admin'::public.app_role,false) $$;
create or replace function private.is_staff()
returns boolean language sql stable security definer set search_path=''
as $$ select coalesce(private.current_app_role() in ('admin'::public.app_role,'agent'::public.app_role),false) $$;

revoke all on function private.current_app_role() from public,anon;
revoke all on function private.is_admin() from public,anon;
revoke all on function private.is_staff() from public,anon;
grant execute on function private.current_app_role() to authenticated;
grant execute on function private.is_admin() to authenticated;
grant execute on function private.is_staff() to authenticated;

create policy "profiles read self or staff" on public.profiles for select to authenticated using(id=(select auth.uid()) or (select private.is_staff()));
create policy "admin manage profiles" on public.profiles for all to authenticated using((select private.is_admin())) with check((select private.is_admin()));
create policy "active routes visible" on public.routes for select to anon,authenticated using(active or (select private.is_staff()));
create policy "active buses visible" on public.buses for select to anon,authenticated using(active or (select private.is_staff()));
create policy "open schedules visible" on public.schedules for select to anon,authenticated using(status='open' or (select private.is_staff()));
create policy "active fares visible" on public.fares for select to anon,authenticated using(active or (select private.is_staff()));
create policy "staff manage routes" on public.routes for all to authenticated using((select private.is_staff())) with check((select private.is_staff()));
create policy "staff manage buses" on public.buses for all to authenticated using((select private.is_staff())) with check((select private.is_staff()));
create policy "staff manage schedules" on public.schedules for all to authenticated using((select private.is_staff())) with check((select private.is_staff()));
create policy "staff manage fares" on public.fares for all to authenticated using((select private.is_staff())) with check((select private.is_staff()));
create policy "booking owner or staff read" on public.bookings for select to authenticated using(user_id=(select auth.uid()) or (select private.is_staff()));
create policy "staff update bookings" on public.bookings for update to authenticated using((select private.is_staff())) with check((select private.is_staff()));
create policy "passengers owner or staff read" on public.passengers for select to authenticated using(exists(select 1 from public.bookings b where b.id=booking_id and (b.user_id=(select auth.uid()) or (select private.is_staff()))));
create policy "staff manage passengers" on public.passengers for all to authenticated using((select private.is_staff())) with check((select private.is_staff()));
create policy "payments owner or staff read" on public.payments for select to authenticated using(exists(select 1 from public.bookings b where b.id=booking_id and (b.user_id=(select auth.uid()) or (select private.is_staff()))));
create policy "staff manage payments" on public.payments for all to authenticated using((select private.is_staff())) with check((select private.is_staff()));