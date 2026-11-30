/* ══════════════════════════════════════════════════════════════════════
 * THEME
 *
 * Toggles a `dark` class on <html>, which flips the colour variables in
 * index.css.
 *
 * LIGHT IS THE DEFAULT. A first-time visitor always gets light, whatever
 * their OS is set to. Dark is used only after they press the toggle, and
 * that choice is remembered. The initial value is applied by the inline
 * script in index.html so the page never flashes the wrong colours before
 * React boots; this provider just reads what that script decided.
 * ══════════════════════════════════════════════════════════════════════ */

import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'

// Must stay identical to the key in index.html's anti-flash script.
const KEY = 'ao-theme'
const BAR = { light: '#ffffff', dark: '#0a0a0a' }
const Ctx = createContext(null)

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() =>
    typeof document !== 'undefined' &&
    document.documentElement.classList.contains('dark')
      ? 'dark'
      : 'light'
  )

  // Skip the cross-fade on first paint; it is only for visitor-driven changes.
  const first = useRef(true)

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', BAR[theme])

    if (first.current) {
      first.current = false
      return
    }
    root.classList.add('theme-switching')
    const t = setTimeout(() => root.classList.remove('theme-switching'), 450)
    return () => clearTimeout(t)
  }, [theme])

  // Persist only an explicit choice, so "never chose" stays distinguishable.
  const toggle = useCallback(() => {
    setTheme((t) => {
      const next = t === 'dark' ? 'light' : 'dark'
      try {
        localStorage.setItem(KEY, next)
      } catch {
        /* private mode — the theme still works, it just won't persist */
      }
      return next
    })
  }, [])

  return <Ctx.Provider value={{ theme, toggle }}>{children}</Ctx.Provider>
}

export function useTheme() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useTheme must be used inside <ThemeProvider>')
  return c
}
