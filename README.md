# AO Portfolio — exact rebuild

A faithful rebuild of `sk-illustration-portfolio.netlify.app`. The design is
reproduced from measurements taken off the live site — same typeface, same
colours, same layout, same copy — with three things added on top:

1. **Light and dark mode**, with a toggle in the nav.
2. **Real animation** — typewriter, scroll reveals, parallax, magnetic buttons,
   weighted scrolling, an optional preloader.
3. **One editable file** — all content lives in `src/data/content.js`.

Light mode is intended to be pixel-identical to the original.

---

## Run it

Needs [Node.js](https://nodejs.org) 18+.

```bash
npm install
npm run dev      # local server, usually http://localhost:5173
npm run build    # production build into dist/
npm run preview  # check the built version
```

A prebuilt `dist/` is included, so you can deploy immediately without
installing anything. Rebuild after making changes.

---

## Editing

**Open `src/data/content.js`.** Everything a visitor reads is in there, each
block commented. Change a string, save, done — you never need to open a
component. Anything marked `⚠️ REPLACE` still needs your real information.

| To change… | Go to |
| --- | --- |
| Hero name, role, intro | `content.js` → `hero` |
| Social links, Resume PDF | `content.js` → `socials`, `resume` |
| Skills grid | `content.js` → `skills` |
| Experience entries | `content.js` → `experience` |
| About paragraphs | `content.js` → `about` |
| Projects | `content.js` → `projects` |
| Email, phone, form labels | `content.js` → `contact` |
| Menu items | `content.js` → `navLinks` |
| Animation intensity | `content.js` → `motionSettings` |
| Colours (both themes) | `src/index.css` → `:root` and `.dark` |
| Page title, social preview | `index.html` |
| Section order | `src/App.jsx` |

### Colours

`src/index.css` holds two blocks — `:root` (light) and `.dark`. Both define the
same variable names, so no component knows which theme is active.

**Light is the default** for every first-time visitor, regardless of their OS
setting. Dark is used only after the visitor presses the toggle in the nav, and
that choice is remembered (`localStorage` key `ao-theme`). The logic lives in
the anti-flash script in `index.html` and in `src/lib/useTheme.jsx`.

Light mode is fully light: the full-width sections (Journey, Projects, Ready to
Build, footer) are soft grey with dark text. Dark mode keeps them charcoal.

```
            light      dark
--c-page    #FFFFFF    #0A0A0A   page background
--c-ink     #000000    #F4F4F5   text and 2px borders
--c-muted   #71717A    #A1A1AA   every grey paragraph
--c-band    #F4F4F5    #141414   the full-width sections
--c-onink   #000000    #F4F4F5   headings / icons inside those sections
```

Tailwind exposes these as `bg-page`, `text-ink`, `text-muted`, `bg-band` and so
on, wired up in `tailwind.config.js`.

### Animation

At the bottom of `content.js`:

```js
export const motionSettings = {
  preloader: true,       // counting intro screen (not on the original)
  typewriter: true,      // hero line 1 types itself (as on the original)
  typeSpeed: 55,         // ms per character
  smoothScroll: true,    // weighted, eased scrolling
  scrollLerp: 0.09,      // lower = tighter, higher = floatier
  customCursor: true,    // the blend-mode dot (as on the original)
  magneticButtons: true, // buttons lean toward the pointer
  revealDistance: 40,    // scroll-reveal travel, px
  speed: 1,              // 0.7 snappier, 1.4 slower
}
```

Visitors with "reduce motion" enabled in their OS get a calm version
automatically, whatever these say.

---

## Assets

`public/assets/` holds the artwork. These four were copied from your live site
and verified byte-for-byte identical to the originals:

- `hero-vector.svg`
- `about-me.svg`
- `google.svg`
- `youtube.svg`

Two are **stand-ins**, because they were too large to transfer intact:

- **`logo.png`** — your `logo.svg` is 262 KB (it wraps a 1920×1920 bitmap).
  This is a 906×204 transparent PNG rendered from it. It looks identical at
  display size, but if you want the true vector, copy your original
  `logo.svg` into `public/assets/` and change `brand.logo` in `content.js`
  to `'./assets/logo.svg'`.
- **`project1.png`** — a downscaled capture of the original. Worth replacing
  regardless: see the note below.

To swap any image, drop the file into `public/assets/` and point `content.js`
at it. No code changes needed.

---

## Deploying

**Netlify, drag and drop** — run `npm run build`, drag the `dist` folder to
[app.netlify.com/drop](https://app.netlify.com/drop).

**Netlify, from Git** — push and connect the repo; `netlify.toml` already sets
the build command and publish directory.

Vercel, Cloudflare Pages and GitHub Pages work the same way: build command
`npm run build`, output directory `dist`.

### Contact form

Posts to **Netlify Forms** — no server, no API key. After deploying,
submissions appear under **Site → Forms**, where you can turn on email
notifications.

Two pieces make that work, so don't delete either: the hidden
`<form name="contact">` in `index.html` (Netlify scans the built HTML before
React runs) and the matching field names in `src/components/Contact.jsx`.

Not on Netlify? Swap the `fetch('/')` call in `Contact.jsx` for a
[Formspree](https://formspree.io) or [Web3Forms](https://web3forms.com)
endpoint.

---

## What was fixed

The design is unchanged. These are bugs that were live on the original:

| Original | Now |
| --- | --- |
| All 11 links were `href="#"` — every social icon and the Resume button | Real URLs from `content.js`. A URL still set to `'#'` renders the button as a **visible but non-interactive placeholder**, so the layout matches the original without shipping a link to nowhere. Add a URL and it becomes a real link. |
| Phone used `tele:` — not a real scheme, wouldn't dial | Correct `tel:` |
| Form had no `action`, `method="get"`, no field names — the button did nothing | Real POST to Netlify Forms, named fields, honeypot, success and error states |
| Contact details were `Youremail@gmail.com` / `1234567890` | Still placeholders, now flagged in `content.js` — **replace before publishing** |
| `**React.js & Node.js**` rendered with asterisks visible | Parsed and rendered bold |
| Google description repeated **four times** verbatim | Appears once |
| Both projects shared one stock image | Per-project `image` field |
| No `<h1>` anywhere — 14 `<h2>`s | Kept the original's visual hierarchy; added a screen-reader `<h1>` and a skip link |
| No visible keyboard focus | Focus rings throughout, `aria-label`s, reduced-motion support |

One layout issue I reproduced faithfully rather than "fixing", because you
asked for the exact design — but left as a one-line switch:

- On phones the original stacked the **illustration above your name**, so the
  first thing a visitor sees is artwork rather than who you are. Set
  `hero.imageFirstOnMobile` to `false` in `content.js` to put your name first
  on small screens. Desktop is unaffected either way.

Two content issues I did **not** silently change, because they're your call —
both are flagged in `content.js`:

- The **Google / YouTube roles**. If they aren't real, they're the single most
  damaging thing on the page.
- The **contact placeholders**. The site currently tells visitors to email
  `Youremail@gmail.com`.

---

## Layout

```
public/assets/        illustrations, logo, project images
src/
├─ data/
│  ├─ content.js      ← edit this one
│  └─ icons.jsx       skill + social icon map
├─ lib/
│  ├─ motion.js       Lenis + GSAP wiring, magnetic hook
│  └─ useTheme.jsx    light/dark state and persistence
├─ components/        one file per section
├─ index.css          theme colours, fonts, base styles
└─ App.jsx            page assembly — reorder sections here
```

Two scripts in the root drive the built site in a headless browser. Neither is
part of the site — delete them if you'd rather keep things tidy.

```bash
node verify.mjs     # measures the build against the original's design spec
node interact.mjs   # clicks through the theme toggle, menu, form, keyboard nav
```

`verify.mjs` asserts 16 measurements (typeface, colours, type sizes, card
dimensions, borders, nav height) plus the bug fixes. `interact.mjs` runs 16
interaction checks. Both pass on the shipped build.

---

## Performance

- **406 KB / 133 KB gzipped.** GSAP was removed — it was pulling in 3.9 MB to
  do three small jobs, and its `ScrollTrigger` was never used at all, since
  every scroll animation here runs on Framer Motion's own viewport tracking.
  Lenis is driven by a plain `requestAnimationFrame` loop instead, and the
  magnetic-button effect by a small lerp that stops running when idle. That cut
  44 KB gzipped off the bundle (25%).
- **No layout shift.** Every image declares `width`/`height` so the browser
  reserves space before it loads. The hero illustration is marked
  `fetchPriority="high"`; the about, experience and project images are lazy.
- **Favicons** are cut from the AO monogram at 16/32/48/180/256px. Pointing a
  906×204 wordmark at a square favicon slot, as the site did before, leaves
  browsers squashing it.

---

## Built with

React 19 · Vite 8 · Tailwind CSS 3 · Lenis · Framer Motion · react-icons · Sora
