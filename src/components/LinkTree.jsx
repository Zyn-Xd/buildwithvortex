/* ══════════════════════════════════════════════════════════════════════
 * LINK TREE — "find me everywhere", drawn as an actual tree.
 *
 * Based on vortexlinktree.netlify.app. Instead of a flat grid of tiles,
 * the links hang off a trunk that GROWS as you scroll through the
 * section: a line draws down the left, and each branch's dot lights up
 * the moment the trunk reaches it. A profile card (cat avatar, tagline,
 * Portfolio / Email buttons) sticks beside it on laptops.
 *
 * Data lives in `linktree` in content.js. A branch with a `social` id
 * borrows its URL from `socials`; one still set to '#' drops out.
 * Reduced motion: the trunk is simply fully drawn.
 * ══════════════════════════════════════════════════════════════════════ */

import { useRef } from 'react'
import { motion, useScroll, useSpring, useTransform } from 'framer-motion'
import { linktree, socials } from '../data/content'
import { socialIcons } from '../data/icons'
import { usePrefersReducedMotion, viewport } from '../lib/motion'

const EASE = [0.22, 1, 0.36, 1]
const isApp = (url) => /^(mailto:|tel:)/.test(url)
const linkProps = (url) =>
  isApp(url) ? {} : { target: '_blank', rel: 'noopener noreferrer' }

const resolve = (item) => ({
  ...item,
  url: item.url ?? socials.find((s) => s.id === item.social)?.url,
})
const live = (item) => item.url && item.url !== '#'

function Arrow({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  )
}

/* One branch: a dot on the trunk, a connector, and the link card. The dot
   fills once the trunk's progress passes this branch's threshold. */
function Branch({ item, index, total, progress, reduced }) {
  const Icon = socialIcons[item.icon]
  const at = (index + 0.4) / total
  const fill = useTransform(progress, [at - 0.04, at], [0, 1])

  return (
    <li className="relative pl-12 sm:pl-16">
      {/* node */}
      <span aria-hidden="true"
        className="absolute left-0 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full border-2 border-ink bg-page">
        <motion.span className="h-3 w-3 rounded-full bg-ink"
          style={reduced ? undefined : { scale: fill, opacity: fill }} />
      </span>
      {/* connector */}
      <motion.span aria-hidden="true"
        className="absolute left-7 top-1/2 h-0.5 w-5 origin-left bg-ink sm:w-9"
        style={reduced ? undefined : { scaleX: fill }} />

      <motion.a
        href={item.url}
        data-cursor
        {...linkProps(item.url)}
        initial={reduced ? { opacity: 0 } : { opacity: 0, x: 28 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={viewport()}
        transition={{ duration: 0.55, delay: 0.05, ease: EASE }}
        whileHover={reduced ? {} : { x: 6 }}
        className="group flex items-center gap-4 border-2 border-ink bg-page px-4 py-3.5 text-ink transition-[color,background-color,box-shadow] duration-200 hover:bg-ink hover:text-page hover:shadow-[6px_6px_0_0_rgb(var(--c-ink)/0.35)] sm:px-5 sm:py-4"
      >
        {Icon && <Icon className="h-6 w-6 shrink-0 transition-transform duration-200 group-hover:scale-110 sm:h-7 sm:w-7" />}
        <span className="min-w-0 flex-1">
          <span className="block text-base font-extrabold leading-tight sm:text-lg">{item.name}</span>
          <span className="block truncate text-xs opacity-60 sm:text-sm">{item.handle}</span>
        </span>
        <Arrow className="h-5 w-5 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        <span className="sr-only">{linktree.goesTo} {item.name}</span>
      </motion.a>
    </li>
  )
}

function Profile({ reduced }) {
  const buttons = linktree.primary.map(resolve).filter(live)
  const sayHi = linktree.sayHi

  return (
    <motion.div
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={viewport()}
      transition={{ duration: 0.7, ease: EASE }}
      className="border-2 border-ink bg-page p-6 text-center text-ink shadow-[8px_8px_0_0_rgb(var(--c-ink))] sm:p-8 lg:sticky lg:top-28"
    >
      <div className="relative mx-auto h-28 w-28 sm:h-32 sm:w-32">
        <span aria-hidden="true" className="absolute inset-0 rounded-full border-2 border-dashed border-ink motion-safe:animate-[spin_24s_linear_infinite]" />
        <img src="/assets/hero-cat-640.webp" alt={`${linktree.name} cat logo`}
          width={128} height={128} draggable={false}
          className="absolute inset-2 h-[calc(100%-16px)] w-[calc(100%-16px)] rounded-full border-2 border-ink bg-band object-cover" />
      </div>

      <p className="mt-5 text-2xl font-extrabold tracking-tight sm:text-3xl">{linktree.name}<span className="text-muted">.</span></p>
      <h3 className="mt-2 text-sm font-bold sm:text-base">{linktree.tagline}</h3>
      <p className="mx-auto mt-1 max-w-xs text-sm/6 text-muted">{linktree.sub}</p>

      <div className="mt-6 grid gap-3">
        {buttons.map((b, i) => {
          const Icon = socialIcons[b.icon]
          return (
            <a key={b.label} href={b.url} data-cursor {...linkProps(b.url)}
              className={`flex items-center justify-center gap-2.5 rounded-full border-2 border-ink px-5 py-3 text-sm font-bold transition-colors ${
                i === 0 ? 'bg-ink text-page hover:bg-page hover:text-ink' : 'bg-page text-ink hover:bg-ink hover:text-page'
              }`}>
              {Icon && <Icon className="h-4 w-4" />}
              {b.label}
            </a>
          )
        })}
      </div>

      {sayHi && (
        <a href={sayHi.url} data-cursor {...linkProps(sayHi.url)}
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold underline decoration-2 underline-offset-4 hover:no-underline">
          {sayHi.label} <Arrow className="h-4 w-4" />
        </a>
      )}

      <div className="mt-6 border-t-2 border-dashed border-ink/25 pt-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-muted">{linktree.caption.eyebrow}</p>
        <p className="mt-1 text-sm font-extrabold">{linktree.caption.title}</p>
      </div>
    </motion.div>
  )
}

export default function LinkTree() {
  const reduced = usePrefersReducedMotion()
  const treeRef = useRef(null)

  const { scrollYProgress } = useScroll({
    target: treeRef,
    offset: ['start 75%', 'end 55%'],
  })
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.6 })

  const branches = linktree.branches.map(resolve).filter(live)
  if (!branches.length) return null

  return (
    <div className="my-8 px-5 lg:my-16 lg:px-12 xl:px-20 2xl:px-28" id="channels">
      <div className="mx-auto grid max-w-6xl items-start gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
        <Profile reduced={reduced} />

        <div ref={treeRef} className="relative">
          {/* trunk: faint rail, then the drawn line over it */}
          <span aria-hidden="true" className="absolute bottom-6 left-[13px] top-6 w-0.5 bg-ink/15" />
          <motion.span aria-hidden="true"
            className="absolute bottom-6 left-[13px] top-6 w-0.5 origin-top bg-ink"
            style={reduced ? undefined : { scaleY: progress }} />

          <ul className="relative space-y-4 sm:space-y-5">
            {branches.map((item, i) => (
              <Branch key={item.name} item={item} index={i} total={branches.length}
                progress={progress} reduced={reduced} />
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
