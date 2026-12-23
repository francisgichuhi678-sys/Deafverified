-- Deaf-Verified, Phase 2 step 1: business accounts and their counters.
-- Run in the Supabase SQL editor (staging first). Safe to read top to bottom:
-- every table has row-level security, and businesses can only touch their own rows.

create extension if not exists pgcrypto;

create table public.counters (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  slug        text not null unique
              check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) between 3 and 70),
  name        text not null check (char_length(btrim(name)) between 1 and 60),
  area        text not null default '' check (char_length(area) <= 60),
  category    text not null check (category in ('health', 'retail', 'food', 'bank')),
  tiles       text[] not null default '{}'
              check (cardinality(tiles) <= 8 and array_to_string(tiles, '') !~ '[<>]'),
  phrases     text[] not null default '{}' check (cardinality(phrases) <= 40),
  -- Only the Deaf-Verified admin may change status (no grant to businesses below).
  status      text not null default 'pilot' check (status in ('pilot', 'in-progress', 'verified')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

comment on table public.counters is 'One QR counter board per row. Public to read; only the owner may edit.';

-- Each tile is at most 40 characters.
create or replace function public.tiles_ok(t text[]) returns boolean
language sql immutable as $$
  select coalesce(bool_and(char_length(x) between 1 and 40), true) from unnest(t) as x
$$;
alter table public.counters add constraint counters_tiles_len check (public.tiles_ok(tiles));

create index counters_owner_idx on public.counters (owner_id);

-- Keep updated_at honest.
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

create trigger counters_touch before update on public.counters
for each row execute function public.touch_updated_at();

-- Limit abuse: at most 5 counters per account during the pilot.
create or replace function public.limit_counters_per_owner() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.counters where owner_id = new.owner_id) >= 5 then
    raise exception 'counter_limit: an account can have at most 5 counters during the pilot';
  end if;
  return new;
end $$;

create trigger counters_limit before insert on public.counters
for each row execute function public.limit_counters_per_owner();

-- Row-level security: on for every request through the website and API.
alter table public.counters enable row level security;

create policy "Anyone can read counters"
  on public.counters for select
  to anon, authenticated
  using (true);

create policy "Owners add their own counters"
  on public.counters for insert
  to authenticated
  with check (owner_id = auth.uid());

create policy "Owners edit their own counters"
  on public.counters for update
  to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

create policy "Owners delete their own counters"
  on public.counters for delete
  to authenticated
  using (owner_id = auth.uid());

-- Column privileges: the public never sees owner_id; businesses can never set
-- status, owner_id, id or the timestamps themselves.
revoke all on public.counters from anon, authenticated;
grant select (id, slug, name, area, category, tiles, phrases, status, created_at, updated_at)
  on public.counters to anon;
grant select on public.counters to authenticated;
grant insert (slug, name, area, category, tiles, phrases) on public.counters to authenticated;
grant update (name, area, category, tiles, phrases) on public.counters to authenticated;
grant delete on public.counters to authenticated;
