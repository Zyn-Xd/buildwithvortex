/* ══════════════════════════════════════════════════════════════════════
 * THEME TOGGLE
 *
 * The one element the original didn't have. Styled to sit inside its
 * design language: square, 2px black border, same rounding as the social
 * buttons — so it reads as part of the original set rather than bolted on.
 * ══════════════════════════════════════════════════════════════════════ */

import { motion, AnimatePresence } from 'framer-motion'
import { useTheme } from '../lib/useTheme'

function Sun(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  )
}

function Moon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  )
}

export default function ThemeToggle() {
  const { theme, toggle } = useTheme()
  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      aria-pressed={isDark}
      data-cursor
      /* h-9 w-9 = 36px, exactly the logo's height, so this addition doesn't
         make the nav bar taller than the original's 76px. */
      className="bg-page h-9 w-9 shrink-0 rounded border-2 border-ink text-ink grid place-items-center transition-colors hover:bg-ink hover:text-page"
    >
      <span className="relative block w-4 h-4">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={theme}
            className="absolute inset-0 grid place-items-center"
            initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
            animate={{ rotate: 0, opacity: 1, scale: 1 }}
            exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {isDark ? (
              <Moon className="w-full h-full" />
            ) : (
              <Sun className="w-full h-full" />
            )}
          </motion.span>
        </AnimatePresence>
      </span>
    </button>
  )
}
