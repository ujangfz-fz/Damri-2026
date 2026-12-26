-- Add an auditable manual payment review flow for WhatsApp-confirmed bookings.
alter table public.payments
  add column if not exists reviewed_at timestamptz,
  add column if not exists reviewed_by uuid references public.profiles(id) on delete set null,
  add column if not exists review_note text;

create or replace function private.admin_review_payment(
  p_payment_id uuid,
  p_paid boolean,
  p_note text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_booking_id uuid;
  v_payment_status public.payment_status;
  v_booking_status public.booking_status;
  v_expires_at timestamptz;
  v_payment_amount numeric;
  v_booking_total numeric;
  v_note text := nullif(pg_catalog.left(pg_catalog.btrim(coalesce(p_note, '')), 500), '');
begin
  if coalesce(private.is_admin(), false) is not true then
    raise exception 'Akses administrator diperlukan.' using errcode = '42501';
  end if;
  if p_payment_id is null or p_paid is null then
    raise exception 'Parameter verifikasi pembayaran tidak lengkap.' using errcode = '22023';
  end if;

  select p.booking_id, p.status, p.amount
    into v_booking_id, v_payment_status, v_payment_amount
  from public.payments p
  where p.id = p_payment_id
  for update;
  if not found then
    raise exception 'Data pembayaran tidak ditemukan.' using errcode = 'P0002';
  end if;

  select b.status, b.expires_at, b.total_amount
    into v_booking_status, v_expires_at, v_booking_total
  from public.bookings b
  where b.id = v_booking_id
  for update;
  if not found then
    raise exception 'Data booking tidak ditemukan.' using errcode = 'P0002';
  end if;

  if v_payment_status <> 'pending'::public.payment_status then
    raise exception 'Pembayaran sudah diproses dan tidak dapat diverifikasi ulang.' using errcode = '22023';
  end if;

  if p_paid then
    if v_booking_status <> 'pending'::public.booking_status
       or v_expires_at is null
       or v_expires_at <= pg_catalog.now() then
      raise exception 'Booking sudah kedaluwarsa atau tidak lagi menunggu konfirmasi.' using errcode = '22023';
    end if;
    if v_payment_amount <> v_booking_total then
      raise exception 'Jumlah pembayaran tidak sama dengan total booking.' using errcode = '22023';
    end if;

    update public.payments
    set status = 'paid'::public.payment_status,
        paid_at = pg_catalog.now(),
        reviewed_at = pg_catalog.now(),
        reviewed_by = auth.uid(),
        review_note = coalesce(v_note, 'Pembayaran diverifikasi manual oleh admin.')
    where id = p_payment_id;

    update public.bookings
    set status = 'confirmed'::public.booking_status,
        payment_status = 'paid'::public.payment_status,
        expires_at = null
    where id = v_booking_id;

    update private.schedule_seat_holds
    set expires_at = null
    where booking_id = v_booking_id;
  else
    update public.payments
    set status = 'failed'::public.payment_status,
        reviewed_at = pg_catalog.now(),
        reviewed_by = auth.uid(),
        review_note = coalesce(v_note, 'Pembayaran ditolak oleh admin.')
    where id = p_payment_id;

    update public.bookings
    set status = case
          when status = 'expired'::public.booking_status then status
          else 'cancelled'::public.booking_status
        end,
        payment_status = 'failed'::public.payment_status,
        expires_at = null
    where id = v_booking_id;

    delete from private.schedule_seat_holds
    where booking_id = v_booking_id;
  end if;

  return pg_catalog.jsonb_build_object(
    'payment_id', p_payment_id,
    'booking_id', v_booking_id,
    'payment_status', case when p_paid then 'paid' else 'failed' end,
    'booking_status', case when p_paid then 'confirmed' else case when v_booking_status = 'expired'::public.booking_status then 'expired' else 'cancelled' end end,
    'reviewed_at', pg_catalog.now(),
    'reviewed_by', auth.uid()
  );
end;
$function$;

create or replace function public.admin_review_payment(
  p_payment_id uuid,
  p_paid boolean,
  p_note text default null
)
returns jsonb
language sql
security invoker
set search_path = ''
as $function$
  select private.admin_review_payment(p_payment_id, p_paid, p_note);
$function$;

revoke all on function private.admin_review_payment(uuid, boolean, text) from public, anon;
grant execute on function private.admin_review_payment(uuid, boolean, text) to authenticated;
revoke all on function public.admin_review_payment(uuid, boolean, text) from public, anon;
grant execute on function public.admin_review_payment(uuid, boolean, text) to authenticated;
