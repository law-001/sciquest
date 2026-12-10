import { useEffect, useRef } from 'react';
import { useGameProgress } from '../_shared/progress/useGameProgress';
import { getProgress } from '../../lib/games/progress';
import { supabase } from '../../lib/supabase';

const GAME_ID = 'food-chain-survival';
const GAME_URL = `${import.meta.env.BASE_URL}games/food-chain-survival/index.html`;

// The game ships as a self-contained HTML/canvas prototype served from /public.
// It runs inside an iframe so its global CSS and React/Babel runtime stay fully
// isolated from the SciQuest app. The two sides talk only via postMessage.
export default function FoodChainSurvival({ user, profile, onExit, onProgressUpdate }) {
  const iframeRef = useRef(null);
  const studentId = profile?.id ?? user?.id ?? null;
  const { recordCompletion } = useGameProgress(supabase, GAME_ID, studentId);

  const recordRef = useRef(recordCompletion);
  useEffect(() => { recordRef.current = recordCompletion; }, [recordCompletion]);
  const onExitRef = useRef(onExit);
  useEffect(() => { onExitRef.current = onExit; }, [onExit]);
  const onProgressRef = useRef(onProgressUpdate);
  useEffect(() => { onProgressRef.current = onProgressUpdate; }, [onProgressUpdate]);

  // The HTML game reads its level-select state from localStorage, so an admin
  // wipe (which only clears Supabase rows) can't lock levels back down on its
  // own. Hydrate the iframe from `game_progress` on every load — DB becomes the
  // source of truth and wipes take effect the next time the game opens.
  useEffect(() => {
    if (!studentId) return;
    const iframe = iframeRef.current;
    if (!iframe) return;

    let cancelled = false;
    async function hydrate() {
      let rows = [];
      try {
        rows = await getProgress(supabase, { studentId, gameId: GAME_ID });
      } catch {
        return; // network blip: let the game keep its localStorage view
      }
      if (cancelled) return;
      const progress = {};
      for (const row of rows || []) {
        if (!row.completed) continue;
        const m = /^l(\d+)$/.exec(row.challenge_id || '');
        if (!m) continue;
        progress[Number(m[1])] = { cleared: true, stars: row.best_score ?? 1 };
      }
      iframe.contentWindow?.postMessage({ type: 'fcs:setProgress', progress }, '*');
    }

    const onLoad = () => hydrate();
    iframe.addEventListener('load', onLoad);
    // If the iframe is already loaded (fast navigation back), fire immediately.
    if (iframe.contentDocument?.readyState === 'complete') hydrate();
    return () => { cancelled = true; iframe.removeEventListener('load', onLoad); };
  }, [studentId]);

  useEffect(() => {
    function handleMessage(event) {
      if (event.source !== iframeRef.current?.contentWindow) return;
      const data = event.data;
      if (!data || typeof data.type !== 'string') return;

      if (data.type === 'fcs:exit') {
        onExitRef.current?.();
        return;
      }
      if (data.type === 'fcs:cleared' && [1, 2, 3].includes(Number(data.levelId))) {
        recordRef.current?.({
          challengeId: `l${data.levelId}`,
          score: data.stars ?? 1,
          scoreUnit: 'stars',
        }).then(() => {
          onProgressRef.current?.({ gameId: GAME_ID, challengeId: `l${data.levelId}`, completed: true, stars: data.stars ?? 1, progressSaved: true });
        }).catch((err) => console.error('Failed to save level completion:', err));
      }
    }
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  return (
    <iframe
      ref={iframeRef}
      src={GAME_URL}
      title="Food Chain Survival"
      style={{ width: '100%', height: '100%', border: 'none', display: 'block' }}
      allow="autoplay"
    />
  );
}
