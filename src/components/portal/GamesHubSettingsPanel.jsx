import React, { useEffect, useId, useState } from "react";
import { AlertCircle, CalendarClock, Lock, Users } from "lucide-react";

import { cn } from "../../lib/utils";
import { supabase } from "../../lib/supabase";
import {
  GAMES_HUB_DEFAULTS,
  fetchGamesHubSettings,
  saveGamesHubSetting,
} from "../../lib/games/hub-settings";
import { RECENT_WINDOW_DAYS, TOP_GAME_BADGE_LABEL } from "../../lib/games/most-played";
import { PanelHeader, PortalPanel } from "./PortalPanel";

const ROWS = [
  {
    key: "rankByPlayers",
    label: "Rank by different players",
    Icon: Users,
    onHint: "The 3 games played by the most different students get the badge.",
    offHint: "The 3 games with the most total plays get the badge. Every time a student opens a game counts.",
  },
  {
    key: "recentOnly",
    label: `Only count the last ${RECENT_WINDOW_DAYS} days`,
    Icon: CalendarClock,
    onHint: `Only plays from the last ${RECENT_WINDOW_DAYS} days count, so the badges follow what's popular now.`,
    offHint: "Every play since launch counts (all time).",
  },
  {
    key: "showLockedGames",
    label: "Let locked games get the badge",
    Icon: Lock,
    onHint: "A top game a student hasn't unlocked yet still gets the badge, on its locked card.",
    offHint: "Games a student hasn't unlocked can't get the badge. The next most played game gets it instead.",
  },
];

/**
 * Admin-only switches for which games wear the Games hub's top-3 badge. Loads
 * and saves on its own; RLS rejects writes from anyone who isn't an admin.
 */
export function GamesHubSettingsPanel() {
  const baseId = useId();
  const [settings, setSettings] = useState(GAMES_HUB_DEFAULTS);
  const [isLoaded, setIsLoaded] = useState(false);
  const [savingKey, setSavingKey] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetchGamesHubSettings(supabase)
      .then((next) => {
        if (cancelled) return;
        setSettings(next);
        setIsLoaded(true);
      })
      .catch(() => {
        if (!cancelled) {
          setError("Couldn't load the current settings. Reload the page to try again.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Optimistic: the switch moves at once and snaps back if the write fails.
  async function handleToggle(key) {
    const next = !settings[key];
    setError(null);
    setSavingKey(key);
    setSettings((prev) => ({ ...prev, [key]: next }));
    try {
      await saveGamesHubSetting(supabase, key, next);
    } catch {
      setSettings((prev) => ({ ...prev, [key]: !next }));
      setError("Couldn't save that change. Check your connection and try again.");
    } finally {
      setSavingKey((current) => (current === key ? null : current));
    }
  }

  return (
    <PortalPanel>
      <PanelHeader title={`Games hub · ${TOP_GAME_BADGE_LABEL}s`} />

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 px-5 py-3 border-b border-red-200 dark:border-red-800/40 bg-red-50 dark:bg-red-900/20 text-sm font-bold text-red-700 dark:text-red-400"
        >
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          {error}
        </div>
      )}

      <ul className="divide-y divide-orange-100 dark:divide-stone-700">
        {ROWS.map(({ key, label, Icon, onHint, offHint }) => {
          const isOn = settings[key];
          const isSaving = savingKey === key;
          const labelId = `${baseId}-${key}-label`;
          const hintId = `${baseId}-${key}-hint`;
          return (
            <li
              key={key}
              className="flex flex-col sm:flex-row sm:items-center gap-3 px-5 py-4"
            >
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-stone-100 dark:bg-stone-700 flex items-center justify-center text-stone-600 dark:text-stone-300 shrink-0">
                  <Icon className="w-[18px] h-[18px]" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p
                    id={labelId}
                    className="text-sm font-bold text-stone-800 dark:text-stone-100"
                  >
                    {label}
                  </p>
                  <p
                    id={hintId}
                    className="mt-0.5 text-[13px] text-stone-500 dark:text-stone-400"
                  >
                    {isOn ? onHint : offHint}
                  </p>
                </div>
              </div>

              {/* Disabled until the stored values arrive, so a click can't
                  flip a switch from a default that isn't the real setting. */}
              <button
                type="button"
                role="switch"
                aria-checked={isOn}
                aria-labelledby={labelId}
                aria-describedby={hintId}
                aria-busy={isSaving || !isLoaded}
                disabled={isSaving || !isLoaded}
                onClick={() => handleToggle(key)}
                className="self-end sm:self-auto inline-flex min-h-11 items-center gap-2.5 rounded-xl px-2 transition-colors hover:bg-stone-100 dark:hover:bg-stone-700 disabled:opacity-60 disabled:cursor-wait focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
              >
                <span
                  className={cn(
                    "w-7 text-right text-[13px] font-bold",
                    isOn
                      ? "text-stone-900 dark:text-white"
                      : "text-stone-500 dark:text-stone-400",
                  )}
                >
                  {isOn ? "On" : "Off"}
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors motion-reduce:transition-none",
                    isOn ? "bg-primary-600" : "bg-stone-300 dark:bg-stone-600",
                  )}
                >
                  <span
                    className={cn(
                      "inline-block h-5 w-5 rounded-full bg-white shadow transition-transform motion-reduce:transition-none",
                      isOn ? "translate-x-[22px]" : "translate-x-0.5",
                    )}
                  />
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <p className="px-5 py-3 border-t border-orange-100 dark:border-stone-700 text-[12px] text-stone-500 dark:text-stone-400">
        Decides which 3 games wear the &ldquo;{TOP_GAME_BADGE_LABEL}&rdquo; badge
        on every student&rsquo;s Games hub, the next time they open it. Only
        admins can change these.
      </p>
    </PortalPanel>
  );
}
