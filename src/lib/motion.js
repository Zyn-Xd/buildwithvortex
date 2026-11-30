/* ══════════════════════════════════════════════════════════════════════
 * MOTION UTILITIES
 *
 * Smooth scrolling (Lenis) plus a few small hooks.
 *
 * No animation library is needed here: Lenis performs real scrolling, so
 * native scroll events fire and Framer Motion's useScroll / whileInView
 * pick them up on their own. Driving Lenis from a plain requestAnimation-
 * Frame loop keeps ~3.9 MB of GSAP out of the bundle.
 * ══════════════════════════════════════════════════════════════════════ */

import { useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import { motionSettings } from '../data/content'

/**
 * Shared viewport config for every scroll reveal on the site.
 *
 * `once` is the inverse of `replayOnScrollBack` in content.js: when
 * replaying is on, the observer keeps watching, so an element animates
 * back out as it leaves and plays again when it returns — which is what
 * makes scrolling back up rewind.
 *
 * Works for both `whileInView` viewport props and `useInView(ref, …)`,
 * since they take the same shape.
 */
export function viewport(margin = '-10% 0px') {
  return { once: !motionSettings.replayOnScrollBack, margin }
}

/** True when the visitor's OS asks for reduced motion. */
export function usePrefersReducedMotion() {
  /* Read the query DURING the first render, not after it.

     Starting at false and correcting in the effect meant that on a
     machine with reduced motion on, every component rendered ONCE as
     if motion were allowed — long enough for Framer to write the
     `initial` of each reveal (opacity 0, and a translate) as an inline
     style. The effect then flipped this to true, the helpers that read
     it dropped their motion props, and Framer had nothing left to
     animate towards — so the inline opacity 0 stayed put and the
     content never appeared. The projects section was invisible on any
     machine with "animation effects" turned off. */
  const [reduced, setReduced] = useState(
    () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  )
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(mq.matches)
    const on = (e) => setReduced(e.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return reduced
}

/** True on touch devices, where a custom cursor makes no sense. */
export function useIsTouch() {
  const [touch, setTouch] = useState(false)
  useEffect(() => {
    setTouch(window.matchMedia('(pointer: coarse)').matches)
  }, [])
  return touch
}

/** Live boolean for any media query. */
export function useMediaQuery(query) {
  const [matches, setMatches] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia(query)
    setMatches(mq.matches)
    const on = (e) => setMatches(e.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [query])
  return matches
}

/**
 * Starts Lenis and drives it from a requestAnimationFrame loop.
 *
 * NOT STARTED ON TOUCH DEVICES. `smoothTouch: false` already left phones
 * on native momentum, so Lenis was smoothing nothing there — but the rAF
 * loop still ran `lenis.raf()` on every single frame, competing for the
 * main thread with the scroll it was not even affecting. On a mid-range
 * phone that is a measurable slice of the frame budget for no visible
 * return. Desktop, where the weighted wheel scrolling is the whole point,
 * is unchanged.
 */
export function useSmoothScroll(enabled = true) {
  const ref = useRef(null)

  useEffect(() => {
    if (!enabled) return
    const coarse = window.matchMedia?.('(pointer: coarse)').matches
    if (coarse) return

    const lenis = new Lenis({
      lerp: motionSettings.scrollLerp,
      smoothWheel: true,
      smoothTouch: false, // native momentum feels better on phones
    })
    ref.current = lenis
    window.__lenis = lenis

    let frame
    const raf = (time) => {
      lenis.raf(time)
      frame = requestAnimationFrame(raf)
    }
    frame = requestAnimationFrame(raf)

    return () => {
      cancelAnimationFrame(frame)
      lenis.destroy()
      ref.current = null
      delete window.__lenis
    }
  }, [enabled])

  return ref
}

/** Scrolls to a section by id, clearing the fixed nav bar. */
export function scrollToSection(id) {
  const el = document.getElementById(id)
  if (!el) return
  const offset = -80 // nav height
  if (window.__lenis) {
    window.__lenis.scrollTo(el, { offset, duration: 1.3 })
  } else {
    window.scrollTo({ top: el.offsetTop + offset, behavior: 'smooth' })
  }
}

/**
 * Makes an element lean toward the pointer as it approaches.
 * A small critically-damped lerp, run on its own rAF loop only while the
 * element is actually moving — it idles at zero cost.
 */
export function useMagnetic(strength = 0.3, radius = 80) {
  const ref = useRef(null)
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el || reduced || !motionSettings.magneticButtons) return
    if (window.matchMedia('(pointer: coarse)').matches) return

    let targetX = 0
    let targetY = 0
    let x = 0
    let y = 0
    let frame = null

    const tick = () => {
      // ease 18% of the remaining distance per frame
      x += (targetX - x) * 0.18
      y += (targetY - y) * 0.18
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`

      if (Math.abs(targetX - x) > 0.1 || Math.abs(targetY - y) > 0.1) {
        frame = requestAnimationFrame(tick)
      } else {
        // settle exactly, then stop the loop until the pointer returns
        x = targetX
        y = targetY
        el.style.transform =
          x === 0 && y === 0 ? '' : `translate3d(${x}px, ${y}px, 0)`
        frame = null
      }
    }
    const wake = () => {
      if (frame === null) frame = requestAnimationFrame(tick)
    }

    const onMove = (e) => {
      const r = el.getBoundingClientRect()
      const dx = e.clientX - (r.left + r.width / 2)
      const dy = e.clientY - (r.top + r.height / 2)
      if (Math.hypot(dx, dy) < r.width / 2 + radius) {
        targetX = dx * strength
        targetY = dy * strength
      } else {
        targetX = 0
        targetY = 0
      }
      wake()
    }
    const reset = () => {
      targetX = 0
      targetY = 0
      wake()
    }

    window.addEventListener('mousemove', onMove, { passive: true })
    window.addEventListener('mouseleave', reset)
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseleave', reset)
      if (frame !== null) cancelAnimationFrame(frame)
      el.style.transform = ''
    }
  }, [strength, radius, reduced])

  return ref
}
