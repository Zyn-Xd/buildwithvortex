/* Verification harness — not part of the site. Boots the production build,
 * drives it in headless Chromium, and compares it against the design spec
 * measured off the original site. */
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { setTimeout as sleep } from 'node:timers/promises'
import fs from 'node:fs'

const PORT = 4173
const BASE = `http://localhost:${PORT}`
fs.mkdirSync('shots', { recursive: true })

const server = spawn(
  'npx',
  ['vite', 'preview', '--port', String(PORT), '--strictPort'],
  { stdio: 'ignore' }
)
await sleep(3500)

const problems = []
const browser = await chromium.launch({
  executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome',
  args: ['--no-sandbox'],
})

/* Values measured off sk-illustration-portfolio.netlify.app */
const SPEC = {
  muted: 'rgb(113, 113, 122)', // #71717A
  page: 'rgb(255, 255, 255)',
  ink: 'rgb(0, 0, 0)',
  bandline: 'rgb(212, 212, 216)', // #D4D4D8
  skillCard: { w: 176, h: 176, radius: '4px', border: '2px solid rgb(0, 0, 0)' }, // lg:h-44 w-44
  // The original's nav is p-5 (20px) around its tallest child.
  //  · below lg the Resume button and links are hidden, so the 36px logo
  //    governs → 20 + 36 + 20 = 76px (what I measured at 980px wide)
  //  · at lg and above the Resume button shows: px-4 py-2 around a 24px
  //    line box → 40px, so 20 + 40 + 20 = 80px
  // This harness runs at 1440px, so 80 is the correct desktop figure.
  navHeight: 80,
  heroFont: 'Sora',
  heroSize: '48px', // lg:text-5xl
  sectionSize: '36px', // lg:text-4xl
  outlineStroke: '1px',
}

async function run(label, { width, height, dark, shots }) {
  const ctx = await browser.newContext({
    viewport: { width, height },
    colorScheme: dark ? 'dark' : 'light',
  })
  const page = await ctx.newPage()

  const errors = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`))

  await page.addInitScript((t) => {
    try { localStorage.setItem('ao-theme', t) } catch {}
  }, dark ? 'dark' : 'light')

  await page.goto(BASE, { waitUntil: 'networkidle' })
  await sleep(3600) // preloader + typewriter

  if (label === 'desktop-light') {
    const audit = await page.evaluate(() => {
      const cs = (el, p) => (el ? getComputedStyle(el).getPropertyValue(p) : null)
      const skill = document.querySelector('#skills .grid > div')
      const heroH2 = document.querySelector('#home h2')
      const outlined = document.querySelector('.text-outline')
      const anchors = [...document.querySelectorAll('a')]
      const form = document.querySelector('form:not([hidden])')
      const expCard = document.querySelector('#experience .border')

      return {
        font: cs(document.body, 'font-family'),
        pageBg: cs(document.body, 'background-color'),
        muted: cs(document.querySelector('#home p'), 'color'),
        heroSize: cs(heroH2, 'font-size'),
        sectionSize: cs(document.querySelector('#skills h2'), 'font-size'),
        navH: document.querySelector('nav')?.getBoundingClientRect().height,
        skill: skill && {
          // offsetWidth/Height, not getBoundingClientRect: the cards animate
          // in from scale 0.94, and a rect measured mid-animation reports the
          // transformed size (165px) rather than the real layout box (176px).
          w: skill.offsetWidth,
          h: skill.offsetHeight,
          scaleAtMeasure: getComputedStyle(skill).transform,
          radius: cs(skill, 'border-radius'),
          border: cs(skill, 'border-top-width') + ' ' + cs(skill, 'border-top-color'),
          bg: cs(skill, 'background-color'),
        },
        skillCount: document.querySelectorAll('#skills .grid > div').length,
        outlineStroke: cs(outlined, '-webkit-text-stroke-width'),
        outlineColor: cs(outlined, '-webkit-text-stroke-color'),
        bandBg: cs(document.querySelector('#projects'), 'background-color'),
        expBorder: cs(expCard, 'border-top-color'),
        h1Count: document.querySelectorAll('h1').length,
        deadLinks: anchors
          .map((a) => a.getAttribute('href'))
          .filter((h) => !h || h === '#' || h.startsWith('tele:')),
        literalMarkdown: /\*\*/.test(document.body.innerText),
        form: form && {
          method: form.method,
          netlify: form.hasAttribute('data-netlify'),
          named: [...form.querySelectorAll('input,textarea')].every((e) => e.name),
        },
        projectRows: document.querySelectorAll('#projects .flex.justify-between').length,
        sections: [...document.querySelectorAll('[id]')]
          .map((e) => e.id)
          .filter((i) => ['home','skills','experience','about','projects','contact'].includes(i)),
      }
    })

    console.log('\n── MEASURED vs ORIGINAL ──')
    const chk = (name, got, want) => {
      const ok = String(got) === String(want)
      console.log(`${ok ? '✓' : '✗'} ${name.padEnd(18)} ${String(got).padEnd(26)} ${ok ? '' : 'expected ' + want}`)
      if (!ok) problems.push(`${name}: got ${got}, expected ${want}`)
    }
    chk('font', audit.font.split(',')[0].replace(/"/g,''), SPEC.heroFont)
    chk('page bg', audit.pageBg, SPEC.page)
    chk('muted grey', audit.muted, SPEC.muted)
    chk('hero font-size', audit.heroSize, SPEC.heroSize)
    chk('section font-size', audit.sectionSize, SPEC.sectionSize)
    chk('nav height', Math.round(audit.navH), SPEC.navHeight)
    chk('skill card w', audit.skill.w, SPEC.skillCard.w)
    chk('skill card h', audit.skill.h, SPEC.skillCard.h)
    chk('skill radius', audit.skill.radius, SPEC.skillCard.radius)
    chk('skill border', audit.skill.border, '2px ' + SPEC.ink)
    chk('skill count', audit.skillCount, 10)
    chk('outline stroke', audit.outlineStroke, SPEC.outlineStroke)
    chk('outline colour', audit.outlineColor, SPEC.ink)
    chk('black band bg', audit.bandBg, SPEC.ink)
    chk('band border', audit.expBorder, SPEC.bandline)
    chk('project rows', audit.projectRows, 2)

    console.log('\n── FIXES ──')
    const fix = (name, ok, detail) => {
      console.log(`${ok ? '✓' : '✗'} ${name.padEnd(24)} ${detail}`)
      if (!ok) problems.push(name)
    }
    fix('no dead links', audit.deadLinks.length === 0, JSON.stringify(audit.deadLinks))
    fix('no literal markdown', !audit.literalMarkdown, '')
    fix('form posts to Netlify', audit.form?.netlify && audit.form.method === 'post', JSON.stringify(audit.form))
    fix('form fields named', !!audit.form?.named, '')
    fix('exactly one h1', audit.h1Count === 1, 'count=' + audit.h1Count)
    fix('all sections present', audit.sections.length === 6, audit.sections.join(','))
  }

  const H = await page.evaluate(() => document.documentElement.scrollHeight)
  for (const [name, frac] of shots) {
    await page.evaluate((y) => window.scrollTo(0, y), Math.round(H * frac))
    await sleep(1300)
    await page.screenshot({ path: `shots/${label}-${name}.png` })
  }

  const overflow = await page.evaluate(() => {
    window.scrollTo(9999, 0)
    const x = window.scrollX
    window.scrollTo(0, 0)
    return x
  })
  if (overflow > 0) problems.push(`${label}: scrolls sideways by ${overflow}px`)

  const real = errors.filter((e) => !/ERR_TUNNEL|fonts\.g/.test(e))
  if (real.length) problems.push(`${label} console: ${real.slice(0, 4).join(' | ')}`)
  console.log(`\n${label}: ${real.length} real console errors, sideways-scroll=${overflow}px`)

  await ctx.close()
}

const deskShots = [
  ['1-hero', 0],
  ['2-skills', 0.16],
  ['3-experience', 0.33],
  ['4-about', 0.5],
  ['5-projects', 0.68],
  ['6-contact', 0.93],
]

await run('desktop-light', { width: 1440, height: 900, dark: false, shots: deskShots })
await run('desktop-dark', { width: 1440, height: 900, dark: true, shots: deskShots })
await run('mobile-light', {
  width: 390, height: 844, dark: false,
  shots: [['1-hero', 0], ['2-skills', 0.2], ['3-projects', 0.7], ['4-contact', 0.95]],
})

await browser.close()
server.kill()

console.log('\n── PROBLEMS ──')
console.log(problems.length ? problems.join('\n') : 'none')
process.exit(0)
