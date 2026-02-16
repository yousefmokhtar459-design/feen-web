-- Feen schema: live locations + sharing by email (secure via RLS)

-- 1) Live location table
create table if not exists public.live_locations (
  user_id uuid primary key references auth.users(id) on delete cascade,
  lat double precision not null,
  lng double precision not null,
  accuracy_m double precision,
  updated_at timestamptz not null default now()
);

alter table public.live_locations enable row level security;

-- Only owner can insert/update/delete their own row
create policy "live_locations_owner_upsert"
on public.live_locations
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- 2) Sharing rules: owner shares with a viewer email
create table if not exists public.location_shares (
  owner_id uuid not null references auth.users(id) on delete cascade,
  viewer_email text not null,
  created_at timestamptz not null default now(),
  primary key (owner_id, viewer_email)
);

alter table public.location_shares enable row level security;

-- Owner manages their share list
create policy "shares_owner_manage"
on public.location_shares
for all
using (auth.uid() = owner_id)
with check (auth.uid() = owner_id);

-- 3) A view to fetch locations shared WITH current user's email
-- SECURITY INVOKER view: respects RLS of underlying tables.
create or replace view public.v_shared_live_locations as
select
  ll.user_id,
  ll.lat,
  ll.lng,
  ll.accuracy_m,
  ll.updated_at,
  u.email
from public.live_locations ll
join auth.users u on u.id = ll.user_id
where exists (
  select 1
  from public.location_shares s
  where s.owner_id = ll.user_id
    and lower(s.viewer_email) = lower(auth.email())
);

-- Because auth.users is not directly selectable by anon, we expose email through a helper function
-- Create a SECURITY DEFINER function to get email for a user id, but only when it is shared to you.
create or replace function public.get_shared_email(p_owner uuid)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select u.email
  from auth.users u
  where u.id = p_owner
    and exists (
      select 1 from public.location_shares s
      where s.owner_id = p_owner
        and lower(s.viewer_email) = lower(auth.email())
    );
$$;

revoke all on function public.get_shared_email(uuid) from public;
grant execute on function public.get_shared_email(uuid) to anon, authenticated;

-- Replace view to use the function (avoid direct auth.users access)
create or replace view public.v_shared_live_locations as
select
  ll.user_id,
  ll.lat,
  ll.lng,
  ll.accuracy_m,
  ll.updated_at,
  public.get_shared_email(ll.user_id) as email
from public.live_locations ll
where exists (
  select 1
  from public.location_shares s
  where s.owner_id = ll.user_id
    and lower(s.viewer_email) = lower(auth.email())
);

grant select on public.v_shared_live_locations to anon, authenticated;

-- Optional: allow only authenticated users to read from view
-- (recommended)
revoke select on public.v_shared_live_locations from anon;

