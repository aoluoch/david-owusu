-- Admin rights now need all of: being on the admin list, a two-step (aal2)
-- sign-in, and a session that still exists and began in the last 12 hours.
-- Every policy and the compress-image function go through private.is_admin(),
-- so signing out or removing a session takes effect at once.

create function private.admin_status() returns text
language sql stable security definer set search_path = ''
as $$
  select case
    when not exists (select 1 from private.admins a where a.user_id = (select auth.uid()))
      then 'none'
    when not exists (
      select 1 from auth.sessions s
      where s.id = ((select auth.jwt()) ->> 'session_id')::uuid
        and s.user_id = (select auth.uid())
        and s.created_at > now() - interval '12 hours')
      then 'expired'
    when coalesce((select auth.jwt()) ->> 'aal', '') <> 'aal2'
      then 'needs_mfa'
    else 'ok'
  end;
$$;
revoke all on function private.admin_status() from public, anon;
grant execute on function private.admin_status() to authenticated;

create or replace function private.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select private.admin_status() = 'ok'; $$;

-- Tells the sign-in page which step comes next. Only ever about the caller.
create function public.admin_status() returns text
language sql stable security invoker set search_path = ''
as $$ select private.admin_status(); $$;
revoke all on function public.admin_status() from public, anon;
grant execute on function public.admin_status() to authenticated;
