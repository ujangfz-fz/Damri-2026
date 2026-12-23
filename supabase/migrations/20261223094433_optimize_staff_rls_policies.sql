drop policy if exists "admin manage profiles" on public.profiles;
create policy "admin insert profiles" on public.profiles for insert to authenticated with check((select private.is_admin()));
create policy "admin update profiles" on public.profiles for update to authenticated using((select private.is_admin())) with check((select private.is_admin()));
create policy "admin delete profiles" on public.profiles for delete to authenticated using((select private.is_admin()));

drop policy if exists "staff manage routes" on public.routes;
create policy "staff insert routes" on public.routes for insert to authenticated with check((select private.is_staff()));
create policy "staff update routes" on public.routes for update to authenticated using((select private.is_staff())) with check((select private.is_staff()));
create policy "staff delete routes" on public.routes for delete to authenticated using((select private.is_staff()));

drop policy if exists "staff manage buses" on public.buses;
create policy "staff insert buses" on public.buses for insert to authenticated with check((select private.is_staff()));
create policy "staff update buses" on public.buses for update to authenticated using((select private.is_staff())) with check((select private.is_staff()));
create policy "staff delete buses" on public.buses for delete to authenticated using((select private.is_staff()));

drop policy if exists "staff manage schedules" on public.schedules;
create policy "staff insert schedules" on public.schedules for insert to authenticated with check((select private.is_staff()));
create policy "staff update schedules" on public.schedules for update to authenticated using((select private.is_staff())) with check((select private.is_staff()));
create policy "staff delete schedules" on public.schedules for delete to authenticated using((select private.is_staff()));

drop policy if exists "staff manage fares" on public.fares;
create policy "staff insert fares" on public.fares for insert to authenticated with check((select private.is_staff()));
create policy "staff update fares" on public.fares for update to authenticated using((select private.is_staff())) with check((select private.is_staff()));
create policy "staff delete fares" on public.fares for delete to authenticated using((select private.is_staff()));

drop policy if exists "staff manage passengers" on public.passengers;
create policy "staff insert passengers" on public.passengers for insert to authenticated with check((select private.is_staff()));
create policy "staff update passengers" on public.passengers for update to authenticated using((select private.is_staff())) with check((select private.is_staff()));
create policy "staff delete passengers" on public.passengers for delete to authenticated using((select private.is_staff()));

drop policy if exists "staff manage payments" on public.payments;
create policy "staff insert payments" on public.payments for insert to authenticated with check((select private.is_staff()));
create policy "staff update payments" on public.payments for update to authenticated using((select private.is_staff())) with check((select private.is_staff())); 
create policy "staff delete payments" on public.payments for delete to authenticated using((select private.is_staff()));