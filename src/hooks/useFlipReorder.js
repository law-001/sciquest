import { useCallback, useLayoutEffect, useRef } from 'react'

// Same curve as --ease-smooth in src/index.css (WAAPI can't read CSS vars).
const EASE_SMOOTH = 'cubic-bezier(0.22, 1, 0.36, 1)'
const ANIMATION_ID = 'flip-reorder'
const ENTER_KEYFRAMES = [
  { opacity: 0, transform: 'translateY(12px) scale(0.98)' },
  { opacity: 1, transform: 'translateY(0) scale(1)' },
]
const ENTER_STAGGER_MS = 50
const ENTER_STAGGER_MAX_MS = 300

// FLIP for a filtered or re-sorted grid: when `order` changes, every
// registered element that was visible glides from its old spot to its new
// one; elements that just appeared (or were off screen before, where a long
// glide would only read as a streak) fade up into place instead.
//
//   const { register, capture } = useFlipReorder(filter)
//   onClick={() => { capture(); setFilter(next) }}   // measure BEFORE the change
//   <div ref={register(item.id)}>…</div>
//
// Only `transform`/`opacity` are animated, on the registered elements, so it
// never fights CSS transitions that use the separate `translate`/`scale`
// properties (Tailwind v4 hover lifts). Skipped under prefers-reduced-motion.
export function useFlipReorder(order, { duration = 550 } = {}) {
  const nodesRef = useRef(new Map())
  const refCallbacksRef = useRef(new Map())
  const beforeRef = useRef(null)

  const capture = useCallback(() => {
    const rects = new Map()
    for (const [id, el] of nodesRef.current) rects.set(id, el.getBoundingClientRect())
    beforeRef.current = rects
  }, [])

  // One stable callback per id, so React doesn't detach and re-attach every
  // element on each render.
  const register = useCallback((id) => {
    let callback = refCallbacksRef.current.get(id)
    if (!callback) {
      callback = (el) => {
        if (el) nodesRef.current.set(id, el)
        else nodesRef.current.delete(id)
      }
      refCallbacksRef.current.set(id, callback)
    }
    return callback
  }, [])

  useLayoutEffect(() => {
    const before = beforeRef.current
    beforeRef.current = null
    if (!before) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const viewportHeight = window.innerHeight
    const isOnScreen = (rect) => rect.bottom > 0 && rect.top < viewportHeight
    let enterCount = 0

    for (const [id, el] of nodesRef.current) {
      // A glide still in flight was already counted in `from` (it measured the
      // element where it visibly was); drop it so `to` is the true resting spot.
      for (const anim of el.getAnimations()) {
        if (anim.id === ANIMATION_ID) anim.cancel()
      }
      const from = before.get(id)
      const to = el.getBoundingClientRect()

      if (!from || !isOnScreen(from)) {
        if (!isOnScreen(to)) continue
        const anim = el.animate(ENTER_KEYFRAMES, {
          duration,
          easing: EASE_SMOOTH,
          delay: Math.min(enterCount * ENTER_STAGGER_MS, ENTER_STAGGER_MAX_MS),
          fill: 'backwards',
        })
        anim.id = ANIMATION_ID
        enterCount += 1
        continue
      }

      const dx = from.left - to.left
      const dy = from.top - to.top
      if (dx === 0 && dy === 0) continue
      const anim = el.animate(
        [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0, 0)' }],
        { duration, easing: EASE_SMOOTH },
      )
      anim.id = ANIMATION_ID
    }
  }, [order, duration])

  return { register, capture }
}
