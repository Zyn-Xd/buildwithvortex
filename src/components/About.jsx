/* ══════════════════════════════════════════════════════════════════════
 * ABOUT
 *
 * The original layout exactly:
 *   div.px-5.lg:px-28.flex.justify-between.flex-col.lg:flex-row
 *     ├─ div.lg:w-1/2   illustration
 *     └─ div.lg:w-1/2   heading + three paragraphs
 *
 * Fixed: the paragraphs contained **markdown** that rendered literally
 * on the live site. RichText parses it now.
 * ══════════════════════════════════════════════════════════════════════ */

import { about, headings } from '../data/content'
import { Reveal, RichText, SplitText } from './ui'

export default function About() {
  return (
    <div
      className="px-5 lg:px-28 flex justify-between flex-col lg:flex-row"
      id="about"
    >
      <Reveal className="lg:w-1/2" direction="right">
        <img
          src={about.image}
          alt=""
          aria-hidden="true"
          width={530}
          height={572}
          loading="lazy"
          className="dark:invert"
        />
      </Reveal>

      <div className="lg:w-1/2">
        <h2 className="lg:text-4xl text-2xl mt-4 lg:mt-0">
          <SplitText text={headings.about.light.trim()} />{' '}
          <span className="font-extrabold">
            <SplitText text={headings.about.bold} delay={0.08} />
          </span>
        </h2>

        {about.paragraphs.map((p, i) => (
          <Reveal key={i} delay={0.08 * i}>
            <RichText
              text={p}
              className={`text-muted text-sm/6 lg:text-base ${
                i === 0 ? 'mt-5 lg:mt-10' : 'mt-3 lg:mt-5'
              }`}
            />
          </Reveal>
        ))}
      </div>
    </div>
  )
}
