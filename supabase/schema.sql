-- ============================================================
--  ENGLISH ARCADE · Supabase schema
--  Run this whole file once in Supabase → SQL Editor → New query → Run.
--  It is safe to run again (it drops and recreates functions/policies,
--  keeps existing data).
--  Shop items are inserted by shop_items.sql (generated from js/avatar.js).
-- ============================================================

-- ---------- games: catalogue + star cap per game ----------
create table if not exists public.games (
  slug       text primary key,
  title      text not null,
  max_stars  int  not null check (max_stars > 0)
);

insert into public.games (slug, title, max_stars) values
  ('night-warden',    'Night Warden',    30),
  ('night-detective', 'Night Detective', 27),
  ('breaking-news',   'Breaking News',   18),
  ('career-quest',    'Career Quest',    18),
  ('debate-arena',    'Debate Arena',    18),
  ('recipe-rush',     'Recipe Rush',     30),
  ('throwback',       'Throwback',       27),
  ('squad-chat',      'Squad Chat',      30),
  ('if-deck',         'If Deck',         21),
  ('pigeon-post',     'Pigeon Post',     36)
on conflict (slug) do update set title = excluded.title, max_stars = excluded.max_stars;

-- ---------- profiles: one per player ----------
create table if not exists public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  username      text not null unique check (username ~ '^[a-z0-9_.]{3,20}$'),
  display_name  text not null check (char_length(display_name) between 2 and 28),
  avatar        jsonb not null default '{}'::jsonb,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ---------- game saves: one row per player per game ----------
create table if not exists public.game_saves (
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  game        text not null references public.games (slug),
  data        jsonb not null,
  stars       int  not null default 0,   -- stars in the current save (computed by trigger)
  best_stars  int  not null default 0,   -- highest ever; this is what earns shop stars
  updated_at  timestamptz not null default now(),
  primary key (user_id, game),
  check (octet_length(data::text) < 500000)
);

-- ---------- shop ----------
create table if not exists public.shop_items (
  id      text primary key,
  slot    text not null,
  name    text not null,
  price   int  not null check (price >= 0),
  active  boolean not null default true,
  sort    int  not null default 0
);

create table if not exists public.purchases (
  user_id     uuid not null references auth.users (id) on delete cascade,
  item_id     text not null references public.shop_items (id),
  price       int  not null,
  created_at  timestamptz not null default now(),
  primary key (user_id, item_id)
);

-- ============================================================
--  Triggers
-- ============================================================

-- New auth user → profile row (username + display name come from sign-up metadata)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    lower(coalesce(new.raw_user_meta_data ->> 'username', split_part(new.email, '@', 1))),
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), split_part(new.email, '@', 1))
  );
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Stars are counted on the server from the save data (each level 0..3, capped per game).
-- best_stars never goes down, so resetting a game does not take shop stars away.
create or replace function public.game_saves_count_stars()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  s  int := 0;
  mx int;
begin
  select g.max_stars into mx from public.games g where g.slug = new.game;
  if mx is null then raise exception 'Unknown game %', new.game; end if;

  if jsonb_typeof(new.data -> 'stars') = 'object' then
    select coalesce(sum(least(greatest(case when e.value ~ '^[0-9]+$' then e.value::int else 0 end, 0), 3)), 0)
      into s from jsonb_each_text(new.data -> 'stars') as e;
  elsif jsonb_typeof(new.data -> 'stars') = 'array' then
    select coalesce(sum(least(greatest(case when e.value ~ '^[0-9]+$' then e.value::int else 0 end, 0), 3)), 0)
      into s from jsonb_array_elements_text(new.data -> 'stars') as e(value);
  end if;

  new.stars := least(s, mx);
  if tg_op = 'UPDATE' then
    new.user_id := old.user_id;
    new.game := old.game;
    new.best_stars := greatest(old.best_stars, new.stars);
  else
    new.best_stars := new.stars;
  end if;
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists game_saves_stars on public.game_saves;
create trigger game_saves_stars
  before insert or update on public.game_saves
  for each row execute function public.game_saves_count_stars();

-- Avatar may only use free items or items the player owns.
create or replace function public.profiles_check_avatar()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v text;
begin
  if new.avatar is distinct from old.avatar then
    if jsonb_typeof(new.avatar) <> 'object' then raise exception 'Avatar must be an object'; end if;
    for v in select e.value from jsonb_each_text(new.avatar) as e loop
      if exists (select 1 from public.shop_items i where i.id = v and i.price > 0)
         and not exists (select 1 from public.purchases p where p.user_id = new.id and p.item_id = v) then
        raise exception 'You do not own item %', v using errcode = 'P0001';
      end if;
    end loop;
  end if;
  new.id := old.id;
  new.username := old.username;
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists profiles_avatar on public.profiles;
create trigger profiles_avatar
  before update on public.profiles
  for each row execute function public.profiles_check_avatar();

-- ============================================================
--  Wallet + shop functions (called with supabase.rpc)
-- ============================================================
create or replace function public.my_wallet()
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'earned', coalesce((select sum(best_stars) from public.game_saves where user_id = auth.uid()), 0),
    'spent',  coalesce((select sum(price)      from public.purchases  where user_id = auth.uid()), 0),
    'balance',
      coalesce((select sum(best_stars) from public.game_saves where user_id = auth.uid()), 0)
    - coalesce((select sum(price)      from public.purchases  where user_id = auth.uid()), 0)
  );
$$;

create or replace function public.buy_item(p_item text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid   uuid := auth.uid();
  cost  int;
  bal   int;
begin
  if uid is null then raise exception 'Please log in first' using errcode = 'P0001'; end if;
  perform pg_advisory_xact_lock(hashtext(uid::text));

  select i.price into cost from public.shop_items i where i.id = p_item and i.active;
  if cost is null then raise exception 'Item not found' using errcode = 'P0001'; end if;
  if exists (select 1 from public.purchases p where p.user_id = uid and p.item_id = p_item) then
    raise exception 'Already owned' using errcode = 'P0001';
  end if;

  bal := coalesce((select sum(best_stars) from public.game_saves where user_id = uid), 0)
       - coalesce((select sum(price) from public.purchases where user_id = uid), 0);
  if bal < cost then raise exception 'Not enough stars' using errcode = 'P0001'; end if;

  insert into public.purchases (user_id, item_id, price) values (uid, p_item, cost);
  return public.my_wallet();
end $$;

revoke all on function public.buy_item(text) from public, anon;
grant execute on function public.buy_item(text) to authenticated;
revoke all on function public.my_wallet() from public, anon;
grant execute on function public.my_wallet() to authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.game_saves_count_stars() from public, anon, authenticated;
revoke all on function public.profiles_check_avatar() from public, anon, authenticated;

-- ============================================================
--  Row level security
-- ============================================================
alter table public.games      enable row level security;
alter table public.profiles   enable row level security;
alter table public.game_saves enable row level security;
alter table public.shop_items enable row level security;
alter table public.purchases  enable row level security;

drop policy if exists "games readable"      on public.games;
drop policy if exists "shop readable"       on public.shop_items;
drop policy if exists "own profile read"    on public.profiles;
drop policy if exists "own profile update"  on public.profiles;
drop policy if exists "own saves read"      on public.game_saves;
drop policy if exists "own saves insert"    on public.game_saves;
drop policy if exists "own saves update"    on public.game_saves;
drop policy if exists "own purchases read"  on public.purchases;

create policy "games readable"     on public.games      for select using (true);
create policy "shop readable"      on public.shop_items for select using (true);
create policy "own profile read"   on public.profiles   for select to authenticated using (id = (select auth.uid()));
create policy "own profile update" on public.profiles   for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "own saves read"     on public.game_saves for select to authenticated using (user_id = (select auth.uid()));
create policy "own saves insert"   on public.game_saves for insert to authenticated with check (user_id = (select auth.uid()));
create policy "own saves update"   on public.game_saves for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own purchases read" on public.purchases  for select to authenticated using (user_id = (select auth.uid()));

-- Table privileges: guests can only read the catalogues.
revoke all on public.profiles, public.game_saves, public.purchases from anon;
revoke insert, update, delete on public.games, public.shop_items from anon, authenticated;
grant select on public.games, public.shop_items to anon, authenticated;
grant select on public.profiles to authenticated;
revoke update on public.profiles from authenticated;
grant update (display_name, avatar) on public.profiles to authenticated;
grant select, insert, update on public.game_saves to authenticated;
revoke delete on public.game_saves from authenticated;
grant select on public.purchases to authenticated;
revoke insert, update, delete on public.purchases from authenticated;
