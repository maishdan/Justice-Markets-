-- ============================================================
-- Justice Markets: buyer/vendor authentication and role setup
-- Run in the Supabase authentication project:
-- reapfdutnxvymfieqnxh.supabase.co
-- ============================================================

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  full_name text,
  email text,
  phone text,
  gender text,
  county text,
  sub_county text,
  ward text,
  delivery_address text,
  postal_code text,
  account_type text not null default 'buyer',
  business_name text,
  business_category text,
  has_registered_business text default 'no',
  national_id text,
  kra_pin text,
  company_registration_no text,
  settlement_info text,
  kyc_status text not null default 'unverified',
  account_status text not null default 'active',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles
  add column if not exists account_status text not null default 'active',
  add column if not exists suspended_reason text,
  add column if not exists suspended_at timestamptz,
  add column if not exists avatar_url text,
  add column if not exists updated_at timestamptz not null default now();

insert into storage.buckets (id, name, public)
values ('profile-avatars', 'profile-avatars', true)
on conflict (id) do update set public = true;

drop policy if exists "Public read profile avatars" on storage.objects;
create policy "Public read profile avatars"
on storage.objects for select
using (bucket_id = 'profile-avatars');

drop policy if exists "Users upload own profile avatar" on storage.objects;
create policy "Users upload own profile avatar"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'profile-avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Users update own profile avatar" on storage.objects;
create policy "Users update own profile avatar"
on storage.objects for update
to authenticated
using (
  bucket_id = 'profile-avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'profile-avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Users delete own profile avatar" on storage.objects;
create policy "Users delete own profile avatar"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'profile-avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
);

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'profiles_account_type_check'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_account_type_check
      check (account_type in ('buyer', 'vendor'));
  end if;
end $$;

create unique index if not exists profiles_email_unique
  on public.profiles (lower(email))
  where email is not null;

create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'user_roles_role_check'
      and conrelid = 'public.user_roles'::regclass
  ) then
    alter table public.user_roles
      add constraint user_roles_role_check
      check (role in ('customer', 'vendor', 'admin', 'staff'));
  end if;
end $$;

create index if not exists user_roles_user_id_idx on public.user_roles(user_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create or replace function public.has_role(_role text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = auth.uid()
      and role = _role
  );
$$;

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  account_type_value text;
  role_value text;
begin
  account_type_value := lower(coalesce(
    new.raw_user_meta_data->>'account_type',
    'buyer'
  ));

  if account_type_value not in ('buyer', 'vendor') then
    account_type_value := 'buyer';
  end if;

  role_value := case
    when account_type_value = 'vendor' then 'vendor'
    else 'customer'
  end;

  insert into public.profiles (
    user_id,
    email,
    full_name,
    phone,
    gender,
    county,
    sub_county,
    ward,
    delivery_address,
    postal_code,
    account_type,
    business_name,
    business_category,
    has_registered_business,
    national_id,
    kra_pin,
    company_registration_no,
    settlement_info
  )
  values (
    new.id,
    coalesce(new.email, ''),
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'phone',
    new.raw_user_meta_data->>'gender',
    new.raw_user_meta_data->>'county',
    new.raw_user_meta_data->>'sub_county',
    new.raw_user_meta_data->>'ward',
    new.raw_user_meta_data->>'delivery_address',
    new.raw_user_meta_data->>'postal_code',
    account_type_value,
    new.raw_user_meta_data->>'business_name',
    new.raw_user_meta_data->>'business_category',
    new.raw_user_meta_data->>'has_registered_business',
    new.raw_user_meta_data->>'national_id',
    new.raw_user_meta_data->>'kra_pin',
    new.raw_user_meta_data->>'company_registration_no',
    new.raw_user_meta_data->>'settlement_info'
  )
  on conflict (user_id) do update set
    email = excluded.email,
    full_name = coalesce(excluded.full_name, public.profiles.full_name),
    phone = coalesce(excluded.phone, public.profiles.phone),
    account_type = excluded.account_type,
    updated_at = now();

  delete from public.user_roles
  where user_id = new.id
    and role in ('customer', 'vendor');

  insert into public.user_roles (user_id, role)
  values (new.id, role_value)
  on conflict (user_id, role) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_auth_user();

insert into public.profiles (
  user_id,
  email,
  full_name,
  phone,
  account_type
)
select
  u.id,
  coalesce(u.email, ''),
  coalesce(u.raw_user_meta_data->>'full_name', u.email, 'User'),
  u.raw_user_meta_data->>'phone',
  case
    when lower(coalesce(u.raw_user_meta_data->>'account_type', 'buyer')) = 'vendor'
      then 'vendor'
    else 'buyer'
  end
from auth.users u
on conflict (user_id) do update set
  email = excluded.email,
  full_name = coalesce(public.profiles.full_name, excluded.full_name),
  account_type = excluded.account_type;

insert into public.user_roles (user_id, role)
select
  u.id,
  case
    when lower(coalesce(u.raw_user_meta_data->>'account_type', 'buyer')) = 'vendor'
      then 'vendor'
    else 'customer'
  end
from auth.users u
on conflict (user_id, role) do nothing;

delete from public.user_roles r
where r.role in ('customer', 'vendor')
  and r.role <> (
    select case
      when p.account_type = 'vendor' then 'vendor'
      else 'customer'
    end
    from public.profiles p
    where p.user_id = r.user_id
  );

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;

drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile"
on public.profiles for select
to authenticated
using (auth.uid() = user_id or public.has_role('admin'));

drop policy if exists "Users insert own profile" on public.profiles;
create policy "Users insert own profile"
on public.profiles for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile"
on public.profiles for update
to authenticated
using (auth.uid() = user_id or public.has_role('admin'))
with check (auth.uid() = user_id or public.has_role('admin'));

drop policy if exists "Users read own roles" on public.user_roles;
create policy "Users read own roles"
on public.user_roles for select
to authenticated
using (auth.uid() = user_id or public.has_role('admin'));

grant usage on schema public to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select on public.user_roles to authenticated;
grant execute on function public.has_role(text) to authenticated;
