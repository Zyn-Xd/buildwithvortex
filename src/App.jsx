/* ══════════════════════════════════════════════════════════════════════
 * APP
 *
 * Section order matches the original site. To reorder, move the lines in
 * the returned markup. To remove a section, delete its line (and its
 * entry in `navLinks` in content.js so the menu stays in sync).
 * ══════════════════════════════════════════════════════════════════════ */

import { useCallback, useState } from 'react'
import { motionSettings } from './data/content'
import { useSmoothScroll, usePrefersReducedMotion } from './lib/motion'
import { ThemeProvider } from './lib/useTheme'

import Preloader from './components/Preloader'
import Cursor from './components/Cursor'
import { ScrollProgress, BackToTop } from './components/ScrollUI'
import Nav from './components/Nav'
import Hero from './components/Hero'
import Skills from './components/Skills'
import Journey from './components/Journey'
import About from './components/About'
import Process from './components/Process'
import WhyMe from './components/WhyMe'
import Projects from './components/Projects'
import Pricing from './components/Pricing'
import Faq from './components/Faq'
import ReadyToBuild from './components/ReadyToBuild'
import LinkTree from './components/LinkTree'
import Contact from './components/Contact'
import ContactPopup from './components/ContactPopup'
import Footer from './components/Footer'

import './index.css'

export default function App() {
  const reduced = usePrefersReducedMotion()
  const [loading, setLoading] = useState(motionSettings.preloader && !reduced)

  /* The hero has a staged entrance — the lines rise, the swashes sweep in
     under them, the bulb pops, the plane flies. All of it used to run
     BEHIND the preloader, because the page mounts underneath the overlay
     and the animation starts on mount. By the time the curtain lifted the
     whole sequence had already finished, so a visitor was shown the
     finished still of an animation they never saw.

     `revealed` flips the moment the curtain STARTS lifting, and it keys
     the hero, so the entrance restarts from the top right then and plays
     into the opening screen. Same markup either way, so nothing shifts. */
  const [revealed, setRevealed] = useState(!motionSettings.preloader || reduced)

  /* Stable identities. These are the preloader's only props, and it
     runs a timed intro off them — handing it a fresh pair on every
     render is how that timeline used to restart itself. */
  const onReveal = useCallback(() => setRevealed(true), [])
  const onDone = useCallback(() => setLoading(false), [])

  // Weighted scrolling, held off until the preloader has gone
  useSmoothScroll(motionSettings.smoothScroll && !reduced && !loading)

  return (
    <ThemeProvider>
      {loading && (
        <Preloader onReveal={onReveal} onDone={onDone} />
      )}

      <a
        href="#home"
        className="sr-only focus:not-sr-only focus:absolute focus:z-[80] focus:top-4 focus:left-4 focus:bg-ink focus:text-page focus:px-4 focus:py-2 focus:rounded"
      >
        Skip to content
      </a>

      {/* Greets every visitor once the preloader clears */}
      <ContactPopup ready={!loading} />

      <div className="font-sora scroll-smooth overflow-x-hidden">
        <Cursor />
        <ScrollProgress />
        <BackToTop />
        <Nav />
        <main>
          <Hero key={revealed ? 'revealed' : 'held'} />
          <Skills />
          <Journey />
          <About />
          <Process />
          <WhyMe />
          <Projects />
          <Pricing />
          <Faq />
          <ReadyToBuild />
          <LinkTree />
          <Contact />
        </main>
        <Footer />
      </div>
    </ThemeProvider>
  )
}
