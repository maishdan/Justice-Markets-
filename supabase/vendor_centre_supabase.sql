-- Justice Markets Vendor Centre
-- Run in the primary marketplace Supabase project:
-- ccsfhblxkmyqdqqcgitt.supabase.co
--
-- This migration assumes auth.users is in the target project.
-- If authentication is in a separate Supabase project, consolidate projects
-- or provision a compatible auth bridge before using these policies.

create extension if not exists pgcrypto;

create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  role text not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

create table if not exists public.marketplace_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  sort_order integer not null default 0,
  is_active boolean not null default true
);

create table if not exists public.marketplace_subcategories (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.marketplace_categories(id) on delete cascade,
  slug text not null,
  name text not null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  unique(category_id, slug)
);

create table if not exists public.marketplace_listings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  title text not null,
  category text not null,
  listing_type text not null default 'product',
  description text,
  price numeric,
  location text,
  images jsonb not null default '[]'::jsonb,
  status text not null default 'pending',
  website_url text,
  contact_dm_enabled boolean not null default true,
  contact_phone text,
  contact_whatsapp text,
  boosted_until timestamptz,
  boost_tier integer not null default 0,
  boost_hours integer,
  payment_status text not null default 'not_requested',
  payment_amount numeric,
  paid_at timestamptz,
  attributes jsonb not null default '{}'::jsonb,
  stock_quantity integer not null default 1,
  down_payment numeric,
  condition_label text,
  is_featured boolean not null default false,
  suspension_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint marketplace_listings_status_check
    check (status in ('pending', 'approved', 'rejected', 'suspended')),
  constraint marketplace_listings_payment_status_check
    check (payment_status in ('not_requested', 'pending', 'paid', 'failed', 'refunded')),
  constraint marketplace_listings_stock_check
    check (stock_quantity >= 0)
);

alter table public.marketplace_listings
  add column if not exists website_url text,
  add column if not exists contact_dm_enabled boolean not null default true,
  add column if not exists contact_phone text,
  add column if not exists contact_whatsapp text,
  add column if not exists boosted_until timestamptz,
  add column if not exists boost_tier integer not null default 0,
  add column if not exists boost_hours integer,
  add column if not exists payment_status text not null default 'not_requested',
  add column if not exists payment_amount numeric,
  add column if not exists paid_at timestamptz,
  add column if not exists attributes jsonb not null default '{}'::jsonb,
  add column if not exists stock_quantity integer not null default 1,
  add column if not exists down_payment numeric,
  add column if not exists condition_label text,
  add column if not exists is_featured boolean not null default false,
  add column if not exists suspension_reason text,
  add column if not exists updated_at timestamptz not null default now();

create table if not exists public.custom_subcategory_requests (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null,
  category text not null,
  proposed_name text not null,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  constraint custom_subcategory_status_check
    check (status in ('pending', 'approved', 'rejected'))
);

create table if not exists public.marketplace_listing_events (
  id bigint generated always as identity primary key,
  listing_id uuid not null references public.marketplace_listings(id) on delete cascade,
  event_type text not null,
  created_at timestamptz not null default now(),
  constraint marketplace_listing_event_check
    check (event_type in ('view','dm_click','phone_click','whatsapp_click','website_click'))
);

create table if not exists public.marketplace_listing_likes (
  id bigint generated always as identity primary key,
  listing_id uuid not null references public.marketplace_listings(id) on delete cascade,
  user_id uuid not null,
  created_at timestamptz not null default now(),
  unique(listing_id, user_id)
);

create table if not exists public.marketplace_ad_boosts (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.marketplace_listings(id) on delete cascade,
  vendor_id uuid not null,
  duration_hours integer not null,
  tier integer not null,
  amount_kes numeric not null,
  payment_status text not null default 'pending',
  payment_reference text,
  started_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  constraint marketplace_ad_boost_payment_check
    check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  unique(listing_id, payment_reference)
);

create or replace function public.set_marketplace_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists marketplace_listings_set_updated_at on public.marketplace_listings;
create trigger marketplace_listings_set_updated_at
before update on public.marketplace_listings
for each row execute function public.set_marketplace_updated_at();

create or replace function public.is_marketplace_admin()
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = auth.uid()
      and role::text = 'admin'
  );
$$;

create or replace function public.marketplace_protect_admin_fields()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    if public.is_marketplace_admin() then
      return new;
    end if;
    new.status := 'pending';
    if not public.is_marketplace_admin()
      and new.payment_status not in ('not_requested', 'pending') then
      new.payment_status := 'not_requested';
    end if;
    new.payment_status := coalesce(new.payment_status, 'not_requested');
    new.payment_amount := null;
    new.paid_at := null;
    new.boosted_until := null;
    new.boost_tier := 0;
    new.is_featured := false;
    new.suspension_reason := null;
    return new;
  end if;

  if not public.is_marketplace_admin() then
    new.status := old.status;
    new.payment_status := old.payment_status;
    new.payment_amount := old.payment_amount;
    new.paid_at := old.paid_at;
    new.boosted_until := old.boosted_until;
    new.boost_tier := old.boost_tier;
    new.is_featured := old.is_featured;
    new.suspension_reason := old.suspension_reason;
  end if;
  return new;
end;
$$;

drop trigger if exists marketplace_listings_protect_admin_fields on public.marketplace_listings;
create trigger marketplace_listings_protect_admin_fields
before insert or update on public.marketplace_listings
for each row execute function public.marketplace_protect_admin_fields();

alter table public.marketplace_categories enable row level security;
alter table public.marketplace_subcategories enable row level security;
alter table public.marketplace_listings enable row level security;
alter table public.custom_subcategory_requests enable row level security;
alter table public.marketplace_listing_events enable row level security;
alter table public.marketplace_listing_likes enable row level security;
alter table public.marketplace_ad_boosts enable row level security;

drop policy if exists "Public read marketplace categories" on public.marketplace_categories;
create policy "Public read marketplace categories"
on public.marketplace_categories for select using (is_active);

drop policy if exists "Public read marketplace subcategories" on public.marketplace_subcategories;
create policy "Public read marketplace subcategories"
on public.marketplace_subcategories for select using (is_active);

drop policy if exists "Public approved marketplace listings" on public.marketplace_listings;
create policy "Public approved marketplace listings"
on public.marketplace_listings for select using (status = 'approved');

drop policy if exists "Vendors view own marketplace listings" on public.marketplace_listings;
create policy "Vendors view own marketplace listings"
on public.marketplace_listings for select to authenticated
using (auth.uid() = user_id);

drop policy if exists "Vendors create marketplace listings" on public.marketplace_listings;
create policy "Vendors create marketplace listings"
on public.marketplace_listings for insert to authenticated
with check (auth.uid() = user_id);

drop policy if exists "Vendors update own marketplace listings" on public.marketplace_listings;
create policy "Vendors update own marketplace listings"
on public.marketplace_listings for update to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Admins manage marketplace listings" on public.marketplace_listings;
create policy "Admins manage marketplace listings"
on public.marketplace_listings for all to authenticated
using (public.is_marketplace_admin())
with check (public.is_marketplace_admin());

drop policy if exists "Vendors create custom subcategory requests" on public.custom_subcategory_requests;
create policy "Vendors create custom subcategory requests"
on public.custom_subcategory_requests for insert to authenticated
with check (auth.uid() = vendor_id);

drop policy if exists "Vendors view own custom subcategory requests" on public.custom_subcategory_requests;
create policy "Vendors view own custom subcategory requests"
on public.custom_subcategory_requests for select to authenticated
using (auth.uid() = vendor_id or public.is_marketplace_admin());

drop policy if exists "Public create listing events" on public.marketplace_listing_events;
create policy "Public create listing events"
on public.marketplace_listing_events for insert
with check (exists (select 1 from public.marketplace_listings l where l.id = listing_id and l.status = 'approved'));

drop policy if exists "Listing owners and admins read events" on public.marketplace_listing_events;
create policy "Listing owners and admins read events"
on public.marketplace_listing_events for select to authenticated
using (
  public.is_marketplace_admin()
  or exists (
    select 1 from public.marketplace_listings l
    where l.id = listing_id and l.user_id = auth.uid()
  )
);

drop policy if exists "Authenticated create listing likes" on public.marketplace_listing_likes;
create policy "Authenticated create listing likes"
on public.marketplace_listing_likes for insert to authenticated
with check (auth.uid() = user_id);

drop policy if exists "Users delete own listing likes" on public.marketplace_listing_likes;
create policy "Users delete own listing likes"
on public.marketplace_listing_likes for delete to authenticated
using (auth.uid() = user_id);

drop policy if exists "Public read listing likes" on public.marketplace_listing_likes;
create policy "Public read listing likes"
on public.marketplace_listing_likes for select using (true);

drop policy if exists "Vendors create boost requests" on public.marketplace_ad_boosts;
create policy "Vendors create boost requests"
on public.marketplace_ad_boosts for insert to authenticated
with check (
  auth.uid() = vendor_id
  and exists (
    select 1 from public.marketplace_listings l
    where l.id = listing_id and l.user_id = auth.uid()
  )
);

drop policy if exists "Vendors view own boosts" on public.marketplace_ad_boosts;
create policy "Vendors view own boosts"
on public.marketplace_ad_boosts for select to authenticated
using (auth.uid() = vendor_id or public.is_marketplace_admin());

drop policy if exists "Admins manage boosts" on public.marketplace_ad_boosts;
create policy "Admins manage boosts"
on public.marketplace_ad_boosts for all to authenticated
using (public.is_marketplace_admin())
with check (public.is_marketplace_admin());

insert into storage.buckets (id, name, public)
values ('marketplace-images', 'marketplace-images', true)
on conflict (id) do update set public = true;

drop policy if exists "Public read marketplace listing images" on storage.objects;
create policy "Public read marketplace listing images"
on storage.objects for select
using (bucket_id = 'marketplace-images');

drop policy if exists "Authenticated upload marketplace listing images" on storage.objects;
create policy "Authenticated upload marketplace listing images"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'marketplace-images'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Users update own marketplace listing images" on storage.objects;
create policy "Users update own marketplace listing images"
on storage.objects for update to authenticated
using (
  bucket_id = 'marketplace-images'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'marketplace-images'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Users delete own marketplace listing images" on storage.objects;
create policy "Users delete own marketplace listing images"
on storage.objects for delete to authenticated
using (
  bucket_id = 'marketplace-images'
  and (storage.foldername(name))[1] = auth.uid()::text
);

insert into public.marketplace_categories (slug, name, sort_order) values
  ('cars', 'Cars & Vehicles', 10),
  ('electronics', 'Phones & Electronics', 20),
  ('fashion', 'Fashion & Apparel', 30),
  ('realestate', 'Property & Real Estate', 40),
  ('spares', 'Spare Parts & Rims', 50),
  ('services', 'Professional Services', 60),
  ('home', 'Home, Furniture & Appliances', 70),
  ('agriculture', 'Agriculture & Farm Produce', 80),
  ('beauty', 'Health, Beauty & Personal Care', 90),
  ('baby', 'Baby & Kids', 100),
  ('sports', 'Sports, Outdoor & Fitness', 110),
  ('books', 'Books, Stationery & Office Supplies', 120),
  ('food', 'Food, Beverages & Catering', 130),
  ('software', 'Software & Digital Products', 140),
  ('industrial', 'Industrial, Tools & Machinery', 150),
  ('travel', 'Travel, Tourism & Events', 160),
  ('music', 'Music, Art & Entertainment', 170),
  ('pets', 'Pet Supplies & Services', 180),
  ('security', 'Security & Safety', 190),
  ('solar', 'Solar, Energy & Green Tech', 200),
  ('education', 'Education, Training & Coaching', 210),
  ('religious', 'Religious & Cultural Items', 220),
  ('opportunities', 'Networking & Business Opportunities', 230),
  ('other', 'Miscellaneous / Others', 240)
on conflict (slug) do update set
  name = excluded.name,
  sort_order = excluded.sort_order,
  is_active = true;

grant usage on schema public to anon, authenticated;
grant select on public.marketplace_categories, public.marketplace_subcategories to anon, authenticated;
grant select on public.marketplace_listings to anon, authenticated;
grant select, insert, update, delete on public.marketplace_listing_likes to authenticated;
grant select, insert on public.marketplace_listing_events to anon, authenticated;
grant select, insert, update, delete on public.custom_subcategory_requests to authenticated;
grant select, insert, update, delete on public.marketplace_ad_boosts to authenticated;
grant select, insert, update, delete on public.marketplace_listings to authenticated;
