-- One admin is the owner. Only the owner can see, add, reset or remove other
-- admins; nobody, including the owner, can change the owner's row through the API.

alter table private.admins add column is_owner boolean not null default false;
create unique index admins_single_owner_idx on private.admins (is_owner) where is_owner;

-- The first admin of an existing site becomes its owner.
update private.admins set is_owner = true
where user_id = (select user_id from private.admins order by created_at, user_id limit 1);

-- Same conditions as any admin (two-step, recent, live session), plus ownership.
create function private.is_owner() returns boolean
language sql stable security definer set search_path = ''
as $$
  select private.admin_status() = 'ok'
    and exists (select 1 from private.admins a
                where a.user_id = (select auth.uid()) and a.is_owner);
$$;

create function private.require_owner() returns void
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not private.is_owner() then
    raise exception 'Only the site owner can manage admins.' using errcode = '42501';
  end if;
end;
$$;

create function private.list_admins()
returns table (user_id uuid, email text, is_owner boolean, ready boolean,
               added_at timestamptz, last_sign_in_at timestamptz)
language plpgsql stable security definer set search_path = ''
as $$
begin
  perform private.require_owner();
  return query
    select a.user_id, u.email::text, a.is_owner,
           exists (select 1 from auth.mfa_factors f
                   where f.user_id = a.user_id and f.status = 'verified'),
           a.created_at, u.last_sign_in_at
    from private.admins a join auth.users u on u.id = a.user_id
    order by a.is_owner desc, a.created_at;
end;
$$;

-- Makes an existing account an admin, or resets one that already is. Whatever
-- could sign in to the account before (password, sessions, authenticator app,
-- pending emailed links) stops working, so only the new setup link opens it.
create function private.grant_admin(target_email text) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  target uuid;
begin
  perform private.require_owner();
  select u.id into target from auth.users u
  where lower(u.email) = lower(btrim(target_email)) and not u.is_sso_user;
  if target is null then
    raise exception 'No account uses this email.' using errcode = 'P0002';
  end if;
  if exists (select 1 from private.admins a where a.user_id = target and a.is_owner) then
    raise exception 'The owner cannot be changed.' using errcode = '42501';
  end if;

  delete from auth.sessions s where s.user_id = target;
  delete from auth.mfa_factors f where f.user_id = target;
  delete from auth.one_time_tokens t where t.user_id = target;
  update auth.users u
  set encrypted_password = '', email_confirmed_at = coalesce(u.email_confirmed_at, now())
  where u.id = target;

  insert into private.admins (user_id) values (target) on conflict (user_id) do nothing;
  return target;
end;
$$;

create function private.remove_admin(target uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform private.require_owner();
  if exists (select 1 from private.admins a where a.user_id = target and a.is_owner) then
    raise exception 'The owner cannot be removed.' using errcode = '42501';
  end if;
  delete from private.admins a where a.user_id = target;
  if not found then
    raise exception 'This person is not an admin.' using errcode = 'P0002';
  end if;
  delete from auth.sessions s where s.user_id = target;
end;
$$;

-- API-callable wrappers. They run as the caller; the checks are in `private`.
create function public.is_owner() returns boolean
language sql stable security invoker set search_path = ''
as $$ select private.is_owner(); $$;

create function public.list_admins()
returns table (user_id uuid, email text, is_owner boolean, ready boolean,
               added_at timestamptz, last_sign_in_at timestamptz)
language sql stable security invoker set search_path = ''
as $$ select * from private.list_admins(); $$;

create function public.grant_admin(target_email text) returns uuid
language sql security invoker set search_path = ''
as $$ select private.grant_admin(target_email); $$;

create function public.remove_admin(target uuid) returns void
language sql security invoker set search_path = ''
as $$ select private.remove_admin(target); $$;

revoke all on function
  private.is_owner(), private.require_owner(), private.list_admins(),
  private.grant_admin(text), private.remove_admin(uuid),
  public.is_owner(), public.list_admins(), public.grant_admin(text), public.remove_admin(uuid)
from public, anon, authenticated;
grant execute on function
  private.is_owner(), private.list_admins(), private.grant_admin(text), private.remove_admin(uuid),
  public.is_owner(), public.list_admins(), public.grant_admin(text), public.remove_admin(uuid)
to authenticated;
