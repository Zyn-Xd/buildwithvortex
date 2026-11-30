/* ══════════════════════════════════════════════════════════════════════
 * REVEAL PRIMITIVES
 *
 * Small reusable wrappers so every section animates consistently.
 *
 *   <Reveal>          fades + slides content up as it enters the viewport
 *   <SplitText>       reveals a headline word-by-word from behind a mask
 *   <Counter>         counts a number up when it scrolls into view
 *   <RichText>        renders *asterisks* from content.js as highlights
 * ══════════════════════════════════════════════════════════════════════ */

import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useMotionValue, useSpring } from 'framer-motion'
import { motionSettings } from '../../data/content'
import { usePrefersReducedMotion, viewport } from '../../lib/motion'

const EASE = [0.22, 1, 0.36, 1]

/* ─────────────────────────────────────────────────────────────────────
 * Reveal — the workhorse. Wrap anything.
 *   delay      seconds to wait before starting
 *   y          how far it travels (defaults to the value in content.js)
 *   direction  'up' | 'down' | 'left' | 'right'
 * ─────────────────────────────────────────────────────────────────── */
export function Reveal({
  children,
  delay = 0,
  y,
  direction = 'up',
  className = '',
  once = true,
  as: Tag = 'div',
}) {
  const reduced = usePrefersReducedMotion()
  const distance = y ?? motionSettings.revealDistance
  const MotionTag = motion[Tag] || motion.div

  const offset = {
    up: { y: distance, x: 0 },
    down: { y: -distance, x: 0 },
    left: { x: distance, y: 0 },
    right: { x: -distance, y: 0 },
  }[direction]

  return (
    <MotionTag
      className={className}
      initial={reduced ? { opacity: 0 } : { opacity: 0, ...offset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once, margin: '-12% 0px -12% 0px' }}
      transition={{
        duration: 0.8 * motionSettings.speed,
        delay: delay * motionSettings.speed,
        ease: EASE,
      }}
    >
      {children}
    </MotionTag>
  )
}

/* ─────────────────────────────────────────────────────────────────────
 * SplitText — headline words rise from behind a clipping mask.
 * Pass `chars` to animate individual letters instead (best for short text).
 * ─────────────────────────────────────────────────────────────────── */
export function SplitText({
  text,
  className = '',
  delay = 0,
  stagger = 0.05,
  chars = false,
  as: Tag = 'span',
  once = true,
}) {
  const reduced = usePrefersReducedMotion()
  const pieces = chars ? Array.from(text) : String(text).split(' ')
  const MotionTag = motion[Tag] || motion.span

  if (reduced) {
    return <Tag className={className}>{text}</Tag>
  }

  return (
    <MotionTag
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, margin: '-10% 0px' }}
      transition={{ staggerChildren: stagger, delayChildren: delay }}
      aria-label={text}
    >
      {pieces.map((piece, i) => (
        <span className="split__mask" key={`${piece}-${i}`} aria-hidden="true">
          <motion.span
            className="split__inner"
            variants={{
              hidden: { y: '110%', opacity: 0, rotate: 4 },
              visible: { y: '0%', opacity: 1, rotate: 0 },
            }}
            transition={{ duration: 0.9 * motionSettings.speed, ease: EASE }}
          >
            {piece === ' ' ? ' ' : piece}
            {!chars && i < pieces.length - 1 ? ' ' : ''}
          </motion.span>
        </span>
      ))}
    </MotionTag>
  )
}

/* ─────────────────────────────────────────────────────────────────────
 * Counter — animates 0 → value once the element is on screen.
 * ─────────────────────────────────────────────────────────────────── */
export function Counter({ value, suffix = '', duration = 1.8 }) {
  const ref = useRef(null)
  const inView = useInView(ref, viewport('-20% 0px'))
  const reduced = usePrefersReducedMotion()
  const [display, setDisplay] = useState(0)

  const mv = useMotionValue(0)
  const spring = useSpring(mv, {
    duration: duration * 1000,
    bounce: 0,
  })

  useEffect(() => {
    if (inView) mv.set(value)
  }, [inView, value, mv])

  useEffect(() => spring.on('change', (v) => setDisplay(Math.round(v))), [spring])

  return (
    <span ref={ref}>
      {reduced ? value : display}
      {suffix}
    </span>
  )
}

/* ─────────────────────────────────────────────────────────────────────
 * RichText — turns *asterisk wrapped* phrases into accent highlights.
 *
 * This is the fix for the original site's bug, where "**React.js &
 * Node.js**" appeared on the page with the asterisks still visible
 * because nothing ever parsed them.
 * ─────────────────────────────────────────────────────────────────── */
export function RichText({ text, className = '' }) {
  // Accepts *single* or **double** asterisks
  const parts = String(text).split(/(\*{1,2}[^*]+\*{1,2})/g)
  return (
    <p className={className}>
      {parts.map((part, i) => {
        const m = part.match(/^\*{1,2}([^*]+)\*{1,2}$/)
        return m ? (
          <span className="hl" key={i}>
            {m[1]}
          </span>
        ) : (
          <span key={i}>{part}</span>
        )
      })}
    </p>
  )
}
