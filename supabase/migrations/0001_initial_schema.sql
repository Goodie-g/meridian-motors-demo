-- Meridian Motors — initial production schema
-- Run with: supabase db push (or paste into the SQL editor).
--
-- Security model:
--   * Public visitors may read published vehicles, their images/features and settings.
--   * Public visitors may insert an enquiry, but can never read or change one.
--   * Only authenticated users whose profile role is "admin" may write showroom data.
--   * Storage reads are public; writes are restricted to admins.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Enumerated values (mirror src/lib/types.ts)
-- ---------------------------------------------------------------------------
do $$ begin
  create type public.vehicle_status as enum ('draft', 'published');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.availability as enum ('available', 'reserved', 'sold');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.body_type as enum ('SUV', 'Sedan', 'Hatchback', 'Pickup', 'Van', 'Coupe');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.vehicle_condition as enum ('New', 'Used', 'Certified Pre-Owned');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.transmission as enum ('Automatic', 'Manual', 'CVT');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.fuel_type as enum ('Petrol', 'Diesel', 'Hybrid', 'Electric');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.drive_type as enum ('AWD', '4WD', 'FWD', 'RWD');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.feature_category as enum ('Interior', 'Exterior', 'Safety', 'Technology', 'Comfort', 'Off-road');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.enquiry_status as enum ('new', 'contacted', 'follow-up', 'closed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.profile_role as enum ('admin', 'staff');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- Shared helpers
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Profiles mirror auth.users. The first profile created can be promoted to admin
-- in the Supabase dashboard; subsequent users default to staff.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  email text not null unique,
  role public.profile_role not null default 'staff',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- Keep profile rows in sync when users are invited/created through Supabase Auth.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.email, ''),
    'staff'
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = case
          when excluded.full_name = '' then public.profiles.full_name
          else excluded.full_name
        end;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert or update of email, raw_user_meta_data on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Showroom settings (single row)
-- ---------------------------------------------------------------------------
create table if not exists public.dealership_settings (
  id text primary key default 'default',
  dealership_name text not null,
  tagline text not null default '',
  description text not null default '',
  logo_url text not null default '',
  phone text not null,
  phone_alt text not null default '',
  whatsapp text not null,
  email text not null,
  address text not null,
  city text not null,
  country text not null,
  business_hours jsonb not null default '[]'::jsonb,
  social_links jsonb not null default '{}'::jsonb,
  currency text not null default 'TZS',
  seo_title text not null default '',
  seo_description text not null default '',
  map_embed_url text not null default '',
  founded_year integer not null default extract(year from now())::integer,
  services jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  constraint dealership_settings_singleton check (id = 'default')
);

-- ---------------------------------------------------------------------------
-- Vehicles
-- ---------------------------------------------------------------------------
create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  make text not null,
  model text not null,
  year integer not null check (year between 1900 and 2100),
  price bigint not null check (price > 0),
  currency text not null default 'TZS',
  mileage integer not null default 0 check (mileage >= 0),
  transmission public.transmission not null,
  fuel_type public.fuel_type not null,
  engine_capacity text not null,
  body_type public.body_type not null,
  condition public.vehicle_condition not null,
  exterior_colour text not null,
  interior_colour text not null,
  drive_type public.drive_type not null,
  seating_capacity integer not null check (seating_capacity between 1 and 60),
  registration_year integer check (registration_year between 1900 and 2100),
  short_description text not null check (char_length(short_description) <= 220),
  description text not null,
  vehicle_history text not null default '',
  additional_notes text not null default '',
  status public.vehicle_status not null default 'draft',
  availability public.availability not null default 'available',
  is_featured boolean not null default false,
  stock_reference text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz,
  search_vector tsvector generated always as (
    setweight(to_tsvector('simple', coalesce(make, '')), 'A') ||
    setweight(to_tsvector('simple', coalesce(model, '')), 'A') ||
    setweight(to_tsvector('simple', coalesce(stock_reference, '')), 'B') ||
    setweight(to_tsvector('simple', coalesce(engine_capacity, '')), 'C') ||
    setweight(to_tsvector('simple', coalesce(exterior_colour, '')), 'C') ||
    setweight(to_tsvector('simple', coalesce(short_description, '')), 'C') ||
    setweight(to_tsvector('simple', year::text || ' ' || body_type::text), 'D')
  ) stored
);

create index if not exists vehicles_status_published_idx
  on public.vehicles (status, published_at desc);
create index if not exists vehicles_featured_idx
  on public.vehicles (is_featured, created_at desc)
  where status = 'published';
create index if not exists vehicles_make_idx on public.vehicles (make);
create index if not exists vehicles_body_type_idx on public.vehicles (body_type);
create index if not exists vehicles_price_idx on public.vehicles (price);
create index if not exists vehicles_created_at_idx on public.vehicles (created_at desc);
create index if not exists vehicles_search_idx on public.vehicles using gin (search_vector);

create table if not exists public.vehicle_images (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles (id) on delete cascade,
  storage_path text not null,
  url text not null,
  alt_text text not null default '',
  display_order integer not null default 0 check (display_order >= 0),
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists vehicle_images_vehicle_idx
  on public.vehicle_images (vehicle_id, display_order);
create unique index if not exists vehicle_images_one_primary_idx
  on public.vehicle_images (vehicle_id) where is_primary;

create table if not exists public.vehicle_features (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles (id) on delete cascade,
  name text not null,
  category public.feature_category not null,
  display_order integer not null default 0 check (display_order >= 0),
  unique (vehicle_id, name)
);

create index if not exists vehicle_features_vehicle_idx
  on public.vehicle_features (vehicle_id);

-- Replace both relation sets as one transaction; the caller can never leave a
-- vehicle with only half of its edited gallery/features if a write fails.
create or replace function public.replace_vehicle_relations(
  p_vehicle_id uuid,
  p_images jsonb,
  p_features jsonb
)
returns void
language plpgsql
security invoker
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;

  delete from public.vehicle_images where vehicle_id = p_vehicle_id;
  delete from public.vehicle_features where vehicle_id = p_vehicle_id;

  insert into public.vehicle_images (
    vehicle_id, storage_path, url, alt_text, display_order, is_primary
  )
  select
    p_vehicle_id,
    item.storage_path,
    item.url,
    item.alt_text,
    item.display_order,
    item.is_primary
  from jsonb_to_recordset(coalesce(p_images, '[]'::jsonb)) as item(
    storage_path text,
    url text,
    alt_text text,
    display_order integer,
    is_primary boolean
  );

  insert into public.vehicle_features (
    vehicle_id, name, category, display_order
  )
  select
    p_vehicle_id,
    item.name,
    item.category::public.feature_category,
    item.display_order
  from jsonb_to_recordset(coalesce(p_features, '[]'::jsonb)) as item(
    name text,
    category text,
    display_order integer
  );
end;
$$;

revoke all on function public.replace_vehicle_relations(uuid, jsonb, jsonb) from anon, public;
grant execute on function public.replace_vehicle_relations(uuid, jsonb, jsonb) to authenticated;

-- ---------------------------------------------------------------------------
-- Enquiries
-- ---------------------------------------------------------------------------
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null check (char_length(customer_name) between 2 and 80),
  phone text not null,
  email text,
  vehicle_id uuid references public.vehicles (id) on delete set null,
  message text not null check (char_length(message) between 5 and 1200),
  status public.enquiry_status not null default 'new',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists enquiries_status_created_idx
  on public.enquiries (status, created_at desc);
create index if not exists enquiries_created_idx on public.enquiries (created_at desc);
create index if not exists enquiries_vehicle_idx on public.enquiries (vehicle_id);

-- ---------------------------------------------------------------------------
-- Media library
-- ---------------------------------------------------------------------------
create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  storage_path text not null unique,
  url text not null,
  alt_text text not null default '',
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------------
drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists vehicles_set_updated_at on public.vehicles;
create trigger vehicles_set_updated_at before update on public.vehicles
  for each row execute function public.set_updated_at();

drop trigger if exists enquiries_set_updated_at on public.enquiries;
create trigger enquiries_set_updated_at before update on public.enquiries
  for each row execute function public.set_updated_at();

drop trigger if exists settings_set_updated_at on public.dealership_settings;
create trigger settings_set_updated_at before update on public.dealership_settings
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.dealership_settings enable row level security;
alter table public.vehicles enable row level security;
alter table public.vehicle_images enable row level security;
alter table public.vehicle_features enable row level security;
alter table public.enquiries enable row level security;
alter table public.media_assets enable row level security;

-- Profiles: a user can read their own profile; admins can read every profile.
drop policy if exists "profiles read own or admin" on public.profiles;
create policy "profiles read own or admin" on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles admin update" on public.profiles;
create policy "profiles admin update" on public.profiles
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Settings: public read, admin write.
drop policy if exists "settings public read" on public.dealership_settings;
create policy "settings public read" on public.dealership_settings
  for select to anon, authenticated using (true);

drop policy if exists "settings admin write" on public.dealership_settings;
create policy "settings admin write" on public.dealership_settings
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Vehicles: published rows are public; admins manage everything.
drop policy if exists "vehicles public read" on public.vehicles;
create policy "vehicles public read" on public.vehicles
  for select to anon, authenticated
  using (status = 'published');

drop policy if exists "vehicles admin write" on public.vehicles;
create policy "vehicles admin write" on public.vehicles
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Images: visible when the parent vehicle is published; admins manage all.
drop policy if exists "vehicle images public read" on public.vehicle_images;
create policy "vehicle images public read" on public.vehicle_images
  for select to anon, authenticated
  using (
    exists (
      select 1 from public.vehicles v
      where v.id = vehicle_id and v.status = 'published'
    )
  );

drop policy if exists "vehicle images admin write" on public.vehicle_images;
create policy "vehicle images admin write" on public.vehicle_images
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Features follow the same rule.
drop policy if exists "vehicle features public read" on public.vehicle_features;
create policy "vehicle features public read" on public.vehicle_features
  for select to anon, authenticated
  using (
    exists (
      select 1 from public.vehicles v
      where v.id = vehicle_id and v.status = 'published'
    )
  );

drop policy if exists "vehicle features admin write" on public.vehicle_features;
create policy "vehicle features admin write" on public.vehicle_features
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Enquiries: anyone may create a new enquiry, only admins may read or change.
drop policy if exists "enquiries public insert" on public.enquiries;
create policy "enquiries public insert" on public.enquiries
  for insert to anon, authenticated
  with check (
    status = 'new'
    and (
      vehicle_id is null
      or exists (
        select 1 from public.vehicles v
        where v.id = vehicle_id and v.status = 'published'
      )
    )
  );

drop policy if exists "enquiries admin read" on public.enquiries;
create policy "enquiries admin read" on public.enquiries
  for select to authenticated using (public.is_admin());

drop policy if exists "enquiries admin update" on public.enquiries;
create policy "enquiries admin update" on public.enquiries
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "enquiries admin delete" on public.enquiries;
create policy "enquiries admin delete" on public.enquiries
  for delete to authenticated using (public.is_admin());

-- Media library: admin only (public pages read image URLs directly).
drop policy if exists "media admin all" on public.media_assets;
create policy "media admin all" on public.media_assets
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Storage: public bucket for vehicle photography, admin-only writes.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'vehicle-images',
  'vehicle-images',
  true,
  8388608,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "vehicle images storage public read" on storage.objects;
create policy "vehicle images storage public read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'vehicle-images');

drop policy if exists "vehicle images storage admin insert" on storage.objects;
create policy "vehicle images storage admin insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'vehicle-images' and public.is_admin());

drop policy if exists "vehicle images storage admin update" on storage.objects;
create policy "vehicle images storage admin update" on storage.objects
  for update to authenticated
  using (bucket_id = 'vehicle-images' and public.is_admin())
  with check (bucket_id = 'vehicle-images' and public.is_admin());

drop policy if exists "vehicle images storage admin delete" on storage.objects;
create policy "vehicle images storage admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'vehicle-images' and public.is_admin());
