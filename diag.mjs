import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { setTimeout as sleep } from 'node:timers/promises'

const PORT = 4174
const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore' })
await sleep(3500)

const browser = await chromium.launch({
  executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome',
  args: ['--no-sandbox'],
})
const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
await page.goto(`http://localhost:${PORT}`, { waitUntil: 'networkidle' })
await sleep(3200)

const result = await page.evaluate(() => {
  const path = (el) => {
    const bits = []
    let n = el
    while (n && n !== document.body) {
      const c = (n.className?.baseVal ?? n.className ?? '').toString().trim().split(/\s+/)[0]
      bits.unshift(n.tagName.toLowerCase() + (c ? '.' + c : ''))
      n = n.parentElement
    }
    return bits.join(' > ')
  }

  // Walk down from body; report every element that scrolls wider than it shows
  const hits = []
  const walk = (el, depth) => {
    if (depth > 12) return
    for (const child of el.children) {
      if (child.scrollWidth > child.clientWidth + 1 && child.clientWidth > 0) {
        const cs = getComputedStyle(child)
        hits.push({
          path: path(child),
          scrollWidth: child.scrollWidth,
          clientWidth: child.clientWidth,
          overflowX: cs.overflowX,
          depth,
        })
      }
      walk(child, depth + 1)
    }
  }
  walk(document.body, 0)
  return hits.filter((h) => h.overflowX === 'visible').slice(0, 12)
})

console.log(JSON.stringify(result, null, 1))
await browser.close()
server.kill()
process.exit(0)
