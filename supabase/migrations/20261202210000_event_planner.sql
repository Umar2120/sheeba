alter table public.customers
  add column whatsapp_phone text
    check (whatsapp_phone is null or whatsapp_phone ~ '^[+0-9() .-]{7,24}$');

alter table public.bookings
  add column program_name text
    check (program_name is null or char_length(btrim(program_name)) between 2 and 160),
  add column event_type text
    check (event_type is null or char_length(btrim(event_type)) between 2 and 120),
  add column start_time time,
  add column end_time time,
  add column venue_address text
    check (venue_address is null or char_length(venue_address) <= 1000),
  add column city text
    check (city is null or char_length(btrim(city)) <= 120),
  add column payment_date date,
  add column payment_notes text
    check (payment_notes is null or char_length(payment_notes) <= 5000),
  add column payment_status text generated always as (
    case
      when total > 0 and advance_payment >= total then 'paid'
      when advance_payment > 0 then 'partial'
      else 'unpaid'
    end
  ) stored,
  add constraint bookings_event_time_check check (
    (start_time is null and end_time is null)
    or (start_time is not null and end_time is not null and end_time > start_time)
  );

alter table public.bookings
  drop constraint bookings_status_check;

update public.bookings
set status = 'pending'
where status = 'tentative';

alter table public.bookings
  add constraint bookings_status_check
    check (status in ('enquiry', 'pending', 'confirmed', 'in_preparation', 'completed', 'cancelled'));

create index bookings_planner_date_idx
  on public.bookings (event_date, start_time, status)
  where deleted_at is null;
create index bookings_venue_date_idx
  on public.bookings (lower(btrim(venue)), event_date, start_time)
  where deleted_at is null;

alter table public.booking_items
  add column preparation_instructions text
    check (preparation_instructions is null or char_length(preparation_instructions) <= 2000),
  add column kitchen_notes text
    check (kitchen_notes is null or char_length(kitchen_notes) <= 2000);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references public.admin_profiles (user_id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 2 and 200),
  description text check (description is null or char_length(description) <= 5000),
  due_date date not null,
  due_time time,
  priority text not null default 'medium'
    check (priority in ('low', 'medium', 'high')),
  status text not null default 'pending'
    check (status in ('pending', 'in_progress', 'completed')),
  booking_id uuid references public.bookings (id) on delete set null,
  visibility text not null default 'private'
    check (visibility in ('private', 'shared')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index tasks_due_date_idx on public.tasks (due_date, due_time, status);
create index tasks_owner_due_date_idx on public.tasks (created_by, due_date);
create index tasks_booking_idx on public.tasks (booking_id) where booking_id is not null;

create trigger tasks_set_updated_at before update on public.tasks
  for each row execute function public.set_updated_at();

create trigger booking_items_activity after insert or update or delete
  on public.booking_items for each row execute function public.log_admin_activity();
create trigger tasks_activity after insert or update or delete
  on public.tasks for each row execute function public.log_admin_activity();

alter table public.tasks enable row level security;
grant select, insert, update, delete on public.tasks to authenticated;

create policy "Admins can view shared tasks or their private tasks"
  on public.tasks for select to authenticated
  using (
    (select public.is_admin())
    and (visibility = 'shared' or created_by = (select auth.uid()))
  );
create policy "Admins create their own tasks"
  on public.tasks for insert to authenticated
  with check (
    (select public.is_admin())
    and created_by = (select auth.uid())
  );
create policy "Admins update shared tasks or their own tasks"
  on public.tasks for update to authenticated
  using (
    (select public.is_admin())
    and (visibility = 'shared' or created_by = (select auth.uid()))
  )
  with check (
    (select public.is_admin())
    and (visibility = 'shared' or created_by = (select auth.uid()))
  );
create policy "Admins delete shared tasks or their own tasks"
  on public.tasks for delete to authenticated
  using (
    (select public.is_admin())
    and (visibility = 'shared' or created_by = (select auth.uid()))
  );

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
  new_total numeric(12, 2);
  current_advance numeric(12, 2);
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

  select advance_payment into current_advance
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
      if char_length(btrim(coalesce(item.item_name, ''))) not between 2 and 160
         or char_length(btrim(coalesce(item.unit, ''))) not between 1 and 32 then
        raise exception 'Invalid event menu item name or unit' using errcode = '22023';
      end if;

      update public.booking_items
      set item_name_snapshot = btrim(item.item_name),
          quantity = item.quantity,
          unit = btrim(item.unit),
          preparation_instructions = nullif(btrim(item.preparation_instructions), ''),
          kitchen_notes = nullif(btrim(item.kitchen_notes), '')
      where id = item.booking_item_id;
      retained_ids := array_append(retained_ids, item.booking_item_id);
    elsif item.menu_item_id is not null then
      if (item.item_name is not null and
          char_length(btrim(item.item_name)) not between 2 and 160)
         or (item.unit is not null and
          char_length(btrim(item.unit)) not between 1 and 32) then
        raise exception 'Invalid event menu item name or unit' using errcode = '22023';
      end if;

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
        item.quantity,
        coalesce(nullif(btrim(item.unit), ''), master_item.unit),
        master_item.price, nullif(btrim(item.preparation_instructions), ''),
        nullif(btrim(item.kitchen_notes), '')
      )
      returning id into next_item_id;
      retained_ids := array_append(retained_ids, next_item_id);
    else
      if char_length(btrim(coalesce(item.item_name, ''))) not between 2 and 160
         or char_length(btrim(coalesce(item.unit, ''))) not between 1 and 32
         or item.unit_price is null
         or item.unit_price < 0
         or item.unit_price > 9999999999.99 then
        raise exception 'Invalid custom menu item details' using errcode = '22023';
      end if;

      insert into public.booking_items (
        booking_id, item_name_snapshot, quantity, unit, unit_price_snapshot,
        preparation_instructions, kitchen_notes
      )
      values (
        p_booking_id, btrim(item.item_name), item.quantity, btrim(item.unit),
        item.unit_price, nullif(btrim(item.preparation_instructions), ''),
        nullif(btrim(item.kitchen_notes), '')
      )
      returning id into next_item_id;
      retained_ids := array_append(retained_ids, next_item_id);
    end if;
  end loop;

  delete from public.booking_items
  where booking_id = p_booking_id
    and not (id = any(retained_ids));

  select coalesce(round(sum(line_total), 2), 0)
  into new_total
  from public.booking_items
  where booking_id = p_booking_id;

  if current_advance > new_total then
    raise exception 'New menu total is below the recorded advance payment' using errcode = '22023';
  end if;

  update public.bookings
  set subtotal = new_total,
      total = new_total
  where id = p_booking_id;

  return new_total;
end;
$$;

revoke all on function public.save_booking_menu(uuid, jsonb) from public;
grant execute on function public.save_booking_menu(uuid, jsonb) to authenticated;

insert into public.menu_categories (name, slug, position)
values
  ('Biryani & Rice', 'biryani-rice', 5),
  ('Beverages', 'beverages', 6),
  ('Special Items', 'special-items', 7)
on conflict (slug) where deleted_at is null do nothing;
