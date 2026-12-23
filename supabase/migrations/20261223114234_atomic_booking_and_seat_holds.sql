create table if not exists private.schedule_seat_holds (
  schedule_id uuid not null references public.schedules(id) on delete cascade,
  seat_number text not null,
  booking_id uuid not null references public.bookings(id) on delete cascade,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  constraint schedule_seat_holds_pk primary key (schedule_id, seat_number),
  constraint schedule_seat_holds_booking_seat_key unique (booking_id, seat_number),
  constraint schedule_seat_holds_seat_format check (seat_number ~ '^[1-9][0-9]*[A-D]$')
);
create index if not exists schedule_seat_holds_booking_idx on private.schedule_seat_holds(booking_id);
create index if not exists schedule_seat_holds_expiry_idx on private.schedule_seat_holds(expires_at) where expires_at is not null;
revoke all on private.schedule_seat_holds from public, anon, authenticated;
alter table public.passengers add column if not exists email text;

create or replace function public.get_schedule_reserved_seats(p_schedule_id uuid)
returns text[] language sql stable security definer set search_path = ''
as $$
  select coalesce(array_agg(h.seat_number order by h.seat_number), array[]::text[])
  from private.schedule_seat_holds h
  where h.schedule_id = p_schedule_id
    and (h.expires_at is null or h.expires_at > pg_catalog.now());
$$;
revoke all on function public.get_schedule_reserved_seats(uuid) from public;
grant execute on function public.get_schedule_reserved_seats(uuid) to anon, authenticated;

create or replace function public.create_booking(
  p_schedule_id uuid, p_passengers jsonb, p_payment_method text, p_sales_channel text default 'web'
)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_role public.app_role;
  v_active boolean;
  v_route_id uuid;
  v_bus_class text;
  v_capacity integer;
  v_departure_at timestamptz;
  v_fare numeric;
  v_count integer;
  v_booking_id uuid;
  v_booking_code text;
  v_expires_at timestamptz := pg_catalog.now() + interval '15 minutes';
  v_item jsonb;
  v_seat text;
  v_row integer;
  v_col integer;
  v_full_name text;
  v_total numeric;
begin
  if v_user_id is null then raise exception 'Silakan login terlebih dahulu.' using errcode = '28000'; end if;
  select p.role, p.active into v_role, v_active from public.profiles p where p.id = v_user_id;
  if not found or v_active is distinct from true then raise exception 'Akun tidak aktif atau profil tidak ditemukan.' using errcode = '42501'; end if;
  if p_sales_channel not in ('web', 'agent', 'admin') then raise exception 'Kanal penjualan tidak valid.' using errcode = '22023'; end if;
  if p_sales_channel = 'web' and v_role <> 'customer'::public.app_role then raise exception 'Kanal web hanya untuk akun pelanggan.' using errcode = '42501'; end if;
  if p_sales_channel in ('agent', 'admin') and v_role not in ('agent'::public.app_role, 'admin'::public.app_role) then raise exception 'Akses petugas diperlukan untuk penjualan agen.' using errcode = '42501'; end if;
  if p_payment_method is null or pg_catalog.length(pg_catalog.btrim(p_payment_method)) = 0 then raise exception 'Metode pembayaran wajib dipilih.' using errcode = '22023'; end if;
  if pg_catalog.jsonb_typeof(p_passengers) <> 'array' then raise exception 'Data penumpang tidak valid.' using errcode = '22023'; end if;
  v_count := pg_catalog.jsonb_array_length(p_passengers);
  if v_count < 1 or v_count > 6 then raise exception 'Jumlah penumpang harus 1 sampai 6 orang.' using errcode = '22023'; end if;

  select s.route_id, s.departure_at, b.bus_class, b.seat_capacity
    into v_route_id, v_departure_at, v_bus_class, v_capacity
  from public.schedules s
  join public.buses b on b.id = s.bus_id
  join public.routes r on r.id = s.route_id
  where s.id = p_schedule_id and s.status = 'open' and b.active and r.active
  for update of s;
  if not found then raise exception 'Jadwal tidak tersedia.' using errcode = 'P0002'; end if;
  if v_departure_at <= pg_catalog.now() then raise exception 'Jadwal keberangkatan sudah lewat.' using errcode = '22023'; end if;

  select f.amount into v_fare from public.fares f
  where f.route_id = v_route_id and f.bus_class = v_bus_class and f.active
    and f.valid_from <= (v_departure_at at time zone 'Asia/Jakarta')::date
    and (f.valid_until is null or f.valid_until >= (v_departure_at at time zone 'Asia/Jakarta')::date)
  order by f.valid_from desc, f.created_at desc limit 1;
  if v_fare is null or v_fare <= 0 then raise exception 'Tarif aktif untuk rute dan kelas bus ini belum tersedia.' using errcode = '22023'; end if;

  delete from private.schedule_seat_holds h
  where h.schedule_id = p_schedule_id and h.expires_at is not null and h.expires_at <= pg_catalog.now();
  update public.bookings b
  set status = 'expired'::public.booking_status, payment_status = 'failed'::public.payment_status
  where b.schedule_id = p_schedule_id and b.status = 'pending'::public.booking_status
    and b.expires_at is not null and b.expires_at <= pg_catalog.now();

  for v_item in select value from pg_catalog.jsonb_array_elements(p_passengers)
  loop
    v_seat := pg_catalog.upper(pg_catalog.btrim(v_item->>'seat'));
    v_full_name := pg_catalog.btrim(v_item->>'name');
    if v_seat is null or v_seat !~ '^[1-9][0-9]*[A-D]$' then raise exception 'Nomor kursi tidak valid.' using errcode = '22023'; end if;
    v_row := pg_catalog.regexp_replace(v_seat, '[A-D]$', '')::integer;
    v_col := pg_catalog.ascii(pg_catalog.right(v_seat, 1)) - pg_catalog.ascii('A') + 1;
    if ((v_row - 1) * 4 + v_col) > v_capacity then raise exception 'Nomor kursi % melebihi kapasitas bus.', v_seat using errcode = '22023'; end if;
    if v_full_name is null or pg_catalog.length(v_full_name) < 2 then raise exception 'Nama penumpang wajib diisi.' using errcode = '22023'; end if;
    if exists (select 1 from private.schedule_seat_holds h where h.schedule_id = p_schedule_id and h.seat_number = v_seat and (h.expires_at is null or h.expires_at > pg_catalog.now())) then
      raise exception 'Kursi % sudah dipesan. Silakan pilih kursi lain.', v_seat using errcode = '23505';
    end if;
  end loop;
  if (select count(distinct upper(btrim(x.value->>'seat'))) from pg_catalog.jsonb_array_elements(p_passengers) x) <> v_count then
    raise exception 'Nomor kursi tidak boleh duplikat.' using errcode = '22023';
  end if;

  v_total := v_fare * v_count;
  insert into public.bookings(schedule_id,user_id,sales_channel,agent_id,status,payment_status,total_amount,expires_at)
  values (p_schedule_id,v_user_id,p_sales_channel,case when p_sales_channel = 'agent' then v_user_id else null end,
    'pending'::public.booking_status,'pending'::public.payment_status,v_total,v_expires_at)
  returning id, booking_code into v_booking_id, v_booking_code;

  for v_item in select value from pg_catalog.jsonb_array_elements(p_passengers)
  loop
    v_seat := pg_catalog.upper(pg_catalog.btrim(v_item->>'seat'));
    insert into public.passengers(booking_id,full_name,identity_number,phone,email,seat_number,fare_amount)
    values (v_booking_id,pg_catalog.btrim(v_item->>'name'),nullif(pg_catalog.btrim(v_item->>'identity'), ''),
      nullif(pg_catalog.btrim(v_item->>'phone'), ''),nullif(pg_catalog.btrim(v_item->>'email'), ''),v_seat,v_fare);
    insert into private.schedule_seat_holds(schedule_id,seat_number,booking_id,expires_at)
    values (p_schedule_id,v_seat,v_booking_id,v_expires_at);
  end loop;
  insert into public.payments(booking_id,provider,amount,status)
  values (v_booking_id,pg_catalog.btrim(p_payment_method),v_total,'pending'::public.payment_status);
  return pg_catalog.jsonb_build_object('id',v_booking_id,'booking_code',v_booking_code,'status','pending',
    'payment_status','pending','total_amount',v_total,'expires_at',v_expires_at);
end;
$$;
revoke all on function public.create_booking(uuid,jsonb,text,text) from public, anon;
grant execute on function public.create_booking(uuid,jsonb,text,text) to authenticated;
