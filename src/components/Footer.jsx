/* ══════════════════════════════════════════════════════════════════════
 * FOOTER
 *
 * The original exactly:
 *   div.bg-black.px-5.lg:px-28.py-3.lg:py-6.flex.items-center
 *      .justify-between.mt-16
 *     ├─ img.invert.h-5.lg:h-9
 *     └─ div.text-white.lg:font-semibold.lg:text-sm.font-normal
 *          .text-[10px].text-right.lg:space-y-3  →  two <p>
 * ══════════════════════════════════════════════════════════════════════ */

import { brand, footer } from '../data/content'
import { scrollToSection } from '../lib/motion'

export default function Footer() {
  return (
    <footer className="bg-band px-5 lg:px-28 py-3 lg:py-6 flex items-center justify-between mt-16">
      <img
        src={brand.logo}
        alt={brand.logoAlt}
        onClick={() => scrollToSection('home')}
        data-cursor
        width={906}
        height={204}
        className="dark:invert h-5 lg:h-9 w-auto cursor-pointer"
      />
      <div className="text-onink lg:font-semibold lg:text-sm font-normal text-[10px] text-right lg:space-y-3">
        <p>{footer.line1}</p>
        <p>{footer.line2}</p>
      </div>
    </footer>
  )
}
