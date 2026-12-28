-- AcneScan Supabase Schema (Hybrid Privacy-First Architecture)
-- Accounts, profiles, and scan results are stored in Supabase Postgres.
-- Face photos NEVER leave the user's device and have NO column here.
--
-- Run this entire file once in: Supabase Dashboard -> SQL Editor -> New query

-- 1. Profiles table (1-to-1 with Supabase Auth users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'User',
  skin_type text not null default 'Combination'
    check (skin_type in ('Oily', 'Dry', 'Combination', 'Normal', 'Sensitive')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Keep updated_at current on profile edits
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Auto-create profile row whenever a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, skin_type)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), split_part(new.email, '@', 1), 'User'),
    'Combination'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;

drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 2. Scan records table (metadata & results only — NO photos)
create table if not exists public.scan_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  label text not null check (label in ('Normal', 'Whiteheads', 'Blackheads')),
  confidence integer not null check (confidence >= 50 and confidence <= 99),
  acne_score real not null default 0 check (acne_score >= 0.0 and acne_score <= 1.0),
  regions text[] not null default '{}',
  scanned_at timestamptz not null default now()
);

create index if not exists idx_scan_records_user_date
  on public.scan_records (user_id, scanned_at desc);

alter table public.scan_records enable row level security;

drop policy if exists "Users can read own scans" on public.scan_records;
create policy "Users can read own scans"
  on public.scan_records for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own scans" on public.scan_records;
create policy "Users can insert own scans"
  on public.scan_records for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own scans" on public.scan_records;
create policy "Users can delete own scans"
  on public.scan_records for delete
  using (auth.uid() = user_id);

-- 3. Per-region TFLite predictions (5 facial zones per real on-device scan)
create table if not exists public.region_predictions (
  id bigint generated always as identity primary key,
  scan_id uuid not null references public.scan_records (id) on delete cascade,
  region_name text not null
    check (region_name in ('forehead', 'left cheek', 'right cheek', 'nose', 'chin')),
  top_label text not null
    check (top_label in ('normal', 'whiteheads', 'blackheads')),
  prob_normal real not null,
  prob_whiteheads real not null,
  prob_blackheads real not null,
  unique (scan_id, region_name)
);

create index if not exists idx_region_predictions_scan
  on public.region_predictions (scan_id);

alter table public.region_predictions enable row level security;

drop policy if exists "Users can read own region predictions" on public.region_predictions;
create policy "Users can read own region predictions"
  on public.region_predictions for select
  using (
    exists (
      select 1 from public.scan_records s
      where s.id = scan_id and s.user_id = auth.uid()
    )
  );

drop policy if exists "Users can insert own region predictions" on public.region_predictions;
create policy "Users can insert own region predictions"
  on public.region_predictions for insert
  with check (
    exists (
      select 1 from public.scan_records s
      where s.id = scan_id and s.user_id = auth.uid()
    )
  );

-- 4. Dermatologist clinics directory (public read-only; manage rows in Supabase Dashboard)
create table if not exists public.dermatologist_clinics (
  id uuid primary key default gen_random_uuid(),
  doctor_name text not null,
  clinic_name text not null,
  location text not null,
  phone_url text not null,
  map_query text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_dermatologist_clinics_active_name
  on public.dermatologist_clinics (is_active, doctor_name);

alter table public.dermatologist_clinics enable row level security;

drop policy if exists "Anyone can read active dermatologist clinics" on public.dermatologist_clinics;
create policy "Anyone can read active dermatologist clinics"
  on public.dermatologist_clinics for select
  to anon, authenticated
  using (is_active = true);
