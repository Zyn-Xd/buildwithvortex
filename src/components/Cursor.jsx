/* ══════════════════════════════════════════════════════════════════════
 * CUSTOM CURSOR
 *
 * The original had a 32px white circle using mix-blend-difference, which
 * makes it invert whatever it sits on. Kept exactly, with spring easing
 * added so it trails the pointer instead of snapping, and grows over
 * anything marked data-cursor.
 *
 * Hidden on touch devices and when reduced motion is requested.
 * ══════════════════════════════════════════════════════════════════════ */

import { useEffect, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'
import { motionSettings } from '../data/content'
import { usePrefersReducedMotion, useIsTouch } from '../lib/motion'

export default function Cursor() {
  const isTouch = useIsTouch()
  const reduced = usePrefersReducedMotion()
  const enabled = motionSettings.customCursor && !isTouch && !reduced

  const [visible, setVisible] = useState(false)
  const [big, setBig] = useState(false)

  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const sx = useSpring(x, { stiffness: 500, damping: 34, mass: 0.5 })
  const sy = useSpring(y, { stiffness: 500, damping: 34, mass: 0.5 })

  useEffect(() => {
    if (!enabled) return
    document.body.classList.add('has-cursor')

    const move = (e) => {
      x.set(e.clientX)
      y.set(e.clientY)
      if (!visible) setVisible(true)
    }
    const over = (e) => setBig(!!e.target.closest('[data-cursor]'))
    const leave = () => setVisible(false)

    window.addEventListener('mousemove', move, { passive: true })
    window.addEventListener('mouseover', over, { passive: true })
    document.addEventListener('mouseleave', leave)
    return () => {
      document.body.classList.remove('has-cursor')
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mouseover', over)
      document.removeEventListener('mouseleave', leave)
    }
  }, [enabled, visible, x, y])

  if (!enabled) return null

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 bg-white rounded-full pointer-events-none mix-blend-difference z-[60] -translate-x-1/2 -translate-y-1/2"
      style={{ x: sx, y: sy }}
      animate={{
        width: big ? 64 : 32,
        height: big ? 64 : 32,
        opacity: visible ? 1 : 0,
      }}
      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
    />
  )
}
