import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  Play,
  Clock,
  Lock,
  Atom,
  Activity,
  Cpu,
  FlaskConical,
  Flame,
  Search,
  X,
  LogIn,
  Radio,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";
import { listGames, isGameUnlocked } from "../lib/games/registry";
import { fetchHotGameId } from "../lib/games/hotGame";
import { useGameProgress } from "../games/_shared/progress/useGameProgress";
import { levelFromXp, xpToNextLevel } from "../lib/xp-config";
import { levelIconSrc } from "../lib/level-icons";
import Card from "../components/Card";
import Button from "../components/Button";
import ProgressBar from "../components/ProgressBar";

const CATEGORY_STYLES = {
  Chemistry: "bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300",
  Biology:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
  Physics:
    "bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300",
  Astronomy:
    "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300",
  "Scientific Method":
    "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300",
};

function DifficultyDots({ level }) {
  const label = ["", "Easy", "Medium", "Hard"][level] ?? "";
  return (
    <div className="flex items-center gap-2">
      <div className="flex gap-1">
        {[1, 2, 3].map((n) => (
          <span
            key={n}
            className={`block w-2.5 h-2.5 rounded-full ${n <= level ? "bg-orange-500" : "bg-stone-200 dark:bg-stone-600"}`}
          />
        ))}
      </div>
      <span className="text-xs text-stone-400 dark:text-stone-500">
        {label}
      </span>
    </div>
  );
}

function CategoryBadge({ category }) {
  const cls = CATEGORY_STYLES[category] ?? "bg-stone-100 text-stone-500";
  return (
    <span className={`inline-flex items-center text-[11px] font-bold px-2.5 py-0.5 rounded-full ${cls}`}>
      {category}
    </span>
  );
}

// Flame-tagged ribbon that marks the game students are playing most in the
// last 30 days. Picked by fetchHotGameId; only one card ever renders this.
// motion-safe:animate-pulse keeps reduced-motion users from seeing it bob.
function HotBadge() {
  return (
    <span
      title="Most played by students in the last 30 days"
      aria-label="Hot — most played in the last 30 days"
      className="inline-flex items-center gap-1 text-[11px] font-black px-2.5 py-0.5 rounded-full bg-linear-to-r from-orange-500 to-red-500 text-white shadow-md motion-safe:animate-pulse"
    >
      <Flame size={11} className="shrink-0" fill="currentColor" />
      HOT
    </span>
  );
}

// Icon map for locked thumbnails
const LOCKED_ICONS = {
  "cell-explorer": Activity,
  "circuit-builder": Cpu,
};

function LockedThumbnail({ gameId }) {
  const Icon = LOCKED_ICONS[gameId] ?? FlaskConical;

  const gradients = {};

  const grad =
    gradients[gameId] ??
    "from-stone-50 to-stone-100 dark:from-stone-800 dark:to-stone-700/50";

  return (
    <div
      className={`w-full h-full flex items-center justify-center bg-linear-to-br ${grad}`}
    >
      <Icon
        size={42}
        className="text-stone-300 dark:text-stone-500"
        strokeWidth={1.2}
      />
    </div>
  );
}

function GameThumbnail({ game }) {
  if (game.thumbnail)
    return (
      <img
        src={game.thumbnail}
        alt={game.title}
        className="w-full h-full object-cover"
      />
    );
  return <LockedThumbnail gameId={game.id} />;
}

// Progress bar row
function ProgressRow({ completed, total }) {
  const pct = total > 0 ? (completed / total) * 100 : 0;
  return (
    <div>
      <div className="flex justify-between text-xs text-stone-400 dark:text-stone-500 mb-1.5">
        <span>Progress</span>
        <span>
          {completed}/{total} levels
        </span>
      </div>
      <div className="h-2 rounded-full bg-stone-100 dark:bg-stone-700 overflow-hidden">
        <div
          className="h-full rounded-full bg-teal-500 transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

// Shared card shell — identical frame for locked and unlocked so the two
// render at the same height in the grid row. Content inside decides density.
const CARD_SHELL =
  "flex flex-col h-full rounded-2xl overflow-hidden border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 shadow-sm";
const THUMB_WRAP = "aspect-video relative overflow-hidden shrink-0";

function UnlockedCard({ game, userId, onPlay, isHot = false }) {
  const { progress } = useGameProgress(supabase, game.id, userId);
  const totalLevels = game.totalLevels ?? 3;
  const completedLevels = game.countCompletedLevels
    ? game.countCompletedLevels(progress)
    : Math.min(progress.filter((r) => r.completed).length, totalLevels);

  return (
    <div
      className={`group ${CARD_SHELL} hover:shadow-xl hover:-translate-y-1 hover:border-orange-300 dark:hover:border-orange-500/50 transition-[transform,box-shadow,border-color] duration-300 ease-out`}
    >
      <div className={THUMB_WRAP}>
        <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-105">
          <GameThumbnail game={game} />
        </div>
        {game.category && (
          <span className="absolute top-3 left-3">
            <CategoryBadge category={game.category} />
          </span>
        )}
        {isHot && (
          <span className="absolute top-3 right-3">
            <HotBadge />
          </span>
        )}
      </div>

      <div className="p-5 flex flex-col gap-4 flex-1">
        <div>
          <h3 className="font-bold text-stone-800 dark:text-stone-100 text-base leading-snug transition-colors duration-200 group-hover:text-orange-500 dark:group-hover:text-orange-400">
            {game.title}
          </h3>
          <p className="text-sm text-stone-500 dark:text-stone-400 mt-1 line-clamp-2">
            {game.tagline}
          </p>
        </div>

        <div className="flex items-center justify-between">
          <DifficultyDots level={game.difficulty ?? 1} />
          <div className="flex items-center gap-1.5 text-stone-400 dark:text-stone-500">
            <Clock size={13} />
            <span className="text-xs">~{game.estimatedMinutes} min</span>
          </div>
        </div>

        <ProgressRow completed={completedLevels} total={totalLevels} />

        <button
          onClick={onPlay}
          className="mt-auto flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-600 active:bg-orange-700 active:scale-95 text-white font-semibold text-sm transition-colors duration-200"
        >
          <Play
            size={15}
            fill="white"
            className="transition-transform duration-200 group-hover:translate-x-0.5"
          />
          Play
        </button>
      </div>
    </div>
  );
}

// Lock pill with a tooltip explaining what still gates the game. On desktop it
// opens on hover/focus; on touch devices a tap toggles it. The outside-click
// listener only runs while open so touch users can dismiss without re-tapping.
function LockPill({ badgeText, hint, interactive }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e) => {
      if (!wrapRef.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!interactive) {
    return (
      <div className="mt-auto inline-flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-stone-100 dark:bg-stone-700/50 text-stone-500 dark:text-stone-400 font-semibold text-sm">
        <Lock size={14} />
        {badgeText}
      </div>
    );
  }

  return (
    <div ref={wrapRef} className="mt-auto relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        aria-expanded={open}
        aria-describedby={`unlock-hint-${hint.length}`}
        className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-stone-100 dark:bg-stone-700/50 text-stone-500 dark:text-stone-400 font-semibold text-sm hover:bg-stone-200 dark:hover:bg-stone-700 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
      >
        <Lock size={14} />
        {badgeText}
      </button>
      <div
        role="tooltip"
        id={`unlock-hint-${hint.length}`}
        className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max max-w-[calc(100%-8px)] px-3 py-2 rounded-lg bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-xs font-semibold shadow-lg pointer-events-none transition-opacity duration-150 ${
          open ? "opacity-100" : "opacity-0"
        }`}
      >
        {hint}
        <span className="absolute top-full left-1/2 -translate-x-1/2 -mt-px w-0 h-0 border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-stone-900 dark:border-t-stone-100" />
      </div>
    </div>
  );
}

// Locked card — mirrors the unlocked shell so cards align in every row.
// One lock cue: grayscale thumb + quiet lock pill at the bottom where Play
// would sit. No full-card opacity dim, no dark wash on the image.
function LockedCard({ game, reason = "coming-soon" }) {
  const isLessonGated = reason === "lesson";
  const badgeText = isLessonGated ? "Locked" : "Coming soon";
  const hint = isLessonGated
    ? (game.unlockHint ?? "Finish the related lesson to unlock")
    : game.tagline;
  return (
    <div className={`${CARD_SHELL} select-none`}>
      <div className={THUMB_WRAP}>
        <div className="w-full h-full grayscale opacity-90">
          <GameThumbnail game={game} />
        </div>
        {game.category && (
          <span className="absolute top-3 left-3">
            <CategoryBadge category={game.category} />
          </span>
        )}
      </div>
      <div className="p-5 flex flex-col gap-4 flex-1">
        <div>
          <h3 className="font-bold text-stone-500 dark:text-stone-400 text-base leading-snug">
            {game.title}
          </h3>
          <p className="text-sm text-stone-500 dark:text-stone-400 mt-1 line-clamp-2">
            {hint}
          </p>
        </div>

        <div className="flex items-center justify-between">
          <DifficultyDots level={game.difficulty ?? 1} />
          <div className="flex items-center gap-1.5 text-stone-400 dark:text-stone-500">
            <Clock size={13} />
            <span className="text-xs">~{game.estimatedMinutes} min</span>
          </div>
        </div>

        <ProgressRow completed={0} total={game.totalLevels ?? 3} />

        <LockPill badgeText={badgeText} hint={hint} interactive={isLessonGated} />
      </div>
    </div>
  );
}

function useScrollTrigger(threshold = 0.1) {
  const [el, setEl] = useState(null);
  const [triggered, setTriggered] = useState(false);
  const ref = useCallback((node) => setEl(node), []);
  useEffect(() => {
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTriggered(true);
          obs.disconnect();
        }
      },
      { threshold },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [el, threshold]);
  return [ref, triggered];
}

export function GamesHubPage({
  onNavigate,
  totalXp = 0,
  isLoggedIn,
  onLoginClick,
  completedLessons = [],
  // Staff (teacher/admin) preview every game regardless of gating.
  bypassLocks = false,
}) {
  const { user } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [cardsRef, cardsTriggered] = useScrollTrigger(0.05);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [hotGameId, setHotGameId] = useState(null);

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  // One global pick per hub mount — refreshes each time the user comes back
  // to the hub, which is plenty for a "what's popular right now" cue.
  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;
    fetchHotGameId(supabase).then((id) => {
      if (!cancelled) setHotGameId(id);
    });
    return () => { cancelled = true; };
  }, [user?.id]);

  const level = levelFromXp(totalXp);
  const levelProgress = xpToNextLevel(totalXp);

  const games = listGames();

  const displayedGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return games;
    return games.filter(
      (g) =>
        g.title?.toLowerCase().includes(q) ||
        g.tagline?.toLowerCase().includes(q) ||
        g.category?.toLowerCase().includes(q),
    );
  }, [games, searchQuery]);

  const handlePlay = (game) => onNavigate("game-play", { gameId: game.id });

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-amber-50/60 dark:bg-stone-900 flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center mx-auto mb-6">
            <LogIn className="w-10 h-10 text-primary-500" />
          </div>
          <h2 className="text-3xl font-black text-stone-900 dark:text-white mb-3">
            Sign in to play games
          </h2>
          <p className="text-stone-500 dark:text-stone-400 mb-8">
            Create a free account or log in to access the games hub and track
            your progress.
          </p>
          <div className="flex justify-center">
            <Button size="lg" onClick={onLoginClick}>
              Login / Sign Up
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative overflow-hidden bg-amber-50/60 dark:bg-stone-900">
      {/* ── Decorative blur orbs ── */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-orange-200/30 dark:bg-orange-900/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 right-0 w-80 h-80 bg-teal-200/20 dark:bg-teal-900/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 left-0 w-72 h-72 bg-violet-200/20 dark:bg-violet-900/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Page header */}
        <div
          className={`flex items-start justify-between gap-6 flex-wrap transition-all duration-700 ease-out ${
            mounted ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-6"
          }`}
        >
          <div>
            <h1 className="text-4xl font-black text-stone-900 dark:text-white mb-2">
              Science Games
            </h1>
            <p className="text-lg text-stone-500 dark:text-stone-400">
              Level up your knowledge through interactive play.
            </p>
            <div className="flex flex-wrap gap-2 mt-5 dark:bgst">
              {[
                `${games.length} Games`,
                "Interactive Simulation",
                "Free to Play",
              ].map((chip) => (
                <span
                  key={chip}
                  className="text-xs font-semibold px-3.5 py-1.5 rounded-full bg-white text-stone-500 border border-stone-200 shadow-sm dark:bg-stone-900 dark:border-stone-800"
                >
                  {chip}
                </span>
              ))}
            </div>
          </div>

          <Card className="p-4 flex items-center gap-6 bg-white dark:bg-stone-800 border-2 border-primary-100 dark:border-stone-700">
            <div className="flex items-center gap-3">
              <img
                src={levelIconSrc(level)}
                alt={`Level ${level} icon`}
                className="w-12 h-12 shrink-0 object-contain"
              />
              <div>
                <p className="text-sm font-bold text-stone-500 dark:text-stone-400">
                  Current Level
                </p>
                <p className="text-xl font-black text-stone-900 dark:text-white">
                  Level {level}
                </p>
              </div>
            </div>
            <div className="w-px h-12 bg-orange-200" />
            <div className="w-48">
              <div className="flex justify-between text-sm font-bold mb-1">
                <span className="text-stone-600">XP</span>
                <span className="text-primary-600">
                  {levelProgress
                    ? `${totalXp.toLocaleString()} / ${levelProgress.nextLevelXp.toLocaleString()}`
                    : `${totalXp.toLocaleString()} XP`}
                </span>
              </div>
              <ProgressBar
                progress={
                  levelProgress
                    ? Math.round(
                        (levelProgress.progressXp / levelProgress.neededXp) *
                          100,
                      )
                    : 100
                }
                color="primary"
                size="sm"
              />
            </div>
          </Card>
        </div>

        {/* Live Quest entry — students join a teacher's live room by code */}
        <button
          type="button"
          onClick={() => onNavigate("live-quest")}
          className="mt-8 w-full flex flex-wrap items-center gap-4 rounded-2xl border-2 border-primary-200 dark:border-stone-700 bg-white dark:bg-stone-800 px-5 py-4 text-left hover:border-primary-400 dark:hover:border-primary-500 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
        >
          <span className="w-12 h-12 shrink-0 rounded-xl bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center">
            <Radio className="w-6 h-6 text-primary-600 dark:text-primary-400" />
          </span>
          <span className="flex-1 min-w-[200px]">
            <span className="block text-lg font-black text-stone-900 dark:text-white">
              Live Quest
            </span>
            <span className="block text-sm text-stone-500 dark:text-stone-400">
              Got a code from your teacher? Join the live class quiz.
            </span>
          </span>
          <span className="inline-flex items-center gap-2 min-h-[44px] rounded-xl bg-primary-600 px-5 text-sm font-bold text-white">
            <Play className="w-4 h-4" />
            Join with code
          </span>
        </button>

        {/* All games grid */}
        {displayedGames.length === 0 && searchQuery && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Search className="w-10 h-10 text-stone-300 dark:text-stone-600 mb-4" />
            <p className="text-stone-500 dark:text-stone-400 font-bold">
              No games match &ldquo;{searchQuery}&rdquo;
            </p>
            <button
              onClick={() => setSearchQuery("")}
              className="mt-3 text-sm text-orange-500 hover:underline font-bold"
            >
              Clear search
            </button>
          </div>
        )}
        {(displayedGames.length > 0 || searchQuery) && (
          <section className="mt-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-semibold text-stone-500 dark:text-stone-400 shrink-0">
                All games
              </p>

              {/* Mobile: icon toggles inline input */}
              <div className="flex items-center gap-2 sm:hidden">
                {searchOpen ? (
                  <div className="flex items-center gap-2 bg-white dark:bg-stone-800 border border-orange-200 dark:border-stone-600 rounded-full px-3 py-2 focus-within:border-orange-400 dark:focus-within:border-orange-500 transition-colors">
                    <Search className="w-4 h-4 text-stone-400 shrink-0" />
                    <input
                      autoFocus
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search..."
                      className="w-32 text-sm font-medium bg-transparent text-stone-700 dark:text-stone-200 placeholder-stone-400 outline-none"
                    />
                    <button
                      onClick={() => {
                        setSearchOpen(false);
                        setSearchQuery("");
                      }}
                      className="shrink-0 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200"
                      aria-label="Close search"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setSearchOpen(true)}
                    className="w-9 h-9 flex items-center justify-center rounded-full bg-white dark:bg-stone-800 border border-orange-200 dark:border-stone-600 text-stone-500 dark:text-stone-300 transition-colors"
                    aria-label="Search games"
                  >
                    <Search className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Desktop: always-visible search bar */}
              <div className="hidden sm:flex items-center gap-2 bg-white dark:bg-stone-800 border border-orange-200 dark:border-stone-600 rounded-full px-4 py-2 w-56 focus-within:border-orange-400 dark:focus-within:border-orange-500 transition-colors">
                <Search className="w-4 h-4 text-stone-400 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search games..."
                  className="bg-transparent text-sm font-medium text-stone-700 dark:text-stone-200 placeholder-stone-400 outline-none w-full"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="shrink-0 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
            <div
              ref={cardsRef}
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6"
            >
              {displayedGames.map((game, index) => (
                <div
                  key={game.id}
                  className={`transition-all duration-700 ease-out ${
                    cardsTriggered
                      ? "opacity-100 translate-y-0"
                      : "opacity-0 translate-y-10"
                  }`}
                  style={{ transitionDelay: `${index * 80}ms` }}
                >
                  {game.locked ? (
                    <LockedCard game={game} reason="coming-soon" />
                  ) : !bypassLocks && !isGameUnlocked(game, completedLessons) ? (
                    <LockedCard game={game} reason="lesson" />
                  ) : (
                    <UnlockedCard
                      game={game}
                      userId={user?.id}
                      onPlay={() => handlePlay(game)}
                      isHot={game.id === hotGameId}
                    />
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Empty state */}
        {games.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <Atom size={44} className="text-stone-300" strokeWidth={1} />
            <p className="text-stone-400 font-medium text-sm">
              No games yet — check back soon!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
