-- Run in reapfdutnxvymfieqnxh.supabase.co
-- This creates vendor listings and marketplace-images in the auth project,
-- which is the project requested for Files/Buckets.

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
  updated_at timestamptz not null default now()
);

alter table public.marketplace_listings enable row level security;

create table if not exists public.custom_subcategory_requests (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null,
  category text not null,
  proposed_name text not null,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

alter table public.custom_subcategory_requests enable row level security;

create or replace function public.has_role(_role text)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role = _role
  );
$$;

drop policy if exists "Public approved marketplace listings" on public.marketplace_listings;
create policy "Public approved marketplace listings"
on public.marketplace_listings for select
using (status = 'approved');

drop policy if exists "Vendors read own marketplace listings" on public.marketplace_listings;
create policy "Vendors read own marketplace listings"
on public.marketplace_listings for select
to authenticated
using (auth.uid() = user_id);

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

drop policy if exists "Admins manage marketplace listings" on public.marketplace_listings;
create policy "Admins manage marketplace listings"
on public.marketplace_listings for all
to authenticated
using (public.has_role('admin'))
with check (public.has_role('admin'));

drop policy if exists "Vendors create custom requests" on public.custom_subcategory_requests;
create policy "Vendors create custom requests"
on public.custom_subcategory_requests for insert
to authenticated
with check (auth.uid() = vendor_id);

drop policy if exists "Vendors read custom requests" on public.custom_subcategory_requests;
create policy "Vendors read custom requests"
on public.custom_subcategory_requests for select
to authenticated
using (auth.uid() = vendor_id or public.has_role('admin'));

insert into storage.buckets (id, name, public)
values ('marketplace-images', 'marketplace-images', true)
on conflict (id) do update set public = true;

drop policy if exists "Public read marketplace images" on storage.objects;
create policy "Public read marketplace images"
on storage.objects for select
using (bucket_id = 'marketplace-images');

drop policy if exists "Users upload marketplace images" on storage.objects;
create policy "Users upload marketplace images"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'marketplace-images'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Users update marketplace images" on storage.objects;
create policy "Users update marketplace images"
on storage.objects for update
to authenticated
using (
  bucket_id = 'marketplace-images'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'marketplace-images'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Users delete marketplace images" on storage.objects;
create policy "Users delete marketplace images"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'marketplace-images'
  and (storage.foldername(name))[1] = auth.uid()::text
);

grant usage on schema public to anon, authenticated;
grant select on public.marketplace_listings to anon, authenticated;
grant select, insert, update, delete on public.marketplace_listings to authenticated;
grant select, insert, update, delete on public.custom_subcategory_requests to authenticated;
