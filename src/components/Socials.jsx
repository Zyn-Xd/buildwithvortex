/* ══════════════════════════════════════════════════════════════════════
 * SOCIAL BUTTONS
 *
 * The original markup exactly:
 *   bg-white p-2 lg:p-3 rounded border-2 border-black, icon w-4 h-4 lg:w-5 lg:h-5
 *
 * One change: links still set to '#' in content.js are skipped rather
 * than rendered dead — all four were dead on the live site.
 * ══════════════════════════════════════════════════════════════════════ */

import { motion } from 'framer-motion'
import { socials } from '../data/content'
import { socialIcons } from '../data/icons'
import { viewport } from '../lib/motion'

/* `baseDelay` lets a caller hold the cascade until its own copy has
   finished arriving — the hero uses it so the buttons land last. */
export default function Socials({
  className = '',
  gapClass = 'gap-x-5',
  baseDelay = 0,
}) {
  if (!socials.length) return null

  const style =
    'bg-page p-2 lg:p-3 rounded border-2 border-ink text-ink transition-colors hover:bg-ink hover:text-page'

  return (
    <div className={`flex items-center ${gapClass} ${className}`}>
      {socials.map((s, i) => {
        const Icon = socialIcons[s.id]
        const ready = s.url && s.url !== '#'
        const isMail = ready && s.url.startsWith('mailto:')

        const enter = {
          initial: { opacity: 0, y: 14 },
          whileInView: { opacity: 1, y: 0 },
          viewport: viewport('0px'),
          transition: {
            duration: 0.45,
            delay: baseDelay + i * 0.07,
            ease: [0.22, 1, 0.36, 1],
          },
          whileHover: { y: -4 },
        }
        const icon = Icon ? <Icon className="w-4 h-4 lg:w-5 lg:h-5" /> : null

        // A URL still set to '#' renders as a non-interactive placeholder
        // rather than a link that goes nowhere — the button stays visible so
        // the layout matches the original, but it isn't a dead link. Set a
        // real URL in content.js and it becomes a proper anchor.
        return ready ? (
          <motion.a
            key={s.id}
            href={s.url}
            target={isMail ? undefined : '_blank'}
            rel={isMail ? undefined : 'noopener noreferrer'}
            aria-label={s.label}
            title={s.label}
            data-cursor
            className={style}
            {...enter}
          >
            {icon}
          </motion.a>
        ) : (
          <motion.span
            key={s.id}
            role="presentation"
            title={`${s.label}: add the URL in src/data/content.js`}
            className={`${style} opacity-60`}
            {...enter}
          >
            {icon}
          </motion.span>
        )
      })}
    </div>
  )
}
