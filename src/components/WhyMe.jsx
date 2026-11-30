/* ══════════════════════════════════════════════════════════════════════
 * WHY CHOOSE ME
 *
 * Four reasons in a 2x2 grid, on a band that sits slightly proud of the
 * page so the cards read as a block rather than as more page.
 *
 * Reproduced from the "Why Choose Us" section on techwitpro.com — same
 * composition (centred heading, one lead paragraph, 2x2 cards that fill
 * with colour on hover) and the same alternating left/right entrance.
 * Two things are deliberately NOT copied: the icons are drawn here in
 * the site's own monochrome line language rather than lifted, and the
 * copy is rewritten first-person for one developer instead of an agency.
 * Both live in content.js under `whyMe`.
 *
 * WHAT MOVES
 *   • cards alternate flying in from the left and the right, staggered,
 *     so the grid assembles rather than appearing
 *   • each icon DRAWS ITSELF — the strokes run on as the card lands, one
 *     shape after another, which is the whole reason they are line art
 *   • hovering floods the card with ink from the bottom edge up and
 *     lifts it; the type and the drawing knock out to the page colour
 *   • the index in the corner counts the reasons off
 *
 * Reduced motion gets the finished state of all of it and no travel.
 * ══════════════════════════════════════════════════════════════════════ */

import { motion } from 'framer-motion'
import { whyMe, headings, motionSettings } from '../data/content'
import { usePrefersReducedMotion, viewport } from '../lib/motion'
import { SectionTitle, Reveal } from './ui'

const EASE = [0.22, 1, 0.36, 1]

/* ── The drawings ──────────────────────────────────────────────────────
 * Each icon is a list of primitives on a 48x48 grid, stroked in
 * `currentColor` so a card inverting on hover takes the drawing with it.
 * They are listed in the order they should draw on — outer shape first,
 * detail last, the way you would sketch one.
 * ─────────────────────────────────────────────────────────────────── */
const ICONS = {
  // a target, with a figure at the centre of it
  audience: [
    ['circle', { cx: 24, cy: 24, r: 19 }],
    ['path', { d: 'M24 1.5V6' }],
    ['path', { d: 'M24 42v4.5' }],
    ['path', { d: 'M1.5 24H6' }],
    ['path', { d: 'M42 24h4.5' }],
    ['circle', { cx: 24, cy: 24, r: 10.5 }],
    ['circle', { cx: 24, cy: 19.5, r: 3.2 }],
    ['path', { d: 'M17.5 31.5a6.5 6.5 0 0 1 13 0' }],
  ],

  // three of them, one out front
  team: [
    ['circle', { cx: 24, cy: 15, r: 5.5 }],
    ['path', { d: 'M14.5 33.5q0-8.5 9.5-8.5t9.5 8.5' }],
    ['circle', { cx: 8.5, cy: 20.5, r: 4.2 }],
    ['path', { d: 'M1.5 35q0-6.5 7-6.5' }],
    ['circle', { cx: 39.5, cy: 20.5, r: 4.2 }],
    ['path', { d: 'M46.5 35q0-6.5-7-6.5' }],
  ],

  // an idea, lit
  idea: [
    ['circle', { cx: 24, cy: 19, r: 11 }],
    ['path', { d: 'M24 1.5V5' }],
    ['path', { d: 'M7 8l2.5 2.5' }],
    ['path', { d: 'M41 8l-2.5 2.5' }],
    ['path', { d: 'M1.5 19H5' }],
    ['path', { d: 'M43 19h3.5' }],
    ['path', { d: 'M20.5 19q3.5 5.5 7 0' }],
    ['path', { d: 'M18.5 30.5h11' }],
    ['path', { d: 'M20 35h8' }],
    ['path', { d: 'M21.5 39.5h5' }],
  ],

  // a window onto the work, with the last thing signed off
  clarity: [
    ['rect', { x: 4.5, y: 8.5, width: 39, height: 31, rx: 4 }],
    ['path', { d: 'M4.5 17.5h39' }],
    ['circle', { cx: 9.5, cy: 13, r: 1.3 }],
    ['circle', { cx: 14.5, cy: 13, r: 1.3 }],
    ['circle', { cx: 19.5, cy: 13, r: 1.3 }],
    ['path', { d: 'M11 25.5h11' }],
    ['path', { d: 'M11 31.5h8' }],
    ['path', { d: 'M26 30.5l4 4 8-8' }],
  ],
}

/* Each stroke runs on from nothing, one after the next. */
const draw = {
  hidden: { pathLength: 0, opacity: 0 },
  visible: {
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: { duration: 0.7 * motionSettings.speed, ease: EASE },
      opacity: { duration: 0.12 },
    },
  },
}

const SHAPES = { circle: motion.circle, rect: motion.rect, path: motion.path }

function Drawing({ name }) {
  const reduced = usePrefersReducedMotion()
  const shapes = ICONS[name]
  // An unrecognised name leaves the card without a drawing rather than
  // taking the section down.
  if (!shapes) return null

  return (
    <motion.svg
      viewBox="0 0 48 48"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-11 w-11 transition-transform duration-500 ease-out group-hover:scale-110 lg:h-[53px] lg:w-[53px]"
      initial={reduced ? 'visible' : 'hidden'}
      whileInView="visible"
      viewport={viewport('-15% 0px')}
      transition={{ staggerChildren: 0.075, delayChildren: 0.18 }}
    >
      {shapes.map(([tag, props], i) => {
        const Shape = SHAPES[tag]
        return <Shape key={i} {...props} variants={draw} />
      })}
    </motion.svg>
  )
}

/* ── One card ──────────────────────────────────────────────────────── */
function Card({ card, index }) {
  const reduced = usePrefersReducedMotion()
  // Odd cards sit in the right-hand column, so they come from the right:
  // every card travels inwards from its own side of the grid.
  const fromRight = index % 2 === 1
  const num = String(index + 1).padStart(2, '0')

  return (
    <motion.article
      data-cursor
      initial={
        reduced ? { opacity: 0 } : { opacity: 0, x: fromRight ? 46 : -46, y: 18 }
      }
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={viewport('-12% 0px -12% 0px')}
      transition={{
        duration: 0.8 * motionSettings.speed,
        delay: (index % 2) * 0.12 * motionSettings.speed,
        ease: EASE,
      }}
      whileHover={reduced ? undefined : { y: -8 }}
      className="group relative isolate overflow-hidden rounded-[20px] border border-line/15 bg-card p-6 shadow-sm transition-[box-shadow,border-color] duration-300 hover:border-transparent hover:shadow-xl lg:px-9 lg:py-10"
    >
      {/* The ink floods up from the bottom edge on hover — a panel that
          moves, rather than a background that swaps, so the fill has a
          direction you can read. */}
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-10 translate-y-full bg-ink transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 motion-reduce:transition-none"
      />

      <div className="flex items-start justify-between gap-4">
        <span className="text-ink transition-colors duration-300 group-hover:text-page">
          <Drawing name={card.icon} />
        </span>
        <span className="text-[11px] font-black tabular-nums tracking-[0.2em] text-muted transition-colors duration-300 group-hover:text-page/60">
          {num}
        </span>
      </div>

      <h3 className="mt-6 text-lg font-extrabold leading-snug transition-colors duration-300 group-hover:text-page lg:mt-12 lg:text-xl">
        {card.title}
      </h3>
      <p className="mt-3 text-[15px]/7 text-muted transition-colors duration-300 group-hover:text-page/80">
        {card.body}
      </p>
    </motion.article>
  )
}

/* ── The section ───────────────────────────────────────────────────── */
export default function WhyMe() {
  if (!whyMe?.cards?.length) return null

  return (
    <section id="why" className="mt-16 bg-ink/[0.035] py-20 lg:mt-28 lg:py-32">
      <div className="mx-auto w-[90%] max-w-[833px]">
        <SectionTitle light={headings.whyMe.light} bold={headings.whyMe.bold} />
        <Reveal delay={0.12}>
          <p className="mt-5 text-center text-[15px]/7 text-muted">
            {whyMe.intro}
          </p>
        </Reveal>
      </div>

      <div className="mx-auto mt-14 w-[90%] max-w-[1280px] lg:mt-[60px]">
        <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:gap-12">
          {whyMe.cards.map((card, i) => (
            <Card key={card.title} card={card} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}
