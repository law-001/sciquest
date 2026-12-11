/* eslint-disable react-hooks/static-components */
import React, { Suspense, useEffect, useState } from 'react';
import { getGame, getGameComponent } from '../lib/games/registry';
import { startSession, endSession } from '../lib/games/progress';
import { supabase } from '../lib/supabase';
import { GameAuthGate } from '../components/games/GameAuthGate';
import { GameLoadingScreen } from '../components/games/GameLoadingScreen';
import { PortraitOnlyPrompt } from '../components/games/PortraitOnlyPrompt';
import { useReducedMotion } from '../games/_shared/hooks/useReducedMotion';

function detectDeviceTier() {
  const cores = navigator.hardwareConcurrency ?? 4;
  if (cores >= 8) return 'high';
  if (cores >= 4) return 'mid';
  return 'low';
}

// Games that already render a top-left back control (either shipped and off-limits,
// or served from a self-contained iframe). Suppressing the overlay for these
// keeps the corner from stacking two buttons on top of one another.
const GAMES_WITH_OWN_BACK = new Set(['matter-state-sandbox', 'food-chain-survival', 'cell-division-lab', 'quake-ready', 'plant-cell', 'mystery-lab', 'animal-cell']);

// Phone layouts for these give the stage half the visible height and refuse
// landscape — see PortraitGameFrame.css.
const PORTRAIT_ONLY_GAMES = new Set(['matter-state-sandbox', 'cell-division-lab']);

export function GamePlayPage({ activeGameId, user, profile, onNavigate, onProgressUpdate }) {
  const reducedMotion = useReducedMotion();
  // window.innerHeight can include pixels hidden behind the always-on-top OS
  // taskbar: a window sized or dragged past the work area keeps its full
  // content height — the taskbar just covers the bottom strip. Comparing
  // heights (screen.availHeight) can't catch that, because the window's
  // POSITION matters; instead measure how far the window's bottom edge
  // overhangs the work-area bottom and cut exactly that. visualViewport only
  // ever shrinks the base (iOS URL bar / pinch-zoom); real fullscreen hides
  // the taskbar, so nothing is cut there.
  const getViewportHeight = () => {
    const inner = window.innerHeight;
    const base = Math.min(inner, window.visualViewport?.height ?? inner);
    // Phones have no taskbar, and their outerHeight/availHeight report the
    // whole screen including system bars, so the overhang maths would cut a
    // real strip of the game. visualViewport already excludes the browser's
    // URL bar and bottom toolbar there.
    if (document.fullscreenElement || window.matchMedia('(pointer: coarse)').matches) return base;
    const scr = window.screen;
    const workBottom = (scr?.availTop ?? 0) + (scr?.availHeight ?? Infinity);
    const overhang = Math.max(0, window.screenY + window.outerHeight - workBottom);
    return Math.max(200, base - overhang);
  };
  const [vh, setVh] = useState(getViewportHeight);

  useEffect(() => {
    const update = () => setVh(getViewportHeight());
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    window.addEventListener('fullscreenchange', update);
    window.visualViewport?.addEventListener('resize', update);
    window.visualViewport?.addEventListener('scroll', update);
    // Dragging the window (possibly under the taskbar) fires no resize event —
    // only polling can see the position change. setVh with an unchanged value
    // is a no-op re-render-wise, so the idle cost is four property reads.
    const poll = setInterval(update, 1000);
    return () => {
      clearInterval(poll);
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
      window.removeEventListener('fullscreenchange', update);
      window.visualViewport?.removeEventListener('resize', update);
      window.visualViewport?.removeEventListener('scroll', update);
    };
  }, []);

  // Lock body scrolling while the game is mounted so mobile browsers don't
  // intercept touch events (elastic scroll, URL-bar show/hide) from the canvas.
  useEffect(() => {
    const hs = document.documentElement.style;
    const bs = document.body.style;
    const prev = {
      htmlOverflow: hs.overflow,
      bodyOverflow: bs.overflow,
      bodyPosition: bs.position,
      bodyWidth: bs.width,
      bodyOverscroll: bs.overscrollBehavior,
    };
    hs.overflow = 'hidden';
    bs.overflow = 'hidden';
    bs.overscrollBehavior = 'none';
    // iOS Safari: position fixed on body stops elastic overscroll.
    // Pair with width:100% so body doesn't collapse to 0 when taken out of flow.
    bs.position = 'fixed';
    bs.width = '100%';
    return () => {
      hs.overflow = prev.htmlOverflow;
      bs.overflow = prev.bodyOverflow;
      bs.overscrollBehavior = prev.bodyOverscroll;
      bs.position = prev.bodyPosition;
      bs.width = prev.bodyWidth;
    };
  }, []);

  // One game_sessions row per visit = one "play" toward the Games hub's top-3
  // badge. Students only: the table's student_id must be a `students`
  // row, which staff aren't. The 0ms timer lets StrictMode's dev-only
  // mount → unmount → mount cancel the first start, so a visit counts once.
  useEffect(() => {
    if (profile?.role !== 'student' || !user?.id || !getGame(activeGameId)?.loader) return;
    let isActive = true;
    let session = null;
    const timer = setTimeout(() => {
      const startedAt = new Date().toISOString();
      startSession(supabase, { studentId: user.id, gameId: activeGameId })
        .then((sessionId) => {
          session = { sessionId, startedAt };
          // The student left before the insert came back.
          if (!isActive) endSession(supabase, session).catch(() => {});
        })
        // A failed play log must never interrupt the game itself.
        .catch(() => {});
    }, 0);
    return () => {
      isActive = false;
      clearTimeout(timer);
      if (session) endSession(supabase, session).catch(() => {});
    };
  }, [activeGameId, user?.id, profile?.role]);

  const game = getGame(activeGameId);
  const GameComponent = getGameComponent(activeGameId);
  const deviceTier = detectDeviceTier();

  if (!game || !game.loader) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <p className="text-stone-600 dark:text-stone-300 text-lg font-medium">
          {game ? 'This game isn\'t available yet.' : 'Game not found.'}
        </p>
        <button
          onClick={() => onNavigate('games')}
          className="px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold transition-colors"
        >
          Back to Games
        </button>
      </div>
    );
  }

  const showOverlayBack = !GAMES_WITH_OWN_BACK.has(activeGameId);
  const isPortraitOnly = PORTRAIT_ONLY_GAMES.has(activeGameId);

  return (
    <div
      className={isPortraitOnly ? 'sq-portrait-frame' : undefined}
      data-portrait-game={isPortraitOnly ? activeGameId : undefined}
      style={{ position: 'fixed', left: 0, top: 0, width: '100%', height: vh, overflow: 'hidden', touchAction: 'none', '--sq-game-vh': `${vh}px` }}
    >
      {isPortraitOnly && <PortraitOnlyPrompt />}
      <GameAuthGate user={user} onNavigateLogin={() => onNavigate('home')}>
        <Suspense fallback={<GameLoadingScreen progress={0} message="Loading game…" />}>
          <GameComponent
            user={user}
            profile={profile}
            onExit={() => onNavigate('games')}
            onProgressUpdate={onProgressUpdate ?? (() => {})}
            initialChallengeId={null}
            reducedMotion={reducedMotion}
            deviceTier={deviceTier}
          />
        </Suspense>
        {showOverlayBack && (
          <button
            type="button"
            onClick={() => onNavigate('games')}
            aria-label="Back to Games"
            style={{
              position: 'fixed',
              top: 'max(12px, env(safe-area-inset-top))',
              left: 'max(12px, env(safe-area-inset-left))',
              zIndex: 2147483000,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 14px',
              minHeight: 40,
              borderRadius: 999,
              border: '1.5px solid rgba(255,255,255,0.28)',
              background: 'rgba(15,20,30,0.72)',
              backdropFilter: 'blur(8px)',
              WebkitBackdropFilter: 'blur(8px)',
              color: '#ffffff',
              fontFamily: 'Nunito, system-ui, sans-serif',
              fontWeight: 700,
              fontSize: 13,
              letterSpacing: '0.02em',
              cursor: 'pointer',
              boxShadow: '0 8px 24px -10px rgba(0,0,0,0.6)',
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 12H5M11 6l-6 6 6 6" />
            </svg>
            Back
          </button>
        )}
      </GameAuthGate>
    </div>
  );
}
