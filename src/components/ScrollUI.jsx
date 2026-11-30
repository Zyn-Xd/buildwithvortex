/* ══════════════════════════════════════════════════════════════════════
 * SCROLL UI — reading progress and a way back up.
 *
 * Two small pieces of chrome that only exist because this page got long.
 * Both were chosen against the motion decision tree rather than added for
 * decoration:
 *
 *   ScrollProgress — a time/progress visualisation, so it is LINEAR and
 *     bound straight to scroll position. No spring, no easing: a progress
 *     indicator that lags or eases is lying about where you are. The one
 *     concession is a spring on the *readout*, not the bar, which is off.
 *
 *   BackToTop — enters and exits the screen, so it uses ease-out-quart at
 *     180ms, and scales from 0.94 rather than 0. Scaling from zero reads
 *     as synthetic; small elements want a shallow scale.
 *
 * Both hide entirely under reduced motion? No — they still appear, they
 * just stop animating. Losing your place indicator because you asked for
 * less motion would be a regression, not an accommodation.
 * ══════════════════════════════════════════════════════════════════════ */

import { useEffect, useState } from 'react'
import { motion, AnimatePresence, useScroll } from 'framer-motion'
import { scrollToSection, usePrefersReducedMotion } from '../lib/motion'
import { DUR, EASE } from '../lib/motion-tokens'

/* ── reading progress ──────────────────────────────────────────────── */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX: scrollYProgress }}
      className="fixed left-0 top-0 z-[60] h-[3px] w-full origin-left bg-ink"
    />
  )
}

/* ── back to top ───────────────────────────────────────────────────── */
export function BackToTop() {
  const reduced = usePrefersReducedMotion()
  const [show, setShow] = useState(false)

  useEffect(() => {
    // One and a half screens down is roughly where "I have scrolled a
    // long way" starts to feel true.
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 1.5)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const toTop = () => {
    if (window.__lenis) window.__lenis.scrollTo(0, { duration: 1.1 })
    else window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
  }

  return (
    <AnimatePresence>
      {show && (
        <motion.button
          type="button"
          onClick={toTop}
          aria-label="Back to top"
          data-cursor
          initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          /* Exits are quicker than enters — you want it gone. */
          exit={
            reduced
              ? { opacity: 0 }
              : { opacity: 0, scale: 0.94, y: 10, transition: { duration: DUR.d1 } }
          }
          transition={{ duration: DUR.d2, ease: EASE.outQuart }}
          whileHover={{ y: -3 }}
          className="fixed bottom-6 right-5 z-[55] grid h-11 w-11 place-items-center rounded-full border-2 border-ink bg-page text-ink shadow-lg transition-colors hover:bg-ink hover:text-page lg:bottom-10 lg:right-10"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 19V5M6 11l6-6 6 6" />
          </svg>
        </motion.button>
      )}
    </AnimatePresence>
  )
}

/* ── nav auto-hide ─────────────────────────────────────────────────────
 * Returns true when the bar should be tucked away. Scrolling down past
 * the hero hides it and gives the page back; any upward movement brings
 * it straight back, because wanting the nav is the usual reason to
 * scroll up.
 * ─────────────────────────────────────────────────────────────────── */
export function useHideOnScroll(threshold = 220) {
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      // 6px of slack so a trackpad twitch does not flip it
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > threshold)
        last = y
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [threshold])

  return hidden
}
