-- MedRound — Supabase PostgreSQL Schema
-- Run this script in your Supabase SQL Editor to enable real-time team sync.

create extension if not exists "pgcrypto";

-- 1. Team / Ward Rooms (accessed by Room Code + hashed PIN)
create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  pin_hash text not null,
  created_at timestamptz not null default now()
);

-- 2. Patient Cases (stores full rounding sheet + admission history in JSONB for fast realtime sync)
create table if not exists public.patients (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  bed_number text not null,
  ward text not null default '',
  team text not null default 'A',
  alias text not null,
  age integer,
  sex text not null default 'M',
  admit_date date not null default current_date,
  acuity text not null default 'stable',
  owner_name text not null default '',
  is_archived boolean not null default false,
  data jsonb not null default '{}'::jsonb,
  updated_by text not null default '',
  updated_at timestamptz not null default now()
);

create index if not exists idx_patients_room_id on public.patients(room_id);
create index if not exists idx_patients_bed_number on public.patients(room_id, bed_number);

-- 3. Enable Realtime on patients table
alter publication supabase_realtime add table public.patients;

-- 4. Row Level Security (optional baseline — API route verifies room PIN)
alter table public.rooms enable row level security;
alter table public.patients enable row level security;

-- Note: For quick Room Code + PIN collaboration without user accounts,
-- allow anon key access scoped by room_id (PIN is checked in Next.js /api/rooms).
-- Keep patient data de-identified (Bed + Initials + Age/Sex only) for PDPA safety.
create policy "Allow room access" on public.rooms for all using (true) with check (true);
create policy "Allow patient access" on public.patients for all using (true) with check (true);

-- 5. Grant table permissions for Supabase publishable/anon key
grant usage on schema public to anon, authenticated;
grant all on table public.rooms to anon, authenticated;
grant all on table public.patients to anon, authenticated;
