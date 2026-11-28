-- Run this once in Supabase → SQL Editor → New query → Run.
-- It creates the table that stores early-access signups.

create table if not exists public.subscribers (
  id           bigint generated always as identity primary key,
  name         text        not null check (char_length(name) between 2 and 60),
  contact      text        not null unique,          -- email (lower-case) or phone (digits)
  contact_type text        not null check (contact_type in ('email', 'phone')),
  source       text        not null default 'website',
  created_at   timestamptz not null default now()
);

-- Lock the table: nobody can read or write it from the browser.
-- The website's server function uses the secret key, which bypasses this.
alter table public.subscribers enable row level security;
