-- Selahu initial schema
-- Run this in Supabase Dashboard -> SQL Editor (or via `supabase db push` if using the CLI)

-- ============================================================
-- PROFILES
-- One row per user, extends auth.users. Holds subscription state
-- and the shared growth tree's cumulative progress.
-- ============================================================
create type subscription_tier as enum ('tree', 'grove');

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  subscription_tier subscription_tier not null default 'tree',
  revenuecat_customer_id text,
  growth_points integer not null default 0,
  created_at timestamptz not null default now()
);

-- Auto-create a profile row whenever a new auth user signs up
create function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, new.raw_user_meta_data ->> 'display_name');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- IDENTITIES
-- ============================================================
create table identities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  vision text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  archived_at timestamptz
);

create index identities_user_id_idx on identities(user_id);

-- Free tier ("tree") is capped at 3 active identities.
-- This is a server-side backstop -- the app should already prevent this in the UI.
create function public.enforce_identity_limit()
returns trigger as $$
declare
  active_count integer;
  tier subscription_tier;
begin
  select subscription_tier into tier from profiles where id = new.user_id;

  select count(*) into active_count
  from identities
  where user_id = new.user_id and archived_at is null;

  if tier = 'tree' and active_count >= 3 then
    raise exception 'identity_limit_reached' using errcode = 'P0001';
  end if;

  return new;
end;
$$ language plpgsql security definer;

create trigger before_identity_insert
  before insert on identities
  for each row execute procedure public.enforce_identity_limit();

-- ============================================================
-- IDENTITY ACTIONS (the 2-3 concrete actions per identity)
-- ============================================================
create table identity_actions (
  id uuid primary key default gen_random_uuid(),
  identity_id uuid not null references identities(id) on delete cascade,
  text text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index identity_actions_identity_id_idx on identity_actions(identity_id);

-- ============================================================
-- DAILY LOGS
-- One row per (user, identity, day). Tracks whether the identity
-- was "lived" that day, "not today"'d, and which actions were checked.
-- ============================================================
create type daily_log_status as enum ('lived', 'not_today');

create table daily_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  identity_id uuid not null references identities(id) on delete cascade,
  log_date date not null default current_date,
  status daily_log_status not null,
  completed_action_ids uuid[] not null default '{}',
  created_at timestamptz not null default now(),
  unique (user_id, identity_id, log_date)
);

create index daily_logs_user_date_idx on daily_logs(user_id, log_date);

-- Growth tree only grows on 'lived' status, once per identity per day
-- (guaranteed by the unique constraint above), and never decreases.
create function public.on_daily_log_insert()
returns trigger as $$
begin
  if new.status = 'lived' then
    update profiles
    set growth_points = growth_points + 1
    where id = new.user_id;
  end if;
  return new;
end;
$$ language plpgsql security definer;

create trigger after_daily_log_insert
  after insert on daily_logs
  for each row execute procedure public.on_daily_log_insert();

-- ============================================================
-- REFLECTIONS
-- One per user per day (appears after all identities are closed out)
-- ============================================================
create table reflections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  reflection_date date not null default current_date,
  mood text, -- e.g. 'yes' | 'partly' | 'not_today' (matches the 3 mood icons in mockup)
  content text not null default '',
  created_at timestamptz not null default now(),
  unique (user_id, reflection_date)
);

-- ============================================================
-- ROW LEVEL SECURITY
-- Every table: users can only read/write their own rows.
-- ============================================================
alter table profiles enable row level security;
alter table identities enable row level security;
alter table identity_actions enable row level security;
alter table daily_logs enable row level security;
alter table reflections enable row level security;

create policy "own profile" on profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "own identities" on identities
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own identity actions" on identity_actions
  for all using (
    exists (select 1 from identities i where i.id = identity_id and i.user_id = auth.uid())
  ) with check (
    exists (select 1 from identities i where i.id = identity_id and i.user_id = auth.uid())
  );

create policy "own daily logs" on daily_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own reflections" on reflections
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
