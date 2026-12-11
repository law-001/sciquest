import React, { useState, useEffect, useLayoutEffect, useMemo, useRef, useCallback } from "react";
import { ThemeProvider } from "./context/ThemeContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { Navbar } from "./components/layout/Navbar";
import { AuthModal } from "./components/modals/AuthModal";
import { LandingPage } from "./pages/LandingPage";
import { LessonsPage } from "./pages/LessonsPage";
import { QuizPage } from "./pages/QuizPage";
import { AboutPage } from "./pages/AboutPage";
import { ContactPage } from "./pages/ContactPage";
import { AdminDashboardPage } from "./pages/AdminDashboardPage";
import { LessonContentPage } from "./pages/LessonContentPage";
import { TeacherPortalPage } from "./pages/TeacherPortalPage";
import { ProfilePage } from "./pages/ProfilePage";
import { GamesHubPage } from "./pages/GamesHubPage";
import { LiveQuestPage } from "./pages/LiveQuestPage";
import { GamePlayPage } from "./pages/GamePlayPage";
import { TeacherSetupPage } from "./pages/TeacherSetupPage";
import { PasswordResetPage } from "./pages/PasswordResetPage";
import { isRecoveryLink } from "./lib/supabaseClient";
import { LessonEditorPage } from "./pages/LessonEditorPage";
import { QuizEditorPage } from "./pages/QuizEditorPage";
import { WEEKS_DATA } from "./data/lessonsweek-01";
import {
  fetchProgress,
  markLessonComplete,
  saveQuizAttempt,
  totalXpEarned,
} from "./lib/progress";
import {
  fetchInteractions,
  recordInteraction,
  totalInteractionXp,
} from "./lib/lessonInteractions";
import { levelFromXp } from "./lib/xp-config";
import { addScreenSeconds } from "./lib/screentime";
import {
  getCachedPublishState,
  fetchPublishState,
  resolvePublishIds,
  isWeekPublished,
  isLessonHidden,
  subscribeToPublishState,
} from "./lib/publishedWeeks";
import { HiddenLessonsFilter } from "./context/LessonsDataContext";
import {
  getCachedQuizSettings,
  fetchQuizSettings,
  subscribeToQuizSettings,
  getQuizTimeLimit,
  getQuizMaxAttempts,
  getQuizShowAnswers,
  getQuizWindow,
  getQuizWindowState,
} from "./lib/quizSettings";
import {
  fetchQuizAccessGrants,
  findActiveGrant,
  subscribeToQuizAccess,
} from "./lib/quizStudentAccess";
import { lessonsPassedFromAttempts } from "./lib/lessonGating";
import {
  getCachedUnlockSettings,
  fetchUnlockSettings,
  subscribeToUnlockSettings,
} from "./lib/unlockSettings";
import { GAME_ACHIEVEMENTS, GAME_MEDALS, visibleAchievementCatalog } from "./lib/game-achievements";
import { fetchAchievements, syncAchievements, awardAchievements } from "./lib/achievements-store";
import { CURIOUS_EXPLORER_KEY, BLACKED_KEY, achievementLabel, achievementXp, totalAchievementXp } from "./lib/achievements";
import { supabase } from "./lib/supabase";
import { writeGameProgress, fetchCompletedGames } from "./lib/games/progress";
import { getGamesNewlyUnlockedBy } from "./lib/games/registry";
import { XpToast } from "./components/XpToast";
import { NotificationBubble } from "./components/NotificationBubble";
import { quizAnswersKey, purgeLegacyStudentKeys } from "./lib/studentStorage";

// localStorage helpers — track pending attempt ids per student so the
// "Quiz Graded" notification can fire even after a logout/login cycle.
const pendingKey = (uid) => `sq-pending-${uid}`;
function loadPendingIds(uid) {
  try { return new Set(JSON.parse(localStorage.getItem(pendingKey(uid))) ?? []); }
  catch { return new Set(); }
}
function savePendingIds(uid, ids) {
  localStorage.setItem(pendingKey(uid), JSON.stringify([...ids]));
}

// Notification history is scoped per-user so account A's notifications
// don't bleed into account B after a login switch.
const notifHistoryKey = (uid) => `sq-notif-history-${uid}`;
const unseenCountKey  = (uid) => `sq-notif-unseen-${uid}`;
function loadNotifHistory(uid) {
  try { return JSON.parse(localStorage.getItem(notifHistoryKey(uid))) ?? []; }
  catch { return []; }
}
function loadUnseenCount(uid) {
  try { return Number(localStorage.getItem(unseenCountKey(uid))) || 0; }
  catch { return 0; }
}
function saveNotifHistory(uid, list) {
  try { localStorage.setItem(notifHistoryKey(uid), JSON.stringify(list)); } catch { /* quota */ }
}
function saveUnseenCount(uid, n) {
  try { localStorage.setItem(unseenCountKey(uid), String(n)); } catch { /* quota */ }
}

// Persist the active view + lesson/game ids to sessionStorage so a page
// refresh keeps the user where they were instead of bouncing to the role
// default. sessionStorage (not localStorage) so a brand-new tab still opens
// at the role default. teacher-setup is never restored — it's invite-only.
const NAV_VIEW_KEY   = 'sq-nav-view';
const NAV_WEEK_KEY   = 'sq-nav-week';
const NAV_LESSON_KEY = 'sq-nav-lesson';
const NAV_GAME_KEY   = 'sq-nav-game';
function readNav(key) {
  try { return sessionStorage.getItem(key) || null; } catch { return null; }
}
function writeNav(key, value) {
  try {
    if (value) sessionStorage.setItem(key, value);
    else sessionStorage.removeItem(key);
  } catch { /* quota / disabled */ }
}

// QuizContainer auto-saves answers under this student's quiz-answers key and
// clears it on submit, so a lesson with a non-empty entry has an in-progress
// quiz.
// Iterates in reverse so the most-advanced in-progress quiz wins when multiple
// lessons have stale data. Already-submitted lessons (in lessonsPassed) are
// skipped so cleared-but-not-removed entries don't cause false positives.
function findOngoingQuizLessonId(week, lessonsPassed = [], userId = null) {
  if (!week?.lessons) return null;
  for (let i = week.lessons.length - 1; i >= 0; i--) {
    const lesson = week.lessons[i];
    if (lessonsPassed.includes(lesson.id)) continue;
    try {
      const raw = localStorage.getItem(quizAnswersKey(userId, lesson.id));
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)) {
        return lesson.id;
      }
    } catch {
      /* corrupt entry — ignore */
    }
  }
  return null;
}

function AppContent() {
  const { user, profile, loading, signOut } = useAuth();
  // Detect an invite link before Supabase clears the URL params. Must be a ref
  // so the value is captured synchronously at render time, before any async
  // effects run. Three cases to handle:
  //   1. Fresh invite (PKCE): ?token_hash=...&type=invite
  //   2. Fresh invite (implicit): #access_token=...&type=invite
  //   3. Expired/used invite: ?error=access_denied&error_code=otp_expired
  const _urlParams  = new URLSearchParams(window.location.search);
  const _hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  // Plain variables — read once at mount from URL params (never change after load).
  const _isRecoveryFlow = isRecoveryLink;
  const _isOnInvite = !_isRecoveryFlow && (
    _urlParams.get('type') === 'invite' ||
    _hashParams.get('type') === 'invite' ||
    _urlParams.get('error_code') === 'otp_expired' ||
    _hashParams.get('error_code') === 'otp_expired'
  );
  const _isExpiredInvite = (
    _urlParams.get('error_code') === 'otp_expired' ||
    _hashParams.get('error_code') === 'otp_expired'
  );
  // Ref so the onComplete handler can clear it without a re-render.
  const isInviteFlow = useRef(_isOnInvite);
  const isRecoveryFlow = useRef(_isRecoveryFlow);
  // Restore the last view on refresh; invite + recovery flows always win.
  const _savedView = readNav(NAV_VIEW_KEY);
  const _restoredView = _savedView && _savedView !== 'teacher-setup' && _savedView !== 'password-reset' ? _savedView : null;
  const [currentView, setCurrentView] = useState(
    _isRecoveryFlow ? 'password-reset'
      : _isOnInvite ? 'teacher-setup'
      : (_restoredView ?? 'home'),
  );
  const didRestoreView = useRef(!_isOnInvite && !_isRecoveryFlow && !!_restoredView);
  const initialRedirectDone = useRef(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [reachedLessons, setReachedLessons] = useState([]);
  const [activeWeekId, setActiveWeekId] = useState(() => readNav(NAV_WEEK_KEY));
  const [activeLessonId, setActiveLessonId] = useState(() => readNav(NAV_LESSON_KEY));
  const [completedLessons, setCompletedLessons] = useState([]);
  // Whose progress the state below holds. The games hub waits for it to match
  // the signed-in student before showing cards, so locks don't flip mid-entrance.
  const [progressLoadedFor, setProgressLoadedFor] = useState(null);
  const [activeGameId, setActiveGameId] = useState(() => readNav(NAV_GAME_KEY));
  const [completedGames, setCompletedGames] = useState([]);
  const [completedRows, setCompletedRows] = useState([]);
  const [interactionRows, setInteractionRows] = useState([]);
  const [quizAttempts, setQuizAttempts] = useState([]);
  const [unlockedAchievements, setUnlockedAchievements] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [notifHistory, setNotifHistory] = useState([]);
  const [unseenCount, setUnseenCount] = useState(0);
  const [highlightedAchievement, setHighlightedAchievement] = useState(null);
  const [profileScrollTarget, setProfileScrollTarget] = useState(null);
  const [highlightedActivity, setHighlightedActivity] = useState(null);
  const [editingLessonId, setEditingLessonId] = useState(null);
  const [editingWeekId, setEditingWeekId] = useState(null);
  const [editingQuizLessonId, setEditingQuizLessonId] = useState(null);
  const [editingQuizWeekId, setEditingQuizWeekId] = useState(null);
  const [teacherPortalTab, setTeacherPortalTab] = useState("overview");
  const [publishState, setPublishState] = useState(() => getCachedPublishState());
  const [quizSettings, setQuizSettings] = useState(() => getCachedQuizSettings());
  // Course-wide "open all" switches from the portal Settings tabs.
  const [unlockSettings, setUnlockSettings] = useState(() => getCachedUnlockSettings());
  const [quizAccessGrants, setQuizAccessGrants] = useState([]);
  // Ticks each minute so a personal quiz grant's end time closes the quiz
  // without the student reloading.
  const [nowMs, setNowMs] = useState(() => Date.now());

  // nowMs only ticks each minute, which would leave a scheduled quiz looking
  // locked for up to a minute after its opening time. Find the next window
  // edge across every quiz so an extra tick can be fired exactly on it.
  const nextQuizWindowEdgeMs = useMemo(() => {
    let next = Infinity;
    for (const entry of quizSettings.values()) {
      for (const iso of [entry.available_from, entry.available_until]) {
        const at = iso ? Date.parse(iso) : NaN;
        if (Number.isFinite(at) && at > nowMs && at < next) next = at;
      }
    }
    return Number.isFinite(next) ? next : null;
  }, [quizSettings, nowMs]);

  useEffect(() => {
    if (nextQuizWindowEdgeMs == null) return;
    // +1s so the tick lands just after the edge, never a hair before it.
    // Clamped to setTimeout's 32-bit ceiling; a window weeks out just gets
    // re-scheduled when that first timer fires.
    const delay = Math.min(
      Math.max(0, nextQuizWindowEdgeMs - Date.now() + 1000),
      2_147_483_000,
    );
    const id = setTimeout(() => setNowMs(Date.now()), delay);
    return () => clearTimeout(id);
  }, [nextQuizWindowEdgeMs]);

  // Stable refs so interval callbacks always see the latest values without
  // being listed as effect deps (which would reset the interval constantly).
  const quizAttemptsRef = useRef(quizAttempts);
  const pushNotificationRef = useRef(null);
  // Keep refs in sync with their latest values after each render.
  // useLayoutEffect ensures callbacks always see fresh state without
  // needing to list every state variable as an effect dependency.
  useLayoutEffect(() => { quizAttemptsRef.current = quizAttempts; }, [quizAttempts]);

  const isLoggedIn = !!user;
  const isStudent = profile?.role === "student";
  // The floating bell and the lesson's floating interactive button both wait
  // on this, so after a refresh they appear in the same frame instead of the
  // interactive button popping in before the profile (and the bell) loads.
  const isAuthReady = !loading;

  // A student gets their own section's publish state; everyone else (visitors,
  // staff) gets the global default.
  const publishSection = isStudent ? (profile?.section ?? null) : null;
  const publishedWeekIds = resolvePublishIds(publishState, publishSection, "lessons");
  const openWeekIds = resolvePublishIds(publishState, publishSection, "open");
  const publishedQuizWeekIds = resolvePublishIds(publishState, publishSection, "quizzes");
  const hiddenQuizLessonIds = resolvePublishIds(publishState, publishSection, "quizzes-individual");
  // Memoised: it feeds HiddenLessonsFilter, which rebuilds `weeks` when it changes.
  const hiddenLessonIds = useMemo(
    () => resolvePublishIds(publishState, publishSection, "lessons-individual"),
    [publishState, publishSection],
  );

  // When the user is not a logged-in student, treat progress as empty so stale
  // state from a previous session never leaks into non-student views.
  const effectiveCompletedLessons = (user && isStudent) ? completedLessons : [];
  const effectiveCompletedRows    = (user && isStudent) ? completedRows    : [];
  const effectiveQuizAttempts     = (user && isStudent) ? quizAttempts     : [];
  const effectiveUnlockedAchievements = (user && isStudent) ? unlockedAchievements : [];
  const effectiveCompletedGames   = (user && isStudent) ? completedGames   : [];
  const effectiveInteractionRows  = (user && isStudent) ? interactionRows  : [];
  const effectiveQuizAccessGrants = (user && isStudent) ? quizAccessGrants : [];

  // Lesson + week gating now keys off submitted quiz attempts, not lesson reads.
  const lessonsPassed = lessonsPassedFromAttempts(effectiveQuizAttempts);

  // Total XP = lesson + quiz XP + game XP (best run per game) + achievement bonuses.
  const gameXpTotal = effectiveCompletedGames.reduce((sum, g) => sum + (g.xpEarned ?? 0), 0);
  const totalXp =
    totalXpEarned(effectiveCompletedRows, effectiveQuizAttempts) +
    totalAchievementXp(effectiveUnlockedAchievements) +
    gameXpTotal +
    totalInteractionXp(effectiveInteractionRows);
  const currentLevel = levelFromXp(totalXp);

  // Submissions already made for the active lesson's quiz — drives the
  // 3-attempt cap and the per-attempt XP scaling.
  const quizPriorAttempts = effectiveQuizAttempts.filter(
    (a) => a.lesson_id === activeLessonId,
  ).length;

  // Quiz answers and interactive state used to be stored without a user id, so
  // anything written before that changed is still readable by the next person
  // to sign in on this machine. Nothing reads those keys now; clear them out.
  useEffect(() => {
    purgeLegacyStudentKeys();
  }, []);

  // Hydrate progress + quiz attempts from Supabase whenever a student logs in.
  // Staff don't have student_progress rows, so we skip the fetch for them.
  useEffect(() => {
    if (!user?.id || !isStudent) return;
    let cancelled = false;
    // allSettled, not all: these are four independent sources. Under Promise.all
    // a single failure — one missing table, one slow endpoint — rejected the
    // whole chain, and the student got no progress, no attempts, no achievements
    // and no games at all. Each source now falls back on its own.
    Promise.allSettled([
      fetchProgress(user.id),
      fetchAchievements(user.id),
      fetchCompletedGames(supabase, { studentId: user.id }),
      fetchInteractions(user.id),
    ])
      .then(async (results) => {
        if (cancelled) return;
        const [progressRes, achievementsRes, gamesRes, interactionsRes] = results;
        for (const r of results) {
          if (r.status === "rejected") {
            console.error("Failed to load student progress:", r.reason);
          }
        }
        const { completedLessons: done, completedRows: rows, attempts } =
          progressRes.status === "fulfilled"
            ? progressRes.value
            : { completedLessons: [], completedRows: [], attempts: [] };
        const unlocked =
          achievementsRes.status === "fulfilled" ? achievementsRes.value : [];
        const games = gamesRes.status === "fulfilled" ? gamesRes.value : [];
        const interactions =
          interactionsRes.status === "fulfilled" ? interactionsRes.value : [];
        setCompletedLessons(done);
        setCompletedRows(rows);
        setQuizAttempts(attempts);
        setCompletedGames(games);
        setInteractionRows(interactions);
        setProgressLoadedFor(user.id);
        // Anything completed is also "reached" — keeps the lesson tab nav consistent.
        setReachedLessons((prev) => Array.from(new Set([...prev, ...done])));

        // Fire "Quiz Graded" for any attempt that was pending when the student
        // last logged out and has since been graded by a teacher.
        const pendingIds = loadPendingIds(user.id);
        if (pendingIds.size > 0) {
          const newlyGraded = attempts.filter(
            (a) => a.id && pendingIds.has(a.id) && (a.pending_grade_count ?? 0) === 0,
          );
          if (newlyGraded.length > 0) {
            for (const a of newlyGraded) pendingIds.delete(a.id);
            savePendingIds(user.id, pendingIds);
            for (const a of newlyGraded) {
              const week = WEEKS_DATA.find((w) => w.lessons.some((l) => l.id === a.lesson_id));
              const lesson = week?.lessons.find((l) => l.id === a.lesson_id);
              const pct = a.max_score > 0 ? Math.round((a.score / a.max_score) * 100) : null;
              pushNotificationRef.current?.({
                kind: 'quiz-graded',
                label: lesson?.title ?? a.lesson_id,
                score: a.score,
                maxScore: a.max_score,
                detail: pct !== null ? `Score: ${pct}%` : null,
              });
            }
          }
        }

        // Auto-award everything the current progress now qualifies for.
        const ctx = {
          completedGames: games,
          completedLessons: done,
          completedRows: rows,
          attempts,
          totalXp: totalXpEarned(rows, attempts),
        };
        // Only when the progress read actually succeeded. Deriving awards from a
        // fallback of "no progress" would be deriving them from a network error.
        if (progressRes.status === "fulfilled") {
          const { unlocked: nextUnlocked } = await syncAchievements(
            user.id,
            ctx,
            unlocked,
          );
          if (!cancelled) setUnlockedAchievements(nextUnlocked);
        } else if (!cancelled) {
          setUnlockedAchievements(unlocked);
        }
      })
      .catch((err) => {
        console.error("Failed to apply student progress:", err);
      });
    return () => { cancelled = true };
  }, [user?.id, isStudent]);

  // Poll for essay grade updates every 30 s when the student has pending attempts.
  // Compares the fresh DB rows against the in-memory snapshot; any attempt that
  // flipped from pending_grade_count > 0 → 0 fires a "quiz graded" notification.
  useEffect(() => {
    if (!user?.id || !isStudent) return;

    const POLL_MS = 30_000;

    const poll = async () => {
      const current = quizAttemptsRef.current;
      const hasPending = current.some((a) => (a.pending_grade_count ?? 0) > 0);
      if (!hasPending) return;

      try {
        const { attempts: fresh } = await fetchProgress(user.id);

        const newlyGraded = fresh.filter((f) => {
          if ((f.pending_grade_count ?? 0) !== 0) return false;
          return current.some((old) => {
            if ((old.pending_grade_count ?? 0) === 0) return false;
            // Primary match: DB id (available once saveQuizAttempt patch lands).
            if (old.id && f.id) return old.id === f.id;
            // Fallback: lesson + 60s window for entries not yet patched.
            return (
              old.lesson_id === f.lesson_id &&
              Math.abs(
                new Date(old.submitted_at).getTime() -
                  new Date(f.submitted_at).getTime(),
              ) < 60_000
            );
          });
        });

        if (newlyGraded.length > 0) {
          setQuizAttempts(fresh);
          for (const a of newlyGraded) {
            const week = WEEKS_DATA.find((w) => w.lessons.some((l) => l.id === a.lesson_id));
            const lesson = week?.lessons.find((l) => l.id === a.lesson_id);
            const pct = a.max_score > 0 ? Math.round((a.score / a.max_score) * 100) : null;
            pushNotificationRef.current({
              kind: 'quiz-graded',
              label: lesson?.title ?? a.lesson_id,
              score: a.score,
              maxScore: a.max_score,
              detail: pct !== null ? `Score: ${pct}%` : null,
            });
          }
        }
      } catch {
        // Silent — grade polling is best-effort
      }
    };

    const id = setInterval(poll, POLL_MS);
    return () => clearInterval(id);
  }, [user?.id, isStudent]);

  // Pull publish state + per-quiz timer config, then subscribe to realtime
  // changes so a teacher's toggle on one device propagates to every open
  // client. Re-runs on sign-in: publish rows are only readable by signed-in
  // users, so a load made before signing in came back empty.
  useEffect(() => {
    let cancelled = false;
    // Availability must still load when unrelated quiz settings fail (for
    // example, when production has not applied the quiz schedule migration).
    fetchPublishState()
      .then((publish) => {
        if (!cancelled) setPublishState(publish);
      })
      .catch((err) => console.error("Failed to load lesson availability:", err));
    fetchQuizSettings()
      .then((settings) => {
        if (!cancelled) setQuizSettings(settings);
      })
      .catch((err) => console.error("Failed to load quiz settings:", err));
    fetchUnlockSettings()
      .then((settings) => {
        if (!cancelled) setUnlockSettings(settings);
      })
      .catch((err) => console.error("Failed to load unlock settings:", err));

    const unsubPublish = subscribeToPublishState((next) => {
      if (!cancelled) setPublishState(next);
    });
    const unsubQuiz = subscribeToQuizSettings(() => {
      // Pull a fresh map rather than patching in place — keeps the cached
      // snapshot authoritative and avoids stale entries on rapid edits.
      fetchQuizSettings().then((m) => { if (!cancelled) setQuizSettings(m); }).catch(() => {});
    });
    const unsubUnlock = subscribeToUnlockSettings((next) => {
      if (!cancelled) setUnlockSettings(next);
    });

    return () => {
      cancelled = true;
      unsubPublish();
      unsubQuiz();
      unsubUnlock();
    };
  }, [user?.id]);

  // Quizzes a teacher re-opened for this student only. RLS returns just the
  // signed-in student's rows.
  useEffect(() => {
    if (!user?.id || !isStudent) return;
    let cancelled = false;
    const load = () =>
      fetchQuizAccessGrants()
        .then((grants) => { if (!cancelled) setQuizAccessGrants(grants); })
        .catch((err) => console.error("Failed to load quiz access:", err));
    load();
    const unsub = subscribeToQuizAccess(load);
    const tick = setInterval(() => setNowMs(Date.now()), 60_000);
    return () => {
      cancelled = true;
      unsub();
      clearInterval(tick);
    };
  }, [user?.id, isStudent]);

  // Curious Explorer is the one achievement earned by a UI action
  // (scrolling the landing page) rather than derived from progress.
  // Only logged-in students can earn it, and it's written straight to
  // the DB so an admin data wipe clears it like any other row.
  const explorerUnlocked = effectiveUnlockedAchievements.includes(
    CURIOUS_EXPLORER_KEY,
  );
  const handleExplorerUnlock = useCallback(() => {
    if (!user || !isStudent || explorerUnlocked) return;
    setUnlockedAchievements((prev) =>
      prev.includes(CURIOUS_EXPLORER_KEY)
        ? prev
        : [...prev, CURIOUS_EXPLORER_KEY],
    );
    // LandingPage's AchievementToast owns the visible popup, so we only
    // record this in the bell history — no second XpToast.
    pushNotificationRef.current?.(
      {
        kind: "achievement",
        label: achievementLabel(CURIOUS_EXPLORER_KEY),
        amount: achievementXp(CURIOUS_EXPLORER_KEY),
        achievementKey: CURIOUS_EXPLORER_KEY,
      },
      { toast: false },
    );
    awardAchievements(user.id, [CURIOUS_EXPLORER_KEY]).catch((err) => {
      console.error("Failed to award Curious Explorer:", err);
    });
  }, [user, isStudent, explorerUnlocked]);

  // Global screen-time heartbeat: every open tab credits its active
  // seconds to one shared counter (all users, all devices). Only time
  // the tab is actually visible counts; the server caps each call.
  useEffect(() => {
    let lastTick = Date.now();
    const credit = () => {
      const now = Date.now();
      const secs = Math.round((now - lastTick) / 1000);
      lastTick = now;
      if (secs > 0) addScreenSeconds(secs).catch(() => {});
    };
    const tick = () => {
      if (document.visibilityState === "visible") credit();
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") lastTick = Date.now();
      else credit();
    };
    const id = setInterval(tick, 20000);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", credit);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", credit);
      if (document.visibilityState === "visible") credit();
    };
  }, []);

  // Hydrate notification history when the active student changes — clears
  // any leftover state from a previous account before loading this user's
  // own history. Non-students get an empty list (no bubble is rendered).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNotifications([]);
    if (!user?.id || !isStudent) {
      setNotifHistory([]);
      setUnseenCount(0);
      return;
    }
    setNotifHistory(loadNotifHistory(user.id));
    setUnseenCount(loadUnseenCount(user.id));
  }, [user?.id, isStudent]);

  // `toast: false` records the notification in the bell history + unread
  // count but skips the XpToast popup — used when another component (e.g.
  // LandingPage's AchievementToast) already owns the visible popup.
  const pushNotification = (n, { toast = true } = {}) => {
    const entry = { id: Date.now() + Math.random(), ...n };
    if (toast) setNotifications((prev) => [...prev, entry]);
    setNotifHistory((prev) => {
      const next = [...prev, entry];
      if (user?.id) saveNotifHistory(user.id, next);
      return next;
    });
    setUnseenCount((prev) => {
      const next = prev + 1;
      if (user?.id) saveUnseenCount(user.id, next);
      return next;
    });
  };
   
  useLayoutEffect(() => { pushNotificationRef.current = pushNotification; });
  const dismissNotification = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };
  const handleNotifBubbleOpen = () => {
    setUnseenCount(0);
    if (user?.id) saveUnseenCount(user.id, 0);
  };
  const handleClearAllNotifs = () => {
    setNotifHistory([]);
    setUnseenCount(0);
    if (user?.id) {
      saveNotifHistory(user.id, []);
      saveUnseenCount(user.id, 0);
    }
  };
  const handleClearOneNotif = (id) =>
    setNotifHistory((prev) => {
      const next = prev.filter((n) => n.id !== id);
      if (user?.id) saveNotifHistory(user.id, next);
      return next;
    });

  // BLACKED is the hidden achievement: earned by watching the About
  // page portraits cross-fade light → dark. Same explicit-award path as
  // Curious Explorer — only logged-in students, written straight to DB.
  const blackedUnlocked = effectiveUnlockedAchievements.includes(BLACKED_KEY);
  const handleBlackedUnlock = useCallback(() => {
    if (!user || !isStudent || blackedUnlocked) return;
    setUnlockedAchievements((prev) =>
      prev.includes(BLACKED_KEY) ? prev : [...prev, BLACKED_KEY],
    );
    pushNotificationRef.current?.({
      kind: "achievement",
      label: achievementLabel(BLACKED_KEY),
      amount: achievementXp(BLACKED_KEY),
      hidden: true,
      achievementKey: BLACKED_KEY,
    });
    awardAchievements(user.id, [BLACKED_KEY]).catch((err) => {
      console.error("Failed to award BLACKED:", err);
    });
  }, [user, isStudent, blackedUnlocked]);

  // On refresh, once the restored session + profile are ready, redirect by role.
  // The ref guard ensures this runs at most once even as deps re-fire.
  // Skip when the user arrived via an invite link — they need to set up their
  // account first before being sent to the teacher portal.
  useEffect(() => {
    if (loading || initialRedirectDone.current) return;
    initialRedirectDone.current = true;
    if (isInviteFlow.current) return;
    if (isRecoveryFlow.current) return;
    // A refresh restored the prior view — leave the user where they were.
    if (didRestoreView.current) return;
    if (!user) return;
    const role = profile?.role ?? 'student';
    const target =
      role === 'admin' ? 'admin' :
      role === 'teacher' ? 'teacher-portal' :
      'lessons';
    // Replace the baseline entry so back doesn't return to a fleeting 'home'
    // that the user never actually saw.
    window.history.replaceState({ sqView: target, sqPayload: null }, '');
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCurrentView(target);
  }, [loading, user, profile?.role]);

  // Mirror the nav state into sessionStorage so a refresh restores it.
  useEffect(() => {
    writeNav(NAV_VIEW_KEY, (currentView === 'teacher-setup' || currentView === 'password-reset') ? null : currentView);
    writeNav(NAV_WEEK_KEY, activeWeekId);
    writeNav(NAV_LESSON_KEY, activeLessonId);
    writeNav(NAV_GAME_KEY, activeGameId);
  }, [currentView, activeWeekId, activeLessonId, activeGameId]);

  // Set to true when applying a view change triggered by the browser back/forward
  // button — suppresses the pushState below so we don't double-log the entry.
  const skipHistoryPushRef = useRef(false);


  const handleNavigate = useCallback((view, payload) => {
    if (view === 'game-play' && payload?.gameId) {
      setActiveGameId(payload.gameId);
    }
    if (view === 'profile' && payload?.achievementKey) {
      // Fresh token so re-clicking the same achievement notification re-triggers
      // the highlight effect on ProfilePage.
      setHighlightedAchievement({ key: payload.achievementKey, token: Date.now() });
    } else if (view !== 'profile') {
      setHighlightedAchievement(null);
    }
    if (view === 'profile' && payload?.scrollTo) {
      setProfileScrollTarget({ target: payload.scrollTo, token: Date.now() });
    } else if (view !== 'profile') {
      setProfileScrollTarget(null);
    }
    if (view === 'profile' && payload?.highlightLesson) {
      setHighlightedActivity({ lessonId: payload.highlightLesson, token: Date.now() });
    } else if (view !== 'profile') {
      setHighlightedActivity(null);
    }
    setCurrentView(view);
    if (skipHistoryPushRef.current) {
      skipHistoryPushRef.current = false;
    } else {
      window.history.pushState({ sqView: view, sqPayload: payload ?? null }, '');
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // Wire the browser back/forward buttons to the view-string router.
  // Baseline entry is stamped with the initial view (read from a ref so this
  // stays a mount-only effect) so the first back press navigates within the
  // app instead of leaving the site entirely.
  const initialViewRef = useRef(currentView);
  useEffect(() => {
    if (!window.history.state?.sqView) {
      window.history.replaceState({ sqView: initialViewRef.current, sqPayload: null }, '');
    }
    const handlePop = (event) => {
      // A hash-only change also fires popstate, on an entry with no state.
      // supabase-js makes one when it wipes the tokens from a recovery or
      // invite link, and treating it as "back to home" threw the user off the
      // password-reset / teacher-setup page the moment the link loaded.
      const view = event.state?.sqView;
      if (!view) return;
      const payload = event.state.sqPayload ?? undefined;
      skipHistoryPushRef.current = true;
      handleNavigate(view, payload);
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, [handleNavigate]);

  // Called by AuthModal after successful login — navigates by role
  const handleLogin = (role) => {
    if (role === "admin") handleNavigate("admin");
    else if (role === "teacher") handleNavigate("teacher-portal");
    else handleNavigate("lessons");
  };

  const handleLogout = () => {
    signOut();
    handleNavigate("home");
  };

  const handleStartLearning = () => {
    if (!isLoggedIn) {
      setIsAuthModalOpen(true);
    } else {
      handleNavigate("lessons");
    }
  };

  const handleStartWeek = (weekId) => {
    const week = WEEKS_DATA.find((w) => w.id === weekId);
    if (!week) return;

    // If the student left a quiz mid-attempt (saved answers in localStorage),
    // jump straight into that quiz so they don't lose the in-progress work.
    const ongoingQuizLessonId = findOngoingQuizLessonId(
      week,
      lessonsPassed,
      user?.id,
    );
    if (ongoingQuizLessonId && !isQuizLocked(weekId, ongoingQuizLessonId, { freshClock: true })) {
      setActiveWeekId(weekId);
      setActiveLessonId(ongoingQuizLessonId);
      if (!reachedLessons.includes(ongoingQuizLessonId)) {
        setReachedLessons((prev) => [...prev, ongoingQuizLessonId]);
      }
      handleNavigate("quiz");
      return;
    }

    // Otherwise resume at the first lesson whose quiz hasn't been submitted.
    const firstUntaken = week.lessons.find(
      (l) => !lessonsPassed.includes(l.id),
    );
    const target = firstUntaken ?? week.lessons[0];
    setActiveWeekId(weekId);
    setActiveLessonId(target.id);
    if (!reachedLessons.includes(target.id)) {
      setReachedLessons((prev) => [...prev, target.id]);
    }
    handleNavigate("lesson-content");
  };

  // The publish toggles alone — no schedule, no personal grant.
  const isQuizUnpublished = (weekId, lessonId) =>
    !isWeekPublished(weekId, publishedQuizWeekIds) ||
    isLessonHidden(lessonId, hiddenQuizLessonIds);

  // True when the teacher gave this quiz a dated window and we are not in it.
  const isQuizOutsideWindow = (lessonId, { freshClock = false } = {}) => {
    const quizWindow = getQuizWindow(quizSettings, lessonId);
    if (!quizWindow) return false;
    return (
      getQuizWindowState(quizWindow, freshClock ? undefined : nowMs) !== "open"
    );
  };

  // Both gates have to let the quiz through; a personal grant overrides either.
  const isQuizClosedForClass = (weekId, lessonId, options) =>
    isQuizUnpublished(weekId, lessonId) || isQuizOutsideWindow(lessonId, options);

  // The teacher's per-student grant, but only when it's what keeps the quiz
  // open — null when the quiz is open for the whole class anyway.
  // `freshClock`: event handlers read the real time (nowMs can be a minute
  // stale); render code uses the ticking nowMs so renders stay pure.
  const getPersonalQuizGrant = (weekId, lessonId, { freshClock = false } = {}) =>
    weekId && isQuizClosedForClass(weekId, lessonId, { freshClock })
      ? findActiveGrant(
          effectiveQuizAccessGrants,
          lessonId,
          user?.id,
          freshClock ? undefined : nowMs,
        )
      : null;

  const isQuizLocked = (weekId, lessonId, options) => {
    if (!weekId) return false;
    return (
      isQuizClosedForClass(weekId, lessonId, options) &&
      !getPersonalQuizGrant(weekId, lessonId, options)
    );
  };

  // When this student's quiz stops accepting answers, and which rule ends it.
  // The quiz page counts down to it, warns near the end and auto-submits once
  // it passes — so it is returned even after it has gone by, which is what
  // shows a late arrival the "closed" screen instead of a server rejection.
  const getQuizClose = (weekId, lessonId) => {
    if (!weekId) return null;
    const grant = effectiveQuizAccessGrants.find(
      (g) => g.lessonId === lessonId && g.studentId === user?.id,
    );
    // An open-ended grant means nothing closes this quiz for this student.
    if (grant && !grant.openUntil) return null;
    const grantEnd = grant ? Date.parse(grant.openUntil) : NaN;

    // While the quiz is unpublished the schedule is moot — only a grant can
    // be keeping it open, so only the grant can end it.
    const quizWindow = isQuizUnpublished(weekId, lessonId)
      ? null
      : getQuizWindow(quizSettings, lessonId);
    const windowEnd = quizWindow?.until ? Date.parse(quizWindow.until) : NaN;

    // A grant that runs past the class window extends this student past it.
    if (Number.isFinite(grantEnd) && !(grantEnd < windowEnd)) {
      return { at: grant.openUntil, reason: "grant" };
    }
    if (Number.isFinite(windowEnd)) {
      return { at: quizWindow.until, reason: "schedule" };
    }
    return null;
  };

  // The active lesson's schedule, resolved once for every consumer below.
  const activeQuizWindow = getQuizWindow(quizSettings, activeLessonId);
  const activeQuizWindowState = getQuizWindowState(activeQuizWindow, nowMs);
  const activeQuizClose = getQuizClose(activeWeekId, activeLessonId);

  const handleGoToQuiz = () => {
    // A grant that just ended must not open a quiz that would auto-submit
    // the moment it loads.
    if (isQuizLocked(activeWeekId, activeLessonId, { freshClock: true })) return;
    handleNavigate("quiz");
  };

  // Fired by LessonTemplate the moment the reader scrolls a lesson to 100%.
  // Lesson XP is awarded once per lesson (guarded by completedLessons) and the
  // lesson is marked complete + persisted for students.
  const handleLessonComplete = (lessonId) => {
    const week = WEEKS_DATA.find((w) =>
      w.lessons.some((l) => l.id === lessonId),
    );
    if (!week) return;
    if (effectiveCompletedLessons.includes(lessonId)) return;

    const lesson = week.lessons.find((l) => l.id === lessonId);
    const weekId = week.id;
    const studentId = user?.id;
    const lessonXp = lesson?.xp ?? 0;

    // Optimistic local update — UI doesn't wait on the network.
    setCompletedLessons((prev) => [...prev, lessonId]);
    setCompletedRows((prev) => [
      ...prev,
      { lesson_id: lessonId, week_id: weekId, completed: true, completed_at: new Date().toISOString(), xp_awarded: lessonXp },
    ]);

    if (lessonXp > 0) {
      pushNotification({ kind: "xp", amount: lessonXp, detail: lesson?.title, source: "lesson", lessonId });
    }
    const newLevel = levelFromXp(totalXp + lessonXp);
    if (newLevel > currentLevel) {
      pushNotification({ kind: "level-up", level: newLevel });
    }

    // Any game that flips from locked → unlocked because of this lesson gets
    // a toast + bell entry that links back to the Games hub. With "Open all
    // games" on, nothing was locked, so there is nothing to announce.
    if (!unlockSettings.games) {
      for (const game of getGamesNewlyUnlockedBy(lessonId, completedLessons)) {
        pushNotification({
          kind: "game-unlocked",
          gameId: game.id,
          gameTitle: game.title,
        });
      }
    }

    if (studentId && isStudent) {
      markLessonComplete(studentId, weekId, lessonId, lessonXp).catch((err) => {
        console.error("Failed to mark lesson complete:", err);
      });

      // Re-derive achievements against progress that now includes this
      // lesson, so lesson-count ones (Science Nerd at 10, Bookworm at
      // 25) unlock the moment the lesson hits 100%, not after its quiz.
      const completedWithThis = [...completedLessons, lessonId];
      const rowsWithThis = [
        ...completedRows,
        {
          lesson_id: lessonId,
          week_id: weekId,
          completed: true,
          completed_at: new Date().toISOString(),
          xp_awarded: lessonXp,
        },
      ];
      const ctx = {
        completedLessons: completedWithThis,
        completedRows: rowsWithThis,
        attempts: quizAttempts,
        totalXp: totalXpEarned(rowsWithThis, quizAttempts),
      };
      syncAchievements(studentId, ctx, unlockedAchievements)
        .then(({ unlocked, newlyUnlocked }) => {
          setUnlockedAchievements(unlocked);
          for (const key of newlyUnlocked) {
            pushNotification({
              kind: "achievement",
              label: achievementLabel(key),
              amount: achievementXp(key),
              achievementKey: key,
            });
          }
        })
        .catch((err) => {
          console.error("Failed to sync achievements:", err);
        });
    }
  };

  // Fired the first time a student solves an interactive lesson block.
  // Deliberately narrow: it awards XP and persists completion, and touches
  // neither achievements nor quiz_attempts — interactive blocks are practice,
  // not assessment, so they never reach the gradebook.
  const handleInteractionComplete = ({ lessonId, blockId, blockType, xp = 0 }) => {
    if (!lessonId || !blockId) return;

    // The block re-reports on every visit (its latch is per-mount), so the
    // student's loaded rows are what decide whether this is genuinely new.
    const alreadyDone = interactionRows.some(
      (r) => r.lesson_id === lessonId && r.block_id === blockId,
    );
    if (alreadyDone) return;

    setInteractionRows((prev) => [
      ...prev,
      { lesson_id: lessonId, block_id: blockId, block_type: blockType, xp_awarded: xp },
    ]);

    if (xp > 0) {
      const lesson = WEEKS_DATA.flatMap((w) => w.lessons).find((l) => l.id === lessonId);
      pushNotification({ kind: "xp", amount: xp, detail: lesson?.title, source: "lesson", lessonId });
      const newLevel = levelFromXp(totalXp + xp);
      if (newLevel > currentLevel) {
        pushNotification({ kind: "level-up", level: newLevel });
      }
    }

    if (user?.id && isStudent) {
      recordInteraction({ studentId: user.id, lessonId, blockId, blockType, xp }).catch(
        (err) => console.error("Failed to save lesson interaction:", err),
      );
    }
  };

  // Called by QuizContainer's onComplete on submit with { score, maxScore,
  // xpEarned, pendingGradeCount }. Quiz XP only — lesson completion/XP is
  // handled separately by handleLessonComplete. Fires every attempt.
  const handleQuizComplete = (result) => {
    const week = WEEKS_DATA.find((w) => w.id === activeWeekId);
    if (!week) return;

    const lesson = week.lessons.find((l) => l.id === activeLessonId);
    const lessonId = activeLessonId;
    const weekId = week.id;
    const studentId = user?.id;

    const quizXp = result && Number.isFinite(result.xpEarned) ? result.xpEarned : 0;
    const hasScore =
      result && Number.isFinite(result.score) && Number.isFinite(result.maxScore);

    // Capture the client-side timestamp once so we can identify this
    // optimistic entry later and patch it with the real DB id + timestamp.
    const clientTs = new Date().toISOString();

    // Optimistic local update — UI doesn't wait on the network.
    if (hasScore) {
      setQuizAttempts((prev) => [
        {
          lesson_id: lessonId,
          week_id: weekId,
          score: result.score,
          max_score: result.maxScore,
          xp_awarded: quizXp,
          pending_grade_count: result.pendingGradeCount ?? 0,
          submitted_at: clientTs,
        },
        ...prev,
      ]);
    }

    // Toast(s). XP earned first; level-up next if it crossed a threshold.
    const announceXp = () => {
      if (quizXp > 0) {
        pushNotification({ kind: "xp", amount: quizXp, detail: lesson?.title, source: "quiz" });
      }
      const newLevel = levelFromXp(totalXp + quizXp);
      if (newLevel > currentLevel) {
        pushNotification({ kind: "level-up", level: newLevel });
      }
    };

    // Staff/anonymous: nothing is persisted, so nothing can be refused.
    if (!(studentId && isStudent && hasScore)) {
      announceXp();
      return;
    }

    // The server refuses an attempt on a closed quiz (is_quiz_open_for in
    // the quiz_attempts insert policy), so XP toasts and achievements wait
    // for the save instead of celebrating an attempt that never lands.
    // Returned so QuizContainer can tell the student it wasn't saved.
    const handleSaved = (saved) => {
      if (saved?.id) {
        // Patch the optimistic entry so the grade-poll can match it by id.
        setQuizAttempts((prev) =>
          prev.map((a) =>
            a.lesson_id === lessonId && a.submitted_at === clientTs
              ? { ...a, id: saved.id, submitted_at: saved.submitted_at }
              : a,
          ),
        );
        // Remember pending attempt ids so the notification fires even after
        // the student logs out and back in before the teacher grades.
        if ((result.pendingGradeCount ?? 0) > 0) {
          const ids = loadPendingIds(studentId);
          ids.add(saved.id);
          savePendingIds(studentId, ids);
        }
      }
      announceXp();

      // Re-derive achievements against progress that now includes this
      // attempt, so quiz-driven ones (First Quiz, Perfect Score, …)
      // unlock and toast immediately instead of waiting for next login.
      const attemptsWithThis = [
        {
          lesson_id: lessonId,
          score: result.score,
          max_score: result.maxScore,
          xp_awarded: quizXp,
          submitted_at: new Date().toISOString(),
        },
        ...quizAttempts,
      ];
      const ctx = {
        completedLessons,
        completedRows,
        attempts: attemptsWithThis,
        totalXp: totalXpEarned(completedRows, attemptsWithThis),
      };
      syncAchievements(studentId, ctx, unlockedAchievements)
        .then(({ unlocked, newlyUnlocked }) => {
          setUnlockedAchievements(unlocked);
          for (const key of newlyUnlocked) {
            pushNotification({
              kind: "achievement",
              label: achievementLabel(key),
              amount: achievementXp(key),
              achievementKey: key,
            });
          }
        })
        .catch((err) => {
          console.error("Failed to sync achievements:", err);
        });
    };

    const handleRejected = (err) => {
      // Drop the optimistic entry — it would otherwise count as an attempt
      // and unlock the next lesson until the next reload.
      setQuizAttempts((prev) =>
        prev.filter(
          (a) => !(a.lesson_id === lessonId && a.submitted_at === clientTs),
        ),
      );
      console.error("Failed to save quiz attempt:", err);
      throw err;
    };

    return saveQuizAttempt({
      studentId,
      weekId,
      lessonId,
      score: result.score,
      maxScore: result.maxScore,
      xpAwarded: quizXp,
      pendingGradeCount: result.pendingGradeCount ?? 0,
      answers: result.answers ?? null,
    }).then(handleSaved, handleRejected);
  };

  // Refs include in-flight completions so rapid events cannot miss a tier or
  // duplicate an unlock toast before React commits the next render.
  const gameProgressRef = useRef(completedGames);
  const gameAwardPending = useRef(new Set());
  useEffect(() => { gameAwardPending.current.clear(); }, [user?.id]);
  useEffect(() => { gameProgressRef.current = completedGames; }, [completedGames]);

  const handleGameProgressUpdate = async (payload) => {
    const gameId = payload.gameId ?? activeGameId;
    if (!gameId || payload.reason === 'divisionFailed' || payload.completed === false) return;
    const challengeId = payload.challengeId ?? payload.levelId ?? gameId;
    const xpEarned = payload.xp ?? payload.xpEarned ?? 0;
    const previous = gameProgressRef.current.find((g) => g.gameId === gameId && g.challengeId === challengeId);
    const next = gameProgressRef.current.filter((g) => g.gameId !== gameId || g.challengeId !== challengeId);
    next.push({ gameId, challengeId, xpEarned: Math.max(previous?.xpEarned ?? 0, xpEarned) });
    gameProgressRef.current = next;
    setCompletedGames(next);
    const diff = Math.max(0, xpEarned - (previous?.xpEarned ?? 0));
    if (diff > 0) pushNotification({ kind: 'xp', amount: diff, detail: GAME_MEDALS.find((g) => g.gameId === gameId)?.gameName ?? gameId, source: 'game' });

    if (!user?.id || !isStudent) return;
    if (!payload.progressSaved) {
      try {
        await writeGameProgress(supabase, { userId: user.id, gameId, levelId: challengeId, stars: payload.stars ?? 0, xpEarned, completedAt: new Date().toISOString() });
      } catch (err) {
        console.error('Failed to save game progress:', err);
        return;
      }
    }
    const earned = GAME_ACHIEVEMENTS.filter((a) => a.gameId === gameId && a.criteria({ completedGames: next }));
    const fresh = earned.filter((a) => !unlockedAchievements.includes(a.key) && !gameAwardPending.current.has(a.key));
    const keys = fresh.map((a) => a.key);
    keys.forEach((key) => gameAwardPending.current.add(key));
    let bonus = 0;
    try {
      if (keys.length) {
        await awardAchievements(user.id, keys);
        setUnlockedAchievements((prev) => [...new Set([...prev, ...keys])]);
        bonus = fresh.reduce((sum, a) => sum + a.xp, 0);
        const highest = visibleAchievementCatalog(earned, [...unlockedAchievements, ...keys])[0];
        if (highest && keys.includes(highest.key)) {
          pushNotification({ kind: 'achievement', label: highest.label, amount: bonus, achievementKey: highest.key, upgraded: highest.tier > 1 });
        }
      }
    } catch (err) {
      keys.forEach((key) => gameAwardPending.current.delete(key));
      console.error('Failed to award game achievement:', err);
    }
    const newLevel = levelFromXp(totalXp + diff + bonus);
    if (newLevel > currentLevel) pushNotification({ kind: 'level-up', level: newLevel });
  };

  // Called by the "Back to Lessons" button on the results screen. XP/persistence
  // already happened on submit; this only advances to the next lesson (or the
  // lessons list if this was the last one in the week).
  const handleQuizFinish = () => {
    const week = WEEKS_DATA.find((w) => w.id === activeWeekId);
    if (!week) {
      handleNavigate("lessons");
      return;
    }

    const lessonId = activeLessonId;
    const currentIndex = week.lessons.findIndex((l) => l.id === lessonId);
    const nextLesson = week.lessons[currentIndex + 1];

    if (nextLesson) {
      setActiveLessonId(nextLesson.id);
      if (!reachedLessons.includes(nextLesson.id)) {
        setReachedLessons((prev) => [...prev, nextLesson.id]);
      }
      handleNavigate("lesson-content");
    } else {
      setActiveWeekId(null);
      setActiveLessonId(null);
      handleNavigate("lessons");
    }
  };

  const isPortalView =
    currentView === "admin" ||
    currentView === "teacher-portal" ||
    currentView === "game-play" ||
    currentView === "teacher-setup" ||
    currentView === "password-reset" ||
    currentView === "teacher-edit-lesson" ||
    currentView === "teacher-edit-quiz";

  const renderView = () => {
    switch (currentView) {
      case "home":
        return (
          <LandingPage
            onStartLearning={handleStartLearning}
            onTeacherPortal={() => handleNavigate("teacher-portal")}
            onAdminPortal={() => handleNavigate("admin")}
            onNavigate={handleNavigate}
            canEarnExplorer={isLoggedIn && isStudent && !explorerUnlocked}
            onExplore={handleExplorerUnlock}
          />
        );

      case "lessons":
        return (
          <LessonsPage
            onStartWeek={handleStartWeek}
            quizAttempts={effectiveQuizAttempts}
            totalXp={totalXp}
            isLoggedIn={isLoggedIn}
            onLoginClick={() => setIsAuthModalOpen(true)}
            publishedWeekIds={publishedWeekIds}
            openWeekIds={openWeekIds}
            allLessonsOpen={unlockSettings.lessons}
          />
        );

      case "lesson-content":
        return (
          <LessonContentPage
            weekId={activeWeekId}
            activeLessonId={activeLessonId}
            completedLessons={effectiveCompletedLessons}
            lessonsPassed={lessonsPassed}
            reachedLessons={reachedLessons}
            onBack={() => handleNavigate("lessons")}
            onGoToQuiz={handleGoToQuiz}
            onLessonComplete={handleLessonComplete}
            onInteractionComplete={handleInteractionComplete}
            // Students must finish the lesson's signature interactive before
            // the lesson can complete. Staff previewing a lesson aren't held,
            // and "Open all quizzes" lifts the hold for everyone.
            isInteractiveRequired={isStudent && !unlockSettings.quizzes}
            isInteractiveDone={interactionRows.some(
              (r) => r.lesson_id === activeLessonId && r.block_id === "signature",
            )}
            lessonsOpen={unlockSettings.lessons}
            quizLocked={isQuizLocked(activeWeekId, activeLessonId)}
            personalQuizGrant={getPersonalQuizGrant(activeWeekId, activeLessonId)}
            quizWindow={activeQuizWindow}
            quizWindowState={activeQuizWindowState}
            isAuthReady={isAuthReady}
            onLessonSelect={(lessonId) => {
              setActiveLessonId(lessonId);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        );

      case "quiz":
        return (
          <QuizPage
            activeLessonId={activeLessonId}
            priorAttempts={quizPriorAttempts}
            onBack={() => handleNavigate("lessons")}
            onComplete={handleQuizComplete}
            onFinish={handleQuizFinish}
            timeLimitSeconds={getQuizTimeLimit(quizSettings, activeLessonId)}
            closesAt={activeQuizClose?.at ?? null}
            closesReason={activeQuizClose?.reason ?? null}
            maxAttempts={getQuizMaxAttempts(quizSettings, activeLessonId)}
            showCorrectAnswers={getQuizShowAnswers(quizSettings, activeLessonId)}
          />
        );

      case "about":
        return <AboutPage onBlacked={handleBlackedUnlock} />;

      case "contact":
        return <ContactPage />;

      case "admin":
        return <AdminDashboardPage onNavigate={handleNavigate} />;

      case "teacher-portal":
        return (
          <TeacherPortalPage
            onBack={() => handleNavigate("home")}
            activeTab={teacherPortalTab}
            onActiveTabChange={setTeacherPortalTab}
            onEditLesson={(lessonId, weekId) => {
              setEditingLessonId(lessonId ?? null);
              setEditingWeekId(weekId ?? null);
              setTeacherPortalTab("lessons");
              handleNavigate("teacher-edit-lesson");
            }}
            onEditQuiz={(lessonId, weekId, returnTab = "quiz-management") => {
              setEditingQuizLessonId(lessonId ?? null);
              setEditingQuizWeekId(weekId ?? null);
              // Live Quest sends its own tab so a host editing mid-lobby lands
              // back on the room rather than in Quiz Management.
              setTeacherPortalTab(returnTab);
              handleNavigate("teacher-edit-quiz");
            }}
          />
        );

      case "teacher-edit-lesson":
        return (
          <LessonEditorPage
            lessonId={editingLessonId}
            weekId={editingWeekId}
            onSave={() => handleNavigate("teacher-portal")}
            onCancel={() => handleNavigate("teacher-portal")}
          />
        );

      case "teacher-edit-quiz":
        return (
          <QuizEditorPage
            lessonId={editingQuizLessonId}
            weekId={editingQuizWeekId}
            onSave={() => handleNavigate("teacher-portal")}
            onCancel={() => handleNavigate("teacher-portal")}
          />
        );

      case "profile":
        return (
          <ProfilePage
            onNavigate={handleNavigate}
            completedLessons={effectiveCompletedLessons}
            completedRows={effectiveCompletedRows}
            quizAttempts={effectiveQuizAttempts}
            unlockedAchievements={effectiveUnlockedAchievements}
            totalXp={totalXp}
            highlightAchievement={highlightedAchievement}
            scrollTarget={profileScrollTarget}
            highlightActivity={highlightedActivity}
          />
        );

      case "games":
        return (
          <GamesHubPage
            onNavigate={handleNavigate}
            totalXp={totalXp}
            isLoggedIn={isLoggedIn}
            onLoginClick={() => setIsAuthModalOpen(true)}
            completedLessons={effectiveCompletedLessons}
            bypassLocks={!isStudent || unlockSettings.games}
            isProgressReady={isAuthReady && (!isStudent || progressLoadedFor === user?.id)}
          />
        );

      case "live-quest":
        return (
          <LiveQuestPage
            onBack={() => handleNavigate("games")}
            onLoginClick={() => setIsAuthModalOpen(true)}
          />
        );

      case "game-play":
        return (
          <GamePlayPage
            activeGameId={activeGameId}
            user={user}
            profile={profile}
            onNavigate={handleNavigate}
            onProgressUpdate={handleGameProgressUpdate}
          />
        );

      case "teacher-setup":
        return (
          <TeacherSetupPage
            expired={_isExpiredInvite}
            onComplete={() => {
              isInviteFlow.current = false;
              handleNavigate("teacher-portal");
            }}
          />
        );

      case "password-reset":
        return (
          <PasswordResetPage
            onDone={() => {
              isRecoveryFlow.current = false;
              handleNavigate("home");
            }}
          />
        );

      default:
        return (
          <LandingPage
            onStartLearning={handleStartLearning}
            onTeacherPortal={() => handleNavigate("teacher-portal")}
            onAdminPortal={() => handleNavigate("admin")}
            onNavigate={handleNavigate}
            canEarnExplorer={isLoggedIn && isStudent && !explorerUnlocked}
            onExplore={handleExplorerUnlock}
          />
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-body text-stone-800 dark:text-stone-100 bg-[#fdf6e3] dark:bg-stone-900">
      {!isPortalView && (
        <Navbar
          avatarId={profile?.avatar}
          avatarStyle={profile?.avatarStyle}
          currentView={currentView}
          onNavigate={handleNavigate}
          isLoggedIn={isLoggedIn}
          userFirstName={profile?.first_name}
          onLoginClick={() => setIsAuthModalOpen(true)}
          onLogoutClick={handleLogout}
          transparent={currentView === "home"}
        />
      )}

      <main className="grow">
        <HiddenLessonsFilter hiddenLessonIds={hiddenLessonIds}>
          {renderView()}
        </HiddenLessonsFilter>
      </main>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLogin={handleLogin}
      />

      <XpToast
        notifications={notifications}
        onDismiss={dismissNotification}
        onNavigate={handleNavigate}
      />
      {isAuthReady && isLoggedIn && isStudent && !isPortalView && (
        <NotificationBubble
          notifications={notifHistory}
          unseenCount={unseenCount}
          onNavigate={handleNavigate}
          onOpen={handleNotifBubbleOpen}
          onClearAll={handleClearAllNotifs}
          onClearOne={handleClearOneNotif}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}
