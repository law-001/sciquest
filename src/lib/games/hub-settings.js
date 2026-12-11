// Admin switches for which games get the Games hub's top-3 badge: the single row of
// games_hub_settings (migrations/20261211000000_games_hub_most_played.sql).
// A missing row means the defaults below, which match the column defaults.
// Only admins can write it (RLS); everyone signed in can read it.

export const GAMES_HUB_DEFAULTS = Object.freeze({
  rankByPlayers: false,
  recentOnly: false,
  showLockedGames: true,
});

const COLUMNS = {
  rankByPlayers: 'rank_by_players',
  recentOnly: 'recent_window_only',
  showLockedGames: 'show_locked_games',
};

export async function fetchGamesHubSettings(supabase) {
  const { data, error } = await supabase
    .from('games_hub_settings')
    .select('rank_by_players, recent_window_only, show_locked_games')
    .eq('id', true)
    .maybeSingle();
  if (error) throw error;
  if (!data) return { ...GAMES_HUB_DEFAULTS };
  return {
    rankByPlayers: data.rank_by_players === true,
    recentOnly: data.recent_window_only === true,
    showLockedGames: data.show_locked_games !== false,
  };
}

// Writes one switch. Upsert so the first save creates the row; PostgREST only
// updates the column sent, so the other switches keep their stored values.
export async function saveGamesHubSetting(supabase, key, value) {
  const column = COLUMNS[key];
  if (!column) throw new Error(`Unknown games hub setting: ${key}`);
  const { error } = await supabase
    .from('games_hub_settings')
    .upsert(
      { id: true, [column]: value, updated_at: new Date().toISOString() },
      { onConflict: 'id' },
    );
  if (error) throw error;
}
