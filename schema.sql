-- Soul Wave 100-Day Tracker: run this ONCE in Supabase → SQL Editor → New query → Run.

-- One row holds the whole tracker (as JSON). "rev" goes up by one on every save.
create table if not exists public.tracker (
  id         text primary key,
  data       jsonb not null default '{}'::jsonb,
  rev        integer not null default 0,
  updated_at timestamptz not null default now()
);

-- A history log of every change (handy if you ever need to undo something).
create table if not exists public.tracker_log (
  id     bigserial primary key,
  at     timestamptz not null default now(),
  source text,
  ops    jsonb
);

-- Lock both tables: nobody can read/write them directly from the internet.
-- Only the website's server (using your secret key) can.
alter table public.tracker     enable row level security;
alter table public.tracker_log enable row level security;
revoke all on public.tracker, public.tracker_log from anon, authenticated;
grant select, insert, update, delete on public.tracker, public.tracker_log to service_role;
grant usage, select on sequence public.tracker_log_id_seq to service_role;
