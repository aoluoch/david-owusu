-- Schema, access rules and storage for the David Owusu website.
-- Model: visitors read published content and submit forms; only users listed in
-- private.admins can read submissions or change anything.

-- ---------------------------------------------------------------- admin check
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create table private.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table private.admins enable row level security;
revoke all on private.admins from public, anon, authenticated;

-- SECURITY DEFINER so policies can consult the otherwise unreadable admin list.
-- It only ever reports on the calling user.
create function private.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from private.admins a where a.user_id = (select auth.uid()));
$$;
revoke all on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated;

-- API-callable wrapper used by the dashboard to decide what to show.
create function public.is_admin() returns boolean
language sql stable security invoker set search_path = ''
as $$ select private.is_admin(); $$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

create function private.set_updated_at() returns trigger
language plpgsql set search_path = ''
as $$ begin new.updated_at := now(); return new; end; $$;

-- --------------------------------------------------------------------- tables
create table public.site_content (
  id text primary key default 'main' check (id = 'main'),
  data jsonb not null default '{}'::jsonb
    check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 1000000),
  updated_at timestamptz not null default now()
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 200),
  title text not null check (length(title) between 1 and 255),
  event_date text not null default '' check (length(event_date) <= 255),
  location text not null default '' check (length(location) <= 255),
  image_url text not null default '' check (length(image_url) <= 2000 and image_url ~* '^(https?://|/|$)'),
  image_alt text not null default '' check (length(image_alt) <= 500),
  cta_label text not null default 'Register Now' check (length(cta_label) <= 255),
  cta_to text not null default '' check (length(cta_to) <= 2000),
  registration_enabled boolean not null default true,
  featured boolean not null default false,
  description text not null default '' check (length(description) <= 5000),
  body text not null default '' check (length(body) <= 500000),
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index events_published_order_idx on public.events (sort_order, created_at) where published;

create table public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 200),
  title text not null check (length(title) between 1 and 255),
  excerpt text not null default '' check (length(excerpt) <= 2000),
  body text not null default '' check (length(body) <= 500000),
  cover_image_url text not null default '' check (length(cover_image_url) <= 2000 and cover_image_url ~* '^(https?://|/|$)'),
  cover_image_alt text not null default '' check (length(cover_image_alt) <= 500),
  author text not null default '' check (length(author) <= 255),
  tags text[] not null default '{}' check (cardinality(tags) <= 30),
  published boolean not null default false,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index blog_posts_published_idx on public.blog_posts (published_at desc) where published;

create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('Speaking Invitation', 'Partnership', 'Business Inquiry',
    'Prayer Request', 'Media Request', 'Event Registration', 'General')),
  name text not null check (length(btrim(name)) between 1 and 200),
  email text not null check (length(email) <= 254 and email ~ '^[^@[:space:]<>]+@[^@[:space:]<>]+\.[^@[:space:]<>]+$'),
  phone text not null default '' check (length(phone) <= 50),
  organization text not null default '' check (length(organization) <= 255),
  subject text not null default '' check (length(subject) <= 500),
  message text not null check (length(btrim(message)) between 1 and 5000),
  event_id uuid references public.events (id) on delete set null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create index submissions_created_at_idx on public.submissions (created_at desc);
create index submissions_event_id_idx on public.submissions (event_id);

create trigger site_content_updated_at before update on public.site_content
  for each row execute function private.set_updated_at();
create trigger events_updated_at before update on public.events
  for each row execute function private.set_updated_at();
create trigger blog_posts_updated_at before update on public.blog_posts
  for each row execute function private.set_updated_at();

-- ------------------------------------------------- spam limits on public forms
create table private.submission_log (
  id bigint generated always as identity primary key,
  ip_hash text not null,
  created_at timestamptz not null default now()
);
create index submission_log_ip_idx on private.submission_log (ip_hash, created_at);
create index submission_log_created_idx on private.submission_log (created_at);
alter table private.submission_log enable row level security;
revoke all on private.submission_log from public, anon, authenticated;

create function private.guard_submission() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  headers json := nullif(current_setting('request.headers', true), '')::json;
  ip text;
  hashed text;
begin
  -- Event registrations carry the real event title, not one sent by the client.
  if new.event_id is not null then
    select e.title into new.subject from public.events e where e.id = new.event_id;
  end if;

  if headers is null then
    return new; -- direct database access, not a web request
  end if;

  -- cf-connecting-ip is set by the edge and cannot be supplied by the visitor.
  ip := coalesce(headers ->> 'cf-connecting-ip',
                 btrim(split_part(headers ->> 'x-forwarded-for', ',', 1)), 'unknown');
  hashed := encode(sha256(convert_to('do-forms:' || ip, 'UTF8')), 'hex');

  perform pg_advisory_xact_lock(hashtextextended(hashed, 0));
  delete from private.submission_log where created_at < now() - interval '1 day';

  if (select count(*) from private.submission_log l
      where l.ip_hash = hashed and l.created_at > now() - interval '10 minutes') >= 5
     or (select count(*) from private.submission_log l
      where l.created_at > now() - interval '1 hour') >= 300 then
    raise exception 'Too many messages. Please try again later.' using errcode = 'PT429';
  end if;

  insert into private.submission_log (ip_hash) values (hashed);
  return new;
end;
$$;
revoke all on function private.guard_submission() from public, anon, authenticated;
revoke all on function private.set_updated_at() from public, anon, authenticated;

create trigger submissions_guard before insert on public.submissions
  for each row execute function private.guard_submission();

-- --------------------------------------------------------- privileges and RLS
alter table public.site_content enable row level security;
alter table public.events enable row level security;
alter table public.blog_posts enable row level security;
alter table public.submissions enable row level security;

revoke all on public.site_content, public.events, public.blog_posts, public.submissions
  from public, anon, authenticated;

grant select on public.site_content, public.events, public.blog_posts to anon, authenticated;
grant insert, update on public.site_content to authenticated;
grant insert, update, delete on public.events, public.blog_posts to authenticated;
-- Visitors may fill in only these columns; id, read and created_at are server-set.
grant insert (type, name, email, phone, organization, subject, message, event_id)
  on public.submissions to anon, authenticated;
grant select, delete on public.submissions to authenticated;
grant update (read) on public.submissions to authenticated;

create policy "Anyone reads site content" on public.site_content
  for select to anon, authenticated using (true);
create policy "Admins create site content" on public.site_content
  for insert to authenticated with check ((select private.is_admin()));
create policy "Admins update site content" on public.site_content
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "Visitors read published events" on public.events
  for select to anon using (published);
create policy "Users read published events, admins all" on public.events
  for select to authenticated using (published or (select private.is_admin()));
create policy "Admins create events" on public.events
  for insert to authenticated with check ((select private.is_admin()));
create policy "Admins update events" on public.events
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins delete events" on public.events
  for delete to authenticated using ((select private.is_admin()));

create policy "Visitors read published posts" on public.blog_posts
  for select to anon using (published);
create policy "Users read published posts, admins all" on public.blog_posts
  for select to authenticated using (published or (select private.is_admin()));
create policy "Admins create posts" on public.blog_posts
  for insert to authenticated with check ((select private.is_admin()));
create policy "Admins update posts" on public.blog_posts
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins delete posts" on public.blog_posts
  for delete to authenticated using ((select private.is_admin()));

-- Registrations are accepted only for published events that are open.
create policy "Visitors submit forms" on public.submissions
  for insert to anon, authenticated with check (
    case when type = 'Event Registration'
      then exists (select 1 from public.events e
                   where e.id = event_id and e.published and e.registration_enabled)
      else event_id is null
    end
  );
create policy "Admins read submissions" on public.submissions
  for select to authenticated using ((select private.is_admin()));
create policy "Admins update submissions" on public.submissions
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins delete submissions" on public.submissions
  for delete to authenticated using ((select private.is_admin()));

-- -------------------------------------------------------------------- storage
-- Public bucket: files are served by URL, but listing and writing need an admin.
-- SVG is excluded because it can carry scripts.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/avif']);

create policy "Admins list media" on storage.objects
  for select to authenticated using (bucket_id = 'media' and (select private.is_admin()));
create policy "Admins upload media" on storage.objects
  for insert to authenticated with check (bucket_id = 'media' and (select private.is_admin()));
create policy "Admins update media" on storage.objects
  for update to authenticated using (bucket_id = 'media' and (select private.is_admin()))
  with check (bucket_id = 'media' and (select private.is_admin()));
create policy "Admins delete media" on storage.objects
  for delete to authenticated using (bucket_id = 'media' and (select private.is_admin()));

-- ------------------------------------------------------------------- realtime
alter publication supabase_realtime add table public.site_content, public.events, public.blog_posts;
