-- ============================================================
--  ENGLISH ARCADE · admin (guru)
--  Run in Supabase → SQL Editor AFTER schema.sql. Safe to run again.
--
--  Admins are listed in public.admins. Nobody can add themselves:
--  the table has no grants for players, only this SQL (run by the
--  project owner) can insert into it. All admin functions check
--  public.is_admin() first, so students' data stays private.
-- ============================================================

create table if not exists public.admins (
  user_id     uuid primary key references auth.users (id) on delete cascade,
  created_at  timestamptz not null default now()
);
alter table public.admins enable row level security;
revoke all on public.admins from public, anon, authenticated;

-- true when the logged-in user is an admin
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- every account with its stars, purchases and per-game best stars
create or replace function public.admin_players()
returns table (
  id uuid, username text, display_name text, avatar jsonb,
  created_at timestamptz, last_sign_in timestamptz, last_played timestamptz,
  earned int, spent int, items int, games jsonb, is_admin boolean
)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Admin only' using errcode = '42501'; end if;
  return query
  select p.id, p.username, p.display_name, p.avatar, p.created_at, u.last_sign_in_at,
    (select max(s.updated_at) from public.game_saves s where s.user_id = p.id),
    coalesce((select sum(s.best_stars) from public.game_saves s where s.user_id = p.id), 0)::int,
    coalesce((select sum(b.price) from public.purchases b where b.user_id = p.id), 0)::int,
    (select count(*) from public.purchases b where b.user_id = p.id)::int,
    coalesce((select jsonb_object_agg(s.game, jsonb_build_object('best', s.best_stars, 'stars', s.stars, 'at', s.updated_at))
              from public.game_saves s where s.user_id = p.id), '{}'::jsonb),
    exists (select 1 from public.admins a where a.user_id = p.id)
  from public.profiles p
  join auth.users u on u.id = p.id
  order by p.created_at;
end $$;

-- one account in detail: stars per level of every game + purchases
create or replace function public.admin_player(p_id uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Admin only' using errcode = '42501'; end if;
  return jsonb_build_object(
    'saves', coalesce((
      select jsonb_agg(jsonb_build_object(
        'game', s.game, 'best', s.best_stars, 'stars', s.stars, 'at', s.updated_at,
        'levels', coalesce(s.data -> 'stars', 'null'::jsonb)) order by s.game)
      from public.game_saves s where s.user_id = p_id), '[]'::jsonb),
    'purchases', coalesce((
      select jsonb_agg(jsonb_build_object('item', b.item_id, 'price', b.price, 'at', b.created_at) order by b.created_at desc)
      from public.purchases b where b.user_id = p_id), '[]'::jsonb)
  );
end $$;

-- set a new password for a student who forgot theirs
create or replace function public.admin_set_password(p_id uuid, p_password text)
returns void language plpgsql volatile security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Admin only' using errcode = '42501'; end if;
  if p_password is null or char_length(p_password) < 6 then raise exception 'Password too short' using errcode = '22023'; end if;
  if exists (select 1 from public.admins a where a.user_id = p_id and a.user_id <> auth.uid()) then
    raise exception 'Cannot change another admin' using errcode = '42501';
  end if;
  update auth.users
     set encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf')), updated_at = now()
   where id = p_id;
  if not found then raise exception 'Player not found' using errcode = 'P0002'; end if;
end $$;

-- delete a student account and everything it owns (cascades)
create or replace function public.admin_delete_player(p_id uuid)
returns void language plpgsql volatile security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Admin only' using errcode = '42501'; end if;
  if exists (select 1 from public.admins a where a.user_id = p_id) then
    raise exception 'Cannot delete an admin' using errcode = '42501';
  end if;
  delete from auth.users where id = p_id;
  if not found then raise exception 'Player not found' using errcode = 'P0002'; end if;
end $$;

revoke all on function public.is_admin() from public, anon;
revoke all on function public.admin_players() from public, anon;
revoke all on function public.admin_player(uuid) from public, anon;
revoke all on function public.admin_set_password(uuid, text) from public, anon;
revoke all on function public.admin_delete_player(uuid) from public, anon;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.admin_players() to authenticated;
grant execute on function public.admin_player(uuid) to authenticated;
grant execute on function public.admin_set_password(uuid, text) to authenticated;
grant execute on function public.admin_delete_player(uuid) to authenticated;

-- make the account with username "admin" an admin
-- (register "admin" on the website FIRST, then run this file)
insert into public.admins (user_id)
select id from public.profiles where username = 'admin'
on conflict do nothing;

select p.username, p.created_at from public.admins a join public.profiles p on p.id = a.user_id;
