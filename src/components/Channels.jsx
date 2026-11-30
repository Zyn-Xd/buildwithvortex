/* ══════════════════════════════════════════════════════════════════════
 * CHANNELS — "pick a channel"
 *
 * The contact details were scattered: an email link in the footer, four
 * icon buttons in the hero with no labels on them, a phone row buried at
 * the bottom of the contact form. A visitor who wanted to send a message
 * had to hunt for the way to do it.
 *
 * So this is one section that says it plainly: a card per channel, each a
 * LOGO with its name under it. Nothing else — the readable addresses show
 * in full further down, in the contact section's detail rows, and saying
 * them twice on one page made this section heavier than what it does.
 *
 * NOTHING here defines a URL. Every card names a `social` id and the link
 * is looked up in the `socials` list in content.js, so an address lives in
 * exactly one place and the hero, the footer and this section can never
 * disagree about it. A card whose social is missing, or still parked at
 * '#', drops out rather than shipping a dead link — same rule the rest of
 * the site follows.
 * ══════════════════════════════════════════════════════════════════════ */

import { motion } from 'framer-motion'
import { channels, headings, socials } from '../data/content'
import { socialIcons } from '../data/icons'
import { Reveal, SectionTitle } from './ui'
import { viewport, usePrefersReducedMotion } from '../lib/motion'

const EASE = [0.22, 1, 0.36, 1]

/* mailto: and tel: must NOT open a new tab — the browser hands them to a
   mail client or a dialler, and target="_blank" leaves a blank tab behind
   when it does. Everything else is a real page and should not replace the
   portfolio. */
const isApp = (url) => /^(mailto:|tel:)/.test(url)

function Card({ item, url, index, reduced }) {
  const Icon = socialIcons[item.social]
  if (!Icon) return null

  return (
    <motion.a
      href={url}
      data-cursor
      {...(isApp(url) ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={viewport()}
      transition={{ duration: 0.55, delay: index * 0.07, ease: EASE }}
      whileHover={reduced ? {} : { y: -4 }}
      /* The site's 2px slab, not a soft card — it has to sit near the skill
         cards and the nav button without looking imported. Every card is
         drawn the same and every one inverts on hover, the way the skill
         tiles and the social buttons already do; filling one of them black
         at rest made WhatsApp look like the only live channel when all four
         reach the same inbox. The logos are drawn in `currentColor`, so
         inverting the card inverts the mark with it. */
      className="channel-card group flex aspect-[5/4] flex-col items-center justify-center gap-4 border-2 border-ink bg-page text-ink transition-[color,background-color,box-shadow] duration-200 hover:bg-ink hover:text-page hover:shadow-[6px_6px_0_0_rgb(var(--c-ink))] sm:aspect-[4/3]"
    >
      {/* The logo is the whole point of the card, so it is sized like it —
          big enough to read as a brand mark rather than as a UI icon. */}
      <Icon className="h-9 w-9 shrink-0 transition-transform duration-200 group-hover:scale-110 lg:h-11 lg:w-11" />

      <span className="text-sm font-extrabold lg:text-base">{item.name}</span>

      {/* A logo and a one-word name do not say where the link goes, so the
          destination is spelled out for a screen reader only. */}
      <span className="sr-only">
        {channels.goesTo} {item.name}
      </span>
    </motion.a>
  )
}

export default function Channels() {
  const reduced = usePrefersReducedMotion()

  // Resolve each card against the single source of truth, and drop the
  // ones whose address has not been filled in yet.
  const live = channels.items
    .map((item) => ({ item, url: socials.find((s) => s.id === item.social)?.url }))
    .filter(({ url }) => url && url !== '#')

  if (!live.length) return null

  return (
    <div className="my-8 px-5 lg:my-16 lg:px-28" id="channels">
      <SectionTitle
        light={headings.channels.light}
        bold={headings.channels.bold}
      />

      <Reveal delay={0.05}>
        <p className="mx-auto mt-4 max-w-2xl text-center text-sm/6 text-muted lg:mt-6 lg:text-base">
          {channels.blurb}
        </p>
      </Reveal>

      {/* Two up even on the narrowest phone: a logo and one word need far
          less room than the old handle-and-note cards did, and four tiles
          stacked single-file made a scroll out of a glance. */}
      <div className={`mt-8 grid grid-cols-2 gap-4 lg:mt-12 lg:gap-5 ${live.length === 5 ? 'lg:grid-cols-5' : 'lg:grid-cols-4'}`}>
        {live.map(({ item, url }, i) => (
          <Card
            key={item.social}
            item={item}
            url={url}
            index={i}
            reduced={reduced}
          />
        ))}
      </div>
    </div>
  )
}
