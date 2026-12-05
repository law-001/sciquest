import React, { useEffect, useId, useState } from "react";
import { AlertCircle, BookOpen, ClipboardCheck, Gamepad2 } from "lucide-react";

import { cn } from "../../lib/utils";
import {
  fetchUnlockSettings,
  getCachedUnlockSettings,
  saveUnlockSetting,
  subscribeToUnlockSettings,
} from "../../lib/unlockSettings";
import { PanelHeader, PortalPanel } from "./PortalPanel";

const ROWS = [
  {
    scope: "lessons",
    label: "Open all lessons",
    Icon: BookOpen,
    onHint: "Students can open any week and any lesson, in any order.",
    offHint: "Lessons open in order — each one after the quiz before it is submitted.",
  },
  {
    scope: "quizzes",
    label: "Open all quizzes",
    Icon: ClipboardCheck,
    onHint: "Students can start a lesson's quiz without finishing its interactive.",
    offHint: "A lesson's quiz opens once its interactive is finished.",
  },
  {
    scope: "games",
    label: "Open all games",
    Icon: Gamepad2,
    onHint: "Every game in the Games hub is playable right away.",
    offHint: "Each game opens once its related lesson is finished.",
  },
];

// Complete class strings: Tailwind v4 drops classes built by interpolation.
const TRACK_ON = {
  primary: "bg-primary-600",
  secondary: "bg-secondary-600",
};

/**
 * The three course-wide "open all" switches, shared by the admin and teacher
 * Settings tabs. Loads, saves and live-syncs on its own.
 */
export function UnlockSettingsPanel({ accent = "primary" }) {
  const baseId = useId();
  const [settings, setSettings] = useState(() => getCachedUnlockSettings());
  const [savingScope, setSavingScope] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetchUnlockSettings()
      .then((next) => {
        if (!cancelled) setSettings(next);
      })
      .catch(() => {
        if (!cancelled) {
          setError("Couldn't load the current settings — what you see may be out of date.");
        }
      });
    const unsubscribe = subscribeToUnlockSettings((next) => {
      if (!cancelled) setSettings(next);
    });
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  // Optimistic: the switch moves at once and snaps back if the write fails.
  async function handleToggle(scope) {
    const next = !settings[scope];
    setError(null);
    setSavingScope(scope);
    setSettings((prev) => ({ ...prev, [scope]: next }));
    try {
      await saveUnlockSetting(scope, next);
    } catch {
      setSettings((prev) => ({ ...prev, [scope]: !next }));
      setError("Couldn't save that change. Check your connection and try again.");
    } finally {
      setSavingScope((current) => (current === scope ? null : current));
    }
  }

  return (
    <PortalPanel>
      <PanelHeader title="Student access" />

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
        {ROWS.map(({ scope, label, Icon, onHint, offHint }) => {
          const isOn = settings[scope];
          const isSaving = savingScope === scope;
          const labelId = `${baseId}-${scope}-label`;
          const hintId = `${baseId}-${scope}-hint`;
          return (
            <li
              key={scope}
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

              <button
                type="button"
                role="switch"
                aria-checked={isOn}
                aria-labelledby={labelId}
                aria-describedby={hintId}
                aria-busy={isSaving}
                disabled={isSaving}
                onClick={() => handleToggle(scope)}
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
                    isOn ? TRACK_ON[accent] : "bg-stone-300 dark:bg-stone-600",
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
        Applies to every student in every section, right away. Anything a
        teacher has unpublished, hidden or scheduled stays closed.
      </p>
    </PortalPanel>
  );
}
