/* ══════════════════════════════════════════════════════════════════════
 * MOTION TOKENS
 *
 * One vocabulary for every animation on the site, so nothing is a
 * one-off guess. Values come from the motion-design reference set.
 *
 * CHOOSING A CURVE
 *   EASE.out*      element entering or leaving the screen. Fast start
 *                  reads as responsive, calm landing reads as settled.
 *   EASE.inOut*    element already on screen that moves or changes size.
 *   linear         time and progress only — scroll bars, marquees,
 *                  loaders. Easing makes elapsed time feel dishonest.
 *   'ease' (CSS)   subtle hover and focus tints. No custom curve needed.
 *
 * CHOOSING A DURATION
 *   Product UI lives at DUR.d2–d3. Go past DUR.d4 only when the element
 *   is physically large, the curve is steep early, or the moment is
 *   illustrative rather than functional — the hero and the preloader
 *   qualify, a button does not.
 *
 * Durations are in SECONDS, because that is what Framer Motion takes.
 * The CSS custom properties in index.css carry the same values in ms for
 * anything written as a plain transition.
 * ══════════════════════════════════════════════════════════════════════ */

export const EASE = {
  // enter / exit
  outQuad: [0.25, 0.46, 0.45, 0.94], // gentle
  outCubic: [0.215, 0.61, 0.355, 1], // moderate
  outQuart: [0.165, 0.84, 0.44, 1], // strong — the default
  outQuint: [0.23, 1, 0.32, 1], // very strong
  outExpo: [0.19, 1, 0.22, 1], // aggressive, illustrative

  // on-screen morph / reposition
  inOutCubic: [0.645, 0.045, 0.355, 1], // the default
  inOutQuart: [0.77, 0, 0.175, 1], // accordions, bigger shifts
}

export const DUR = {
  d1: 0.12, // micro feedback, button press
  d2: 0.18, // dropdowns, small surfaces
  d3: 0.24, // dialogs, accordions, medium surfaces
  d4: 0.3, // upper bound for functional UI
  d5: 0.5, // large surfaces, steep curves
  illustrative: 0.9, // marketing moments only
}

/* Ready-made transitions for the two cases used most often. */
export const enter = (duration = DUR.d3, delay = 0) => ({
  duration,
  delay,
  ease: EASE.outQuart,
})

export const morph = (duration = DUR.d3, delay = 0) => ({
  duration,
  delay,
  ease: EASE.inOutCubic,
})
