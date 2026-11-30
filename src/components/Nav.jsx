/* ══════════════════════════════════════════════════════════════════════
 * NAVIGATION
 *
 * Matches the original: fixed white bar, logo left, four links with an
 * underline that grows from zero on hover, and the offset-shadow Resume
 * button. A shadow appears once the page is scrolled.
 *
 * Fixed here: every link and the Resume button pointed at "#" on the
 * original. The theme toggle is the one addition, styled to match.
 * ══════════════════════════════════════════════════════════════════════ */

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { brand, navLinks, resume } from '../data/content'
import { ExternalLinkIcon } from '../data/icons'
import { scrollToSection } from '../lib/motion'
import ThemeToggle from './ThemeToggle'
import { useHideOnScroll } from './ScrollUI'
import { DUR, EASE } from '../lib/motion-tokens'

/* The neo-brutalist Resume button: a black panel offset by 1px behind a
 * white bordered face, which slide together on hover. Copied from the
 * original markup exactly. */
function ResumeButton({ mobile = false }) {
  const ready = resume.url && resume.url !== '#'
  const inner = (
    <>
      <span className="absolute inset-0 w-full h-full transition duration-200 ease-out transform translate-x-1 translate-y-1 bg-ink group-hover:-translate-x-0 group-hover:-translate-y-0" />
      <span className="absolute inset-0 w-full h-full bg-page border-2 border-ink group-hover:bg-ink" />
      <span className="relative text-ink group-hover:text-page flex items-center gap-x-3">
        {resume.label}
        <ExternalLinkIcon className="w-4 h-4" />
      </span>
    </>
  )
  const cls = mobile
    ? 'relative inline-block px-4 py-2 font-medium group'
    : 'hidden relative lg:inline-block px-4 py-2 font-medium group'

  return ready ? (
    <a
      href={resume.url}
      target="_blank"
      rel="noopener noreferrer"
      className={cls}
      data-cursor
    >
      {inner}
    </a>
  ) : (
    <span
      role="presentation"
      title="Resume: add the URL in src/data/content.js"
      className={`${cls} opacity-70`}
    >
      {inner}
    </span>
  )
}

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  // Tuck the bar away on the way down, bring it back on the way up.
  // Never while the mobile menu is open — hiding the bar you opened the
  // menu from would strand the close button off-screen.
  const hidden = useHideOnScroll() && !open

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Freeze the page behind the mobile menu
  useEffect(() => {
    const lenis = window.__lenis
    if (!lenis) return
    open ? lenis.stop() : lenis.start()
  }, [open])

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const go = (id) => {
    setOpen(false)
    setTimeout(() => scrollToSection(id), open ? 350 : 0)
  }

  return (
    <>
      <motion.nav
        initial={{ y: -80, opacity: 0 }}
        /* Entering the screen → ease-out-quart. The arrival is a one-off
           marketing moment so it runs long; the hide/show that follows is
           functional, so it runs at d3. */
        animate={{ y: hidden ? '-105%' : 0, opacity: 1 }}
        transition={{ duration: DUR.d4, ease: EASE.outQuart }}
        className={`fixed lg:px-28 px-5 top-0 left-0 w-full z-50 bg-page p-5 transition-shadow duration-300 ${
          scrolled ? 'shadow-md' : 'shadow-none'
        }`}
      >
        <div className="container mx-auto flex justify-between items-center">
          <img
            src={brand.logo}
            alt={brand.logoAlt}
            onClick={() => go('home')}
            width={906}
            height={204}
            className="h-9 w-auto cursor-pointer dark:invert"
            data-cursor
          />

          <ul className="hidden lg:flex items-center gap-x-7 font-semibold">
            {navLinks.map((l) => (
              <li className="group" key={l.id}>
                <button onClick={() => go(l.id)} data-cursor>
                  {l.label}
                </button>
                <span className="w-0 transition-all duration-300 group-hover:w-full h-[2px] bg-ink flex" />
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-x-3">
            <ThemeToggle />

            {/* The original's offset-shadow Resume button. While `resume.url`
                is still '#' this renders as a non-interactive placeholder so
                the bar looks right without shipping a link to nowhere — set a
                real URL in content.js and it becomes a working link. */}
            <ResumeButton />

            <button
              className="lg:hidden text-2xl"
              onClick={() => setOpen((o) => !o)}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              data-cursor
            >
              <span className="flex flex-col justify-center gap-[6px] w-6">
                <span
                  className={`h-[2px] w-full bg-ink transition-transform duration-300 ${
                    open ? 'translate-y-[4px] rotate-45' : ''
                  }`}
                />
                <span
                  className={`h-[2px] w-full bg-ink transition-transform duration-300 ${
                    open ? '-translate-y-[4px] -rotate-45' : ''
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </motion.nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-40 bg-page lg:hidden flex items-center"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
          >
            <ul className="w-full px-5 space-y-2">
              {navLinks.map((l, i) => (
                <li key={l.id} className="overflow-hidden">
                  <motion.button
                    className="block w-full text-left text-4xl font-extrabold py-2"
                    initial={{ y: '110%' }}
                    animate={{ y: '0%' }}
                    exit={{ y: '110%' }}
                    transition={{
                      duration: 0.55,
                      ease: [0.22, 1, 0.36, 1],
                      delay: 0.15 + i * 0.06,
                    }}
                    onClick={() => go(l.id)}
                  >
                    {l.label}
                  </motion.button>
                </li>
              ))}
              <li className="pt-6">
                <ResumeButton mobile />
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
