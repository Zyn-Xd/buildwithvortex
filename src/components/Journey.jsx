/* ══════════════════════════════════════════════════════════════════════
 * JOURNEY
 *
 * Replaces the old EXPERIENCE band. Two columns on desktop: a numbered
 * label and one statement on the left, a dated timeline on the right.
 *
 * It stays on the site's full-width band (grey in light mode, charcoal in dark) — the reference for this layout is
 * dark, and the band was already the page's language for "this section is
 * a different surface", so the two agreed for free. Monochrome tokens
 * throughout, so the purple in the reference became ink and page.
 *
 * WHAT MOVES
 *   • the rail INKS ITSELF downward as the section arrives, so the
 *     timeline is drawn rather than presented — the same idea as the
 *     spine in the Process diagram, deliberately
 *   • each node latches on when the rail reaches it: a filled dot inside
 *     a ring, scaled in
 *   • the year, title and description of each milestone slide in from the
 *     rail outward, staggered down the list
 *   • the heading rises from behind a mask, word by word
 *
 * Reduced motion gets all of it finished and none of the travel.
 *
 * Edit the milestones in content.js under `journey`.
 * ══════════════════════════════════════════════════════════════════════ */

import { useRef, useState } from 'react'
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
} from 'framer-motion'
import { journey } from '../data/content'
import { usePrefersReducedMotion, viewport } from '../lib/motion'

const EASE = [0.22, 1, 0.36, 1]

/* ── Type that arrives in pieces ───────────────────────────────────────
 * Both of these are local rather than the shared <SplitText>, for one
 * reason each: `Words` adds a rotation to the rise, which reads as weight
 * — the line tips up into place instead of sliding — and `Chars` steps a
 * mono label out letter by letter, which <SplitText> only does by word.
 *
 * Both inherit `hidden`/`visible` from the group above them, so the whole
 * left column runs off ONE viewport check instead of one per element.
 * That also fixes the ordering: separate checks would have fired in
 * whatever order the rows happened to cross the threshold.
 * ─────────────────────────────────────────────────────────────────── */
function Words({ text, delay = 0, reduced }) {
  const words = String(text).split(' ')
  if (reduced) return <span>{text}</span>

  return (
    <span aria-label={text}>
      {words.map((word, i) => (
        <span
          key={`${word}-${i}`}
          aria-hidden="true"
          /* pb leaves the descenders somewhere to go: an overflow-hidden
             mask sized to the line box clips the tail off every g and y. */
          className="inline-block overflow-hidden pb-[0.12em] align-bottom"
        >
          <motion.span
            className="inline-block"
            variants={{
              hidden: { y: '110%', rotate: 3, opacity: 0 },
              visible: { y: '0%', rotate: 0, opacity: 1 },
            }}
            transition={{
              duration: 0.75,
              delay: delay + i * 0.07,
              ease: EASE,
            }}
          >
            {word}
            {i < words.length - 1 ? ' ' : ''}
          </motion.span>
        </span>
      ))}
    </span>
  )
}

function Chars({ text, delay = 0, reduced }) {
  if (reduced) return <span>{text}</span>

  return (
    <span aria-label={text}>
      {Array.from(String(text)).map((ch, i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          className="inline-block"
          variants={{
            hidden: { opacity: 0, y: -4 },
            visible: { opacity: 1, y: 0 },
          }}
          transition={{ duration: 0.3, delay: delay + i * 0.045, ease: EASE }}
        >
          {ch}
        </motion.span>
      ))}
    </span>
  )
}

/* ── One milestone ─────────────────────────────────────────────────── */
function Milestone({ item, index, total, lit }) {
  const reduced = usePrefersReducedMotion()
  const last = index === total - 1

  return (
    <div
      className={`relative grid grid-cols-[3.25rem_1.25rem_1fr] gap-x-3 sm:grid-cols-[4.5rem_1.5rem_1fr] sm:gap-x-5 ${
        last ? '' : 'pb-12 lg:pb-16'
      }`}
    >
      {/* ── year ── */}
      <motion.span
        initial={reduced ? { opacity: 0 } : { opacity: 0, x: -10 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={viewport('-10% 0px')}
        transition={{ duration: 0.5, delay: index * 0.08, ease: EASE }}
        className="pt-px text-right font-mono text-[11px] font-bold tabular-nums tracking-[0.14em] text-bandtext/70 sm:text-xs"
      >
        {item.year}
      </motion.span>

      {/* ── the node on the rail ── */}
      <div className="relative flex justify-center">
        <motion.span
          initial={reduced ? { opacity: 0 } : { scale: 0, opacity: 0 }}
          animate={
            lit ? { scale: 1, opacity: 1 } : reduced ? { opacity: 0 } : { scale: 0, opacity: 0 }
          }
          transition={{ duration: 0.4, ease: [0.34, 1.56, 0.64, 1] }}
          /* A ring with a filled centre, so the node reads as a marker on
             the line rather than a bullet in a list. `bg-band` on the ring
             is what hides the rail passing behind it. */
          className="relative z-10 mt-1 grid h-[13px] w-[13px] place-items-center rounded-full border border-onink bg-band"
        >
          <span className="h-[5px] w-[5px] rounded-full bg-onink" />
        </motion.span>
      </div>

      {/* ── the milestone itself ── */}
      <motion.div
        initial={reduced ? { opacity: 0 } : { opacity: 0, x: 18 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={viewport('-10% 0px')}
        transition={{ duration: 0.6, delay: index * 0.08 + 0.06, ease: EASE }}
        className="-mt-1"
      >
        <h3 className="text-[15px] font-semibold text-onink lg:text-base">
          {item.title}
        </h3>
        <p className="mt-1.5 max-w-[46ch] text-[13px]/6 text-bandtext/70 lg:text-sm/6">
          {item.description}
        </p>
      </motion.div>
    </div>
  )
}

/* ── The section ───────────────────────────────────────────────────── */
export default function Journey() {
  const railRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: railRef,
    // Starts inking as the list is a third up the screen, finishes as the
    // last milestone clears the lower third.
    offset: ['start 75%', 'end 60%'],
  })
  const inked = useSpring(scrollYProgress, {
    stiffness: 80,
    damping: 26,
    mass: 0.5,
  })

  /* The nodes light off the RAIL'S OWN progress, not off their own
     viewport checks. Watching each row independently meant the lit window
     was whatever margin I picked, which drifted out of step with the line
     and left rows dark that the ink had already passed. Reading the same
     motion value the rail uses makes "the node lights when the line
     reaches it" true by construction rather than by tuning.

     The +0.35 bias lights a node as the ink arrives at it rather than
     after it has gone by. */
  const total = journey.milestones.length
  const reduced = usePrefersReducedMotion()
  const [litCount, setLitCount] = useState(0)

  useMotionValueEvent(inked, 'change', (v) => {
    const next = Math.max(0, Math.min(total, Math.floor(v * total + 0.35)))
    setLitCount((prev) => (prev === next ? prev : next))
  })

  if (!journey?.milestones?.length) return null

  return (
    <section
      id="journey"
      className="my-8 w-full bg-band py-16 lg:my-16 lg:py-28"
    >
      <div className="mx-auto grid max-w-[90rem] gap-12 px-5 lg:grid-cols-2 lg:gap-20 lg:px-28">
        {/* ── left: the label and the statement ── */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={viewport('-12% 0px')}
        >
          {/* The label assembles piece by piece rather than fading in as a
              block: the dot draws first and then keeps a slow pulse going,
              so the section has a pulse of life even once everything has
              landed. The rule under it wipes out from the left last, which
              is what closes the group off. */}
          <p className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-bandtext/70">
            <motion.span
              variants={{
                hidden: { scale: 0, opacity: 0 },
                visible: { scale: 1, opacity: 1 },
              }}
              transition={{ duration: 0.4, ease: [0.34, 1.56, 0.64, 1] }}
              className="grid h-1.5 w-1.5 place-items-center"
            >
              <motion.span
                className="h-1.5 w-1.5 rounded-full bg-onink"
                animate={reduced ? {} : { opacity: [1, 0.35, 1] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
              />
            </motion.span>

            <Chars text={journey.index} delay={0.12} reduced={reduced} />
            <motion.span
              variants={{
                hidden: { opacity: 0 },
                visible: { opacity: 1 },
              }}
              transition={{ duration: 0.3, delay: 0.28 }}
              className="text-bandtext/40"
            >
              /
            </motion.span>
            <Chars text={journey.eyebrow} delay={0.34} reduced={reduced} />
          </p>

          {/* hairline under the label, wiped out from the left */}
          <motion.span
            aria-hidden="true"
            variants={{ hidden: { scaleX: 0 }, visible: { scaleX: 1 } }}
            style={{ originX: 0 }}
            transition={{ duration: 0.7, delay: 0.5, ease: EASE }}
            className="mt-4 block h-px w-16 bg-bandline"
          />

          <h2 className="mt-6 max-w-[18ch] text-3xl leading-[1.1] tracking-[-0.02em] text-onink lg:mt-8 lg:text-5xl">
            <Words text={journey.heading} delay={0.2} reduced={reduced} />
          </h2>
        </motion.div>

        {/* ── right: the timeline ── */}
        <div ref={railRef} className="relative">
          {/* The rail. A faint full-length track with a solid line inking
              over it as you scroll, so the timeline draws itself.
              Left offset matches the node column's centre in the grid
              above — 3.25rem + 0.75rem gap + half of 1.25rem, and the
              sm: variant the same for its wider columns. */}
          <div
            aria-hidden="true"
            className="absolute bottom-2 top-2 left-[4.625rem] w-px sm:left-[6.75rem]"
          >
            <div className="h-full w-full bg-bandline/30" />
            <motion.div
              style={{ scaleY: inked }}
              className="absolute inset-0 origin-top bg-bandline"
            />
          </div>

          {journey.milestones.map((item, i) => (
            <Milestone
              key={item.year + item.title}
              item={item}
              index={i}
              total={total}
              // Reduced motion gets every node already latched, since
              // there is no travelling line to wait for.
              lit={reduced || i < litCount}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
