/* ══════════════════════════════════════════════════════════════════════
 * HERO
 *
 * Layout, from lg up, is the original two-column row:
 *   div.mt-20 > div.flex.justify-between.items-center.px-5.lg:px-28
 *               .lg:flex-row.flex-col-reverse
 *     ├─ div.lg:w-[45%]   text, flush left
 *     └─ div.lg:w-[55%]   illustration, right
 *
 * BELOW lg the row stacks and the whole thing RE-COMPOSES rather than just
 * reflowing. The stacked version of a two-column layout is the usual trap:
 * the text keeps the alignment it had when something sat to its right, so
 * on a phone the headline hugged the left gutter with ~190px of dead page
 * beside it and the cat floated above, and the two read as two unrelated
 * things rather than one composition. So on phones:
 *
 *   · the text column centres — headline, byline, intro, buttons, socials,
 *     all on one axis with the illustration above them
 *   · the headline sizes off the VIEWPORT (clamp on vw) instead of holding
 *     a fixed 6xl, so it fills the width it is given at any phone size
 *   · the per-line indent is dropped — it is a flush-left mannerism and it
 *     just makes a centred stack look misaligned
 *   · the illustration is capped small, because at full width it ate the
 *     entire first screen and pushed the headline below the fold
 *
 * Everything above is undone at lg, where the original layout is intact.
 *
 * THE HEADLINE — hand-lettered
 * Three beats in a marker face, each on its own slight tilt, with drawn
 * flourishes around them: a swash swept under every line, a bulb over the
 * first, speed lines and a paper plane on the last.
 *
 * The flourishes are SVG in `currentColor`, not images. That is the whole
 * reason they work here — a raster of black lettering would be stranded on
 * a white ground in dark mode and would go soft on a retina screen, while
 * these invert with the theme and stay sharp at any size. They also get to
 * animate: each swash is SWEPT ON left to right after its line lands, so
 * the headline reads as being lettered rather than as having been.
 *
 * No terminal caret on the last line any more — a blinking cursor next to
 * brush lettering and a paper plane was two different idioms arguing.
 *
 * The lines come from `hero.headline` in content.js, so the number of them
 * is not baked in here; the flourishes attach by index, first and last.
 * ══════════════════════════════════════════════════════════════════════ */

import { motion, useScroll, useTransform } from 'framer-motion'
import { hero } from '../data/content'
import { SplitText } from './ui'
import { usePrefersReducedMotion, scrollToSection } from '../lib/motion'
import Socials from './Socials'

const EASE = [0.22, 1, 0.36, 1]

/* ── The drawn marks ──────────────────────────────────────────────────
 * Every one is a filled shape in `currentColor` on a stretchable viewBox.
 * The swash uses `preserveAspectRatio="none"` so one shape serves lines of
 * different widths without redrawing it per line.
 * ─────────────────────────────────────────────────────────────────── */

/* A tapered brush stroke — thick in the middle, dry at both ends. Swept on
   with scaleX from the left rather than faded in, because a brush stroke
   has a direction and fading loses it. */
function Swash({ delay = 0, reduced, className = '' }) {
  return (
    <motion.svg
      viewBox="0 0 300 14"
      preserveAspectRatio="none"
      aria-hidden="true"
      fill="currentColor"
      className={`absolute h-[0.16em] w-full ${className}`}
      initial={reduced ? { opacity: 0 } : { scaleX: 0, opacity: 1 }}
      animate={{ scaleX: 1, opacity: 1 }}
      style={{ originX: 0 }}
      transition={{ duration: 0.55, delay, ease: EASE }}
    >
      <path d="M1 9.4C46 4.1 122 1.4 190 2.2c38 .4 79 2 109 4.6-30 .3-71 .1-109 .6-68 .9-144 3-189 2Z" />
      <path d="M14 13.6c40-2.6 104-4 160-3.4-56 1.9-120 3-160 3.4Z" opacity="0.55" />
    </motion.svg>
  )
}

/* The idea, over the first line. Pops rather than fades — it switches on. */
function Bulb({ delay = 0, reduced, className = '' }) {
  return (
    <motion.svg
      viewBox="0 0 40 46"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`absolute ${className}`}
      initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.3, rotate: -25 }}
      animate={{ opacity: 1, scale: 1, rotate: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.34, 1.56, 0.64, 1] }}
    >
      {/* glass, then the screw base */}
      <path d="M20 12a11 11 0 0 1 6.9 19.6c-1.2.9-1.9 2-2 3.4h-9.8c-.1-1.4-.8-2.5-2-3.4A11 11 0 0 1 20 12Z" />
      <path d="M15.4 39.2h9.2M17 43h6" />
      {/* rays */}
      <path d="M20 5V1M6.6 9.4 4 6.8M33.4 9.4 36 6.8M4 21H.6M39.4 21H36" />
    </motion.svg>
  )
}

/* Short radiating ticks — the marks a letterer adds to make a word shout. */
function Ticks({ delay = 0, reduced, className = '' }) {
  return (
    <motion.svg
      viewBox="0 0 24 30"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      className={`absolute ${className}`}
      initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.5 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, delay, ease: EASE }}
    >
      <path d="M22 3 14 8M22 15h-9M21 27l-8-5" />
    </motion.svg>
  )
}

/* Motion lines, trailing the last line as if it has just been thrown. */
function SpeedLines({ delay = 0, reduced, className = '' }) {
  return (
    <motion.svg
      viewBox="0 0 40 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      className={`absolute ${className}`}
      initial={reduced ? { opacity: 0 } : { opacity: 0, x: 14 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay, ease: EASE }}
    >
      <path d="M2 5h22M8 12h20M0 19h16" />
    </motion.svg>
  )
}

/* The plane. Flies in from behind the word and settles — the payoff, in
   place of the caret that used to sit here. */
function Plane({ delay = 0, reduced, className = '' }) {
  return (
    <motion.svg
      viewBox="0 0 34 26"
      aria-hidden="true"
      className={`absolute ${className}`}
      initial={
        reduced ? { opacity: 0 } : { opacity: 0, x: -26, y: 10, rotate: -18 }
      }
      animate={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
      transition={{ duration: 0.7, delay, ease: EASE }}
    >
      {/* outline, so it reads as folded paper rather than a solid blob */}
      <path
        d="M1 11.5 33 1 22 25l-6.5-8.5L1 11.5Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M15.5 16.5 33 1"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </motion.svg>
  )
}

/* The site's one button shape, borrowed from the nav's Resume button: a
   solid panel offset behind a bordered face, the two sliding together on
   hover. `primary` starts already filled, so the pair reads as one loud
   and one quiet without inventing a second button style.

   These scroll to a section on THIS page rather than linking out, which
   is why they cannot rot — an id that no longer exists is a no-op, not a
   404. */
function Cta({ label, id, primary, delay, reduced }) {
  return (
    <motion.button
      type="button"
      data-cursor
      onClick={() => scrollToSection(id)}
      className="group relative inline-block px-6 py-3 text-sm font-bold"
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: EASE }}
      whileHover={reduced ? {} : { y: -2 }}
    >
      <span
        className={`absolute inset-0 h-full w-full translate-x-1 translate-y-1 transform border-2 border-ink transition duration-200 ease-out group-hover:translate-x-0 group-hover:translate-y-0 ${
          primary ? 'bg-page' : 'bg-ink'
        }`}
      />
      <span
        className={`absolute inset-0 h-full w-full border-2 border-ink ${
          primary ? 'bg-ink' : 'bg-page group-hover:bg-ink'
        }`}
      />
      <span
        className={`relative flex items-center justify-center ${
          primary ? 'text-page' : 'text-ink group-hover:text-page'
        }`}
      >
        {label}
      </span>
    </motion.button>
  )
}

export default function Hero() {
  const reduced = usePrefersReducedMotion()
  const { scrollYProgress } = useScroll()
  // Gentle parallax on the illustration — the layout itself is unchanged.
  const artY = useTransform(scrollYProgress, [0, 0.2], [0, reduced ? 0 : 48])

  const rise = (delay) => ({
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] },
  })

  return (
    <div className="mt-20" id="home">
      {/* The original page had no <h1> at all — fourteen <h2>s and nothing
          above them. This gives screen readers and search engines a proper
          document title without changing a single visible pixel. */}
      <h1 className="sr-only">
        {hero.name}, {hero.role}
      </h1>

      <div
        className={`flex justify-between py-4 lg:py-10 items-center px-5 lg:px-28 lg:flex-row ${
          hero.imageFirstOnMobile ? 'flex-col-reverse' : 'flex-col'
        }`}
      >
        {/* ── Text ── */}
        <div className="w-full text-center lg:w-[45%] lg:text-left">
          {/* Each line gets its own small tilt and indent. Hand lettering
              is never perfectly stacked or perfectly flush, and copying
              that irregularity is most of what makes it read as drawn —
              a dead-straight left edge would give the game away.

              `pb-[0.18em]` on each line leaves the swash somewhere to sit
              without it colliding with the descenders above it. */}
          {/* Sized against the MEASURED line width, not by eye: a brush
              face carries far less ink per point than a grotesque, so at
              the 6rem that suited Bricolage this read as a caption. The
              widest line lands around 410px of the 529px column here,
              which leaves the plane somewhere to fly. */}
          <div className="mt-3 flex flex-col items-center gap-1 font-display text-[clamp(3.4rem,20.5vw,5rem)] leading-[1] text-nowrap sm:text-[6rem] lg:mt-10 lg:items-start lg:gap-2 lg:text-[8.5rem]">
            {hero.headline.map((line, i) => {
              const first = i === 0
              const last = i === hero.headline.length - 1
              // -1.4deg, +0.7deg, -1.4deg … alternating, never square
              const tilt = i % 2 === 0 ? -1.4 : 0.7
              const arrive = 0.15 + i * 0.26

              return (
                <h2
                  key={line}
                  className={`relative w-fit pb-[0.18em] ${
                    i % 2 === 0 ? '' : 'lg:ml-[0.22em]'
                  }`}
                  style={{ transform: `rotate(${tilt}deg)` }}
                >
                  <SplitText text={line} delay={arrive} />

                  {/* Swept under the words once they have landed. */}
                  <Swash
                    reduced={reduced}
                    delay={arrive + 0.45}
                    className="bottom-0 left-0 text-ink"
                  />

                  {/* The marks that sit OUTSIDE the words used to be
                      hidden below lg: the stack was flush left against a
                      1.25rem gutter, so anything offset half an em to the
                      LEFT fell off the screen. Centring the stack on
                      phones puts ~50px of clear page on both sides of the
                      widest line, which is more than the 0.55em the speed
                      lines reach, so they all render at every width now. */}
                  {first && (
                    <>
                      <Bulb
                        reduced={reduced}
                        delay={arrive + 0.6}
                        className="-top-[0.4em] right-[-0.04em] h-[0.46em] w-[0.4em]"
                      />
                      <Ticks
                        reduced={reduced}
                        delay={arrive + 0.7}
                        className="left-[-0.3em] top-[0.34em] h-[0.28em] w-[0.22em] -scale-x-100"
                      />
                    </>
                  )}

                  {last && (
                    <>
                      <SpeedLines
                        reduced={reduced}
                        delay={arrive + 0.55}
                        className="left-[-0.55em] top-[0.38em] h-[0.26em] w-[0.44em]"
                      />
                      <Plane
                        reduced={reduced}
                        delay={arrive + 0.7}
                        className="right-[-0.5em] top-[0.1em] h-[0.3em] w-[0.4em]"
                      />
                    </>
                  )}
                </h2>
              )
            })}
          </div>

          {/* The signature under the statement. Small, spaced and quiet on
              purpose — the headline is doing the shouting. */}
          <motion.p
            className="mt-6 flex items-center justify-center gap-3 text-[11px] font-bold uppercase tracking-[0.22em] lg:justify-start lg:text-xs"
            {...rise(1.35)}
          >
            <span>{hero.name}</span>
            <span aria-hidden="true" className="h-3 w-px bg-line/40" />
            <span className="text-muted">{hero.role}</span>
          </motion.p>

          <motion.p
            className="text-muted text-sm lg:text-base mt-5 mx-auto max-w-[42ch] lg:mx-0 lg:max-w-none"
            {...rise(1.55)}
          >
            {hero.intro}
          </motion.p>

          {/* The opening screen had no action on it at all — a visitor
              read the pitch and then had to go hunting in the nav. These
              are the two things anyone actually arrives wanting. Full
              width and stacked on the narrowest phones so neither button
              ends up a thumb-sized target, side by side from 380px up. */}
          {hero.ctas?.length > 0 && (
            <div className="mt-8 flex flex-col items-stretch gap-3 min-[380px]:flex-row min-[380px]:items-center min-[380px]:justify-center lg:mt-10 lg:justify-start">
              {hero.ctas.map((cta, i) => (
                <Cta
                  key={cta.id}
                  {...cta}
                  primary={i === 0}
                  reduced={reduced}
                  delay={1.75 + i * 0.1}
                />
              ))}
            </div>
          )}

          <div className="mt-8 lg:mt-12">
            <Socials
              baseDelay={2.05}
              className="justify-center lg:justify-start"
            />
          </div>
        </div>

        {/* ── Illustration ── */}
        <motion.div
          className="mx-auto w-[62%] max-w-[250px] lg:mx-0 lg:w-[55%] lg:max-w-none"
          style={{ y: artY, transformPerspective: 1000 }}
          /* The cat swings in from the outside edge and settles, instead
             of fading on the spot — it arrives at the desk rather than
             materialising at it. */
          initial={
            reduced
              ? { opacity: 0 }
              : { opacity: 0, x: 70, scale: 0.9, rotate: 4 }
          }
          animate={{ opacity: 1, x: 0, scale: 1, rotate: 0 }}
          transition={{ duration: 1.1, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Levels the cat with the headline.

              This is a TRANSFORM, not a margin, and that distinction is
              the whole reason it works. The row is `items-center` and the
              text column is the taller of the two, so the cat centres
              against the whole column — headline, byline, intro and
              socials — which parks it well below the words. A negative
              margin fixed that but also shortened the row, which
              re-centred the cat and ate back half the correction; every
              adjustment fought itself. A transform moves the art without
              touching layout, so the row height stays put and the offset
              lands exactly where it is set.

              Measured, not guessed: 85px apart to start, 65px of lift got
              it to 42px, and 107px lands it level. Re-measure if the
              headline size, the intro copy or the socials row changes —
              any of those moves the column's centre and this with it. */}
          <div className="lg:-translate-y-[107px]">
          <motion.img
            src={hero.image}
            /* WebP at two widths. The PNG was 619KB and the single heaviest
               thing on the page by a wide margin — on a throttled phone it
               was most of the 4s to first paint. The 640 covers phones, the
               1254 covers desktop and high-DPR; `sizes` tells the browser
               which to fetch BEFORE layout, so it never pulls both.
               `src` stays the PNG as the fallback for anything without
               WebP support. */
            srcSet={`${hero.imageSmall} 640w, ${hero.imageLarge} 1254w`}
            /* Under-declared on phones, though far less so since the art
               was capped at 62%/250px there: the true figure is now around
               55vw on a 390px screen. At DPR 3 even that asks for ~640px,
               which is exactly the small file, so declaring 50vw keeps the
               111KB WebP rather than the 353KB one — indistinguishable on a
               phone, and the 242KB saved lands on the connection least able
               to afford it. Desktop still gets the full one. */
            sizes="(min-width: 1024px) 55vw, 50vw"
            alt=""
            aria-hidden="true"
            /* Intrinsic size of the artwork. These exist to reserve the
               right aspect ratio before the image decodes — leaving the
               previous illustration's 4:3 here would shift the hero on load. */
            width={1254}
            height={1254}
            fetchPriority="high"
            /* hero-cat.png is black linework on a transparent ground, so
               it needs no background correction: the page shows through in
               light mode, and `invert` flips the strokes to white in dark
               mode while leaving the alpha channel alone. */
            className="h-full w-full dark:invert"
            animate={reduced ? {} : { y: [0, -12, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          />
          </div>
        </motion.div>
      </div>
    </div>
  )
}
