-- Manual WhatsApp payment review. Apply this migration to the development database before enabling admin verification.
alter table public.payments
  add column if not exists reviewed_at timestamptz,
  add column if not exists reviewed_by uuid references auth.users(id),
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
begin
  if not private.is_admin() then
    raise exception 'Akses administrator diperlukan.' using errcode = '42501';
  end if;
  if p_paid is null then
    raise exception 'Keputusan verifikasi wajib dipilih.' using errcode = '22023';
  end if;

  select p.booking_id, p.status
    into v_booking_id, v_payment_status
  from public.payments p
  where p.id = p_payment_id
  for update;

  if not found then
    raise exception 'Data pembayaran tidak ditemukan.' using errcode = 'P0002';
  end if;
  if v_payment_status <> 'pending'::public.payment_status then
    raise exception 'Pembayaran ini sudah pernah diproses.' using errcode = '55000';
  end if;

  update public.payments
  set status = case when p_paid then 'paid'::public.payment_status else 'failed'::public.payment_status end,
      paid_at = case when p_paid then pg_catalog.now() else null end,
      reviewed_at = pg_catalog.now(),
      reviewed_by = auth.uid(),
      review_note = nullif(pg_catalog.btrim(coalesce(p_note, '')), '')
  where id = p_payment_id;

  update public.bookings
  set status = case when p_paid then 'confirmed'::public.booking_status else 'cancelled'::public.booking_status end,
      payment_status = case when p_paid then 'paid'::public.payment_status else 'failed'::public.payment_status end,
      expires_at = null
  where id = v_booking_id
  returning status into v_booking_status;

  if p_paid then
    update private.schedule_seat_holds
    set expires_at = null
    where booking_id = v_booking_id;
  else
    delete from private.schedule_seat_holds where booking_id = v_booking_id;
  end if;

  return pg_catalog.jsonb_build_object(
    'booking_id', v_booking_id,
    'payment_status', case when p_paid then 'paid' else 'failed' end,
    'booking_status', v_booking_status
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
