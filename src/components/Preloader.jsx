/* ══════════════════════════════════════════════════════════════════════
 * PRELOADER
 *
 * Not on the original site — an addition. The intro card: who you are,
 * what you do, and how far the load has got, then the screen splits and
 * wipes away. Turn it off with `preloader: false` in content.js; tune its
 * length with `preloaderMs`.
 *
 * THE LAYOUT IS THE POINT
 * Nothing sits in the dead centre. The wordmark holds the top-left, the
 * role line sits on the optical third, and the counter is pinned to the
 * bottom-right above a hairline that fills as it climbs — the same
 * anchored composition a studio title card uses. A centred spinner reads
 * as "the software is busy"; this reads as a title.
 *
 * ONE SIGNAL, TOLD THREE WAYS
 * The counter, the rule and the status label are all the same number.
 * There is no decorative animation running next to a separate indicator.
 *
 * Everything is set in semantic tokens, so both themes work for free.
 * ══════════════════════════════════════════════════════════════════════ */

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { hero, motionSettings } from '../data/content'
import { usePrefersReducedMotion } from '../lib/motion'

const EASE = [0.22, 1, 0.36, 1]

/* The status line steps as the load goes, so the label is telling you
   something rather than holding one word for the whole intro. */
const PHASES = [
  [0, 'Loading assets'],
  [45, 'Preparing interface'],
  [80, 'Almost there'],
  [100, 'Ready'],
]

const phaseFor = (n) =>
  PHASES.reduce((label, [at, text]) => (n >= at ? text : label), PHASES[0][1])

/* ── odometer ──────────────────────────────────────────────────────────
 * One column per digit. Each column is a 0-9 strip inside a one-line
 * window; showing a digit means sliding the strip to it, so digits roll
 * past each other the way a mechanical counter does rather than snapping.
 *
 * Nothing here hard-codes a digit width. The window is inline-flex, so it
 * takes the width of its widest child, and `tabular-nums` makes all ten
 * children the same width — the column self-measures, and the number
 * cannot jitter as the digits change.
 * ─────────────────────────────────────────────────────────────────── */
function Digit({ value, reduced }) {
  return (
    /* No baseline alignment here. As a flex item, `align-baseline` would
       align each column by the baseline of whichever digit happens to be
       at the top of its strip — and since every strip sits at a different
       offset mid-roll, the three columns would drift out of line with
       each other. Fixed height plus start alignment keeps them locked. */
    <span
      aria-hidden="true"
      className="relative inline-flex h-[1em] shrink-0 self-start overflow-hidden tabular-nums"
    >
      <motion.span
        /* h-[10em] is load-bearing, not decoration. Without an explicit
           height this strip is a flex item in a 1em-tall window, so it
           gets stretched to 1em — and the percentage translate below then
           resolves against 1em instead of the strip's true 10em, moving
           every digit to a tenth of its intended offset. Ten cells, ten
           em, so -10% is exactly one digit. */
        className="flex flex-col h-[10em]"
        animate={{ y: `${-value * 10}%` }}
        transition={
          reduced
            ? { duration: 0 }
            : /* Snappy on purpose. The 99→100 step rewinds two strips the
                 full nine digits at once, and a softer spring is still
                 visibly travelling when the screen wants to wipe. */
              { type: 'spring', stiffness: 300, damping: 32, mass: 0.6 }
        }
      >
        {Array.from({ length: 10 }, (_, n) => (
          <span
            key={n}
            className="flex h-[1em] shrink-0 items-center justify-center leading-none"
          >
            {n}
          </span>
        ))}
      </motion.span>
    </span>
  )
}

function Odometer({ value, reduced, live = true }) {
  const digits = String(Math.min(value, 999))
    .padStart(3, '0')
    .split('')
    .map(Number)

  return (
    <motion.span
      className="flex items-start text-5xl font-extrabold leading-none lg:text-7xl"
      /* The columns are aria-hidden: their combined text content is all
         thirty digits, which a live region would happily read aloud. The
         label carries the real value instead. */
      aria-label={live ? `${value} percent loaded` : undefined}
      role={live ? 'status' : undefined}
      /* a small pop the moment it lands on 100 */
      animate={value >= 100 && !reduced ? { scale: [1, 1.05, 1] } : { scale: 1 }}
      transition={{ duration: 0.45, ease: EASE }}
    >
      {digits.map((d, i) => (
        <Digit key={i} value={d} reduced={reduced} />
      ))}
    </motion.span>
  )
}

/* A line of type that rises from behind a mask. Used for the role, so
   the card assembles itself instead of appearing all at once. */
function MaskLine({ children, delay = 0, className = '', reduced }) {
  if (reduced) return <span className={className}>{children}</span>
  return (
    <span className="block overflow-hidden">
      <motion.span
        className={`block ${className}`}
        initial={{ y: '110%' }}
        animate={{ y: '0%' }}
        transition={{ duration: 0.8, delay, ease: EASE }}
      >
        {children}
      </motion.span>
    </span>
  )
}

/* TWO signals, not one.
   `onReveal` fires the instant the curtain STARTS lifting; `onDone` when
   the overlay has finished leaving and can be unmounted. They used to be
   the same moment, which meant whatever the page wanted to play on entry
   could only start after the wipe was already over — a beat too late to
   read as one continuous move. */
export default function Preloader({ onReveal, onDone }) {
  const reduced = usePrefersReducedMotion()
  const [count, setCount] = useState(0)
  const [leaving, setLeaving] = useState(false)

  /* The two callbacks are held in a ref rather than listed as effect
     deps. App passes them as inline arrows, so a new pair arrives on
     every parent render — and one of those renders is caused BY
     onReveal itself. With them in the dep list the intro tore its own
     timeline down and started it again mid-exit: the counter rewound
     to 0 and climbed a second time while the two halves were already
     sliding apart, so the card visibly re-ran as it left. */
  const cbs = useRef({ onReveal, onDone })
  cbs.current = { onReveal, onDone }

  useEffect(() => {
    let raf
    let revealTimer
    let doneTimer
    const start = performance.now()
    const DURATION = motionSettings.preloaderMs ?? 1900
    const tick = (now) => {
      const t = Math.min((now - start) / DURATION, 1)
      setCount(Math.round((1 - Math.pow(1 - t, 3)) * 100))
      if (t < 1) raf = requestAnimationFrame(tick)
      else {
        /* Long enough for the digit springs to land on 100 and the pop to
           play, and no longer. Measured: the old 620 + 750ms wipe left
           1.9s of dead screen AFTER the counter had visibly finished,
           which is most of a second spent looking at a number that has
           stopped moving. 420 still clears the 450ms pop. */
        revealTimer = setTimeout(() => {
          setLeaving(true)
          cbs.current.onReveal?.()
        }, 420)
        doneTimer = setTimeout(() => cbs.current.onDone?.(), 1100)
      }
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(revealTimer)
      clearTimeout(doneTimer)
    }
  }, [])

  /* ── the card, as one full-viewport composition ────────────────────
   * Rendered TWICE below, each copy clipped to one half of the screen, so
   * the halves can carry their own content off in opposite directions.
   * `live` marks the copy that owns the accessibility tree: the odometer
   * is a live region and two of them would read the percentage twice.
   * ─────────────────────────────────────────────────────────────────── */
  const card = (live) => (
    <div
      aria-hidden={live ? undefined : 'true'}
      className="flex h-screen w-full flex-col justify-between bg-page px-5 py-8 lg:px-14 lg:py-12"
    >
      {/* ── top rule: the wordmark ── */}
      <motion.div
        className="flex items-center justify-between gap-6 border-b border-line/15 pb-5"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <span className="text-sm font-extrabold uppercase tracking-[0.28em]">
          {hero.name}
        </span>
      </motion.div>

      {/* ── the title itself, on the optical third ──
          No max-width here: each line is wrapped in an overflow-hidden
          mask for the rise, and a width set in `ch` resolves against the
          PARENT's 16px rather than the display size, so it cropped the
          words off mid-letter.

          The same headline as the hero, in the same display face, so the
          intro card is a first statement of it rather than a different
          screen. It comes straight from `hero.headline`. */}
      <div className="py-10">
        {hero.headline.map((line, i) => (
          <MaskLine
            key={line}
            reduced={reduced}
            delay={0.1 + i * 0.1}
            /* Sized off the viewport, like the hero's. At a flat text-3xl
               this was 30px of type against the hero's 80px, so the intro
               promised something quiet and then the page shouted, and it
               left a 233px void above the title and another below it,
               55% of the phone screen empty. Still deliberately SMALLER
               than the hero: the card is the first statement of the line,
               the hero is the payoff. */
            className="font-display text-[clamp(2.6rem,15vw,4rem)] font-extrabold leading-[1.02] tracking-[-0.03em] lg:text-8xl"
          >
            {line}
          </MaskLine>
        ))}
        <MaskLine
          reduced={reduced}
          delay={0.14 + hero.headline.length * 0.1}
          className="mt-4 text-[11px] font-bold uppercase tracking-[0.24em] text-muted lg:text-xs"
        >
          {hero.role}
        </MaskLine>
      </div>

      {/* ── bottom rule: status left, counter right, hairline fills ── */}
      <div>
        <div className="flex items-end justify-between gap-6">
          <motion.span
            key={phaseFor(count)}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="pb-2 text-[10px] font-bold uppercase tracking-[0.24em] text-muted lg:text-[11px]"
          >
            {phaseFor(count)}
          </motion.span>

          <span className="flex items-start">
            <Odometer value={count} reduced={reduced} live={live} />
            <span className="ml-1 mt-1 text-base font-extrabold lg:text-xl">%</span>
          </span>
        </div>

        {/* The rule is the same number again: it fills as the count
            climbs, so the eye can read progress without the digits. */}
        <div className="mt-5 h-px w-full bg-ink/15">
          <motion.div
            className="h-full origin-left bg-ink"
            style={{ scaleX: count / 100 }}
          />
        </div>
      </div>
    </div>
  )

  /* The exit used to be two page-coloured panels scaling to nothing over a
     page that is ALSO page-coloured, which is invisible by construction:
     white leaving over white reads as nothing at all. Worse, the card
     itself hard-cut to blank the frame before it started, so the whole
     transition came across as "the screen went empty for half a second".

     Now the card TEARS ALONG ITS MIDDLE and the halves slide off the top
     and the bottom, carrying their own type with them. That is legible in
     either theme, because what you are reading is the movement of the
     words rather than a colour difference that is not there. Each half is
     a window clipped to 50vh with a full-height copy of the card pinned to
     the matching edge, so the two line up seamlessly until they part. */
  const SPLIT = { duration: 0.62, ease: [0.76, 0, 0.24, 1] }

  return (
    <div
      /* The card has nothing to click, and once the halves have parted the
         container is still lying over the whole page for the rest of the
         exit. Nothing here should ever eat a tap meant for the hero. */
      className="pointer-events-none fixed inset-0 z-[70] overflow-hidden"
      aria-busy={!leaving}
    >
      <motion.div
        className="absolute inset-x-0 top-0 h-1/2 overflow-hidden"
        animate={leaving ? { y: '-100%' } : { y: '0%' }}
        transition={SPLIT}
      >
        <div className="absolute inset-x-0 top-0">{card(true)}</div>
      </motion.div>

      <motion.div
        className="absolute inset-x-0 bottom-0 h-1/2 overflow-hidden"
        animate={leaving ? { y: '100%' } : { y: '0%' }}
        transition={{ ...SPLIT, delay: 0.04 }}
      >
        <div className="absolute inset-x-0 bottom-0">{card(false)}</div>
      </motion.div>
    </div>
  )
}
