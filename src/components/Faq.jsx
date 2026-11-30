/* ══════════════════════════════════════════════════════════════════════
 * FAQ
 *
 * Two blocks, in this order:
 *   1. the "Still have questions?" card
 *   2. the category filters and the question list
 *
 * That ordering is deliberate and comes from the brief. It is unusual —
 * an ask-me-anything card normally follows the answers, as a catch-all
 * for what the list missed — so if it ever reads oddly in use, swapping
 * the two <section> children below is the whole change.
 *
 * THE TWIST
 * The reference builds this from soft floating cards. This site's whole
 * language is 2px borders and flat surfaces, so the list is drawn as one
 * bordered slab divided by rules, not eight detached cards. It reads as a
 * document you scan rather than a pile of tiles.
 *
 * Behaviour worth noting:
 *   • Filtering is real — the pills carry live counts and the list
 *     animates between states.
 *   • One answer open at a time, and clicking the open one closes it.
 *   • The rows are real <button>s with aria-expanded/aria-controls, so
 *     the accordion works from the keyboard and announces its state.
 *   • Answers are always in the DOM (height-animated, not unmounted), so
 *     in-page search and screen readers can reach them.
 * ══════════════════════════════════════════════════════════════════════ */

import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { faq, contact } from '../data/content'
import { scrollToSection, usePrefersReducedMotion, viewport } from '../lib/motion'

const EASE = [0.22, 1, 0.36, 1]

/* ── the small circular glyphs, one per category ───────────────────── */
const GLYPHS = {
  Process: (
    <>
      <path d="M4 7h10M4 12h7M4 17h12" />
      <circle cx="18" cy="7" r="2" />
      <circle cx="15" cy="12" r="2" />
    </>
  ),
  Timeline: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4.5l3 2" />
    </>
  ),
  Payments: (
    <>
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <path d="M3 10h18" />
    </>
  ),
  Support: (
    <>
      <path d="M4 13v-1a8 8 0 0 1 16 0v1" />
      <rect x="2.5" y="13" width="4" height="6" rx="2" />
      <rect x="17.5" y="13" width="4" height="6" rx="2" />
    </>
  ),
}

function Glyph({ category }) {
  return (
    <span
      aria-hidden="true"
      className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-line text-ink"
    >
      <svg
        viewBox="0 0 24 24"
        className="h-[18px] w-[18px]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {GLYPHS[category] ?? GLYPHS.Process}
      </svg>
    </span>
  )
}

/* ── block 1 · the ask-me-anything card ────────────────────────────── */
function StillHaveQuestions() {
  const { cta } = faq
  const wa = cta.whatsapp?.replace(/[^\d]/g, '')
  const email =
    contact?.email && contact.email !== 'Youremail@gmail.com'
      ? contact.email
      : null

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={viewport()}
      transition={{ duration: 0.65, ease: EASE }}
      /* Soft card, not the site's 2px slab: generous radius, a hairline
         border and a barely-there tint, matching the reference. Three
         columns when there is a figure, two without. The single rule sits
         AFTER the illustration, so copy + artwork read as one half and the
         contact panel as the other. */
      className={`grid overflow-hidden rounded-3xl border border-line/15 bg-ink/[0.02] ${
        cta.image
          ? 'md:grid-cols-[1fr_auto] lg:grid-cols-[1fr_auto_1fr]'
          : 'md:grid-cols-2'
      }`}
    >
      <div className="flex flex-col justify-center gap-3 p-7 lg:p-10">
        <h3 className="text-2xl font-extrabold leading-tight lg:text-3xl">
          {cta.heading}
        </h3>
        <p className="max-w-xs text-[15px]/7 font-medium text-ink/75">
          {cta.blurb}
        </p>
      </div>

      {cta.image && (
        <div className="flex items-end justify-center px-6 lg:border-r lg:border-line/15">
          <img
            src={cta.image}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="h-44 w-auto object-contain object-bottom dark:invert lg:h-56"
          />
        </div>
      )}

      <div className="flex flex-col justify-center gap-4 p-7 lg:p-10">
        <div className="flex items-start gap-3">
          {/* paper-plane */}
          <span
            aria-hidden="true"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-ink text-page"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
              <path d="M2 21l21-9L2 3v7l15 2-15 2z" />
            </svg>
          </span>
          <div>
            <p className="font-bold leading-tight">{cta.panelTitle}</p>
            <p className="text-[13px] font-semibold text-ink/70">
              {cta.panelSub}
            </p>
          </div>
        </div>

        {/* A blank number would ship a dead button, so it hides instead —
            the same rule the social links follow. But a call-to-action
            card with no action is worse than either, so when no WhatsApp
            number is set the button falls back to the contact form. */}
        {!wa && (
          <button
            type="button"
            onClick={() => scrollToSection('contact')}
            data-cursor
            className="flex items-center justify-center gap-2.5 rounded-xl bg-ink px-5 py-3.5 text-sm font-bold text-page transition-shadow hover:shadow-lg"
          >
            Send me a message
          </button>
        )}

        {wa && (
          <a
            href={`https://wa.me/${wa}`}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor
            className="flex items-center justify-center gap-2.5 rounded-xl bg-ink px-5 py-3.5 text-sm font-bold text-page transition-shadow hover:shadow-lg"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
              <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm5.8 14.06c-.24.68-1.42 1.31-1.95 1.36-.5.05-.97.23-3.27-.68-2.75-1.08-4.5-3.9-4.64-4.08-.13-.18-1.11-1.48-1.11-2.82s.7-2 .95-2.28c.25-.27.54-.34.72-.34.18 0 .36 0 .52.01.17.01.39-.06.61.47.23.55.78 1.9.85 2.04.07.14.11.3.02.48-.09.18-.14.29-.27.45-.14.16-.29.35-.41.47-.14.14-.28.29-.12.57.16.27.71 1.17 1.53 1.9 1.05.94 1.94 1.23 2.21 1.37.27.14.43.11.59-.7.16-.18.68-.79.86-1.07.18-.27.36-.22.61-.13.25.09 1.58.75 1.85.88.27.14.45.2.52.32.07.11.07.64-.17 1.32z" />
            </svg>
            {cta.whatsappLabel}
          </a>
        )}

        {email && (
          <p className="text-[13px] font-medium text-ink/70">
            {cta.emailPrefix}{' '}
            <a
              href={`mailto:${email}`}
              className="font-semibold text-ink underline-offset-4 hover:underline"
            >
              {email}
            </a>
          </p>
        )}
      </div>
    </motion.div>
  )
}

/* ── one row of the list ───────────────────────────────────────────── */
function Row({ item, index, open, onToggle, reduced }) {
  const id = `faq-panel-${index}`
  const btnId = `faq-button-${index}`

  return (
    <div className="border-b-2 border-line last:border-b-0">
      <h3>
        <button
          id={btnId}
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={id}
          data-cursor
          className="flex w-full items-center gap-4 px-4 py-5 text-left transition-colors hover:bg-ink/[0.04] lg:px-6"
        >
          <Glyph category={item.category} />

          <span className="min-w-0 flex-1">
            <span className="block font-bold leading-snug lg:text-lg">
              {item.q}
            </span>
          </span>

          {/* + rotates into × */}
          <motion.span
            aria-hidden="true"
            animate={{ rotate: open ? 135 : 0 }}
            transition={{ duration: reduced ? 0 : 0.3, ease: EASE }}
            className="grid h-6 w-6 shrink-0 place-items-center text-ink"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </motion.span>
        </button>
      </h3>

      {/* Height-animated rather than unmounted, so the answer text stays
          findable by in-page search even while collapsed. */}
      <motion.div
        id={id}
        role="region"
        aria-labelledby={btnId}
        initial={false}
        animate={{ height: open ? 'auto' : 0, opacity: open ? 1 : 0 }}
        transition={{ duration: reduced ? 0 : 0.35, ease: EASE }}
        className="overflow-hidden"
      >
        {/* The answers are the part people actually read, so they get real
            weight and near-body contrast rather than the site's usual faint
            muted grey. */}
        <p className="px-4 pb-5 pl-[72px] text-[15px]/7 font-medium text-ink/80 lg:px-6 lg:pl-[88px]">
          {item.a}
        </p>
      </motion.div>
    </div>
  )
}

/* ── the section ───────────────────────────────────────────────────── */
export default function Faq() {
  const reduced = usePrefersReducedMotion()
  const [category, setCategory] = useState('All')
  const [open, setOpen] = useState(null)

  const counts = useMemo(() => {
    const c = { All: faq.items.length }
    faq.items.forEach((i) => {
      c[i.category] = (c[i.category] ?? 0) + 1
    })
    return c
  }, [])

  const shown = useMemo(
    () =>
      category === 'All'
        ? faq.items
        : faq.items.filter((i) => i.category === category),
    [category]
  )

  if (!faq.items.length) return null

  return (
    <section id="faq" className="mt-10 lg:mt-24">
      <div className="px-5 lg:px-28">
        {/* ── 1. still have questions ── */}
        <StillHaveQuestions />

        {/* ── 2. filters + list ── */}
        <div className="mt-8 lg:mt-14">
          <div className="flex flex-wrap gap-2">
            {faq.categories.map((c) => {
              const active = c === category
              const n = counts[c] ?? 0
              if (!n) return null
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setCategory(c)
                    setOpen(null) // a stale open row would be confusing
                  }}
                  data-cursor
                  aria-pressed={active}
                  className={`flex items-center gap-2 rounded-full border-2 px-4 py-2 text-xs font-bold uppercase tracking-wider transition-colors ${
                    active
                      ? 'border-ink bg-ink text-page'
                      : 'border-line text-ink hover:bg-ink/[0.06]'
                  }`}
                >
                  {c === 'All' ? 'All questions' : c}
                  <span className={active ? 'text-page/70' : 'text-ink/65'}>
                    {n}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="mt-5 overflow-hidden rounded border-2 border-line bg-card lg:mt-7">
            <AnimatePresence initial={false} mode="popLayout">
              {shown.map((item, i) => (
                <motion.div
                  key={item.q}
                  layout={!reduced}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3, delay: i * 0.03, ease: EASE }}
                >
                  <Row
                    item={item}
                    index={i}
                    open={open === item.q}
                    onToggle={() => setOpen(open === item.q ? null : item.q)}
                    reduced={reduced}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {faq.footnote && (
          <p className="mt-6 flex items-center justify-center gap-2 text-center text-[13px] font-medium text-ink/70">
            {faq.footnote}
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-ink" fill="currentColor" aria-hidden="true">
              <path d="M12 21s-8-4.9-8-10a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 11c0 5.1-8 10-8 10z" />
            </svg>
          </p>
        )}
      </div>
    </section>
  )
}
