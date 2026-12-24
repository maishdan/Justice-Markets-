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
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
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
  add column if not exists attributes jsonb not null default '{}'::jsonb,
  add column if not exists stock_quantity integer not null default 1,
  add column if not exists down_payment numeric,
  add column if not exists condition_label text,
  add column if not exists is_featured boolean not null default false,
  add column if not exists payment_amount numeric,
  add column if not exists paid_at timestamptz,
  add column if not exists suspension_reason text;

create table if not exists public.custom_subcategory_requests (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null,
  category text not null,
  proposed_name text not null,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

alter table public.custom_subcategory_requests enable row level security;

drop policy if exists "Vendors create custom subcategory requests" on public.custom_subcategory_requests;
create policy "Vendors create custom subcategory requests"
  on public.custom_subcategory_requests for insert to authenticated
  with check (auth.uid() = vendor_id);

drop policy if exists "Vendors view own custom subcategory requests" on public.custom_subcategory_requests;
create policy "Vendors view own custom subcategory requests"
  on public.custom_subcategory_requests for select to authenticated
  using (auth.uid() = vendor_id);

create table if not exists public.marketplace_listing_events (
  id bigint generated always as identity primary key,
  listing_id uuid not null references public.marketplace_listings(id) on delete cascade,
  event_type text not null check (event_type in ('view','dm_click','phone_click','whatsapp_click','website_click')),
  created_at timestamptz not null default now()
);

alter table public.marketplace_listing_events enable row level security;

drop policy if exists "Public create marketplace listing events" on public.marketplace_listing_events;
create policy "Public create marketplace listing events"
  on public.marketplace_listing_events for insert
  with check (true);

drop policy if exists "Owners and admins view listing events" on public.marketplace_listing_events;
create policy "Owners and admins view listing events"
  on public.marketplace_listing_events for select
  to authenticated
  using (
    exists (
      select 1 from public.marketplace_listings l
      where l.id = listing_id
        and (l.user_id = auth.uid() or public.has_role(auth.uid(), 'admin'))
    )
  );

alter table public.marketplace_listings enable row level security;

drop policy if exists "Public approved marketplace listings" on public.marketplace_listings;
create policy "Public approved marketplace listings"
  on public.marketplace_listings for select
  using (status = 'approved');

drop policy if exists "Vendors view own marketplace listings" on public.marketplace_listings;
create policy "Vendors view own marketplace listings"
  on public.marketplace_listings for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Admins manage marketplace listings" on public.marketplace_listings;
create policy "Admins manage marketplace listings"
  on public.marketplace_listings for all
  to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

drop policy if exists "Vendors create marketplace listings" on public.marketplace_listings;
create policy "Vendors create marketplace listings"
  on public.marketplace_listings for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Vendors update own marketplace listings" on public.marketplace_listings;
create policy "Vendors update own marketplace listings"
  on public.marketplace_listings for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

insert into storage.buckets (id, name, public)
values ('marketplace-images', 'marketplace-images', true)
on conflict (id) do update set public = true;

drop policy if exists "Public read marketplace listing images" on storage.objects;
create policy "Public read marketplace listing images"
  on storage.objects for select
  using (bucket_id = 'marketplace-images');

drop policy if exists "Authenticated upload marketplace listing images" on storage.objects;
create policy "Authenticated upload marketplace listing images"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'marketplace-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
