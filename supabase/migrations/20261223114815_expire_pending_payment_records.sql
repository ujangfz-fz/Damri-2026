do $$
declare
  v_definition text;
  v_old text := 'and b.expires_at is not null and b.expires_at <= pg_catalog.now();';
  v_new text := 'and b.expires_at is not null and b.expires_at <= pg_catalog.now();
  update public.payments p
  set status = ''failed''::public.payment_status
  where p.status = ''pending''::public.payment_status
    and exists (
      select 1 from public.bookings b
      where b.id = p.booking_id
        and b.schedule_id = p_schedule_id
        and b.status = ''expired''::public.booking_status
        and b.expires_at is not null
        and b.expires_at <= pg_catalog.now()
    );';
begin
  select pg_get_functiondef('private.create_booking(uuid,jsonb,text,text)'::regprocedure) into v_definition;
  if position(v_old in v_definition) = 0 then
    raise exception 'Expected booking expiry clause not found';
  end if;
  execute replace(v_definition, v_old, v_new);
end $$;
