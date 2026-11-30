/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],

  // Dark mode is driven by a `dark` class on <html>, set by the theme toggle.
  darkMode: 'class',

  theme: {
    extend: {
      fontFamily: {
        // The original site's typeface. Body copy and UI.
        sora: ['Sora', 'ui-sans-serif', 'system-ui', 'sans-serif'],

        // The hand-lettered display face — the hero headline and the
        // preloader title card. Single weight; `font-bold` does nothing to
        // it, so size and the drawn flourishes carry the emphasis instead.
        //
        // To try a different one: swap the first name here AND the
        // matching `family=` in index.html. Both have to move together, or
        // the page silently falls through to Sora with no error.
        //   'Kaushan Script'    — more slanted, semi-connected brush
        //   'Permanent Marker'  — heavier, but CAPS ONLY: no lower case
        //   'Pacifico'          — rounder and more retro
        display: [
          'Caveat Brush',
          'Sora',
          'ui-sans-serif',
          'system-ui',
          'sans-serif',
        ],
      },

      /* ────────────────────────────────────────────────────────────────
       * SEMANTIC COLOURS
       *
       * Each one resolves to a CSS variable defined in index.css. LIGHT is
       * the default theme and is fully light (the bands are soft grey, not
       * black); the values below are the light ones:
       *
       *   page      #FFFFFF   page background
       *   ink       #000000   body text / borders
       *   muted     #71717A   the grey used for every paragraph
       *   band      #F4F4F5   the full-width sections (dark in dark mode)
       *   card      #FFFFFF   skill-card background
       *   line      #000000   the 2px borders
       *   bandline  #71717A   rules / timeline rail inside the bands
       *   bandtext  #27272A   body text inside the bands
       *   bandhover #E4E4E7   hover surface inside the bands
       *   onink     #000000   headings and icons inside the bands
       *   paper     #FFFFFF   Ready-to-Build torn-paper slab
       *   onpaper   #000000   headline on that slab
       *
       * Dark mode remaps the same names, so no component needs to know
       * which theme is active.
       * ──────────────────────────────────────────────────────────────── */
      colors: {
        page: 'rgb(var(--c-page) / <alpha-value>)',
        ink: 'rgb(var(--c-ink) / <alpha-value>)',
        muted: 'rgb(var(--c-muted) / <alpha-value>)',
        band: 'rgb(var(--c-band) / <alpha-value>)',
        card: 'rgb(var(--c-card) / <alpha-value>)',
        line: 'rgb(var(--c-line) / <alpha-value>)',
        bandline: 'rgb(var(--c-bandline) / <alpha-value>)',
        bandtext: 'rgb(var(--c-bandtext) / <alpha-value>)',
        bandhover: 'rgb(var(--c-bandhover) / <alpha-value>)',
        onink: 'rgb(var(--c-onink) / <alpha-value>)',
        paper: 'rgb(var(--c-paper) / <alpha-value>)',
        onpaper: 'rgb(var(--c-onpaper) / <alpha-value>)',
      },

      keyframes: {
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
      },
      animation: {
        blink: 'blink 1s step-end infinite',
      },
    },
  },

  plugins: [],
}
