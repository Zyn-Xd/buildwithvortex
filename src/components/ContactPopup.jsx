/* ══════════════════════════════════════════════════════════════════════
 * CONTACT POPUP
 *
 * The "Contact Me" form, shown as a dialog when the site first opens on
 * the main page. It waits for the preloader to finish, then fades in over
 * the hero. An × in the corner dismisses it, as do Escape and a click on
 * the backdrop.
 *
 * Two details worth knowing before changing anything here:
 *
 *   • Z-INDEX. The stack is: nav 50, back-to-top 55, custom cursor 60,
 *     preloader 70. This sits at 58 — above the page chrome but BELOW the
 *     cursor on purpose. `body.has-cursor` sets `cursor: none`, so a panel
 *     above z-60 would hide the custom dot and leave the visitor with no
 *     pointer at all inside the dialog.
 *
 *   • SCROLL LOCK. Lenis drives the page, so `overflow: hidden` alone does
 *     not stop it — the mobile menu in Nav.jsx solves this the same way,
 *     with lenis.stop()/start(). The overflow toggle is the fallback for
 *     when smooth scroll is off (reduced motion, or disabled in content.js).
 *
 * It reopens on every visit, which is what was asked for. To show it only
 * once per browser session instead, see SESSION_KEY below.
 * ══════════════════════════════════════════════════════════════════════ */

import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { PiHandWavingBold } from 'react-icons/pi'
import { contact, headings, motionSettings } from '../data/content'
import { usePrefersReducedMotion } from '../lib/motion'
import ContactForm from './ContactForm'
import Socials from './Socials'

const EASE = [0.22, 1, 0.36, 1]

/* ── word-by-word rise ─────────────────────────────────────────────────
 * The same masked reveal as <SplitText> in ui.jsx, but driven by `animate`
 * rather than `whileInView`. The dialog is already on screen when it
 * mounts, so a scroll trigger has nothing to wait for — and this way the
 * welcome line can be sequenced against the panel's own entrance.
 * ─────────────────────────────────────────────────────────────────────── */
function RisingWords({ text, className = '', delay = 0, stagger = 0.055, reduced }) {
  if (reduced) return <span className={className}>{text}</span>

  const words = String(text).split(' ')
  return (
    <motion.span
      className={className}
      aria-label={text}
      initial="hidden"
      animate="visible"
      transition={{ staggerChildren: stagger, delayChildren: delay }}
    >
      {words.map((w, i) => (
        <span className="split-mask" key={i} aria-hidden="true">
          <motion.span
            className="inline-block"
            variants={{
              hidden: { y: '110%', opacity: 0 },
              visible: { y: '0%', opacity: 1 },
            }}
            transition={{ duration: 0.55, ease: EASE }}
          >
            {w}
            {i < words.length - 1 ? ' ' : ''}
          </motion.span>
        </span>
      ))}
    </motion.span>
  )
}

/* Beat after the preloader before it appears, so the two do not cross.
   Tunable in content.js, because the right value depends on how long the
   hero's own entrance takes and that is a design decision, not a constant
   this file should own. */
const DELAY_MS = motionSettings.popupDelayMs ?? 3400

/* Once-per-session instead of every visit: uncomment the two marked lines
   below and this key. Left off because the brief asked for every load. */
// const SESSION_KEY = 'contact-popup-seen'

export default function ContactPopup({ ready = true }) {
  const reduced = usePrefersReducedMotion()
  const [open, setOpen] = useState(false)
  const closeRef = useRef(null)
  const openerRef = useRef(null) // element focused before the dialog opened

  /* ── open, once the preloader is out of the way ── */
  useEffect(() => {
    if (!ready) return
    // if (sessionStorage.getItem(SESSION_KEY)) return
    const t = setTimeout(() => setOpen(true), reduced ? 0 : DELAY_MS)
    return () => clearTimeout(t)
  }, [ready, reduced])

  /* ── freeze the page, trap focus, listen for Escape ── */
  useEffect(() => {
    if (!open) return

    openerRef.current = document.activeElement
    // sessionStorage.setItem(SESSION_KEY, '1')

    const lenis = window.__lenis
    lenis?.stop()
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    // Focus the × rather than the first field: it makes the way out
    // obvious, and does not hijack the keyboard into a text input.
    const focusTimer = setTimeout(() => closeRef.current?.focus(), 60)

    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        return
      }
      if (e.key !== 'Tab') return

      // Keep Tab inside the dialog while it is up.
      const panel = closeRef.current?.closest('[role="dialog"]')
      if (!panel) return
      const focusable = panel.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(focusTimer)
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      window.__lenis?.start()
      openerRef.current?.focus?.()
    }
  }, [open])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="contact-popup"
          className="fixed inset-0 z-[58] flex items-center justify-center p-4 sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.3, ease: EASE }}
        >
          {/* Backdrop — click to dismiss. Deliberately NOT bg-ink/60: `ink`
              inverts to near-white in dark mode, which washes the page out
              rather than dimming it. A scrim wants to be dark in both. */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-popup-title"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 28, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: reduced ? 0 : 0.42, ease: EASE }}
            /* bg-card, not bg-page: identical white in light mode, but a
               step lighter than the page in dark, so the panel lifts off
               the dimmed background instead of merging into it.

               The panel is height-capped and the CONTENT scrolls inside it,
               rather than the whole panel scrolling in the overlay. On a
               short screen the second way carries the × off the top of the
               window, leaving no visible way out. */
            className="relative flex max-h-[calc(100dvh-2rem)] w-full max-w-lg flex-col rounded-2xl border-2 border-line bg-card shadow-2xl"
          >
            {/* bg-card so scrolling copy passes behind it, not through it */}
            <button
              ref={closeRef}
              type="button"
              onClick={() => setOpen(false)}
              data-cursor
              aria-label="Close"
              className="absolute right-4 top-4 z-10 grid h-9 w-9 place-items-center rounded-full border-2 border-line bg-card text-ink transition-colors hover:bg-ink hover:text-page"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>

            <div className="overflow-y-auto overscroll-contain p-6 sm:p-8">
              {/* ── welcome ── */}
              <motion.p
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: reduced ? 0 : 0.4,
                  delay: reduced ? 0 : 0.15,
                  ease: EASE,
                }}
                className="flex w-fit items-center gap-2 rounded-full border-2 border-line px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-ink/70"
              >
                {contact.popup.eyebrow}
                {/* A real glyph rather than the 👋 emoji: the emoji renders
                    in its own yellow, which is the only colour on an
                    otherwise strictly black-and-white panel, and its shape
                    is at the mercy of the visitor's OS font. This inherits
                    currentColor and looks the same everywhere. Origin sits
                    at the wrist so it pivots like a hand, not a windmill. */}
                <motion.span
                  aria-hidden="true"
                  className="inline-block origin-[60%_85%]"
                  animate={reduced ? {} : { rotate: [0, 18, -10, 16, 0] }}
                  transition={{
                    duration: 1.3,
                    delay: 0.6,
                    ease: 'easeInOut',
                    repeat: 2,
                    repeatDelay: 1.4,
                  }}
                >
                  <PiHandWavingBold className="h-[18px] w-[18px]" />
                </motion.span>
              </motion.p>

              {/* Same "light word + extrabold word" build as SectionTitle. */}
              <h2
                id="contact-popup-title"
                className="mt-3 pr-12 text-2xl leading-tight sm:text-3xl"
              >
                <RisingWords
                  text={headings.contact.light.trim()}
                  delay={0.25}
                  reduced={reduced}
                />{' '}
                <span className="font-extrabold">
                  <RisingWords
                    text={headings.contact.bold}
                    delay={0.35}
                    reduced={reduced}
                  />
                </span>
              </h2>

              <motion.p
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: reduced ? 0 : 0.5,
                  delay: reduced ? 0 : 0.5,
                  ease: EASE,
                }}
                className="mt-2 text-[15px]/7 font-medium text-ink/75"
              >
                {contact.popup.welcome}
              </motion.p>

              <ContactForm
                className="mt-6"
                submitFullWidth
                onSent={() => setTimeout(() => setOpen(false), 1600)}
              />

              {/* ── follow me ── */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: reduced ? 0 : 0.4, delay: reduced ? 0 : 0.65 }}
                className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3 border-t-2 border-line pt-5"
              >
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/70">
                  {contact.popup.followLabel}
                </p>
                {/* baseDelay holds the cascade until the copy above has landed */}
                <Socials gapClass="gap-x-3" baseDelay={0.75} />
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
