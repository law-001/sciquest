// Play counts behind the Games hub's top-3 badge. Postgres does the counting
// (public.game_play_stats()), so only per-game totals cross the wire: no
// student ids, and no PostgREST row cap silently cutting off all-time data.

export const MOST_PLAYED_LIMIT = 3;

// The word students see on the top-3 badge. The admin panel's copy reads it
// too, so renaming it here renames it everywhere.
export const TOP_GAME_BADGE_LABEL = 'Favorite';

// Must match the interval in public.game_play_stats().
export const RECENT_WINDOW_DAYS = 30;

export async function fetchGamePlayStats(supabase) {
  const { data, error } = await supabase.rpc('game_play_stats');
  if (error) throw error;
  return (data ?? []).map((row) => ({
    gameId: row.game_id,
    plays: Number(row.plays) || 0,
    players: Number(row.players) || 0,
    recentPlays: Number(row.recent_plays) || 0,
    recentPlayers: Number(row.recent_players) || 0,
  }));
}

// Top games under the admin settings. `isAllowed(gameId)` drops games that
// mustn't appear (unknown ids, or locked ones when locked games are hidden)
// before the cut, so the next game moves up instead of leaving a gap.
// Ties fall to the other count, then to the id, so the order never flickers.
export function rankMostPlayed(
  stats,
  { rankByPlayers, recentOnly, isAllowed, limit = MOST_PLAYED_LIMIT },
) {
  const keyOf = (s) => (rankByPlayers ? [s.players, s.plays] : [s.plays, s.players]);
  return stats
    .map((s) => ({
      gameId: s.gameId,
      plays: recentOnly ? s.recentPlays : s.plays,
      players: recentOnly ? s.recentPlayers : s.players,
    }))
    .filter((s) => s.plays > 0 && isAllowed(s.gameId))
    .sort((a, b) => {
      const [aFirst, aSecond] = keyOf(a);
      const [bFirst, bSecond] = keyOf(b);
      return bFirst - aFirst || bSecond - aSecond || a.gameId.localeCompare(b.gameId);
    })
    .slice(0, limit);
}
