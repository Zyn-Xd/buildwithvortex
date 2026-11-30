/* ══════════════════════════════════════════════════════════════════════
 * SHARED UI PRIMITIVES
 *
 *   <Reveal>       fades + slides content in as it enters the viewport
 *   <SplitText>    reveals a heading word-by-word from behind a mask
 *   <RichText>     renders *asterisks* from content.js as bold
 *   <Typewriter>   types a string out, character by character
 *   <SectionTitle> the "My **Skills**" heading used by every section
 * ══════════════════════════════════════════════════════════════════════ */

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { motionSettings } from '../data/content'
import { usePrefersReducedMotion, viewport } from '../lib/motion'

const EASE = [0.22, 1, 0.36, 1]

export function Reveal({
  children,
  delay = 0,
  direction = 'up',
  className = '',
  as = 'div',
  amount,
}) {
  const reduced = usePrefersReducedMotion()
  const d = amount ?? motionSettings.revealDistance
  const Tag = motion[as] || motion.div

  const from = {
    up: { y: d, x: 0 },
    down: { y: -d, x: 0 },
    left: { x: d, y: 0 },
    right: { x: -d, y: 0 },
  }[direction]

  return (
    <Tag
      className={className}
      initial={reduced ? { opacity: 0 } : { opacity: 0, ...from }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={viewport('-10% 0px -10% 0px')}
      transition={{
        duration: 0.75 * motionSettings.speed,
        delay: delay * motionSettings.speed,
        ease: EASE,
      }}
    >
      {children}
    </Tag>
  )
}

export function SplitText({ text, className = '', delay = 0, stagger = 0.055 }) {
  const reduced = usePrefersReducedMotion()
  if (reduced) return <span className={className}>{text}</span>

  const words = String(text).split(' ')
  return (
    <motion.span
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={viewport()}
      transition={{ staggerChildren: stagger, delayChildren: delay }}
      aria-label={text}
    >
      {words.map((w, i) => (
        <span className="split-mask" key={i} aria-hidden="true">
          <motion.span
            className="inline-block"
            variants={{
              hidden: { y: '110%', opacity: 0 },
              visible: { y: '0%', opacity: 1 },
            }}
            transition={{ duration: 0.8 * motionSettings.speed, ease: EASE }}
          >
            {w}
            {i < words.length - 1 ? ' ' : ''}
          </motion.span>
        </span>
      ))}
    </motion.span>
  )
}

/* Renders *asterisk wrapped* phrases as bold.
 * The original printed the asterisks literally because nothing parsed them. */
export function RichText({ text, className = '' }) {
  const parts = String(text).split(/(\*{1,2}[^*]+\*{1,2})/g)
  return (
    <p className={className}>
      {parts.map((part, i) => {
        const m = part.match(/^\*{1,2}([^*]+)\*{1,2}$/)
        return m ? (
          <strong className="font-bold text-ink" key={i}>
            {m[1]}
          </strong>
        ) : (
          <span key={i}>{part}</span>
        )
      })}
    </p>
  )
}

/* Types a string out one character at a time, then leaves a blinking
 * caret — the effect the original site used on its first line. */
export function Typewriter({ text, className = '', startDelay = 400 }) {
  const reduced = usePrefersReducedMotion()
  const enabled = motionSettings.typewriter && !reduced
  const [shown, setShown] = useState(enabled ? '' : text)

  useEffect(() => {
    if (!enabled) {
      setShown(text)
      return
    }
    let i = 0
    let timer
    const start = setTimeout(() => {
      timer = setInterval(() => {
        i += 1
        setShown(text.slice(0, i))
        if (i >= text.length) clearInterval(timer)
      }, motionSettings.typeSpeed)
    }, startDelay)
    return () => {
      clearTimeout(start)
      clearInterval(timer)
    }
  }, [text, enabled, startDelay])

  return (
    <span className={`${className} ${enabled ? 'caret' : ''}`} aria-label={text}>
      {shown}
    </span>
  )
}

/* The section heading: light weight word + extrabold word, centred.
 * Matches the original's `text-2xl lg:text-4xl text-center`. */
export function SectionTitle({ light, bold, onDark = false, id }) {
  return (
    <h2
      id={id}
      className={`text-2xl lg:text-4xl text-center ${onDark ? 'text-onink' : ''}`}
    >
      <SplitText text={light.trim()} />{' '}
      <span className="font-extrabold">
        <SplitText text={bold} delay={0.08} />
      </span>
    </h2>
  )
}
