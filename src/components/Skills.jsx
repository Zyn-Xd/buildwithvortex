/* ══════════════════════════════════════════════════════════════════════
 * SKILLS
 *
 * The original grid exactly:
 *   grid-cols-2 md:grid-cols-4 lg:grid-cols-5, gap-5, gap-y-6 lg:gap-y-12
 *   cards: h-36 w-36 lg:h-44 lg:w-44, bg-white, border-2 border-black,
 *          rounded, hover:bg-black hover:text-white, gap-5, centred
 *
 * Added: a staggered entrance and a slight lift on hover. The card's
 * own hover styling is untouched.
 * ══════════════════════════════════════════════════════════════════════ */

import { motion } from 'framer-motion'
import { skills, headings } from '../data/content'
import { getIcon } from '../data/icons'
import { viewport } from '../lib/motion'
import { SectionTitle } from './ui'

export default function Skills() {
  return (
    <div className="mt-3 lg:mt-16" id="skills">
      <div className="px-5 lg:px-28">
        <SectionTitle light={headings.skills.light} bold={headings.skills.bold} />

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-5 text-lg font-bold mt-7 lg:mt-16 w-full place-items-center gap-y-6 lg:gap-y-12">
          {skills.map((s, i) => {
            const Icon = getIcon(s.icon)
            return (
              <motion.div
                key={s.name}
                data-cursor
                initial={{ opacity: 0, y: 30, scale: 0.94 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={viewport('-8% 0px')}
                transition={{
                  duration: 0.5,
                  delay: (i % 5) * 0.06 + Math.floor(i / 5) * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{ y: -6 }}
                className="bg-card border-2 hover:bg-ink hover:text-page transition-all cursor-pointer border-line rounded p-3 h-36 w-36 lg:h-44 lg:w-44 flex flex-col items-center justify-center gap-5"
              >
                <Icon className="text-4xl lg:text-5xl" />
                <p>{s.name}</p>
              </motion.div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
