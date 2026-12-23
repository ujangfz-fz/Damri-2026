drop policy if exists "active routes visible" on public.routes;
create policy "active routes visible" on public.routes for select to anon, authenticated using (active);
drop policy if exists "active buses visible" on public.buses;
create policy "active buses visible" on public.buses for select to anon, authenticated using (active);
drop policy if exists "open schedules visible" on public.schedules;
create policy "open schedules visible" on public.schedules for select to anon, authenticated using (status = 'open');
drop policy if exists "active fares visible" on public.fares;
create policy "active fares visible" on public.fares for select to anon, authenticated using (active);
