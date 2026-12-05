// Course-wide "open all" switches, flipped from the Settings tab of the
// teacher and admin portals. Each one drops a set of prerequisites for every
// student:
//
//   lessons  every week and lesson opens without the quiz / week before it
//   quizzes  a lesson's quiz opens without its signature interactive
//   games    every game opens without finishing its related lesson
//
// A scope with no row is off. Publish, hide and schedule settings are
// separate and still apply while a switch is on. A small localStorage cache
// keeps the first paint from flashing locks on reload.

import { supabase } from './supabase'

const CACHE_KEY = 'sq_unlock_settings'

const ALL_OFF = { lessons: false, quizzes: false, games: false }

function writeCache(settings) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(settings))
  } catch {
    /* quota */
  }
}

export function getCachedUnlockSettings() {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    return raw ? { ...ALL_OFF, ...JSON.parse(raw) } : { ...ALL_OFF }
  } catch {
    return { ...ALL_OFF }
  }
}

export async function fetchUnlockSettings() {
  const { data, error } = await supabase
    .from('course_unlock_settings')
    .select('scope, is_unlocked')
  if (error) throw error

  const settings = { ...ALL_OFF }
  for (const row of data ?? []) {
    if (row.scope in settings) settings[row.scope] = row.is_unlocked === true
  }
  writeCache(settings)
  return settings
}

export async function saveUnlockSetting(scope, isUnlocked) {
  const { error } = await supabase
    .from('course_unlock_settings')
    .upsert(
      { scope, is_unlocked: isUnlocked, updated_at: new Date().toISOString() },
      { onConflict: 'scope' },
    )
  if (error) throw error
}

// Refetches on any change so a flip on one device reaches every open client.
// Returns an unsubscribe fn.
export function subscribeToUnlockSettings(onChange) {
  const refetch = () => {
    fetchUnlockSettings().then(onChange).catch(() => {})
  }
  // Channel names must be unique per subscriber — duplicate names across
  // components silently break Supabase realtime.
  const channel = supabase
    .channel(`unlock_settings_changes_${Math.random().toString(36).slice(2)}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'course_unlock_settings' }, refetch)
    .subscribe()
  return () => { supabase.removeChannel(channel) }
}
