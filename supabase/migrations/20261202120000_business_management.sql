create extension if not exists pgcrypto with schema extensions;

create table public.admin_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (char_length(btrim(full_name)) between 2 and 120),
  role text not null default 'admin' check (role in ('admin')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.menu_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 100),
  slug text not null check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  description text,
  position integer not null default 0,
  is_active boolean not null default true,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index menu_categories_slug_active_key
  on public.menu_categories (slug)
  where deleted_at is null;
create unique index menu_categories_name_active_key
  on public.menu_categories (lower(btrim(name)))
  where deleted_at is null;
create index menu_categories_order_idx
  on public.menu_categories (position, name)
  where is_active and deleted_at is null;

create table public.menu_items (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.menu_categories (id) on delete set null,
  name text not null check (char_length(btrim(name)) between 2 and 160),
  description text not null default '' check (char_length(description) <= 2000),
  price numeric(12, 2) not null check (price >= 0),
  quantity numeric(10, 3) not null default 1 check (quantity > 0),
  unit text not null check (char_length(btrim(unit)) between 1 and 32),
  image_path text,
  position integer not null default 0,
  is_active boolean not null default true,
  is_available boolean not null default true,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (image_path is null or char_length(image_path) <= 500)
);

create index menu_items_category_order_idx
  on public.menu_items (category_id, position, name)
  where deleted_at is null;
create index menu_items_public_listing_idx
  on public.menu_items (category_id, position)
  where is_active and is_available and deleted_at is null;
create index menu_items_search_idx
  on public.menu_items using gin (
    to_tsvector('simple', name || ' ' || coalesce(description, ''))
  );

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 160),
  phone text not null check (phone ~ '^[+0-9() .-]{7,24}$'),
  email text check (
    email is null or (
      char_length(email) <= 254
      and email ~* '^[A-Z0-9.!#$%&''*+/=?^_`{|}~-]+@[A-Z0-9.-]+\.[A-Z]{2,}$'
    )
  ),
  address text check (address is null or char_length(address) <= 1000),
  notes text check (notes is null or char_length(notes) <= 5000),
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index customers_phone_active_key
  on public.customers (regexp_replace(phone, '[^0-9]', '', 'g'))
  where deleted_at is null;
create unique index customers_email_active_key
  on public.customers (lower(btrim(email)))
  where email is not null and deleted_at is null;
create index customers_name_search_idx
  on public.customers using gin (to_tsvector('simple', name));
create index customers_created_at_idx on public.customers (created_at desc);

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.customers (id) on delete set null,
  customer_name text not null check (char_length(btrim(customer_name)) between 2 and 160),
  phone text not null check (phone ~ '^[+0-9() .-]{7,24}$'),
  email text check (
    email is null or (
      char_length(email) <= 254
      and email ~* '^[A-Z0-9.!#$%&''*+/=?^_`{|}~-]+@[A-Z0-9.-]+\.[A-Z]{2,}$'
    )
  ),
  event_type text not null check (char_length(btrim(event_type)) between 2 and 120),
  event_date date not null,
  guest_count integer not null check (guest_count between 1 and 50000),
  budget numeric(12, 2) check (budget is null or budget >= 0),
  message text not null check (char_length(btrim(message)) between 10 and 5000),
  status text not null default 'new'
    check (status in ('new', 'contacted', 'follow-up', 'confirmed', 'cancelled')),
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index enquiries_status_date_idx on public.enquiries (status, event_date);
create index enquiries_created_at_idx on public.enquiries (created_at desc);
create index enquiries_customer_idx on public.enquiries (customer_id);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers (id) on delete restrict,
  event_date date not null,
  venue text not null check (char_length(btrim(venue)) between 2 and 500),
  guest_count integer not null check (guest_count between 1 and 50000),
  status text not null default 'enquiry'
    check (status in ('enquiry', 'tentative', 'confirmed', 'completed', 'cancelled')),
  subtotal numeric(12, 2) not null default 0 check (subtotal >= 0),
  total numeric(12, 2) not null default 0 check (total >= 0),
  advance_payment numeric(12, 2) not null default 0 check (advance_payment >= 0),
  remaining_balance numeric(12, 2)
    generated always as (total - advance_payment) stored,
  notes text check (notes is null or char_length(notes) <= 5000),
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (advance_payment <= total)
);

create index bookings_event_date_idx on public.bookings (event_date, status)
  where deleted_at is null;
create index bookings_customer_idx on public.bookings (customer_id, event_date desc);
create index bookings_status_idx on public.bookings (status, event_date);

create table public.booking_items (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete cascade,
  menu_item_id uuid references public.menu_items (id) on delete set null,
  item_name_snapshot text not null check (char_length(item_name_snapshot) between 2 and 160),
  quantity numeric(10, 3) not null check (quantity > 0),
  unit text not null check (char_length(btrim(unit)) between 1 and 32),
  unit_price_snapshot numeric(12, 2) not null check (unit_price_snapshot >= 0),
  line_total numeric(14, 2)
    generated always as (round(quantity * unit_price_snapshot, 2)) stored,
  created_at timestamptz not null default now()
);

create index booking_items_booking_idx on public.booking_items (booking_id);
create index booking_items_menu_item_idx on public.booking_items (menu_item_id);

create table public.site_settings (
  setting_key text primary key check (setting_key ~ '^[a-z][a-z0-9_]{1,63}$'),
  setting_value jsonb not null default '{}'::jsonb,
  updated_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users (id) on delete set null,
  action text not null check (action in ('insert', 'update', 'delete')),
  entity_table text not null,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index activity_logs_created_at_idx on public.activity_logs (created_at desc);
create index activity_logs_entity_idx on public.activity_logs (entity_table, entity_id);
create index activity_logs_actor_idx on public.activity_logs (actor_id, created_at desc);

create table public.enquiry_rate_limits (
  identity_hash text not null,
  window_start date not null,
  submissions integer not null check (submissions > 0),
  primary key (identity_hash, window_start)
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger admin_profiles_set_updated_at before update on public.admin_profiles
  for each row execute function public.set_updated_at();
create trigger menu_categories_set_updated_at before update on public.menu_categories
  for each row execute function public.set_updated_at();
create trigger menu_items_set_updated_at before update on public.menu_items
  for each row execute function public.set_updated_at();
create trigger customers_set_updated_at before update on public.customers
  for each row execute function public.set_updated_at();
create trigger enquiries_set_updated_at before update on public.enquiries
  for each row execute function public.set_updated_at();
create trigger bookings_set_updated_at before update on public.bookings
  for each row execute function public.set_updated_at();
create trigger site_settings_set_updated_at before update on public.site_settings
  for each row execute function public.set_updated_at();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_profiles as profile
    where profile.user_id = (select auth.uid())
      and profile.is_active
      and profile.role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

create or replace function public.log_admin_activity()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  entity_uuid uuid;
  row_data jsonb;
begin
  if not public.is_admin() then
    return coalesce(new, old);
  end if;

  if tg_op = 'DELETE' then
    row_data := to_jsonb(old);
  else
    row_data := to_jsonb(new);
  end if;
  entity_uuid := nullif(row_data ->> 'id', '')::uuid;

  insert into public.activity_logs (actor_id, action, entity_table, entity_id, metadata)
  values (
    (select auth.uid()),
    lower(tg_op),
    tg_table_name,
    entity_uuid,
    case
      when row_data ? 'setting_key' then jsonb_build_object('setting_key', row_data ->> 'setting_key')
      else '{}'::jsonb
    end
  );

  return coalesce(new, old);
end;
$$;

create trigger menu_categories_activity after insert or update or delete
  on public.menu_categories for each row execute function public.log_admin_activity();
create trigger menu_items_activity after insert or update or delete
  on public.menu_items for each row execute function public.log_admin_activity();
create trigger customers_activity after insert or update or delete
  on public.customers for each row execute function public.log_admin_activity();
create trigger enquiries_activity after insert or update or delete
  on public.enquiries for each row execute function public.log_admin_activity();
create trigger bookings_activity after insert or update or delete
  on public.bookings for each row execute function public.log_admin_activity();
create trigger site_settings_activity after insert or update or delete
  on public.site_settings for each row execute function public.log_admin_activity();

create or replace function public.submit_public_enquiry(
  p_customer_name text,
  p_phone text,
  p_email text,
  p_event_type text,
  p_event_date date,
  p_guest_count integer,
  p_budget numeric,
  p_message text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  normalized_phone text := regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');
  normalized_email text := lower(btrim(coalesce(p_email, '')));
  current_submissions integer;
  new_enquiry_id uuid;
begin
  if char_length(btrim(coalesce(p_customer_name, ''))) not between 2 and 160
     or char_length(normalized_phone) not between 7 and 20
     or (normalized_email <> '' and normalized_email !~* '^[A-Z0-9.!#$%&''*+/=?^_`{|}~-]+@[A-Z0-9.-]+\.[A-Z]{2,}$')
     or char_length(btrim(coalesce(p_event_type, ''))) not between 2 and 120
     or p_event_date is null or p_event_date < current_date
     or p_guest_count is null or p_guest_count not between 1 and 50000
     or (p_budget is not null and (p_budget < 0 or p_budget > 9999999999.99))
     or char_length(btrim(coalesce(p_message, ''))) not between 10 and 5000 then
    raise exception 'Invalid enquiry details' using errcode = '22023';
  end if;

  insert into public.enquiry_rate_limits (identity_hash, window_start, submissions)
  values (
    encode(extensions.digest(normalized_phone, 'sha256'), 'hex'),
    current_date,
    1
  )
  on conflict (identity_hash, window_start)
  do update set submissions = public.enquiry_rate_limits.submissions + 1
  returning submissions into current_submissions;

  if current_submissions > 3 then
    return null;
  end if;

  delete from public.enquiry_rate_limits
  where window_start < current_date - 7;

  insert into public.enquiries (
    customer_name, phone, email, event_type, event_date,
    guest_count, budget, message
  )
  values (
    btrim(p_customer_name),
    btrim(p_phone),
    nullif(normalized_email, ''),
    btrim(p_event_type),
    p_event_date,
    p_guest_count,
    p_budget,
    btrim(p_message)
  )
  returning id into new_enquiry_id;

  return new_enquiry_id;
end;
$$;

revoke all on function public.submit_public_enquiry(text, text, text, text, date, integer, numeric, text) from public;
grant execute on function public.submit_public_enquiry(text, text, text, text, date, integer, numeric, text) to anon, authenticated;

create or replace function public.create_booking(
  p_customer_id uuid,
  p_event_date date,
  p_venue text,
  p_guest_count integer,
  p_advance_payment numeric,
  p_notes text,
  p_items jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_booking_id uuid;
  calculated_subtotal numeric(12, 2);
  supplied_count integer;
  matched_count integer;
begin
  if not public.is_admin() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;

  if p_customer_id is null
     or p_event_date is null
     or char_length(btrim(coalesce(p_venue, ''))) not between 2 and 500
     or p_guest_count is null or p_guest_count not between 1 and 50000
     or p_advance_payment is null or p_advance_payment < 0
     or char_length(coalesce(p_notes, '')) > 5000 then
    raise exception 'Invalid booking details' using errcode = '22023';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' then
    raise exception 'Booking items must be an array' using errcode = '22023';
  end if;

  if jsonb_array_length(p_items) not between 1 and 100 then
    raise exception 'A booking must contain between 1 and 100 items' using errcode = '22023';
  end if;

  if not exists (
    select 1 from public.customers
    where id = p_customer_id and deleted_at is null
  ) then
    raise exception 'Customer not found' using errcode = '22023';
  end if;

  select count(*) into supplied_count
  from jsonb_to_recordset(p_items) as item(menu_item_id uuid, quantity numeric);

  if exists (
    select item.menu_item_id
    from jsonb_to_recordset(p_items) as item(menu_item_id uuid, quantity numeric)
    group by item.menu_item_id
    having count(*) > 1
  ) or exists (
    select 1
    from jsonb_to_recordset(p_items) as item(menu_item_id uuid, quantity numeric)
    where item.menu_item_id is null
       or item.quantity is null
       or item.quantity <= 0
       or item.quantity > 100000
  ) then
    raise exception 'Invalid booking item details' using errcode = '22023';
  end if;

  select count(*), coalesce(round(sum(round(menu_item.price * item.quantity, 2)), 2), 0)
    into matched_count, calculated_subtotal
  from jsonb_to_recordset(p_items) as item(menu_item_id uuid, quantity numeric)
  join public.menu_items as menu_item
    on menu_item.id = item.menu_item_id
   and menu_item.is_active
   and menu_item.is_available
   and menu_item.deleted_at is null;

  if supplied_count <> matched_count then
    raise exception 'One or more selected menu items are unavailable' using errcode = '22023';
  end if;

  if p_advance_payment > calculated_subtotal then
    raise exception 'Advance payment cannot exceed the booking total' using errcode = '22023';
  end if;

  insert into public.bookings (
    customer_id, event_date, venue, guest_count,
    subtotal, total, advance_payment, notes
  )
  values (
    p_customer_id, p_event_date, btrim(p_venue), p_guest_count,
    calculated_subtotal, calculated_subtotal, p_advance_payment, nullif(btrim(p_notes), '')
  )
  returning id into new_booking_id;

  insert into public.booking_items (
    booking_id, menu_item_id, item_name_snapshot, quantity, unit, unit_price_snapshot
  )
  select
    new_booking_id,
    menu_item.id,
    menu_item.name,
    item.quantity,
    menu_item.unit,
    menu_item.price
  from jsonb_to_recordset(p_items) as item(menu_item_id uuid, quantity numeric)
  join public.menu_items as menu_item
    on menu_item.id = item.menu_item_id;

  return new_booking_id;
end;
$$;

revoke all on function public.create_booking(uuid, date, text, integer, numeric, text, jsonb) from public;
grant execute on function public.create_booking(uuid, date, text, integer, numeric, text, jsonb) to authenticated;

create or replace function public.convert_enquiry_to_customer(p_enquiry_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  enquiry_record public.enquiries%rowtype;
  customer_uuid uuid;
begin
  if not public.is_admin() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;

  select * into enquiry_record
  from public.enquiries
  where id = p_enquiry_id and deleted_at is null
  for update;

  if not found then
    raise exception 'Enquiry not found' using errcode = '22023';
  end if;

  if enquiry_record.customer_id is not null then
    return enquiry_record.customer_id;
  end if;

  select id into customer_uuid
  from public.customers
  where (
      regexp_replace(phone, '[^0-9]', '', 'g') =
        regexp_replace(enquiry_record.phone, '[^0-9]', '', 'g')
      or (
        enquiry_record.email is not null
        and lower(btrim(email)) = lower(btrim(enquiry_record.email))
      )
    )
    and deleted_at is null
  order by (
    regexp_replace(phone, '[^0-9]', '', 'g') =
      regexp_replace(enquiry_record.phone, '[^0-9]', '', 'g')
  ) desc
  limit 1;

  if customer_uuid is null then
    insert into public.customers (name, phone, email)
    values (
      enquiry_record.customer_name,
      enquiry_record.phone,
      enquiry_record.email
    )
    returning id into customer_uuid;
  end if;

  update public.enquiries
  set customer_id = customer_uuid
  where id = enquiry_record.id;

  return customer_uuid;
end;
$$;

revoke all on function public.convert_enquiry_to_customer(uuid) from public;
grant execute on function public.convert_enquiry_to_customer(uuid) to authenticated;

alter table public.admin_profiles enable row level security;
alter table public.menu_categories enable row level security;
alter table public.menu_items enable row level security;
alter table public.customers enable row level security;
alter table public.enquiries enable row level security;
alter table public.bookings enable row level security;
alter table public.booking_items enable row level security;
alter table public.site_settings enable row level security;
alter table public.activity_logs enable row level security;
alter table public.enquiry_rate_limits enable row level security;

revoke all on
  public.admin_profiles,
  public.menu_categories,
  public.menu_items,
  public.customers,
  public.enquiries,
  public.bookings,
  public.booking_items,
  public.site_settings,
  public.activity_logs,
  public.enquiry_rate_limits
  from anon, authenticated;

create policy "Admins can view their own profile"
  on public.admin_profiles for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

create policy "Published categories are public"
  on public.menu_categories for select to anon, authenticated
  using (
    is_active and deleted_at is null
    or (select public.is_admin())
  );
create policy "Admins manage menu categories"
  on public.menu_categories for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Published menu items are public"
  on public.menu_items for select to anon, authenticated
  using (
    is_active and is_available and deleted_at is null
    and exists (
      select 1 from public.menu_categories as category
      where category.id = menu_items.category_id
        and category.is_active and category.deleted_at is null
    )
    or (select public.is_admin())
  );
create policy "Admins manage menu items"
  on public.menu_items for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Admins manage customers"
  on public.customers for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));
create policy "Admins manage enquiries"
  on public.enquiries for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));
create policy "Admins manage bookings"
  on public.bookings for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));
create policy "Admins manage booking items"
  on public.booking_items for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));
create policy "Admins manage site settings"
  on public.site_settings for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));
create policy "Public can read published contact details"
  on public.site_settings for select to anon, authenticated
  using (setting_key = 'contact' or (select public.is_admin()));
create policy "Admins read activity logs"
  on public.activity_logs for select to authenticated
  using ((select public.is_admin()));

grant select on public.menu_categories, public.menu_items to anon, authenticated;
grant select on public.admin_profiles to authenticated;
grant select, insert, update, delete on
  public.menu_categories, public.menu_items, public.customers, public.enquiries,
  public.bookings, public.booking_items, public.site_settings
  to authenticated;
grant select on public.activity_logs to authenticated;
grant select on public.site_settings to anon;
revoke all on public.enquiry_rate_limits from public, anon, authenticated;

insert into public.menu_categories (name, slug, position)
values
  ('Main Course', 'main-course', 0),
  ('Starters', 'starters', 1),
  ('Rice', 'rice', 2),
  ('Desserts', 'desserts', 3),
  ('Breads', 'breads', 4)
on conflict (slug) where deleted_at is null do nothing;

insert into public.menu_items (category_id, name, description, price, quantity, unit, position)
select category.id, item.name, item.description, item.price, 1, 'kg', item.position
from (values
  ('main-course', 'Royal Biryani', 'Fragrant basmati rice layered with tender meat, saffron, and aromatic spices. Slow-cooked to perfection.', 450.00::numeric, 0),
  ('main-course', 'Shahi Korma', 'Rich, creamy curry with cashew paste, yogurt, and royal spices. A Mughlai masterpiece.', 380.00::numeric, 1),
  ('starters', 'Dum Pukht Kebabs', 'Succulent minced meat kebabs slow-cooked in sealed pots with herbs and spices.', 520.00::numeric, 2),
  ('rice', 'Zaafrani Pulao', 'Saffron-infused rice with nuts, raisins, and whole spices. A festive favorite.', 320.00::numeric, 3),
  ('desserts', 'Sheer Khurma', 'Traditional vermicelli pudding with dates, nuts, and cardamom. Eid speciality.', 280.00::numeric, 4),
  ('breads', 'Assorted Naan Basket', 'Freshly baked naan varieties: butter, garlic, cheese, and stuffed. Served hot.', 180.00::numeric, 5)
) as item(category_slug, name, description, price, position)
join public.menu_categories as category on category.slug = item.category_slug
where not exists (
  select 1 from public.menu_items as existing
  where lower(existing.name) = lower(item.name) and existing.deleted_at is null
);

insert into public.site_settings (setting_key, setting_value)
values (
  'contact',
  '{"address":"123 Heritage Street","city":"Old City, Hyderabad 500002","phone":"+91 98765 43210","email":"info@sheebadastarkhwan.com"}'::jsonb
)
on conflict (setting_key) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('menu-images', 'menu-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy "Public can view menu images"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'menu-images');
create policy "Admins upload menu images"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'menu-images' and (select public.is_admin()));
create policy "Admins update menu images"
  on storage.objects for update to authenticated
  using (bucket_id = 'menu-images' and (select public.is_admin()))
  with check (bucket_id = 'menu-images' and (select public.is_admin()));
create policy "Admins delete menu images"
  on storage.objects for delete to authenticated
  using (bucket_id = 'menu-images' and (select public.is_admin()));
