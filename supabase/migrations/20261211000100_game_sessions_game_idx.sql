-- ============================================================
-- Migration: index for game_play_stats()
--
-- The Games hub's Most played row groups game_sessions by game_id
-- and, when an admin limits it to the last 30 days, filters on
-- started_at. Every student who opens the hub runs it, so without
-- this it scans every session ever recorded.
--
-- Rollback:
--   drop index if exists public.game_sessions_game_id_started_at_idx;
-- ============================================================

create index if not exists game_sessions_game_id_started_at_idx
  on public.game_sessions (game_id, started_at);
