/* ══════════════════════════════════════════════════════════════════════
 * READY TO BUILD — the closing call to action.
 *
 * A band with a torn-paper slab carrying the headline. Content lives in
 * `readyCta` in content.js; set it to null and this disappears.
 *
 * TWO LOOKS, ONE SET OF TOKENS
 * Dark mode is the original night sky: charcoal band, white stars, cream
 * slab. Light mode is the daytime version: light-grey band, ink-coloured
 * dust in place of stars, a white slab with a soft shadow, and dark
 * buttons. Everything resolves to variables in index.css (`bg-band`,
 * `text-ink`, `bg-paper`, `text-onpaper`...), so nothing here needs to
 * know which theme is active.
 *
 * THE STARS
 * Positions come from a seeded generator, not Math.random, so they are
 * identical on every render — an unseeded field would reshuffle itself on
 * any parent re-render and read as a glitch. Three depth layers drift by
 * different amounts under the pointer, which is what sells the depth.
 *
 * Twinkle is a CSS animation (see index.css). The reduced-motion block in
 * that file collapses its duration, so the stars hold still without any
 * guard here; the parallax and the meteor are gated in JS instead.
 * ══════════════════════════════════════════════════════════════════════ */

import { useMemo, useRef } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { readyCta } from '../data/content'
import {
  scrollToSection,
  useMagnetic,
  usePrefersReducedMotion,
  viewport,
} from '../lib/motion'
import { SplitText } from './ui'

const EASE = [0.22, 1, 0.36, 1]

/* Deterministic PRNG — same field every render, no hydration drift. */
function mulberry32(seed) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/* count, px size, layer opacity, parallax travel in px */
const LAYERS = [
  { count: 70, size: 1.1, opacity: 0.45, drift: 6 },
  { count: 44, size: 1.7, opacity: 0.68, drift: 15 },
  { count: 20, size: 2.5, opacity: 0.95, drift: 28 },
]

function Starfield() {
  const reduced = usePrefersReducedMotion()

  const layers = useMemo(() => {
    const rand = mulberry32(20260815)
    return LAYERS.map((layer) => ({
      ...layer,
      stars: Array.from({ length: layer.count }, () => ({
        left: rand() * 100,
        top: rand() * 100,
        delay: rand() * 4,
        duration: 2.6 + rand() * 3.4,
      })),
    }))
  }, [])

  // Pointer parallax. One pair of motion values drives all three layers.
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 60, damping: 20, mass: 0.8 })
  const sy = useSpring(my, { stiffness: 60, damping: 20, mass: 0.8 })

  /* One transform pair per layer, declared flat rather than inside the
     render loop — hooks cannot run from a .map() callback. Deeper layers
     travel further, which is the parallax cue itself. */
  const offsets = [
    {
      x: useTransform(sx, (v) => v * LAYERS[0].drift * 2),
      y: useTransform(sy, (v) => v * LAYERS[0].drift * 2),
    },
    {
      x: useTransform(sx, (v) => v * LAYERS[1].drift * 2),
      y: useTransform(sy, (v) => v * LAYERS[1].drift * 2),
    },
    {
      x: useTransform(sx, (v) => v * LAYERS[2].drift * 2),
      y: useTransform(sy, (v) => v * LAYERS[2].drift * 2),
    },
  ]

  const onMove = (e) => {
    if (reduced) return
    const r = e.currentTarget.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5)
    my.set((e.clientY - r.top) / r.height - 0.5)
  }

  return (
    <div
      aria-hidden="true"
      onMouseMove={onMove}
      onMouseLeave={() => {
        mx.set(0)
        my.set(0)
      }}
      className="absolute inset-0 overflow-hidden"
    >
      {layers.map((layer, i) => (
        <motion.div
          key={i}
          style={{
            opacity: layer.opacity,
            x: offsets[i].x,
            y: offsets[i].y,
          }}
          className="absolute -inset-8"
        >
          {layer.stars.map((s, j) => (
            <span
              key={j}
              className="absolute rounded-full bg-ink"
              style={{
                left: `${s.left}%`,
                top: `${s.top}%`,
                width: layer.size,
                height: layer.size,
                animation: `twinkle ${s.duration}s ease-in-out ${s.delay}s infinite`,
              }}
            />
          ))}
        </motion.div>
      ))}

      {/* A meteor, rarely. Long repeatDelay keeps it a surprise rather
          than a loop you start watching for. */}
      {!reduced && (
        <motion.span
          className="absolute h-px w-24 bg-gradient-to-r from-transparent to-ink/80"
          style={{ top: '18%', rotate: 18 }}
          initial={{ left: '-12%', opacity: 0 }}
          animate={{ left: ['-12%', '108%'], opacity: [0, 1, 1, 0] }}
          transition={{
            duration: 1.5,
            times: [0, 0.15, 0.8, 1],
            repeat: Infinity,
            repeatDelay: 9,
            ease: 'linear',
          }}
        />
      )}

      {/* Vignette: pulls the eye to the slab and stops stars competing
          with the headline at the centre. */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at center, rgb(var(--c-vignette) / var(--vignette-a)) 0%, rgb(var(--c-vignette) / 0) 72%)',
        }}
      />
    </div>
  )
}

/* The torn slab. preserveAspectRatio="none" lets it stretch to whatever
   the heading needs while the wave amplitude stays proportional. */
function TornPaper() {
  return (
    <svg
      viewBox="0 0 1000 360"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="absolute inset-0 h-full w-full"
      style={{ filter: 'var(--slab-shadow)' }}
    >
      <path
        style={{ fill: 'rgb(var(--c-paper))' }}
        d="M0,34 C90,10 180,46 270,26 C360,8 450,42 540,22 C630,4 720,38 810,20
           C880,7 940,26 1000,14 L1000,338 C930,356 860,330 780,344
           C690,360 600,330 510,346 C420,362 330,332 240,348
           C160,362 80,338 0,352 Z"
      />
    </svg>
  )
}

function ArrowCircle({ dark }) {
  return (
    <span
      aria-hidden="true"
      className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${
        dark ? 'bg-page text-ink' : 'bg-ink text-page'
      }`}
    >
      <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" strokeWidth="3">
        <path
          d="M5 12h13M13 6l6 6-6 6"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}

export default function ReadyToBuild() {
  // Hooks first — an early return above them would make the call order
  // conditional and break the rules of hooks.
  const primaryRef = useMagnetic(0.22)
  const secondaryRef = useMagnetic(0.18)

  if (!readyCta) return null

  return (
    <section
      id="ready"
      className="relative isolate w-full overflow-hidden bg-band py-24 lg:py-36"
    >
      <Starfield />

      <div className="relative z-10 mx-auto max-w-4xl px-5 text-center lg:px-10">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewport()}
          transition={{ duration: 0.6, ease: EASE }}
          className="text-[11px] font-bold uppercase tracking-[0.35em] text-ink/60"
        >
          {readyCta.eyebrow}
        </motion.p>

        {/* Headline on the slab */}
        <motion.div
          initial={{ opacity: 0, y: 26, rotate: -0.6 }}
          whileInView={{ opacity: 1, y: 0, rotate: 0 }}
          viewport={viewport()}
          transition={{ duration: 0.8, delay: 0.1, ease: EASE }}
          className="relative mt-7 lg:mt-9"
        >
          <TornPaper />

          <h2
            style={{ color: '#000', opacity: 1 }}
            className="relative px-6 py-14 text-2xl uppercase leading-tight tracking-tight text-black sm:text-3xl lg:px-16 lg:py-20 lg:text-5xl [&_*]:text-black"
          >
            <SplitText text={readyCta.headingLight} />{' '}
            <span className="font-extrabold">
              <SplitText text={readyCta.headingBold} delay={0.08} />
            </span>
          </h2>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewport()}
          transition={{ duration: 0.6, delay: 0.25, ease: EASE }}
          className="mx-auto mt-10 max-w-md text-sm/6 font-light text-ink/70 lg:mt-12 lg:text-base"
        >
          {readyCta.blurb}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewport()}
          transition={{ duration: 0.6, delay: 0.35, ease: EASE }}
          className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row lg:mt-10"
        >
          <button
            ref={primaryRef}
            type="button"
            onClick={() => scrollToSection(readyCta.primary.target)}
            data-cursor
            className="flex w-full items-center justify-center gap-3 rounded-full bg-ink px-6 py-3 text-sm font-bold text-page transition-shadow hover:shadow-[0_8px_28px_rgb(0_0_0/0.25)] dark:hover:shadow-[0_0_34px_rgb(255_255_255/0.35)] sm:w-auto"
          >
            {readyCta.primary.label}
            <ArrowCircle dark />
          </button>

          <button
            ref={secondaryRef}
            type="button"
            onClick={() => scrollToSection(readyCta.secondary.target)}
            data-cursor
            className="flex w-full items-center justify-center gap-3 rounded-full border border-ink/30 px-6 py-3 text-sm font-bold text-ink transition-colors hover:border-ink/70 sm:w-auto"
          >
            {readyCta.secondary.label}
            <ArrowCircle />
          </button>
        </motion.div>
      </div>
    </section>
  )
}
