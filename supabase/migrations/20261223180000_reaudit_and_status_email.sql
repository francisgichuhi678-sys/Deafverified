-- Deaf-Verified: badge dates, yearly re-audit, and status-change emails.
-- Run after 20261223120000_insights_admin.sql. Safe to run more than once.

-- 1. When a counter got its badge ---------------------------------------------
-- The badge lasts 12 months from verified_at. After that the board shows
-- "re-audit due" instead of the badge until the team audits it again.
alter table public.counters add column if not exists verified_at timestamptz;

-- Anyone may read the date (it is shown next to the public badge).
-- Businesses still cannot set it: it is not in their insert/update grants.
grant select (verified_at) on public.counters to anon, authenticated;

-- 2. Setting a status also sets or clears the badge date ----------------------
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
  update public.counters
     set status = p_status,
         verified_at = case when p_status = 'verified' then now() else null end
   where id = p_counter;
  insert into public.status_log (counter_id, old_status, new_status, note, changed_by)
  values (p_counter, v_old, p_status, left(coalesce(p_note, ''), 500), auth.uid());
end $$;
revoke all on function public.admin_set_status(uuid, text, text) from public, anon, authenticated;
grant execute on function public.admin_set_status(uuid, text, text) to authenticated;

-- 3. Admin list now includes the badge date -----------------------------------
drop function if exists public.admin_list_counters();
create function public.admin_list_counters()
returns table (
  id uuid, slug text, name text, area text, category text, status text,
  owner_email text, created_at timestamptz, views_30d bigint, last_note text,
  verified_at timestamptz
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
           (select l.note from public.status_log l where l.counter_id = c.id order by l.changed_at desc limit 1),
           c.verified_at
    from public.counters c
    join auth.users u on u.id = c.owner_id
    order by c.created_at desc;
end $$;
revoke all on function public.admin_list_counters() from public, anon, authenticated;
grant execute on function public.admin_list_counters() to authenticated;
