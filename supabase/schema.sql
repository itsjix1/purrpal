-- Private backup data is visible only to its owner.
create table if not exists public.care_backups (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.care_backups enable row level security;
grant select, insert, update, delete on public.care_backups to authenticated;
drop policy if exists "Owners manage their care backup" on public.care_backups;
create policy "Owners manage their care backup" on public.care_backups
  for all to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- This table intentionally contains only fields approved for community display.
create table if not exists public.cat_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  is_public boolean not null default false,
  share_approximate_location boolean not null default false,
  region_code text,
  display_name text not null default 'Cat parent' check (char_length(display_name) <= 60),
  cat_name text not null check (char_length(cat_name) <= 60),
  breed text not null default '' check (char_length(breed) <= 80),
  avatar_url text,
  bio text check (char_length(bio) <= 180),
  updated_at timestamptz not null default now(),
  check (not share_approximate_location or region_code is not null)
);
alter table public.cat_profiles enable row level security;
revoke all on public.cat_profiles from anon, authenticated;
grant insert, update, delete on public.cat_profiles to authenticated;
drop policy if exists "Owners manage their safe profile fields" on public.cat_profiles;
create policy "Owners manage their safe profile fields" on public.cat_profiles
  for all to authenticated using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create table if not exists public.cat_blocks (
  owner_id uuid not null references auth.users(id) on delete cascade,
  blocked_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(owner_id, blocked_id),
  check(owner_id <> blocked_id)
);
alter table public.cat_blocks enable row level security;
grant select, insert, delete on public.cat_blocks to authenticated;
drop policy if exists "Owners manage their blocks" on public.cat_blocks;
create policy "Owners manage their blocks" on public.cat_blocks
  for all to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

create or replace function public.list_cat_community()
returns table(id uuid, display_name text, cat_name text, breed text, avatar_url text, bio text)
language sql stable security definer set search_path = ''
as $$
  select p.id,p.display_name,p.cat_name,p.breed,p.avatar_url,p.bio
  from public.cat_profiles p
  where p.is_public and p.id <> (select auth.uid())
    and not exists (select 1 from public.cat_blocks b where
      (b.owner_id=(select auth.uid()) and b.blocked_id=p.id) or
      (b.owner_id=p.id and b.blocked_id=(select auth.uid())))
  order by p.updated_at desc limit 100;
$$;
revoke all on function public.list_cat_community() from public, anon;
grant execute on function public.list_cat_community() to authenticated;

-- The function compares opaque coarse region codes server-side and never returns them.
create or replace function public.find_nearby_cat_owners()
returns table(id uuid, display_name text, cat_name text, breed text, avatar_url text, bio text)
language sql stable security definer set search_path = ''
as $$
  select p.id,p.display_name,p.cat_name,p.breed,
    case when p.is_public then p.avatar_url else null end,
    case when p.is_public then p.bio else null end
  from public.cat_profiles me join public.cat_profiles p
    on p.region_code=me.region_code and p.share_approximate_location
  where me.id=(select auth.uid()) and me.share_approximate_location
    and p.id<>me.id
    and not exists (select 1 from public.cat_blocks b where
      (b.owner_id=me.id and b.blocked_id=p.id) or (b.owner_id=p.id and b.blocked_id=me.id))
  limit 100;
$$;
revoke all on function public.find_nearby_cat_owners() from public, anon;
grant execute on function public.find_nearby_cat_owners() to authenticated;

create table if not exists public.community_reactions (
  sender_id uuid not null references auth.users(id) on delete cascade,
  recipient_id uuid not null references auth.users(id) on delete cascade,
  reaction text not null check (reaction in ('paw','heart','wave')),
  updated_at timestamptz not null default now(),
  primary key(sender_id,recipient_id),
  check(sender_id <> recipient_id)
);
alter table public.community_reactions enable row level security;
grant select, insert, update, delete on public.community_reactions to authenticated;
drop policy if exists "Participants see and send reactions" on public.community_reactions;
create policy "Participants see and send reactions" on public.community_reactions
  for all to authenticated using ((select auth.uid()) in (sender_id,recipient_id))
  with check ((select auth.uid()) = sender_id and exists(select 1 from public.cat_profiles p where p.id=recipient_id and (p.is_public or p.share_approximate_location)));

create table if not exists public.community_notes (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references auth.users(id) on delete cascade,
  recipient_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 200),
  created_at timestamptz not null default now(),
  check(sender_id <> recipient_id)
);
alter table public.community_notes enable row level security;
grant select, insert on public.community_notes to authenticated;
drop policy if exists "Participants see and send notes" on public.community_notes;
create policy "Participants see and send notes" on public.community_notes
  for all to authenticated using ((select auth.uid()) in (sender_id,recipient_id))
  with check ((select auth.uid()) = sender_id and exists(select 1 from public.cat_profiles p where p.id=recipient_id and (p.is_public or p.share_approximate_location)));

-- The bucket is only used after the owner explicitly enables their public profile.
insert into storage.buckets(id,name,public) values('purrpal-public-cats','purrpal-public-cats',true)
on conflict(id) do update set public=true;
drop policy if exists "Public cat avatars are viewable" on storage.objects;
create policy "Public cat avatars are viewable" on storage.objects for select to public
  using(bucket_id='purrpal-public-cats');
drop policy if exists "Owners upload their cat avatars" on storage.objects;
create policy "Owners upload their cat avatars" on storage.objects for insert to authenticated
  with check(bucket_id='purrpal-public-cats' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists "Owners update their cat avatars" on storage.objects;
create policy "Owners update their cat avatars" on storage.objects for update to authenticated
  using(bucket_id='purrpal-public-cats' and (storage.foldername(name))[1]=(select auth.uid())::text)
  with check(bucket_id='purrpal-public-cats' and (storage.foldername(name))[1]=(select auth.uid())::text);
