-- Deaf-Verified: what the status email needs, for the admin only.
-- Lets the notify-status function work with the admin's own sign-in, so it
-- never needs the project's secret key. Safe to run more than once.
create or replace function public.admin_notify_target(p_counter uuid)
returns table (name text, slug text, status text, owner_email text)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then
    raise exception 'not_allowed';
  end if;
  return query
    select c.name, c.slug, c.status, u.email::text
    from public.counters c
    join auth.users u on u.id = c.owner_id
    where c.id = p_counter;
end $$;
revoke all on function public.admin_notify_target(uuid) from public, anon, authenticated;
grant execute on function public.admin_notify_target(uuid) to authenticated;
