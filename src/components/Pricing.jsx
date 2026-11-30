/* ══════════════════════════════════════════════════════════════════════
 * PRICING
 *
 * Four packages, sorted by scale, with one card inverted so it leads.
 *
 * ⚠️ THIS IS A REBUILD, NOT THE ORIGINAL FILE. The previous version was
 * deleted along with its currency rail; this one was written back from
 * the FAQ answers, which had always mirrored the packages. It carries NO
 * figures and NO converter by design — where a number used to sit there
 * is now `pricing.quoteLabel`, and the real number is quoted privately
 * once the work is scoped.
 *
 * That is a deliberate trade, worth knowing about: a visitor can no
 * longer self-qualify on price, so more of them will get as far as the
 * contact form and some of those will not be able to afford you. The
 * timeline chip is what is left to sort by, which is why every card
 * carries one.
 *
 * WHAT MOVES
 *   • cards deal in from below, staggered left to right
 *   • the featured card sits proud and stays that way
 *   • hovering lifts a card and inks its border; the glyph draws itself
 *     on as the card lands
 *
 * Everything is semantic tokens, so it themes with the rest of the site.
 * Edit the packages in content.js under `pricing`.
 * ══════════════════════════════════════════════════════════════════════ */

import { motion } from 'framer-motion'
import { pricing, headings } from '../data/content'
import {
  usePrefersReducedMotion,
  viewport,
  scrollToSection,
} from '../lib/motion'
import { SectionTitle, Reveal } from './ui'

const EASE = [0.22, 1, 0.36, 1]

/* Line drawings on a 40x40 grid, stroked in `currentColor` so the
   featured card's inversion carries them with it. */
const GLYPHS = {
  page: [
    ['rect', { x: 9, y: 3.5, width: 22, height: 33, rx: 3 }],
    ['path', { d: 'M14.5 12h11' }],
    ['path', { d: 'M14.5 19h11' }],
    ['path', { d: 'M14.5 26h6.5' }],
  ],
  folio: [
    ['rect', { x: 3.5, y: 9, width: 33, height: 24, rx: 3 }],
    ['path', { d: 'M14 9V6a2.5 2.5 0 0 1 2.5-2.5h7A2.5 2.5 0 0 1 26 6v3' }],
    ['path', { d: 'M3.5 19h33' }],
    ['path', { d: 'M17 19v3.5h6V19' }],
  ],
  building: [
    ['path', { d: 'M6 36.5V9l13-5.5V36.5' }],
    ['path', { d: 'M19 15.5l15 5V36.5' }],
    ['path', { d: 'M2.5 36.5h35' }],
    ['path', { d: 'M11 14.5h3.5' }],
    ['path', { d: 'M11 22h3.5' }],
    ['path', { d: 'M25 25h3.5' }],
  ],
  // a mark travelling, with the speed lines it left behind
  motion: [
    ['circle', { cx: 27, cy: 20, r: 7 }],
    ['path', { d: 'M4.5 12.5h11' }],
    ['path', { d: 'M2.5 20h9' }],
    ['path', { d: 'M6.5 27.5h9' }],
  ],
}

const draw = {
  hidden: { pathLength: 0, opacity: 0 },
  visible: {
    pathLength: 1,
    opacity: 1,
    transition: { pathLength: { duration: 0.6, ease: EASE }, opacity: { duration: 0.1 } },
  },
}

const SHAPES = { circle: motion.circle, rect: motion.rect, path: motion.path }

function Glyph({ name }) {
  const reduced = usePrefersReducedMotion()
  const shapes = GLYPHS[name]
  if (!shapes) return null

  return (
    <motion.svg
      viewBox="0 0 40 40"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-9 w-9"
      initial={reduced ? 'visible' : 'hidden'}
      whileInView="visible"
      viewport={viewport('-15% 0px')}
      transition={{ staggerChildren: 0.07, delayChildren: 0.2 }}
    >
      {shapes.map(([tag, props], i) => {
        const Shape = SHAPES[tag]
        return <Shape key={i} {...props} variants={draw} />
      })}
    </motion.svg>
  )
}

/* ── One package ───────────────────────────────────────────────────────
 * Same box as the "Why Choose Me" cards: soft 20px corners, a hairline
 * border, and ink flooding up from the bottom edge on hover.
 *
 * That shared treatment is why the featured card is NOT permanently
 * inverted any more. If it were, hovering any other card would make it
 * look identical to the featured one and the emphasis would cancel out.
 * The badge and the solid border carry that job instead, and all four
 * cards flood the same way.
 * ─────────────────────────────────────────────────────────────────── */
function PackageCard({ p, index }) {
  const reduced = usePrefersReducedMotion()
  const featured = Boolean(p.featured)

  return (
    <motion.article
      data-cursor
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 34 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={viewport('-10% 0px -10% 0px')}
      transition={{ duration: 0.7, delay: index * 0.09, ease: EASE }}
      whileHover={reduced ? undefined : { y: -8 }}
      className={`group relative isolate flex flex-col overflow-hidden rounded-[20px] border bg-card p-6 shadow-sm transition-[box-shadow,border-color] duration-300 hover:border-transparent hover:shadow-xl lg:px-8 lg:py-9 ${
        featured ? 'border-ink lg:-mt-4 lg:mb-4' : 'border-line/15'
      }`}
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
          <Glyph name={p.glyph} />
        </span>
        {featured && (
          <span className="rounded-full border border-line/40 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.16em] transition-colors duration-300 group-hover:border-page/40 group-hover:text-page">
            Most picked
          </span>
        )}
      </div>

      <h3 className="mt-6 text-xl font-extrabold transition-colors duration-300 group-hover:text-page">
        {p.name}
      </h3>
      {p.tagline && (
        <p className="mt-1 text-sm text-muted transition-colors duration-300 group-hover:text-page/70">
          {p.tagline}
        </p>
      )}

      {/* Where a figure used to sit. */}
      <p className="mt-6 border-t border-line/20 pt-5 text-[15px] font-bold transition-colors duration-300 group-hover:border-page/25 group-hover:text-page">
        {pricing.quoteLabel}
      </p>

      {p.timeline && (
        <p className="mt-2 text-[11px] font-bold uppercase tracking-[0.16em] text-muted transition-colors duration-300 group-hover:text-page/70">
          {p.timeline}
        </p>
      )}

      <ul className="mt-6 space-y-2.5">
        {p.features?.map((f) => (
          <li key={f} className="flex items-start gap-2.5 text-[14px]/6">
            <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-ink text-[9px] font-black text-page transition-colors duration-300 group-hover:bg-page group-hover:text-ink">
              ✓
            </span>
            <span className="text-muted transition-colors duration-300 group-hover:text-page/85">
              {f}
            </span>
          </li>
        ))}
      </ul>

      {/* A growing spacer rather than a margin on the button: it holds a
          minimum gap AND absorbs the slack, so the four calls to action
          line up along the bottom however uneven the feature lists are. */}
      <div className="mt-8 flex-1" />

      <button
        type="button"
        onClick={() => scrollToSection('contact')}
        data-cursor
        className="w-full rounded-full border-2 border-ink px-5 py-3 text-xs font-bold uppercase tracking-[0.14em] transition-colors duration-300 group-hover:border-page group-hover:bg-page group-hover:text-ink"
      >
        {pricing.ctaLabel}
      </button>
    </motion.article>
  )
}

/* ── The section ───────────────────────────────────────────────────── */
export default function Pricing() {
  if (!pricing?.packages?.length) return null

  return (
    <section id="pricing" className="mt-16 px-5 lg:mt-28 lg:px-28">
      <SectionTitle light={headings.pricing.light} bold={headings.pricing.bold} />

      {pricing.intro && (
        <Reveal delay={0.12}>
          <p className="mx-auto mt-5 max-w-[720px] text-center text-[15px]/7 text-muted">
            {pricing.intro}
          </p>
        </Reveal>
      )}

      {/* No `items-start` here: the cards need to stretch to a common
          height for the pinned buttons to line up. */}
      <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
        {pricing.packages.map((p, i) => (
          <PackageCard key={p.name} p={p} index={i} />
        ))}
      </div>

      {pricing.note && (
        <Reveal delay={0.1}>
          <p className="mx-auto mt-10 max-w-[720px] text-center text-[13px]/6 text-muted">
            {pricing.note}
          </p>
        </Reveal>
      )}
    </section>
  )
}
