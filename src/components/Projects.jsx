/* ══════════════════════════════════════════════════════════════════════
 * PROJECTS
 *
 * The black band with one project per slide: a <DeviceFrame> (laptop +
 * phone, tilting toward the pointer) beside the number, title,
 * description and link. Rows still alternate left/right on desktop, and
 * numbering and alternation follow each project's index in the full list.
 *
 * SWIPING
 * The track is a real 1:1 carousel. It follows the finger (or mouse)
 * exactly, rubber-bands only past the first and last slide, and on release
 * snaps to the nearest slide, with a fast flick always moving one slide.
 * On phones each slide is narrower than the window so the next card peeks
 * in at the edge, which shows there's more to swipe.
 *
 * Also: arrow buttons, a progress bar and counter, clickable dots, ←/→ keys,
 * and horizontal two-finger trackpad swipes.
 *
 * The window is as tall as the tallest slide, so the controls never jump
 * around under your thumb while you swipe.
 * ══════════════════════════════════════════════════════════════════════ */

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { animate, motion, useMotionValue } from 'framer-motion'
import { projects, headings } from '../data/content'
import { ExternalLinkIcon } from '../data/icons'
import { viewport, usePrefersReducedMotion } from '../lib/motion'
import { SectionTitle } from './ui'
import DeviceFrame from './DeviceFrame'

const EASE = [0.22, 1, 0.36, 1]
const SPRING = { type: 'spring', stiffness: 320, damping: 36, mass: 0.8 }

/* A flick faster than this (px/s) turns the slide even when the distance
   dragged is small. */
const FLICK_VELOCITY = 400
/* Otherwise the slide turns once you drag past this share of a slide. */
const DISTANCE_RATIO = 0.18
/* Space between slides, in px. Must match the `gap` classes on the track. */
const GAP_MOBILE = 16
const GAP_DESKTOP = 48

function Chevron({ className = '' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M15 18l-6-6 6-6" />
    </svg>
  )
}

const pad = (n) => String(n).padStart(2, '0')

/* ── one project slide ──
   Slides other than the one showing stay in the DOM but are hidden from
   assistive tech and the tab order. */
function ProjectSlide({ p, index, active }) {
  const flipped = index % 2 === 1
  return (
    <div
      className={`flex h-full justify-between items-center flex-col ${
        flipped ? 'lg:flex-row-reverse' : 'lg:flex-row'
      }`}
    >
      <div className="lg:w-[46%] xl:w-[48%] lg:max-w-[640px] w-full mb-8 lg:mb-6">
        <DeviceFrame
          image={p.image}
          mobile={p.mobile}
          alt={p.title}
          flipped={flipped}
          link={p.link}
        />
      </div>

      <div className="w-full lg:w-[44%] lg:space-y-6 space-y-4">
        <h2 className="font-extrabold text-onink mt-5 lg:mt-0 text-3xl lg:text-5xl">
          {pad(index + 1)}
        </h2>
        <p className="font-bold text-onink text-xl lg:text-3xl">{p.title}</p>
        <p className="font-light text-sm/6 lg:text-base text-bandtext/70">
          {p.description}
        </p>
        {p.link && (
          <a
            href={p.link}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${p.title}`}
            tabIndex={active ? 0 : -1}
            data-cursor
            className="text-onink mt-3 inline-flex items-center gap-2 w-fit text-sm font-medium transition-transform hover:translate-x-1"
          >
            Visit site
            <ExternalLinkIcon className="w-5 h-5" />
          </a>
        )}
      </div>
    </div>
  )
}

export default function Projects() {
  const reduced = usePrefersReducedMotion()
  const count = projects.length
  const last = count - 1

  const [page, setPage] = useState(0)
  const pageRef = useRef(0)
  const windowRef = useRef(null)
  const firstSlideRef = useRef(null)
  /* Distance from one slide to the next: slide width + gap. */
  const step = useRef(0)
  const [bounds, setBounds] = useState({ left: 0, right: 0 })
  const x = useMotionValue(0)
  /* Set while a pointer is travelling. Each laptop is a link, so without
     this a swipe that starts on one would open the site on release. */
  const dragged = useRef(false)

  const snapTo = useCallback(
    (n, { instant = false } = {}) => {
      const target = Math.min(Math.max(n, 0), last)
      pageRef.current = target
      setPage(target)
      const to = -target * step.current
      if (instant || reduced) x.set(to)
      else animate(x, to, SPRING)
    },
    [last, reduced, x]
  )

  /* Measure the slide width (it changes with the viewport and the peek). */
  useLayoutEffect(() => {
    const measure = () => {
      const slide = firstSlideRef.current
      if (!slide) return
      const gap = window.matchMedia('(min-width: 1024px)').matches
        ? GAP_DESKTOP
        : GAP_MOBILE
      step.current = slide.offsetWidth + gap
      setBounds({ left: -last * step.current, right: 0 })
      x.set(-pageRef.current * step.current)
    }
    measure()
    const ro = new ResizeObserver(measure)
    if (windowRef.current) ro.observe(windowRef.current)
    return () => ro.disconnect()
  }, [last, x])

  const onDragEnd = (_, info) => {
    const s = step.current || 1
    const from = pageRef.current
    const moved = -(x.get() + from * s) // positive = toward next
    const v = info.velocity.x
    let to = from
    if (v < -FLICK_VELOCITY) to = from + 1
    else if (v > FLICK_VELOCITY) to = from - 1
    else if (moved > s * DISTANCE_RATIO) to = from + Math.max(1, Math.round(moved / s))
    else if (moved < -s * DISTANCE_RATIO) to = from - Math.max(1, Math.round(-moved / s))
    snapTo(to)
  }

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); snapTo(pageRef.current + 1) }
    if (e.key === 'ArrowLeft') { e.preventDefault(); snapTo(pageRef.current - 1) }
  }

  /* Two-finger trackpad swipe: one slide per gesture. Vertical scrolling
     is left alone. */
  useEffect(() => {
    const el = windowRef.current
    if (!el) return
    let lock = false
    let acc = 0
    let timer
    const onWheel = (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 1.2) return
      e.preventDefault()
      if (lock) return
      acc += e.deltaX
      clearTimeout(timer)
      timer = setTimeout(() => { acc = 0 }, 160)
      if (Math.abs(acc) > 40) {
        snapTo(pageRef.current + (acc > 0 ? 1 : -1))
        acc = 0
        lock = true
        setTimeout(() => { lock = false }, 650)
      }
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => { el.removeEventListener('wheel', onWheel); clearTimeout(timer) }
  }, [snapTo])

  if (!count) return null
  const paged = count > 1
  const current = projects[page]

  return (
    <div
      className="bg-band px-5 lg:px-12 xl:px-20 2xl:px-28 py-8 my-8 lg:py-16 lg:my-16"
      id="projects"
    >
      <SectionTitle
        light={headings.projects.light}
        bold={headings.projects.bold}
        onDark
      />

      <motion.div
        className="lg:mt-16 mt-8"
        role="group"
        aria-roledescription="carousel"
        aria-label="Projects"
        onKeyDown={paged ? onKeyDown : undefined}
        {...(reduced
          ? {}
          : {
              initial: { opacity: 0, y: 28 },
              whileInView: { opacity: 1, y: 0 },
              viewport: viewport('-12% 0px'),
              transition: { duration: 0.7, ease: EASE },
            })}
      >
        {paged && (
          <p className="mb-6 lg:hidden text-xs uppercase tracking-[0.2em] text-bandtext/50">
            Swipe to explore →
          </p>
        )}

        {/* The window: clips the track; on phones it bleeds to the screen
            edge so the next card can peek in from the side. */}
        <div ref={windowRef} className="overflow-hidden -mx-5 px-5 lg:mx-0 lg:px-0">
          <motion.div
            className={`flex items-stretch gap-4 lg:gap-12 select-none ${
              paged ? 'cursor-grab active:cursor-grabbing' : ''
            }`}
            style={{ x, touchAction: 'pan-y' }}
            drag={paged ? 'x' : false}
            dragConstraints={bounds}
            dragElastic={0.18}
            dragMomentum={false}
            dragDirectionLock
            onDragStart={() => { dragged.current = false }}
            onDrag={(_, info) => {
              if (Math.abs(info.offset.x) > 6) dragged.current = true
            }}
            onDragEnd={onDragEnd}
            /* Capture, so it runs before the anchor's own handling. */
            onClickCapture={(e) => {
              if (!dragged.current) return
              e.preventDefault()
              e.stopPropagation()
              dragged.current = false
            }}
          >
            {projects.map((p, i) => (
              <div
                key={p.title}
                ref={i === 0 ? firstSlideRef : undefined}
                className={`shrink-0 ${paged ? 'w-[86%] sm:w-[80%]' : 'w-full'} lg:w-full transition-opacity duration-500 ${
                  i === page ? 'opacity-100' : 'opacity-40 lg:opacity-100'
                }`}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${count}: ${p.title}`}
                aria-hidden={i === page ? undefined : 'true'}
                /* Tapping a peeking card brings it in instead of opening it. */
                onClickCapture={
                  i !== page
                    ? (e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        if (!dragged.current) snapTo(i)
                      }
                    : undefined
                }
              >
                <ProjectSlide p={p} index={i} active={i === page} />
              </div>
            ))}
          </motion.div>
        </div>

        {/* ── controls ── hidden when there's only one project. */}
        {paged && (
          <div className="mt-10 lg:mt-14 flex flex-col items-center gap-5">
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => snapTo(page - 1)}
                disabled={page === 0}
                aria-label="Previous project"
                data-cursor
                className="grid h-12 w-12 place-items-center rounded-full border border-onink/25 text-onink transition enabled:hover:border-onink/60 enabled:hover:bg-onink/10 enabled:active:scale-95 disabled:opacity-30"
              >
                <Chevron className="h-5 w-5" />
              </button>

              <p className="min-w-[5.5rem] text-center font-mono text-sm text-onink tabular-nums" aria-live="polite">
                <span className="font-bold">{pad(page + 1)}</span>
                <span className="text-bandtext/50"> / {pad(count)}</span>
                <span className="sr-only">: {current.title}</span>
              </p>

              <button
                type="button"
                onClick={() => snapTo(page + 1)}
                disabled={page === last}
                aria-label="Next project"
                data-cursor
                className="grid h-12 w-12 place-items-center rounded-full border border-onink/25 text-onink transition enabled:hover:border-onink/60 enabled:hover:bg-onink/10 enabled:active:scale-95 disabled:opacity-30"
              >
                <Chevron className="h-5 w-5 rotate-180" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              {projects.map((p, i) => (
                <button
                  key={p.title}
                  type="button"
                  onClick={() => snapTo(i)}
                  aria-label={`Go to ${p.title}`}
                  aria-current={i === page ? 'true' : undefined}
                  data-cursor
                  /* The visible dot is small; the padding gives a 24px tap target. */
                  className="group p-2 -m-1"
                >
                  <span
                    className={`block h-2 rounded-full transition-all duration-300 ${
                      i === page
                        ? 'w-8 bg-onink'
                        : 'w-2 bg-onink/30 group-hover:bg-onink/60'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  )
}
