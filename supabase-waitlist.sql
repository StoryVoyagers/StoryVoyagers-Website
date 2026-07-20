-- Story Voyagers website waitlist table
-- Run this once in the Supabase SQL editor (project ysvgoqcowehbietiuxyw).

create table if not exists public.waitlist_signups (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  child_age_band text check (child_age_band in ('5-6', '7-8', '9+')),
  role text check (role in ('parent', 'educator', 'homeschooler', 'other')),
  beta_interest boolean not null default false,
  marketing_consent boolean not null default false,
  source text default 'website',
  notified_at timestamptz,          -- set when the launch email is sent
  created_at timestamptz not null default now()
);

alter table public.waitlist_signups enable row level security;

-- Anonymous visitors may only INSERT (never read, update, or delete).
create policy "waitlist_public_insert"
  on public.waitlist_signups
  for insert
  to anon
  with check (true);

-- No select policy for anon → signups are write-only from the website.
-- Read the list from the Supabase dashboard or with the service role key.
