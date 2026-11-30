/* ══════════════════════════════════════════════════════════════════════
 * PROCESS
 *
 * The numbered "how I work" steps, each paired with a panel you can poke
 * at rather than a static icon. Steps come from `process` in content.js;
 * the `widget` field picks the panel.
 *
 * LOOPING PANELS
 * Every panel runs continuously while it is on screen: the magnifier
 * sweeps the grid, the curve sways, the weeks count up and start over,
 * the suite re-runs, the deploy cycles back to idle. They are ambient,
 * not one-shot, so the section is alive whenever you are looking at it —
 * including on a phone, where there is no pointer to hover with.
 *
 * Two separate viewport checks do this:
 *   `entered`  once:true  — drives the card's arrival, never replays
 *   `visible`  live       — gates the loops, so a card that has scrolled
 *                           away stops animating instead of burning a
 *                           timer for the whole session
 *
 * The moment you touch a widget it stops looping and hands control over
 * for good (`taken`/`picked`/`pressed`). An animation that fights the
 * user is worse than no animation.
 *
 * Every widget follows the same three rules:
 *   1. Pointer AND keyboard. The drag handle is a focusable slider, the
 *      chips are buttons, the runner has a button.
 *   2. Reduced motion gets the finished state and no loop at all.
 *   3. It owns its state. Nothing here talks to the rest of the page.
 *
 * Colours use the semantic tokens (ink / muted / line / card), so the
 * section themes with everything else.
 * ══════════════════════════════════════════════════════════════════════ */

import { useEffect, useRef, useState } from 'react'
import {
  motion,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
} from 'framer-motion'
// Aliased: an unqualified `process` would shadow the Node global that
// Vite's define plugin injects, which is confusing to read even though
// nothing here touches it.
import { process as steps, headings } from '../data/content'
import { usePrefersReducedMotion, viewport } from '../lib/motion'
import { SectionTitle } from './ui'

const EASE = [0.22, 1, 0.36, 1]
const SPRING = { stiffness: 220, damping: 22, mass: 0.5 }
const DUR_NODE = 0.4 // node latching shut as its step arrives

/* The dotted graph-paper fill shared by several panels. */
const DOTS = (size) => ({
  backgroundImage: 'radial-gradient(currentColor 1.2px, transparent 1.2px)',
  backgroundSize: `${size}px ${size}px`,
  backgroundPosition: 'center',
})

/* ── 01 · a magnifier sweeping the grid ────────────────────────────── */

/* Waypoints as fractions of the panel, so the sweep scales with it. */
const SWEEP = [
  [-0.28, -0.2],
  [0.26, 0.16],
  [0.06, -0.26],
  [-0.22, 0.22],
  [0.3, -0.04],
  [-0.06, 0.26],
]

function SearchWidget({ active }) {
  const reduced = usePrefersReducedMotion()
  const ref = useRef(null)
  const [taken, setTaken] = useState(false) // pointer has taken over

  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const x = useSpring(mx, SPRING)
  const y = useSpring(my, SPRING)

  // Sweeps the panel forever until the visitor grabs it.
  useEffect(() => {
    if (!active || taken || reduced) return
    let i = 0
    const step = () => {
      const r = ref.current?.getBoundingClientRect()
      if (!r) return
      const [fx, fy] = SWEEP[i % SWEEP.length]
      mx.set(fx * r.width)
      my.set(fy * r.height)
      i += 1
    }
    step()
    const timer = setInterval(step, 1150)
    return () => clearInterval(timer)
  }, [active, taken, reduced, mx, my])

  const onMove = (e) => {
    if (reduced) return
    if (!taken) setTaken(true)
    const r = ref.current?.getBoundingClientRect()
    if (!r) return
    const pad = 34 // keep the lens fully inside the panel
    mx.set(
      Math.min(Math.max(e.clientX - r.left, pad), r.width - pad) - r.width / 2
    )
    my.set(
      Math.min(Math.max(e.clientY - r.top, pad), r.height - pad) - r.height / 2
    )
  }

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={() => {
        mx.set(0)
        my.set(0)
      }}
      className="relative h-full w-full overflow-hidden text-muted/50"
      style={DOTS(18)}
    >
      <motion.div
        style={{ x, y }}
        className="absolute left-1/2 top-1/2 -ml-[30px] -mt-[30px] h-[60px] w-[60px]"
      >
        {/* the lens: same grid at a larger step, so it reads as magnified */}
        <div
          className="h-full w-full overflow-hidden rounded-full border-2 border-ink bg-card text-ink/70 shadow-lg"
          style={DOTS(30)}
        />
        {/* handle */}
        <div className="absolute -bottom-1 -right-1 h-5 w-[3px] origin-top rotate-[-45deg] rounded-full bg-ink" />
      </motion.div>
    </div>
  )
}

/* ── 02 · a bezier curve that springs up, then sways ───────────────── */
const CURVE = { minX: 18, maxX: 182, minY: 8, maxY: 100 }
const CURVE_REST = { x: 100, y: 22 }

/* Overshoots the target, then settles — the curve springs into shape
   rather than sliding there. */
function easeOutBack(k) {
  const c1 = 1.70158
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2)
}

const INTRO_MS = 1000

function CurveWidget({ active }) {
  const reduced = usePrefersReducedMotion()
  const svgRef = useRef(null)
  const [pt, setPt] = useState(reduced ? CURVE_REST : { x: 100, y: 95 })
  const [dragging, setDragging] = useState(false)
  const [taken, setTaken] = useState(false)

  /* One rAF loop covers both phases: it springs up from flat, then keeps
     drifting on two out-of-phase sines so the arc never sits still. Two
     different periods stop it looking like a metronome. */
  useEffect(() => {
    if (!active || taken) return
    if (reduced) {
      setPt(CURVE_REST)
      return
    }
    const from = { x: 100, y: 95 }
    const start = performance.now()
    let raf

    const tick = (now) => {
      const t = now - start

      if (t < INTRO_MS) {
        const e = easeOutBack(t / INTRO_MS)
        setPt({
          x: from.x + (CURVE_REST.x - from.x) * e,
          y: from.y + (CURVE_REST.y - from.y) * e,
        })
      } else {
        const s = (t - INTRO_MS) / 1000
        setPt({
          x: CURVE_REST.x + Math.sin(s * 0.62) * 30,
          y: CURVE_REST.y + Math.sin(s * 0.94) * 11,
        })
      }
      raf = requestAnimationFrame(tick)
    }

    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [active, taken, reduced])

  /* Client pixels → the 200×110 viewBox, so the handle tracks the cursor
     exactly at any panel width. */
  const toViewBox = (e) => {
    const r = svgRef.current?.getBoundingClientRect()
    if (!r) return null
    const x = ((e.clientX - r.left) / r.width) * 200
    const y = ((e.clientY - r.top) / r.height) * 110
    return {
      x: Math.min(Math.max(x, CURVE.minX), CURVE.maxX),
      y: Math.min(Math.max(y, CURVE.minY), CURVE.maxY),
    }
  }

  const onDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    setTaken(true)
    setDragging(true)
    const p = toViewBox(e)
    if (p) setPt(p)
  }

  const onMove = (e) => {
    if (!dragging) return
    const p = toViewBox(e)
    if (p) setPt(p)
  }

  const onKey = (e) => {
    const step = e.shiftKey ? 12 : 4
    const moves = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    }
    const m = moves[e.key]
    if (!m) return
    e.preventDefault()
    setTaken(true)
    setPt((p) => ({
      x: Math.min(Math.max(p.x + m[0], CURVE.minX), CURVE.maxX),
      y: Math.min(Math.max(p.y + m[1], CURVE.minY), CURVE.maxY),
    }))
  }

  return (
    <div className="flex h-full w-full items-center justify-center px-4">
      <svg
        ref={svgRef}
        viewBox="0 0 200 110"
        className="w-full touch-none select-none"
        onPointerMove={onMove}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
      >
        {/* guides from each anchor to the control point */}
        <g stroke="currentColor" className="text-muted/45" strokeDasharray="3 4">
          <line x1="14" y1="92" x2={pt.x} y2={pt.y} />
          <line x1="186" y1="92" x2={pt.x} y2={pt.y} />
        </g>

        <path
          d={`M 14 92 Q ${pt.x} ${pt.y} 186 92`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          className="text-ink"
        />

        {/* fixed anchors */}
        <circle cx="14" cy="92" r="4" className="fill-ink" />
        <circle cx="186" cy="92" r="4" className="fill-ink" />

        {/* the draggable handle */}
        <circle
          cx={pt.x}
          cy={pt.y}
          r="9"
          tabIndex={0}
          role="slider"
          aria-label="Curve control point. Drag, or use the arrow keys"
          aria-valuetext={`x ${Math.round(pt.x)}, y ${Math.round(pt.y)}`}
          onPointerDown={onDown}
          onKeyDown={onKey}
          data-cursor
          className={`fill-card stroke-ink outline-none [stroke-width:2.5] focus-visible:fill-ink ${
            dragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        />
      </svg>
    </div>
  )
}

/* ── 03 · weekly build slices, counting round and round ────────────── */
const WEEKS = [
  'Scaffold',
  'Auth + data',
  'Core flow',
  'Polish',
  'Hardening',
  'Handoff',
]

/* The trailing repeats hold on "Handoff" for a beat before it starts
   over, so the loop reads as a finished schedule rather than a spinner. */
const WEEK_SEQ = [1, 2, 3, 4, 5, 6, 6, 6, 6]

function BuildWidget({ active }) {
  const reduced = usePrefersReducedMotion()
  const [week, setWeek] = useState(1)
  const [picked, setPicked] = useState(false)

  useEffect(() => {
    if (!active || picked) return
    if (reduced) {
      setWeek(WEEKS.length)
      return
    }
    let i = 0
    const timer = setInterval(() => {
      setWeek(WEEK_SEQ[i % WEEK_SEQ.length])
      i += 1
    }, 470)
    return () => clearInterval(timer)
  }, [active, picked, reduced])

  return (
    <div className="flex h-full w-full flex-col justify-center gap-4 px-5 pt-6">
      <div className="flex flex-wrap gap-1.5">
        {WEEKS.map((label, i) => (
          <button
            key={label}
            type="button"
            onClick={() => {
              setPicked(true)
              setWeek(i + 1)
            }}
            data-cursor
            aria-pressed={week === i + 1}
            aria-label={`Week ${i + 1}: ${label}`}
            className={`rounded border px-2 py-1 text-[11px] font-bold tracking-wider transition-colors ${
              i + 1 <= week
                ? 'border-ink bg-ink text-page'
                : 'border-line/60 text-muted hover:border-ink hover:text-ink'
            }`}
          >
            W{i + 1}
          </button>
        ))}
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted/25">
        <motion.div
          className="h-full rounded-full bg-ink"
          animate={{ width: `${(week / WEEKS.length) * 100}%` }}
          transition={{ duration: 0.4, ease: EASE }}
        />
      </div>

      <p className="text-[13px] font-bold text-ink">
        Week {week}: {WEEKS[week - 1]}
      </p>
    </div>
  )
}

/* ── 04 · a suite that keeps re-running ───────────────────────────── */
const TESTS = [
  'renders without crashing',
  'handles empty state',
  'validates form input',
  'retries failed requests',
  'meets contrast ratio',
  'no layout shift on load',
]

/* Ticks up, then holds on a green board before starting over. */
const TEST_SEQ = [0, 1, 2, 3, 4, 5, 6, 6, 6, 6, 6, 6]

function TestsWidget({ active }) {
  const reduced = usePrefersReducedMotion()
  const [passed, setPassed] = useState(0)
  const [run, setRun] = useState(0) // bumping this restarts the loop

  useEffect(() => {
    if (!active) return
    if (reduced) {
      setPassed(TESTS.length)
      return
    }
    let i = 0
    const timer = setInterval(() => {
      setPassed(TEST_SEQ[i % TEST_SEQ.length])
      i += 1
    }, 265)
    return () => clearInterval(timer)
  }, [active, reduced, run])

  const done = passed >= TESTS.length

  return (
    // pt-9 clears the hint label pinned to the panel's top-left corner
    <div className="flex h-full w-full flex-col justify-center gap-3 px-5 pb-4 pt-9">
      <div className="flex items-center justify-between">
        <span
          className={`rounded border px-2 py-0.5 text-[11px] font-bold tracking-wider ${
            done ? 'border-ink bg-ink text-page' : 'border-line/60 text-ink'
          }`}
        >
          {passed} / {TESTS.length} PASSED
        </span>
        <button
          type="button"
          onClick={() => setRun((n) => n + 1)}
          data-cursor
          className="text-[11px] font-bold uppercase tracking-wider text-ink underline-offset-4 hover:underline"
        >
          Run again
        </button>
      </div>

      <ul className="space-y-1">
        {TESTS.map((t, i) => {
          const ok = i < passed
          return (
            <li
              key={t}
              className="flex items-center gap-2 text-xs leading-tight"
            >
              <span
                className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border text-[9px] font-black transition-colors ${
                  ok
                    ? 'border-ink bg-ink text-page'
                    : 'border-muted/50 text-transparent'
                }`}
              >
                ✓
              </span>
              <span className={ok ? 'font-medium text-ink' : 'text-muted'}>{t}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/* ── 05 · a deploy that cycles ─────────────────────────────────────── */

/* idle → deploying → live → back to idle, forever. */
const SHIP_CYCLE = [
  ['idle', 700],
  ['deploying', 1400],
  ['live', 2400],
]

function ShipWidget({ active }) {
  const reduced = usePrefersReducedMotion()
  const [state, setState] = useState('idle')
  const [pressed, setPressed] = useState(false)

  // The ambient loop. Chained timeouts rather than one interval, so each
  // phase can hold for a different length.
  useEffect(() => {
    if (!active || pressed) return
    if (reduced) {
      setState('live')
      return
    }
    let i = 0
    let timer
    const next = () => {
      const [phase, hold] = SHIP_CYCLE[i % SHIP_CYCLE.length]
      setState(phase)
      i += 1
      timer = setTimeout(next, hold)
    }
    next()
    return () => clearTimeout(timer)
  }, [active, pressed, reduced])

  // Manual press still runs the real one-shot.
  useEffect(() => {
    if (!pressed || state !== 'deploying') return
    const t = setTimeout(() => setState('live'), reduced ? 0 : 1400)
    return () => clearTimeout(t)
  }, [pressed, state, reduced])

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-4 px-5">
      {state === 'live' ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, ease: EASE }}
          className="flex flex-col items-center gap-3"
        >
          <span className="flex items-center gap-2 rounded border border-ink bg-ink px-3 py-1.5 text-[11px] font-bold tracking-wider text-page">
            <span className="h-1.5 w-1.5 rounded-full bg-page motion-safe:animate-pulse" />
            LIVE
          </span>
          <button
            type="button"
            onClick={() => {
              setPressed(true)
              setState('idle')
            }}
            data-cursor
            className="text-[11px] font-bold uppercase tracking-wider text-ink underline-offset-4 hover:underline"
          >
            Reset
          </button>
        </motion.div>
      ) : (
        <>
          <button
            type="button"
            disabled={state === 'deploying'}
            onClick={() => {
              setPressed(true)
              setState('deploying')
            }}
            data-cursor
            className="rounded border-2 border-line px-4 py-2 text-xs font-bold uppercase tracking-wider transition-colors hover:bg-ink hover:text-page disabled:cursor-wait disabled:opacity-60"
          >
            {state === 'deploying' ? 'Deploying…' : 'Deploy'}
          </button>

          <div className="h-1.5 w-32 overflow-hidden rounded-full bg-muted/25">
            <motion.div
              className="h-full rounded-full bg-ink"
              initial={{ width: '0%' }}
              animate={{ width: state === 'deploying' ? '100%' : '0%' }}
              transition={{
                duration: state === 'deploying' && !reduced ? 1.4 : 0,
                ease: 'easeInOut',
              }}
            />
          </div>
        </>
      )}
    </div>
  )
}

const WIDGETS = {
  search: SearchWidget,
  curve: CurveWidget,
  build: BuildWidget,
  tests: TestsWidget,
  ship: ShipWidget,
}

/* ══ THE DIAGRAM ══════════════════════════════════════════════════════
 * The steps are drawn as a technical schematic rather than a stack of
 * cards: one spine running the length of the section, a numbered node
 * clamped to it per step, and plates hanging off alternate sides.
 *
 * What makes it a diagram and not a list:
 *   • the spine INKS ITSELF as you scroll, so the drawing is literally
 *     being made while you read it
 *   • each node latches shut when its step arrives, and a lead line
 *     connects the node out to its plate
 *   • the plates are dashed hairline outlines with solid corner
 *     brackets — registration marks, the way a drawing is cropped
 *
 * Everything is monochrome tokens, so it themes for free.
 * ═════════════════════════════════════════════════════════════════════ */

/* Little L-brackets at each corner of a plate. */
function Brackets() {
  const arm =
    'pointer-events-none absolute h-3 w-3 border-ink transition-colors'
  return (
    <>
      <span className={`${arm} left-0 top-0 border-l-2 border-t-2`} />
      <span className={`${arm} right-0 top-0 border-r-2 border-t-2`} />
      <span className={`${arm} bottom-0 left-0 border-b-2 border-l-2`} />
      <span className={`${arm} bottom-0 right-0 border-b-2 border-r-2`} />
    </>
  )
}

function ProcessStep({ step, index, total }) {
  const ref = useRef(null)
  /* Two viewport checks, deliberately. `entered` drives the arrival and
     obeys the site-wide replay setting; `visible` tracks the step live and
     gates the widget's loop, so a panel off screen runs no timer. */
  const entered = useInView(ref, viewport('-18% 0px -18% 0px'))
  const visible = useInView(ref, { margin: '0px 0px -5% 0px' })
  const Widget = WIDGETS[step.widget]

  const left = index % 2 === 0 // plates alternate down the spine
  const num = String(index + 1).padStart(2, '0')

  return (
    <div ref={ref} className="relative lg:grid lg:grid-cols-2 lg:gap-x-20">
      {/* ── node on the spine ── */}
      <div className="absolute left-5 top-7 z-20 -translate-x-1/2 lg:left-1/2 lg:top-10">
        {/* crosshair ticks */}
        <span className="absolute left-1/2 top-1/2 h-px w-8 -translate-x-1/2 -translate-y-1/2 bg-line/30" />
        <motion.div
          initial={{ scale: 0.6 }}
          animate={{ scale: entered ? 1 : 0.6 }}
          transition={{ duration: DUR_NODE, ease: EASE }}
          className={`relative grid h-9 w-9 place-items-center border-2 border-ink text-[11px] font-black tabular-nums transition-colors duration-300 ${
            entered ? 'bg-ink text-page' : 'bg-page text-ink'
          }`}
        >
          {num}
        </motion.div>
      </div>

      {/* ── lead line from the node out to the plate ── */}
      <motion.span
        aria-hidden="true"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: entered ? 1 : 0 }}
        transition={{ duration: 0.45, delay: 0.1, ease: EASE }}
        /* Only as long as the actual gap: the column gutter is 80px, so
           each plate edge sits 40px from centre, and the node's own edge
           is 18px out — 22px of air to bridge. Sizing this as a fraction
           of the column ran it underneath the plate, where it was
           invisible. */
        className={`absolute top-[46px] hidden h-px w-[22px] bg-line/60 lg:block ${
          left ? 'right-1/2 mr-[18px] origin-right' : 'left-1/2 ml-[18px] origin-left'
        }`}
      />

      {/* ── the plate ── */}
      <motion.div
        initial={{ opacity: 0, y: 26 }}
        /* animating back to the start, not to `{}` — an empty target
           leaves the plate where it landed and could never rewind */
        animate={entered ? { opacity: 1, y: 0 } : { opacity: 0, y: 26 }}
        transition={{ duration: 0.6, ease: EASE }}
        className={`group relative ml-14 border border-dashed border-line/60 bg-card p-5 transition-colors hover:border-solid hover:border-line lg:ml-0 lg:p-6 ${
          left ? 'lg:col-start-1' : 'lg:col-start-2 lg:row-start-1'
        }`}
      >
        <Brackets />

        {/* header rule: step counter and the interaction hint */}
        <div className="flex items-baseline justify-between gap-4 border-b border-dashed border-line/60 pb-3">
          {/* Wide tracking at 10px and muted grey was legible in theory
              and thin on a real screen. Bigger, heavier, and pulled up to
              full ink — these are labels, not fine print. */}
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-ink">
            Step {num} / {String(total).padStart(2, '0')}
          </span>
          {step.hint && (
            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
              {step.hint}
            </span>
          )}
        </div>

        <h3 className="mt-4 text-xl font-extrabold uppercase tracking-wide lg:text-2xl">
          {step.title}
        </h3>
        <p className="mt-2 text-[15px]/7 text-muted">{step.description}</p>

        {/* the live panel, inset like a detail view on a drawing */}
        {Widget && (
          <div className="relative mt-5 h-40 overflow-hidden border border-dashed border-line/60 bg-page">
            <Widget active={visible} />
          </div>
        )}
      </motion.div>
    </div>
  )
}

/* ── the section ───────────────────────────────────────────────────── */
export default function Process() {
  const trackRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: trackRef,
    // starts inking once the diagram is a fifth up the screen, finishes
    // as the last node clears the lower third
    offset: ['start 80%', 'end 65%'],
  })
  const inked = useSpring(scrollYProgress, {
    stiffness: 80,
    damping: 26,
    mass: 0.5,
  })

  if (!steps.length) return null

  return (
    <div className="mt-10 lg:mt-24" id="process">
      <div className="px-5 lg:px-28">
        <SectionTitle
          light={headings.process.light}
          bold={headings.process.bold}
        />

        {/* ── the schematic ── */}
        <div ref={trackRef} className="relative mt-10 lg:mt-20">
          {/* Spine. The dashed rail is the full run of the drawing; the
              solid rail inks over it as you scroll, so the diagram draws
              itself rather than sitting finished. Bound straight to scroll
              position — no easing, because it represents where you are. */}
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-5 top-0 w-px -translate-x-1/2 lg:left-1/2"
          >
            <div
              className="h-full w-full"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(to bottom, rgb(var(--c-line)/0.35) 0 6px, transparent 6px 12px)',
              }}
            />
            <motion.div
              style={{ scaleY: inked }}
              className="absolute inset-0 origin-top bg-ink"
            />
          </div>

          <div className="space-y-10 lg:space-y-16">
            {steps.map((step, i) => (
              <ProcessStep
                key={step.title}
                step={step}
                index={i}
                total={steps.length}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
