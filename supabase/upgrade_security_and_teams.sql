-- MedRound Security & Team Sync Upgrade SQL
-- Run this in Supabase SQL Editor:
-- Step 1: Add teams JSONB column so team colors & added/deleted teams sync across all devices.
alter table public.rooms
  add column if not exists teams jsonb;

-- Step 2 (PDPA Lockdown):
-- IMPORTANT: Only run the lines below AFTER you have added SUPABASE_SERVICE_ROLE_KEY
-- (your Supabase "Secret key" sb_secret_...) into Vercel -> Settings -> Environment Variables
-- and redeployed! Once locked down, nobody can read/write patients directly with the public key.
--
-- revoke all on table public.rooms from anon, authenticated;
-- revoke all on table public.patients from anon, authenticated;
-- drop policy if exists "Allow room access" on public.rooms;
-- drop policy if exists "Allow patient access" on public.patients;
-- grant usage on schema public to service_role;
-- grant all on table public.rooms to service_role;
-- grant all on table public.patients to service_role;
