-- Beacon — uptime monitoring & status pages
-- Run this in the Supabase SQL Editor (Dashboard → SQL → New query).

-- ─── Tables ──────────────────────────────────────────────────────────────────

create table public.status_pages (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  slug text not null unique,
  name text not null default 'Status',
  created_at timestamptz not null default now(),
  unique (owner_id)
);

create table public.monitors (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  url text not null,
  method text not null default 'GET' check (method in ('GET', 'HEAD', 'POST')),
  expected_status integer not null default 200,
  interval_seconds integer not null default 300,
  active boolean not null default true,
  is_public boolean not null default true,
  created_at timestamptz not null default now()
);

create index monitors_owner_id_idx on public.monitors (owner_id);

create table public.checks (
  id bigint generated always as identity primary key,
  monitor_id uuid not null references public.monitors (id) on delete cascade,
  ok boolean not null,
  status_code integer,
  response_ms integer,
  error text,
  checked_at timestamptz not null default now()
);

create index checks_monitor_checked_idx on public.checks (monitor_id, checked_at desc);

create table public.incidents (
  id uuid primary key default gen_random_uuid(),
  monitor_id uuid not null references public.monitors (id) on delete cascade,
  started_at timestamptz not null default now(),
  resolved_at timestamptz,
  last_error text
);

create index incidents_monitor_idx on public.incidents (monitor_id, started_at desc);

-- ─── Row Level Security ──────────────────────────────────────────────────────

alter table public.status_pages enable row level security;
alter table public.monitors enable row level security;
alter table public.checks enable row level security;
alter table public.incidents enable row level security;

-- Status pages: owner manages; anyone may read (needed to resolve a public slug).
create policy status_pages_public_read on public.status_pages
  for select using (true);
create policy status_pages_owner_write on public.status_pages
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

-- Monitors: owner sees all of theirs; anyone may read public ones (status page).
create policy monitors_read on public.monitors
  for select using (is_public or owner_id = auth.uid());
create policy monitors_owner_write on public.monitors
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

-- Checks: readable for public monitors or the owner's monitors; owner may insert.
create policy checks_read on public.checks
  for select using (
    monitor_id in (
      select id from public.monitors where is_public or owner_id = auth.uid()
    )
  );
create policy checks_owner_insert on public.checks
  for insert with check (
    monitor_id in (select id from public.monitors where owner_id = auth.uid())
  );

-- Incidents: same visibility as checks; owner may write.
create policy incidents_read on public.incidents
  for select using (
    monitor_id in (
      select id from public.monitors where is_public or owner_id = auth.uid()
    )
  );
create policy incidents_owner_write on public.incidents
  for all using (
    monitor_id in (select id from public.monitors where owner_id = auth.uid())
  ) with check (
    monitor_id in (select id from public.monitors where owner_id = auth.uid())
  );
