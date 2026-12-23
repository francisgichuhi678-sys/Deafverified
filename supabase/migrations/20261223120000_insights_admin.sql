-- Deaf-Verified, Phase 2 step 2: counter insights and the admin dashboard.
-- Run once in the Supabase SQL editor after 20261223000000_counters.sql.
--
-- Privacy: an event records only which counter, what kind of tap, which phrase
-- and when. No names, phone numbers, IP addresses, typed text or device details.

-- 1. Counter events (anonymous usage counts) ---------------------------------

create table public.counter_events (
  id          bigint generated always as identity primary key,
  counter_id  uuid not null references public.counters (id) on delete cascade,
  kind        text not null check (kind in ('view', 'phrase', 'tile', 'typed')),
  phrase_id   text check (phrase_id is null or phrase_id ~ '^[a-z0-9-]{1,40}$'),
  created_at  timestamptz not null default now()
);
create index counter_events_counter_time_idx on public.counter_events (counter_id, created_at desc);

alter table public.counter_events enable row level security;
revoke all on public.counter_events from anon, authenticated;
-- No direct reads or writes for anyone: events go in through log_counter_event()
-- and come out only as totals through the functions below.

-- 2. Admins and the status log ------------------------------------------------

create table public.admins (
  user_id     uuid primary key references auth.users (id) on delete cascade,
  added_at    timestamptz not null default now()
);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

create table public.status_log (
  id          bigint generated always as identity primary key,
  counter_id  uuid not null references public.counters (id) on delete cascade,
  old_status  text not null,
  new_status  text not null,
  note        text not null default '' check (char_length(note) <= 500),
  changed_by  uuid not null references auth.users (id),
  changed_at  timestamptz not null default now()
);
alter table public.status_log enable row level security;
revoke all on public.status_log from anon, authenticated;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid())
$$;
revoke all on function public.is_admin() from public, anon, authenticated;
grant execute on function public.is_admin() to authenticated;

-- 3. Logging a tap (anyone, including customers who never sign in) -----------

create or replace function public.log_counter_event(p_slug text, p_kind text, p_phrase text default null)
returns void
language plpgsql security definer set search_path = public as $$
declare
  v_counter uuid;
begin
  if p_kind not in ('view', 'phrase', 'tile', 'typed') then
    return;
  end if;
  select id into v_counter from public.counters where slug = p_slug;
  if v_counter is null then
    return;
  end if;
  -- Flood guard: at most 120 events per counter per minute.
  if (select count(*) from public.counter_events
      where counter_id = v_counter and created_at > now() - interval '1 minute') >= 120 then
    return;
  end if;
  insert into public.counter_events (counter_id, kind, phrase_id)
  values (v_counter, p_kind,
          case when p_kind = 'phrase' and p_phrase ~ '^[a-z0-9-]{1,40}$' then p_phrase else null end);
end $$;
revoke all on function public.log_counter_event(text, text, text) from public, anon, authenticated;
grant execute on function public.log_counter_event(text, text, text) to anon, authenticated;

-- 4. Insights for a business owner (own counters only) -----------------------

create or replace function public.counter_insights(p_counter uuid, p_days int default 30)
returns json
language plpgsql stable security definer set search_path = public as $$
declare
  v_days int := least(greatest(coalesce(p_days, 30), 1), 90);
  v_since timestamptz := date_trunc('day', now()) - make_interval(days => v_days - 1);
begin
  if not exists (
    select 1 from public.counters
    where id = p_counter and (owner_id = auth.uid() or public.is_admin())
  ) then
    raise exception 'not_allowed';
  end if;
  return json_build_object(
    'days', v_days,
    'views', (select count(*) from public.counter_events
              where counter_id = p_counter and kind = 'view' and created_at >= v_since),
    'taps', (select count(*) from public.counter_events
             where counter_id = p_counter and kind in ('phrase', 'tile', 'typed') and created_at >= v_since),
    'by_day', (select coalesce(json_agg(json_build_object('day', d::date, 'views', coalesce(c.n, 0)) order by d), '[]'::json)
               from generate_series(v_since, date_trunc('day', now()), interval '1 day') as d
               left join (select date_trunc('day', created_at) as day, count(*) as n
                          from public.counter_events
                          where counter_id = p_counter and kind = 'view' and created_at >= v_since
                          group by 1) c on c.day = d),
    'top_phrases', (select coalesce(json_agg(json_build_object('phrase', phrase_id, 'taps', n) order by n desc), '[]'::json)
                    from (select phrase_id, count(*) as n from public.counter_events
                          where counter_id = p_counter and kind = 'phrase' and phrase_id is not null
                            and created_at >= v_since
                          group by phrase_id order by n desc limit 5) t)
  );
end $$;
revoke all on function public.counter_insights(uuid, int) from public, anon, authenticated;
grant execute on function public.counter_insights(uuid, int) to authenticated;

-- 5. Admin: list every counter, change status with a logged note -------------

create or replace function public.admin_list_counters()
returns table (
  id uuid, slug text, name text, area text, category text, status text,
  owner_email text, created_at timestamptz, views_30d bigint, last_note text
)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then
    raise exception 'not_allowed';
  end if;
  return query
    select c.id, c.slug, c.name, c.area, c.category, c.status,
           u.email::text, c.created_at,
           (select count(*) from public.counter_events e
            where e.counter_id = c.id and e.kind = 'view' and e.created_at > now() - interval '30 days'),
           (select l.note from public.status_log l where l.counter_id = c.id order by l.changed_at desc limit 1)
    from public.counters c
    join auth.users u on u.id = c.owner_id
    order by c.created_at desc;
end $$;
revoke all on function public.admin_list_counters() from public, anon, authenticated;
grant execute on function public.admin_list_counters() to authenticated;

create or replace function public.admin_set_status(p_counter uuid, p_status text, p_note text default '')
returns void
language plpgsql security definer set search_path = public as $$
declare
  v_old text;
begin
  if not public.is_admin() then
    raise exception 'not_allowed';
  end if;
  if p_status not in ('pilot', 'in-progress', 'verified') then
    raise exception 'bad_status';
  end if;
  select status into v_old from public.counters where id = p_counter for update;
  if v_old is null then
    raise exception 'not_found';
  end if;
  update public.counters set status = p_status where id = p_counter;
  insert into public.status_log (counter_id, old_status, new_status, note, changed_by)
  values (p_counter, v_old, p_status, left(coalesce(p_note, ''), 500), auth.uid());
end $$;
revoke all on function public.admin_set_status(uuid, text, text) from public, anon, authenticated;
grant execute on function public.admin_set_status(uuid, text, text) to authenticated;

create or replace function public.admin_status_log(p_counter uuid)
returns table (old_status text, new_status text, note text, changed_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then
    raise exception 'not_allowed';
  end if;
  return query
    select l.old_status, l.new_status, l.note, l.changed_at
    from public.status_log l where l.counter_id = p_counter order by l.changed_at desc limit 20;
end $$;
revoke all on function public.admin_status_log(uuid) from public, anon, authenticated;
grant execute on function public.admin_status_log(uuid) to authenticated;

-- 6. Make yourself admin (run once, after signing in to the site once) --------
-- insert into public.admins (user_id)
--   select id from auth.users where email = 'deafverified0@gmail.com';
