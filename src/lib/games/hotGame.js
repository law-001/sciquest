// Picks the single "Hot" game for the Games hub — the one students are
// actually playing right now. Reads the last 30 days of game_sessions and
// groups by game_id in JS. Any authenticated user can read sessions (RLS
// policy "authenticated users read all sessions"), so no student_id ever
// leaves this function — only the winning game id goes out.
//
// Eligibility guards (so a brand-new release or a single enthusiast can't
// trivially win):
//   - at least HOT_MIN_SESSIONS sessions in the window
//   - at least HOT_MIN_PLAYERS distinct players in the window
// Winner: highest session count; ties broken by more distinct players.

export const HOT_WINDOW_DAYS = 30;
export const HOT_MIN_SESSIONS = 5;
export const HOT_MIN_PLAYERS = 3;

export async function fetchHotGameId(supabase) {
  const since = new Date(
    Date.now() - HOT_WINDOW_DAYS * 24 * 60 * 60 * 1000,
  ).toISOString();
  const { data, error } = await supabase
    .from('game_sessions')
    .select('game_id, student_id')
    .gte('started_at', since)
    .not('student_id', 'is', null);
  if (error || !Array.isArray(data)) return null;

  const tally = new Map();
  for (const row of data) {
    if (!row.game_id) continue;
    let entry = tally.get(row.game_id);
    if (!entry) {
      entry = { sessions: 0, players: new Set() };
      tally.set(row.game_id, entry);
    }
    entry.sessions++;
    if (row.student_id) entry.players.add(row.student_id);
  }

  let best = null;
  for (const [gameId, { sessions, players }] of tally) {
    if (sessions < HOT_MIN_SESSIONS || players.size < HOT_MIN_PLAYERS) continue;
    const playerCount = players.size;
    if (
      !best ||
      sessions > best.sessions ||
      (sessions === best.sessions && playerCount > best.players)
    ) {
      best = { gameId, sessions, players: playerCount };
    }
  }
  return best?.gameId ?? null;
}
