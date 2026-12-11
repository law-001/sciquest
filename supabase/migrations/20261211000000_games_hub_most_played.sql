-- ============================================================
-- Migration: Games hub "Most played" row
--
-- 1. games_hub_settings: the admin switches for the row, kept as
--    one row (id is always true).
--      rank_by_players     false = rank by total plays (default)
--                          true  = rank by how many different
--                                  students played
--      recent_window_only  false = count every play ever (default)
--                          true  = count only the last 30 days
--      show_locked_games   true  = a top game the student hasn't
--                                  unlocked still shows, locked
--                                  (default)
--                          false = skip it; the next game fills in
--    No row is inserted here: a missing row means all defaults, and
--    the client falls back the same way. The first admin save
--    upserts it.
--
-- 2. game_play_stats(): plays and distinct players per game, for
--    all time and for the last 30 days, in one call. The counting
--    happens here so only totals leave the database: no student ids,
--    and no PostgREST row cap cutting off all-time data.
--    SECURITY DEFINER so it keeps working if the read-all policy on
--    game_sessions is tightened later. The client's
--    RECENT_WINDOW_DAYS (src/lib/games/most-played.js) must match
--    the 30-day interval below.
--
-- Its index ships separately in 20261211000100_game_sessions_game_idx.sql.
--
-- A "play" is one game_sessions row. GamePlayPage starts one each
-- time a student opens a game.
--
-- RLS: anyone signed in reads the settings (the hub needs them);
-- only admins write.
--
-- Idempotent: safe to re-run.
--
-- Rollback:
--   drop function if exists public.game_play_stats();
--   drop table if exists public.games_hub_settings;
-- ============================================================

begin;

create table if not exists public.games_hub_settings (
  id                  boolean primary key default true check (id),
  rank_by_players     boolean not null default false,
  recent_window_only  boolean not null default false,
  show_locked_games   boolean not null default true,
  updated_at          timestamptz not null default now()
);

alter table public.games_hub_settings enable row level security;

drop policy if exists "anyone_read_games_hub_settings" on public.games_hub_settings;
create policy "anyone_read_games_hub_settings"
  on public.games_hub_settings for select
  to authenticated
  using (true);

drop policy if exists "admin_write_games_hub_settings" on public.games_hub_settings;
create policy "admin_write_games_hub_settings"
  on public.games_hub_settings for all
  to authenticated
  using      (public.is_staff_admin())
  with check (public.is_staff_admin());

create or replace function public.game_play_stats()
returns table (
  game_id         text,
  plays           bigint,
  players         bigint,
  recent_plays    bigint,
  recent_players  bigint
)
language plpgsql
stable
security definer set search_path = public
as $$
#variable_conflict use_column
begin
  return query
  select
    gs.game_id,
    count(*),
    count(distinct gs.student_id),
    count(*) filter (where gs.started_at >= now() - interval '30 days'),
    count(distinct gs.student_id) filter (where gs.started_at >= now() - interval '30 days')
  from public.game_sessions gs
  where gs.student_id is not null
  group by gs.game_id;
end;
$$;

revoke execute on function public.game_play_stats() from public, anon;
grant execute on function public.game_play_stats() to authenticated;

commit;
