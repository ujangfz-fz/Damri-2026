-- DAMRI-2026: fondasi database Supabase (PostgreSQL)
create extension if not exists pgcrypto;

create type public.app_role as enum ('admin','agent','customer');
create type public.booking_status as enum ('pending','confirmed','cancelled','expired');
create type public.payment_status as enum ('unpaid','pending','paid','failed','refunded');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text,
  role public.app_role not null default 'customer',
  agent_code text unique,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.routes (
  id uuid primary key default gen_random_uuid(),
  origin text not null,
  destination text not null,
  via text[] not null default '{}',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique(origin,destination),
  check (origin <> destination)
);
create table public.buses (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  operator_name text not null default 'DAMRI',
  bus_class text not null default 'Ekonomi',
  seat_capacity integer not null check(seat_capacity between 1 and 100),
  facilities text[] not null default '{}',
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table public.schedules (
  id uuid primary key default gen_random_uuid(),
  bus_id uuid not null references public.buses(id),
  route_id uuid not null references public.routes(id),
  departure_at timestamptz not null,
  arrival_at timestamptz,
  status text not null default 'open' check(status in ('open','closed','cancelled')),
  created_at timestamptz not null default now()
);
create table public.fares (
  id uuid primary key default gen_random_uuid(),
  route_id uuid not null references public.routes(id),
  bus_class text not null,
  amount numeric(14,2) not null check(amount >= 0),
  valid_from date not null default current_date,
  valid_until date,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  check(valid_until is null or valid_until >= valid_from)
);
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_code text not null unique default ('DMR-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,10))),
  schedule_id uuid not null references public.schedules(id),
  user_id uuid references auth.users(id),
  sales_channel text not null default 'web' check(sales_channel in ('web','agent','admin')),
  agent_id uuid references public.profiles(id),
  status public.booking_status not null default 'pending',
  payment_status public.payment_status not null default 'unpaid',
  total_amount numeric(14,2) not null default 0 check(total_amount >= 0),
  expires_at timestamptz,
  created_at timestamptz not null default now()
);
create table public.passengers (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  full_name text not null,
  identity_number text,
  phone text,
  seat_number text not null,
  fare_amount numeric(14,2) not null check(fare_amount >= 0),
  unique(booking_id,seat_number)
);
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id),
  provider text,
  provider_reference text unique,
  amount numeric(14,2) not null check(amount >= 0),
  status public.payment_status not null default 'pending',
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create index schedules_route_departure_idx on public.schedules(route_id,departure_at);
create index fares_route_validity_idx on public.fares(route_id,valid_from,valid_until) where active;
create index bookings_created_idx on public.bookings(created_at);
create index bookings_agent_idx on public.bookings(agent_id,created_at);

create or replace function public.current_app_role()
returns public.app_role language sql stable security definer set search_path=public
as $$ select role from public.profiles where id=auth.uid() and active=true $$;
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path=public
as $$ select coalesce(public.current_app_role()='admin',false) $$;
create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path=public
as $$ select coalesce(public.current_app_role() in ('admin','agent'),false) $$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path=public
as $$
begin
  insert into public.profiles(id,full_name,phone,role)
  values(new.id,coalesce(new.raw_user_meta_data->>'full_name',''),new.raw_user_meta_data->>'phone','customer')
  on conflict(id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.routes enable row level security;
alter table public.buses enable row level security;
alter table public.schedules enable row level security;
alter table public.fares enable row level security;
alter table public.bookings enable row level security;
alter table public.passengers enable row level security;
alter table public.payments enable row level security;

create policy "profiles read self or staff" on public.profiles for select to authenticated
using(id=auth.uid() or public.is_staff());
create policy "admin manage profiles" on public.profiles for all to authenticated
using(public.is_admin()) with check(public.is_admin());
create policy "active routes visible" on public.routes for select to anon,authenticated using(active or public.is_staff());
create policy "staff manage routes" on public.routes for all to authenticated using(public.is_staff()) with check(public.is_staff());
create policy "active buses visible" on public.buses for select to anon,authenticated using(active or public.is_staff());
create policy "staff manage buses" on public.buses for all to authenticated using(public.is_staff()) with check(public.is_staff());
create policy "open schedules visible" on public.schedules for select to anon,authenticated using(status='open' or public.is_staff());
create policy "staff manage schedules" on public.schedules for all to authenticated using(public.is_staff()) with check(public.is_staff());
create policy "active fares visible" on public.fares for select to anon,authenticated using(active or public.is_staff());
create policy "staff manage fares" on public.fares for all to authenticated using(public.is_staff()) with check(public.is_staff());
create policy "booking owner or staff read" on public.bookings for select to authenticated
using(user_id=auth.uid() or public.is_staff());
create policy "customer create own booking" on public.bookings for insert to authenticated
with check(user_id=auth.uid() and status='pending' and payment_status='unpaid');
create policy "staff update bookings" on public.bookings for update to authenticated
using(public.is_staff()) with check(public.is_staff());
create policy "passengers owner or staff read" on public.passengers for select to authenticated
using(exists(select 1 from public.bookings b where b.id=booking_id and (b.user_id=auth.uid() or public.is_staff())));
create policy "staff manage passengers" on public.passengers for all to authenticated
using(public.is_staff()) with check(public.is_staff());
create policy "payments owner or staff read" on public.payments for select to authenticated
using(exists(select 1 from public.bookings b where b.id=booking_id and (b.user_id=auth.uid() or public.is_staff())));
create policy "staff manage payments" on public.payments for all to authenticated
using(public.is_staff()) with check(public.is_staff());

-- Role awal selalu customer. Promosi admin dilakukan manual melalui SQL Editor
-- setelah akun admin dibuat; jangan pernah mengizinkan user mengubah role sendiri.
