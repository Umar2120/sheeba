drop function if exists public.create_program_booking(
  uuid, text, text, date, time, time, text, text, text, integer, numeric, date, text, text, jsonb
);

create function public.create_program_booking(
  p_customer_id uuid,
  p_program_name text,
  p_event_type text,
  p_event_date date,
  p_start_time time,
  p_end_time time,
  p_venue text,
  p_venue_address text,
  p_city text,
  p_guest_count integer,
  p_total_amount numeric,
  p_advance_payment numeric,
  p_payment_date date,
  p_payment_notes text,
  p_notes text,
  p_items jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  item record;
  master_item public.menu_items%rowtype;
  new_booking_id uuid;
begin
  if not public.is_admin() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;

  if p_customer_id is null
     or char_length(btrim(coalesce(p_program_name, ''))) not between 2 and 160
     or char_length(btrim(coalesce(p_event_type, ''))) not between 2 and 120
     or p_event_date is null
     or p_start_time is null
     or p_end_time is null
     or p_end_time <= p_start_time
     or char_length(btrim(coalesce(p_venue, ''))) not between 2 and 500
     or char_length(coalesce(p_venue_address, '')) > 1000
     or char_length(btrim(coalesce(p_city, ''))) > 120
     or p_guest_count is null or p_guest_count not between 1 and 50000
     or p_total_amount is null or p_total_amount < 0 or p_total_amount > 9999999999.99
     or round(p_total_amount, 2) <> p_total_amount
     or p_advance_payment is null or p_advance_payment < 0
     or p_advance_payment > p_total_amount
     or char_length(coalesce(p_payment_notes, '')) > 5000
     or char_length(coalesce(p_notes, '')) > 5000 then
    raise exception 'Invalid program booking details' using errcode = '22023';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' then
    raise exception 'Booking items must be an array' using errcode = '22023';
  end if;
  if jsonb_array_length(p_items) not between 1 and 100 then
    raise exception 'A program booking must contain between 1 and 100 menu items' using errcode = '22023';
  end if;

  if not exists (
    select 1
    from public.customers
    where id = p_customer_id and deleted_at is null
  ) then
    raise exception 'Customer not found' using errcode = '22023';
  end if;

  insert into public.bookings (
    customer_id, program_name, event_type, event_date, start_time, end_time,
    venue, venue_address, city, guest_count, subtotal, total, advance_payment,
    payment_date, payment_notes, notes
  )
  values (
    p_customer_id, btrim(p_program_name), btrim(p_event_type), p_event_date,
    p_start_time, p_end_time, btrim(p_venue), nullif(btrim(p_venue_address), ''),
    nullif(btrim(p_city), ''), p_guest_count, p_total_amount, p_total_amount,
    p_advance_payment, p_payment_date, nullif(btrim(p_payment_notes), ''),
    nullif(btrim(p_notes), '')
  )
  returning id into new_booking_id;

  if exists (
    select entry.menu_item_id
    from jsonb_to_recordset(p_items) as entry(menu_item_id uuid, item_name text)
    where entry.menu_item_id is not null
    group by entry.menu_item_id
    having count(*) > 1
  ) then
    raise exception 'A master menu item cannot be selected more than once' using errcode = '22023';
  end if;

  for item in
    select *
    from jsonb_to_recordset(p_items) as entry(menu_item_id uuid, item_name text)
  loop
    if item.menu_item_id is not null then
      select * into master_item
      from public.menu_items
      where id = item.menu_item_id
        and is_active
        and is_available
        and deleted_at is null
      for share;

      if not found then
        raise exception 'A selected master menu item is unavailable' using errcode = '22023';
      end if;

      insert into public.booking_items (
        booking_id, menu_item_id, item_name_snapshot, quantity, unit, unit_price_snapshot
      )
      values (
        new_booking_id, master_item.id, master_item.name, 1, 'item', 0
      );
    else
      if char_length(btrim(coalesce(item.item_name, ''))) not between 2 and 160 then
        raise exception 'Custom menu items require a valid name' using errcode = '22023';
      end if;

      insert into public.booking_items (
        booking_id, item_name_snapshot, quantity, unit, unit_price_snapshot
      )
      values (
        new_booking_id, btrim(item.item_name), 1, 'item', 0
      );
    end if;
  end loop;

  return new_booking_id;
end;
$$;

revoke all on function public.create_program_booking(
  uuid, text, text, date, time, time, text, text, text, integer, numeric, numeric, date, text, text, jsonb
) from public;
grant execute on function public.create_program_booking(
  uuid, text, text, date, time, time, text, text, text, integer, numeric, numeric, date, text, text, jsonb
) to authenticated;

create or replace function public.save_booking_menu(
  p_booking_id uuid,
  p_items jsonb
)
returns numeric
language plpgsql
security definer
set search_path = ''
as $$
declare
  item record;
  existing_item public.booking_items%rowtype;
  master_item public.menu_items%rowtype;
  retained_ids uuid[] := array[]::uuid[];
  next_item_id uuid;
  current_total numeric(12, 2);
begin
  if not public.is_admin() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;

  if p_booking_id is null or p_items is null or jsonb_typeof(p_items) <> 'array' then
    raise exception 'Invalid event menu details' using errcode = '22023';
  end if;
  if jsonb_array_length(p_items) > 100 then
    raise exception 'An event menu cannot contain more than 100 items' using errcode = '22023';
  end if;

  select total into current_total
  from public.bookings
  where id = p_booking_id and deleted_at is null
  for update;

  if not found then
    raise exception 'Booking not found' using errcode = '22023';
  end if;

  for item in
    select *
    from jsonb_to_recordset(p_items) as entry(
      booking_item_id uuid,
      menu_item_id uuid,
      item_name text,
      quantity numeric,
      unit text,
      unit_price numeric,
      preparation_instructions text,
      kitchen_notes text
    )
  loop
    if item.quantity is null or item.quantity <= 0 or item.quantity > 100000
       or char_length(coalesce(item.preparation_instructions, '')) > 2000
       or char_length(coalesce(item.kitchen_notes, '')) > 2000 then
      raise exception 'Invalid event menu item details' using errcode = '22023';
    end if;

    if item.booking_item_id is not null then
      select * into existing_item
      from public.booking_items
      where id = item.booking_item_id and booking_id = p_booking_id
      for update;

      if not found then
        raise exception 'Event menu item does not belong to this booking' using errcode = '22023';
      end if;
      if char_length(btrim(coalesce(item.item_name, ''))) not between 2 and 160 then
        raise exception 'Invalid event menu item name' using errcode = '22023';
      end if;

      update public.booking_items
      set item_name_snapshot = btrim(item.item_name),
          quantity = 1,
          unit = 'item',
          preparation_instructions = nullif(btrim(item.preparation_instructions), ''),
          kitchen_notes = nullif(btrim(item.kitchen_notes), '')
      where id = item.booking_item_id;
      retained_ids := array_append(retained_ids, item.booking_item_id);
    elsif item.menu_item_id is not null then
      select * into master_item
      from public.menu_items
      where id = item.menu_item_id
        and is_active
        and is_available
        and deleted_at is null
      for share;

      if not found then
        raise exception 'A selected master menu item is unavailable' using errcode = '22023';
      end if;

      insert into public.booking_items (
        booking_id, menu_item_id, item_name_snapshot, quantity, unit,
        unit_price_snapshot, preparation_instructions, kitchen_notes
      )
      values (
        p_booking_id, master_item.id,
        coalesce(nullif(btrim(item.item_name), ''), master_item.name),
        1, 'item', 0, nullif(btrim(item.preparation_instructions), ''),
        nullif(btrim(item.kitchen_notes), '')
      )
      returning id into next_item_id;
      retained_ids := array_append(retained_ids, next_item_id);
    else
      if char_length(btrim(coalesce(item.item_name, ''))) not between 2 and 160 then
        raise exception 'Custom menu items require a valid name' using errcode = '22023';
      end if;

      insert into public.booking_items (
        booking_id, item_name_snapshot, quantity, unit, unit_price_snapshot,
        preparation_instructions, kitchen_notes
      )
      values (
        p_booking_id, btrim(item.item_name), 1, 'item', 0,
        nullif(btrim(item.preparation_instructions), ''),
        nullif(btrim(item.kitchen_notes), '')
      )
      returning id into next_item_id;
      retained_ids := array_append(retained_ids, next_item_id);
    end if;
  end loop;

  delete from public.booking_items
  where booking_id = p_booking_id
    and not (id = any(retained_ids));

  return current_total;
end;
$$;

revoke all on function public.save_booking_menu(uuid, jsonb) from public;
grant execute on function public.save_booking_menu(uuid, jsonb) to authenticated;
