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
