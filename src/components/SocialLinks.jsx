/* ══════════════════════════════════════════════════════════════════════
 * SOCIAL LINKS
 *
 * Reads `socials` from content.js. Anything still set to '#' is skipped
 * rather than rendered as a dead link — so you can fill them in one at a
 * time and the page never ships something that goes nowhere.
 * ══════════════════════════════════════════════════════════════════════ */

import { FiGithub, FiLinkedin, FiTwitter, FiMail, FiLink } from 'react-icons/fi'
import { socials } from '../data/content'

const ICONS = {
  github: FiGithub,
  linkedin: FiLinkedin,
  twitter: FiTwitter,
  email: FiMail,
}

export default function SocialLinks({ className = '' }) {
  const live = socials.filter((s) => s.url && s.url !== '#')
  if (!live.length) return null

  return (
    <ul className={`socials ${className}`}>
      {live.map((s) => {
        const Icon = ICONS[s.id] || FiLink
        const isMail = s.url.startsWith('mailto:')
        return (
          <li key={s.id}>
            <a
              className="icon-btn"
              href={s.url}
              target={isMail ? undefined : '_blank'}
              rel={isMail ? undefined : 'noopener noreferrer'}
              aria-label={s.label}
              title={s.label}
              data-cursor="link"
            >
              <Icon />
            </a>
          </li>
        )
      })}
    </ul>
  )
}
