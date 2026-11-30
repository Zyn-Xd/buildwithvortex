/* ══════════════════════════════════════════════════════════════════════
 * HERO ARTWORK
 *
 * A generated line-art composition — orbit rings, an arc stack and a
 * drifting grid — drawn in `currentColor` so it recolours itself when the
 * theme changes. It draws itself in on load and tilts gently toward the
 * pointer.
 *
 * WANT YOUR OWN ILLUSTRATION INSTEAD?
 * Drop an SVG or PNG into `public/` and replace the whole <svg> below with:
 *     <img src="./your-art.svg" alt="" className="hero-art__img" />
 * Everything else (the parallax, the tilt) keeps working.
 * ══════════════════════════════════════════════════════════════════════ */

import { useRef } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { usePrefersReducedMotion, useIsTouch } from '../lib/motion'

export default function HeroArt() {
  const ref = useRef(null)
  const reduced = usePrefersReducedMotion()
  const isTouch = useIsTouch()

  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [8, -8]), {
    stiffness: 140,
    damping: 20,
  })
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-12, 12]), {
    stiffness: 140,
    damping: 20,
  })

  const onMove = (e) => {
    if (reduced || isTouch) return
    const r = ref.current.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5)
    my.set((e.clientY - r.top) / r.height - 0.5)
  }
  const onLeave = () => {
    mx.set(0)
    my.set(0)
  }

  const draw = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: (i) => ({
      pathLength: 1,
      opacity: 1,
      transition: {
        pathLength: { delay: i * 0.12, duration: 1.5, ease: [0.22, 1, 0.36, 1] },
        opacity: { delay: i * 0.12, duration: 0.3 },
      },
    }),
  }

  return (
    <motion.div
      ref={ref}
      className="hero-art"
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{ rotateX: reduced ? 0 : rx, rotateY: reduced ? 0 : ry }}
      aria-hidden="true"
    >
      <motion.svg
        viewBox="0 0 420 420"
        fill="none"
        initial="hidden"
        animate="visible"
        className="hero-art__svg"
      >
        {/* Outer orbit — rotates slowly forever */}
        <motion.g
          animate={reduced ? {} : { rotate: 360 }}
          transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
          style={{ originX: '210px', originY: '210px' }}
        >
          <motion.ellipse
            cx="210"
            cy="210"
            rx="196"
            ry="196"
            stroke="currentColor"
            strokeOpacity="0.18"
            strokeWidth="1"
            strokeDasharray="4 8"
            variants={draw}
            custom={0}
          />
          <motion.circle
            cx="210"
            cy="14"
            r="5"
            fill="var(--accent)"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 1.2, type: 'spring', stiffness: 300 }}
          />
        </motion.g>

        {/* Middle orbit — counter-rotates */}
        <motion.g
          animate={reduced ? {} : { rotate: -360 }}
          transition={{ duration: 42, repeat: Infinity, ease: 'linear' }}
          style={{ originX: '210px', originY: '210px' }}
        >
          <motion.ellipse
            cx="210"
            cy="210"
            rx="152"
            ry="152"
            stroke="currentColor"
            strokeOpacity="0.28"
            strokeWidth="1.2"
            variants={draw}
            custom={1}
          />
          <motion.circle
            cx="362"
            cy="210"
            r="7"
            stroke="currentColor"
            strokeWidth="1.5"
            fill="var(--bg)"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 1.4, type: 'spring', stiffness: 300 }}
          />
        </motion.g>

        {/* Stacked arcs — the visual centrepiece */}
        {[112, 88, 64, 40].map((r, i) => (
          <motion.path
            key={r}
            d={`M ${210 - r} 210 A ${r} ${r} 0 0 1 ${210 + r} 210`}
            stroke="currentColor"
            strokeWidth={i === 0 ? 2.5 : 1.6}
            strokeOpacity={1 - i * 0.18}
            strokeLinecap="round"
            variants={draw}
            custom={2 + i * 0.4}
          />
        ))}

        {/* Accent arc underneath, mirrored */}
        <motion.path
          d="M 98 210 A 112 112 0 0 0 322 210"
          stroke="var(--accent)"
          strokeWidth="3"
          strokeLinecap="round"
          variants={draw}
          custom={4}
        />

        {/* Baseline */}
        <motion.line
          x1="40"
          y1="210"
          x2="380"
          y2="210"
          stroke="currentColor"
          strokeOpacity="0.35"
          strokeWidth="1"
          variants={draw}
          custom={4.6}
        />

        {/* Pulsing core */}
        <motion.circle
          cx="210"
          cy="210"
          r="14"
          fill="var(--accent)"
          initial={{ scale: 0 }}
          animate={{ scale: reduced ? 1 : [1, 1.16, 1] }}
          transition={
            reduced
              ? { delay: 1.6 }
              : { delay: 1.6, duration: 3, repeat: Infinity, ease: 'easeInOut' }
          }
        />
      </motion.svg>

      {/* Soft glow behind the composition */}
      <div className="hero-art__glow" />
    </motion.div>
  )
}
