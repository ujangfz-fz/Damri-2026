do $$
declare
  v_definition text;
  v_old text := 'if p_sales_channel in (''agent'', ''admin'') and v_role not in (''agent''::public.app_role, ''admin''::public.app_role) then raise exception ''Akses petugas diperlukan untuk penjualan agen.'' using errcode = ''42501''; end if;';
  v_new text := 'if p_sales_channel = ''agent'' and v_role not in (''agent''::public.app_role, ''admin''::public.app_role) then raise exception ''Akses agen diperlukan.'' using errcode = ''42501''; end if;
  if p_sales_channel = ''admin'' and v_role <> ''admin''::public.app_role then raise exception ''Akses administrator diperlukan.'' using errcode = ''42501''; end if;';
begin
  select pg_get_functiondef('private.create_booking(uuid,jsonb,text,text)'::regprocedure) into v_definition;
  if position(v_old in v_definition) = 0 then
    raise exception 'Expected sales channel authorization clause not found';
  end if;
  execute replace(v_definition, v_old, v_new);
end $$;
