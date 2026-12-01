/* ══════════════════════════════════════════════════════════════════════
 *
 *   ███████╗██████╗ ██╗████████╗    ███╗   ███╗███████╗
 *   ██╔════╝██╔══██╗██║╚══██╔══╝    ████╗ ████║██╔════╝
 *   █████╗  ██║  ██║██║   ██║       ██╔████╔██║█████╗
 *   ██╔══╝  ██║  ██║██║   ██║       ██║╚██╔╝██║██╔══╝
 *   ███████╗██████╔╝██║   ██║       ██║ ╚═╝ ██║███████╗
 *   ╚══════╝╚═════╝ ╚═╝   ╚═╝       ╚═╝     ╚═╝╚══════╝
 *
 *   THIS IS THE ONLY FILE YOU NEED TO TOUCH TO UPDATE THE SITE.
 *
 *   Every word a visitor reads lives here. Change a string, save, done —
 *   you never have to open a component file.
 *
 *   Anything marked  // ⚠️ REPLACE  still needs your real information.
 *
 *   Rules so nothing breaks:
 *     • Keep the "quotes" around text and the comma at the end of a line.
 *     • To add an item, copy a whole { ... } block and edit it.
 *     • To remove one, delete the whole { ... } block and its comma.
 * ══════════════════════════════════════════════════════════════════════ */

/* ─────────────────────────────────────────────────────────────────────
 * 1. HERO
 * ─────────────────────────────────────────────────────────────────── */
export const hero = {
  /* The headline, one line per beat. Add or remove lines freely — the
     hero and the preloader both just render the list.

     The LAST line is the one that types itself out and keeps the blinking
     caret, so put the payoff there. Everything above it rises from behind
     a mask first, in order. Turn the typing off with `typewriter: false`
     in MOTION SETTINGS and the last line simply appears with the rest. */
  headline: ['Think it.', 'Build it.', 'Ship it.'],

  // The byline under the headline, set as "name | role".
  // `name` also labels the preloader and the screen-reader title. The
  // legal name still carries the SEO metadata in index.html and the logo
  // wordmark — change those too if you want Vortex everywhere.
  name: 'Vortex',
  role: 'Full-Stack Dev.',

  intro:
    'Passionate about technology, I specialize in Web Development and Web Designing. I’m focused on building innovative solutions and continuously expanding my skills. My goal is to grow as a developer and contribute to impactful projects in the tech industry.',

  // The illustration beside the text. `image` is the fallback the browser
  // uses if it cannot do WebP; the two WebPs below are what it actually
  // fetches, picked by screen width. Replacing the art means replacing all
  // three — or point all three at the same file and accept the weight.
  image: './assets/hero-cat.png',
  imageSmall: './assets/hero-cat-640.webp',
  imageLarge: './assets/hero-cat-1254.webp',

  // The two buttons under the intro. `id` must match a section id on the
  // page — the same ids NAVIGATION uses — so these can never go dead the
  // way an external URL can. The FIRST one is the filled/primary button;
  // everything after it is outlined. Delete a { } block to drop a button,
  // or empty the list to remove the row entirely.
  ctas: [
    { label: 'See my work', id: 'projects' },
    { label: 'Let’s talk', id: 'contact' },
  ],

  // On phones the original stacked the illustration ABOVE your name, which
  // means the first thing a visitor sees is artwork rather than who you are.
  // `true` reproduces the original. Set it to `false` to put your name first
  // on small screens — desktop is unaffected either way.
  imageFirstOnMobile: true,
}

/* ─────────────────────────────────────────────────────────────────────
 * 2. BRANDING
 * ─────────────────────────────────────────────────────────────────── */
export const brand = {
  // The logo in the nav and the footer.
  // Vector wordmark so it stays crisp and stays editable — the original
  // logo.png was a flattened raster of someone else's name.
  logo: './assets/logo.svg',
  logoAlt: 'Ajewole Olanrewaju',

  // Browser tab title lives in index.html.
}

/* ─────────────────────────────────────────────────────────────────────
 * 3. LINKS
 *
 *    ⚠️ Every link on the original site pointed at "#", so all of them
 *    were dead — including the Resume button. Put real URLs here.
 *    Anything left as '#' is hidden rather than shipped broken, so you
 *    can fill them in one at a time.
 * ─────────────────────────────────────────────────────────────────── */
export const socials = [
  { id: 'gmail', label: 'Email me', url: 'mailto:ajewoleisrael9@gmail.com' },

  /* wa.me is WhatsApp's own "click to chat" endpoint: it opens the app on
     a phone and WhatsApp Web on a desktop, with the conversation already
     started — no saving the number first. The number must be in full
     international form with NO +, spaces or dashes.
     The ?text= is optional; it pre-fills the first message so a visitor
     does not have to open with "hi". */
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    url: 'https://wa.me/2349033901960?text=Hi%20Ajewole%2C%20I%20saw%20your%20portfolio.',
  },

  // t.me/<username>, no @ — same idea, opens Telegram straight into the chat.
  { id: 'telegram', label: 'Telegram', url: 'https://t.me/buildwithvortex' },

  { id: 'linkedin', label: 'LinkedIn', url: '#' }, // ⚠️
  { id: 'twitter', label: 'Twitter / X', url: 'https://x.com/buildwithvortex' },
  { id: 'github', label: 'GitHub', url: 'https://github.com/Zyn-Xd' },
]

/* ─────────────────────────────────────────────────────────────────────
 * 3b. CHANNELS — the "reach me here" section
 *
 *    One card per way of getting hold of you. Each `social` is an id from
 *    the `socials` list above, so the URL is defined ONCE: change a link
 *    there and it changes here, in the hero and in the footer together.
 *    A card whose social is missing or still set to '#' hides itself.
 *
 *    A card is a LOGO and its NAME. The handles and the "use this when…"
 *    lines that used to sit under them are gone deliberately: the logos
 *    are the recognisable part, and the readable addresses still show in
 *    full further down, in the contact section's detail rows. Saying them
 *    twice on one page only made the section heavier than what it does.
 * ─────────────────────────────────────────────────────────────────── */
export const channels = {
  // The heading itself lives in HEADINGS, section 10, with every other one.
  blurb:
    'All of these come to me directly. WhatsApp is the fastest. Say what you are building and I will reply the same day.',

  /* Screen-reader text for each card, since a logo and a one-word name do
     not say where the link goes. Rendered invisibly, read aloud. */
  goesTo: 'Message me on',

  // Order only — the cards are drawn alike and all invert on hover.
  items: [
    { social: 'whatsapp', name: 'WhatsApp' },
    { social: 'telegram', name: 'Telegram' },
    { social: 'twitter', name: 'X (Twitter)' },
    { social: 'github', name: 'GitHub' },
    { social: 'gmail', name: 'Email' },
  ],
}

/* ─────────────────────────────────────────────────────────────────────
 * 3c. LINK TREE — the branching "find me everywhere" section
 *
 *    Mirrors vortexlinktree.netlify.app. Entries with a `social` id take
 *    their URL from the `socials` list above (one source of truth); the
 *    rest carry their own `url`. `handle` is the line under the name.
 * ─────────────────────────────────────────────────────────────────── */
export const linktree = {
  name: 'Buildwithvortex',
  tagline: 'Build with Vortex, all in one place',
  sub: 'Socials and contact, made simple.',
  sayHi: { label: 'Say hi', url: 'https://ig.me/m/Buildwithvortex' },
  caption: { eyebrow: 'Behind the screen', title: 'Where the building happens.' },
  goesTo: 'Open',

  // The two big buttons on the profile card.
  primary: [
    { icon: 'gmail', label: 'Email me', social: 'gmail' },
  ],

  // The branches of the tree, top to bottom.
  branches: [
    { icon: 'instagram', name: 'Instagram', handle: '@Buildwithvortex', url: 'https://instagram.com/Buildwithvortex' },
    { icon: 'twitter', name: 'X (Twitter)', handle: '@Buildwithvortex', social: 'twitter' },
    { icon: 'tiktok', name: 'TikTok', handle: '@Buildwithvortex', url: 'https://tiktok.com/@Buildwithvortex' },
    { icon: 'telegram', name: 'Telegram', handle: '@Buildwithvortex', social: 'telegram' },
    { icon: 'whatsapp', name: 'WhatsApp', handle: 'Fastest reply', social: 'whatsapp' },
    { icon: 'github', name: 'GitHub', handle: 'Zyn-Xd', social: 'github' },
  ],
}

// The Resume button in the nav. Put resume.pdf in `public/` and set the
// url to './resume.pdf'. Left as '#' the button hides itself.
export const resume = {
  label: 'Resume',
  url: '#', // ⚠️ REPLACE
}

/* ─────────────────────────────────────────────────────────────────────
 * 4. NAVIGATION — `id` must match a section id on the page.
 * ─────────────────────────────────────────────────────────────────── */
export const navLinks = [
  { label: 'About', id: 'about' },
  { label: 'Skills', id: 'skills' },
  { label: 'Projects', id: 'projects' },
  { label: 'Channels', id: 'channels' },
  { label: 'Contact', id: 'contact' },
]

/* ─────────────────────────────────────────────────────────────────────
 * 5. SKILLS
 *
 *    `icon` must match a name in src/data/icons.jsx. Available:
 *      javascript, typescript, react, node, python, mongodb, java,
 *      postgres, next, tailwind, figma, git, docker, graphql, express,
 *      redux, firebase, vite, sass, html, css
 *    An unknown name falls back to a neutral dot rather than breaking.
 * ─────────────────────────────────────────────────────────────────── */
export const skills = [
  { name: 'JavaScript', icon: 'javascript' },
  { name: 'React', icon: 'react' },
  { name: 'Node.js', icon: 'node' },
  { name: 'Python', icon: 'python' },
  { name: 'MongoDB', icon: 'mongodb' },
  { name: 'Java', icon: 'java' },
  { name: 'Postgresql', icon: 'postgres' },
  { name: 'Next.js', icon: 'next' },
  { name: 'Tailwind', icon: 'tailwind' },
  { name: 'Figma', icon: 'figma' },
]

/* ─────────────────────────────────────────────────────────────────────
 * 6. JOURNEY
 *
 *    Replaces the old EXPERIENCE list, which shipped with the template's
 *    invented roles — "Lead Software Engineer at Google" and "Software
 *    Engineer at YouTube". A timeline of what you have actually done beats
 *    unverifiable senior titles: a recruiter who checks the first stops
 *    reading, and nobody can check this one because it is true.
 *
 *    `year` is shown as-is, so "2024", "2024-25" and "Now" all work.
 *    The rail draws itself down the list as you scroll, so the order here
 *    is the order it inks.
 * ─────────────────────────────────────────────────────────────────── */
export const journey = {
  // The small label above the heading. `index` is the section number.
  index: "05",
  eyebrow: "Journey",

  heading: "Still learning. Always building.",

  milestones: [
    {
      year: "2023",
      title: "Started Web Development",
      description: "Learning the fundamentals and turning curiosity into craft.",
    },
    {
      year: "2024",
      title: "Built Full-Stack Applications",
      description: "Connecting thoughtful interfaces to reliable backends.",
    },
    {
      year: "2025",
      title: "Development & Freelance Projects",
      description: "Building useful products for people with ambitious ideas.",
    },
    {
      year: "2026",
      title: "Shipping Production Products",
      description: "Taking full ownership, from first sketch to something people rely on.",
    },
  ],
}

/* ─────────────────────────────────────────────────────────────────────
 * 7. ABOUT
 *
 *    Wrap a phrase in *asterisks* to make it bold, the way the original
 *    intended. (On the live site those asterisks were printed literally
 *    on the page — "**React.js & Node.js**" — because nothing ever
 *    parsed them. This version renders them properly.)
 * ─────────────────────────────────────────────────────────────────── */
export const about = {
  image: './assets/about-me.svg',
  paragraphs: [
    "I'm a passionate full-stack developer focused on building modern, high-performing web applications with **React.js, Next.js, and Node.js**. I enjoy combining clean, scalable code with thoughtful UI/UX to create digital experiences that are both functional and enjoyable to use.",
    "My web development journey started in **2023**, and since then, I've been constantly learning, experimenting, and taking on new challenges. Today, I work with technologies like **Next.js, TypeScript, NestJS, Tailwind CSS, Supabase, MongoDB, and more** to turn ideas into polished, production-ready products.",
    "Beyond coding, I enjoy exploring new technologies, building side projects, and sharing what I learn with the developer community. I'm always looking for opportunities to solve interesting problems, build useful products, and grow as a developer.",
  ],
}

/* ─────────────────────────────────────────────────────────────────────
 * 7b. PROCESS — "how I work", as numbered steps.
 *
 *    Each step renders a card with a small interactive panel on the left.
 *    `widget` picks which one; see src/components/Process.jsx. Available:
 *      'search'  a magnifier that follows your pointer over a dot grid
 *      'curve'   a bezier curve with a control point you can drag
 *      'build'   clickable week chips that advance a progress bar
 *      'tests'   a test runner that ticks off as the card scrolls in
 *      'ship'    a deploy button that runs and goes live
 *    An unknown name renders the step number alone rather than breaking.
 *
 *    Add or remove steps freely — numbering is derived from the order.
 * ─────────────────────────────────────────────────────────────────── */
export const process = [
  {
    title: 'Discover',
    hint: 'Move your pointer',
    widget: 'search',
    description:
      'Map the problem before writing any code. Audit what exists, define what is missing, and scope what is actually worth building.',
  },
  {
    title: 'Design',
    hint: 'Drag the point',
    widget: 'curve',
    description:
      'Sketch the solution. Wireframes, flows, and a visual system that survives contact with engineering, not a pretty mockup that falls apart in the browser.',
  },
  {
    title: 'Build',
    hint: 'Pick a week',
    widget: 'build',
    description:
      'Engineering in weekly slices, with something runnable at the end of each one. You stay in the loop the whole way through.',
  },
  {
    title: 'Test',
    hint: 'Runs on scroll',
    widget: 'tests',
    description:
      'Real test suites, edge cases, and performance checks. Nothing ships that has not been validated first.',
  },
  {
    title: 'Ship',
    hint: 'Press deploy',
    widget: 'ship',
    description:
      'Launch, instrument, and document. The handoff leaves you able to own and extend the thing without me.',
  },
]

/* ─────────────────────────────────────────────────────────────────────
 * 8. PROJECTS
 *
 *    Rows alternate left/right automatically — add as many as you like,
 *    the numbering (01, 02, ...) follows the order of this list.
 *
 *    TWO SCREENSHOTS PER PROJECT. Each row draws a laptop with a phone
 *    on its outer corner, and they take different pictures:
 *
 *      image   → the laptop lid.  Wide desktop screenshot, 16:10.
 *                Recommended 1600×1000. REQUIRED.
 *      mobile  → the phone.       Tall screenshot from a real phone
 *                viewport (~390px wide), 9:19. Recommended 900×1900.
 *                OPTIONAL — leave it off and the phone reuses `image`
 *                cropped to its left edge, which reads as a placeholder.
 *
 *    Put both in public/projects/ and reference them as
 *    './projects/name.png'. See public/projects/README.txt.
 *
 *    `link` is the arrow button. Set it to null to hide it.
 * ─────────────────────────────────────────────────────────────────── */
export const projects = [
  {
    title: 'Kindr',
    description:
      'A warm, appetising restaurant site built around the food. A hero with quick-jump categories for dishes, desserts, drinks, platters and snacks, a popular dishes carousel, search, an order basket and table reservations.',
    image: './projects/kindr.jpg',
    mobile: './projects/kindr-mobile.jpg',
    link: 'https://kindrr-beige.vercel.app/',
  },
  {
    title: 'Meridian Helmets',
    description:
      'An editorial storefront for a Pune helmet maker running since 1979. Six helmets filtered by type, each card carrying its shell material, weight and price; an anatomy section that publishes the numbers behind shell, liner, airflow and visor; a workshop journal and a stockist finder.',
    image: './projects/meridian.jpg',
    mobile: './projects/meridian-mobile.jpg',
    link: 'https://meridianhellments.netlify.app',
  },
  {
    title: 'Coffee Solutions',
    description:
      'A storefront for a small-batch coffee roastery. A filterable menu of single-origin coffees and hand-spun shakes, an order-ahead basket that remembers your usual between visits, brew guides down to the gram, and a roastery journal.',
    image: './projects/coffee-solutions.jpg',
    mobile: './projects/coffee-solutions-mobile.jpg',
    link: 'https://coffeesolutions.netlify.app',
  },
  {
    title: 'Pixora',
    description:
      'A landing page for a design subscription studio. A gradient "Join Pixora" hero card with playful 3D smileys, a subscribe → request → receive walkthrough, a benefits grid, a recent work showcase, a Monthly Club pricing card, an FAQ and a book-a-call close.',
    image: './projects/pixora.jpg',
    mobile: './projects/pixora-mobile.jpg',
    link: 'https://pixora-ashy-pi.vercel.app',
  },
  {
    title: 'Finzo',
    description:
      'A fintech site for an international business account. A hero with a live send-money converter and a scrolling rates ticker, balances in 190+ currencies, a three-step onboarding, a virtual card section, a fee comparison that shows what a $1,000 transfer really costs, monthly and yearly pricing, and an app showcase.',
    image: './projects/finzo.jpg',
    mobile: './projects/finzo-mobile.jpg',
    link: 'https://finzoo.netlify.app',
  },
]

/* ─────────────────────────────────────────────────────────────────────
 * 8b2. PRICING
 *
 *    ⚠️ REBUILT WITHOUT THE NUMBERS. The earlier version of this block
 *    carried real figures and a live currency converter; both are
 *    gone. What each package INCLUDES is still a promise you are making
 *    in public, so read every line before you deploy.
 *
 *    ⚠️ AND IT WAS REBUILT FROM THE FAQ, NOT RECOVERED. The package
 *    names, timelines and inclusions below were reconstructed from what
 *    the FAQ answers already claim ("a landing page is 1–2 weeks",
 *    "2 rounds of revisions", "portfolio builds come with a CMS"). If
 *    your original packages said something different, this is the block
 *    to correct — and the FAQ answers have to move with it or the page
 *    contradicts itself.
 *
 *    Set `packages` to [] and the whole section disappears.
 *
 *    `featured: true` inverts one card so it leads. Mark at most one, or
 *    the emphasis cancels out.
 *
 *    `glyph` picks the line drawing on the card. Available:
 *      page, folio, building, motion
 *    An unknown name draws nothing rather than breaking the card.
 * ─────────────────────────────────────────────────────────────────── */
export const pricing = {
  intro:
    'Four ways to start, sorted by scale. Every one is quoted in full before any work begins, so you will never get an invoice you have not already agreed to.',

  // Shown where a figure used to be, on every card.
  quoteLabel: 'Quoted after we scope it',

  ctaLabel: "Start this",

  // The small print under the whole grid.
  note: 'Hosting is set up in an account in your name and billed directly to you, so you own the domain and the infrastructure. Payments split across milestones: a deposit to start, the balance on delivery.',

  packages: [
    {
      glyph: 'page',
      name: 'Landing Page',
      tagline: 'One page that has one job.',
      timeline: '1–2 weeks',
      features: [
        'A single page built around one action',
        'Fast on a phone, not just on your laptop',
        'Contact form wired straight to your inbox',
        'SEO basics and a proper social preview',
        '2 rounds of revisions',
      ],
    },
    {
      glyph: 'folio',
      name: 'Portfolio',
      tagline: 'Your work, laid out to be read.',
      timeline: '2–3 weeks',
      features: [
        'Up to 6 pages',
        'A CMS, so you add work without calling me',
        'Case-study layouts for individual projects',
        'Fast on a phone, not just on your laptop',
        '2 rounds of revisions',
      ],
    },
    {
      glyph: 'building',
      name: 'Company Site',
      tagline: 'The whole business, online.',
      timeline: '2–4 weeks',
      featured: true,
      features: [
        'Up to 10 pages',
        'A CMS for pages, posts and team',
        'Analytics and Search Console set up for you',
        'Reduced-motion fallbacks throughout',
        '2 rounds of revisions',
      ],
    },
    {
      glyph: 'motion',
      name: 'Animated Build',
      tagline: 'Everything, and it moves.',
      timeline: '4–6 weeks',
      features: [
        'Everything in Company Site',
        'Motion design and scroll-driven animation',
        'Payments and advanced SEO included',
        'Reduced-motion fallbacks throughout',
        '2 rounds of revisions',
      ],
    },
  ],
}

/* ─────────────────────────────────────────────────────────────────────
 * 8c. WHY CHOOSE ME
 *
 *    Four reasons, in a 2x2 grid.
 *
 *    ⚠️ THIS COPY IS WRITTEN AS "WE", FOR A TEAM. It reads as an agency
 *    — "our skilled professionals", "a team of visionaries" — which is a
 *    different claim from the rest of the site, where you are one
 *    developer. If a client asks who the team is, that is this section
 *    talking. Rewrite it as "I" when you want the two to agree.
 *
 *    `icon` picks the line drawing on the card. Available:
 *      audience, team, idea, clarity
 *    An unknown name draws nothing rather than breaking the card.
 *
 *    Cards alternate their entrance direction automatically, so the
 *    order you write them in is the order they fly in from.
 * ─────────────────────────────────────────────────────────────────── */
export const whyMe = {
  intro:
    'We’re your go-to partner for creative design and data-driven digital marketing, blending audience-first experiences, a visionary team, and innovative strategies to elevate your brand and outpace the competition - delivering tailored, high-quality solutions with transparent collaboration every step of the way.',

  cards: [
    {
      icon: 'audience',
      title: 'Audience-First Design',
      body: 'We craft experiences that speak directly to your users, sparking deep engagement, satisfaction, and lasting loyalty-because your audience deserves nothing less than the best.',
    },
    {
      icon: 'team',
      title: 'A Team of Visionaries',
      body: 'Our skilled professionals bring years of expertise to the table, delivering innovative, high-quality solutions customized to fuel your unique business goals.',
    },
    {
      icon: 'idea',
      title: 'Innovation That Drives Growth',
      body: 'We blend creativity with strategic insight to build forward-thinking solutions that elevate your brand and keep you ahead of the competition in the digital landscape.',
    },
    {
      icon: 'clarity',
      title: 'Clarity Every Step of the Way',
      body: 'With open communication and full visibility at every stage, we ensure a seamless, collaborative process-building trust as we bring your vision to life.',
    },
  ],
}

/* ─────────────────────────────────────────────────────────────────────
 * 8d. FAQ
 *
 *    Two blocks, in this order: the "still have questions" card, then
 *    the filterable question list.
 *
 *    ⚠️ THE ANSWERS SET EXPECTATIONS ABOUT COST AND SCOPE. With the
 *    pricing table gone these are the only terms on the page, so read
 *    them as promises: "2 rounds of revisions", "hosting billed
 *    separately" and the timelines are all commitments to a visitor.
 *
 *    `category` must match an entry in `categories` (minus 'All').
 *    An item whose category is unknown still shows under 'All'.
 *
 *    `whatsapp` is a full international number with no +, spaces or
 *    dashes — country code first, e.g. '15551234567'. Left empty, the button hides itself
 *    rather than shipping a dead link.
 * ─────────────────────────────────────────────────────────────────── */
export const faq = {
  cta: {
    heading: 'Still have questions?',
    blurb: "If you didn't find what you're looking for, let's talk.",
    panelTitle: "Let's talk about your project",
    panelSub: 'Quick replies. Real answers.',

    // The figure between the copy and the contact panel. Set to null and
    // the card collapses to two columns.
    image: './assets/faq-pointing.webp',

    whatsapp: '2349033901960', // full international form, no + or spaces
    whatsappLabel: 'Chat on WhatsApp',
    emailPrefix: 'Or send an email to',
  },

  categories: ['All', 'Process', 'Timeline', 'Payments', 'Support'],

  items: [
    {
      category: 'Process',
      q: 'How does the project process work?',
      a: "Five steps: discover, design, build, test, ship. They are the same ones laid out above. You get something runnable at the end of each weekly slice, so you are never waiting on a black box.",
    },
    {
      category: 'Timeline',
      q: 'How long will my project take?',
      a: 'It depends on the package. A landing page is 1–2 weeks, a company site 2–4, a portfolio 2–3, and an animated build 4–6. You get a dated schedule before I start, not an estimate that moves.',
    },
    {
      category: 'Payments',
      q: 'How do payments work?',
      a: 'Split across milestones, never all upfront. A deposit to start, the balance on delivery, and for longer builds a payment tied to each milestone. Every price is quoted in full before any work begins.',
    },
    {
      category: 'Process',
      q: 'Can I request changes?',
      a: 'Yes. Every package includes 2 rounds of revisions on the agreed scope. Beyond that, or for work outside what we scoped, I quote it before doing it, so there are no surprise line items.',
    },
    {
      category: 'Support',
      q: 'Do you provide hosting?',
      a: "I set hosting up for you, in an account in your name, billed directly to you. You own the domain and the infrastructure, so if we ever stop working together, nothing is locked behind me.",
    },
    {
      category: 'Support',
      q: 'What happens after launch?',
      a: "I hand over documentation and walk your team through it. After that I'm around for support, updates and tweaks. Portfolio builds come with a CMS so you can edit content without calling me at all.",
    },
    {
      category: 'Process',
      q: 'Can you take over a half-finished project?',
      a: 'Often, yes. I audit what exists first and tell you honestly whether continuing or restarting is cheaper. Sometimes the honest answer is that rebuilding costs less than untangling.',
    },
    {
      category: 'Process',
      q: "What's your tech stack?",
      a: 'React and Next.js on the front, Node and Postgres or Supabase behind it, Tailwind for styling and Framer Motion for movement. I pick boring, well-supported tools so your site is still maintainable in two years.',
    },
    {
      category: 'Process',
      q: 'Do you work with non-technical founders?',
      a: "Most of my clients are. I write updates in plain language, show you working software rather than jargon, and never make you approve something you don't understand.",
    },
  ],

  footnote: "More questions? I'm just a message away.",
}

/* ─────────────────────────────────────────────────────────────────────
 * 8c. READY-TO-BUILD — the closing call to action.
 *
 *    A night-sky band with a torn-paper slab. `target` on each button is
 *    a section id on the page; both scroll rather than navigate, so this
 *    keeps working on a single-page site.
 *
 *    Set `readyCta` to null and the section removes itself.
 * ─────────────────────────────────────────────────────────────────── */
export const readyCta = {
  eyebrow: 'One last thing',

  // Rendered light weight + extrabold, matching every other heading.
  headingLight: 'Ready to build',
  headingBold: 'something real?',

  blurb: "Tell me what you're building. 20 minutes, free, no pressure.",

  primary: { label: 'Start a project', target: 'contact' },
  secondary: { label: 'See my work', target: 'projects' },
}

/* ─────────────────────────────────────────────────────────────────────
 * 9. CONTACT
 *
 *    ⚠️ The original shipped with "Youremail@gmail.com" and
 *    "1234567890" still in it. Put your real details here.
 * ─────────────────────────────────────────────────────────────────── */
export const contact = {
  // The big heading. `outline` is the outlined word.
  headingPrefix: "Let's talk for",
  headingOutline: 'talk',
  headingSecond: 'Something special',

  blurb:
    'I seek to push the limits of creativity to create high-engaging, user-friendly, and memorable interactive experiences.',

  /* WHERE THE FORM SENDS TO.
     Change this one line and the messages follow — it is the address on
     the page, the mailto fallback, AND the inbox the form posts to.

     ⚠️ YOU MUST CLICK ONE LINK, ONCE, EVER.
     A website cannot send email by itself; it has to hand the message to
     something that runs a mail server. This site uses FormSubmit, which is
     free and needs no account. The FIRST time anyone submits the form,
     FormSubmit emails THIS address asking you to confirm you own it. Click
     the link in that email and every message from then on arrives on its
     own, forever, with nothing else to set up.

     Until you click it, submissions are not delivered — so send yourself
     one test message after the site goes live and watch for the
     confirmation. It is the only manual step in the whole chain.

     Worth knowing: messages pass through FormSubmit's servers on the way
     to you, the way any contact form that is not self-hosted does. If you
     would rather they did not, see the note in ContactForm.jsx for the
     Netlify alternative, which keeps them on your own host but needs a
     setting changed in the Netlify dashboard instead. */
  email: 'ajewoleisrael9@gmail.com',

  /* The number as a VISITOR reads it — spaces and + are fine here, this
     string is only ever displayed. Set it to '' to hide the row. */
  phone: '+234 903 390 1960',

  /* Where tapping that number goes. With `whatsapp` set the row becomes a
     WhatsApp link, so one tap lands in the chat instead of opening a
     dialler — which is what almost everyone actually wants from a number
     on a portfolio. Digits only, country code first, no + or spaces.
     Empty it and the row falls back to a plain tel: link. */
  whatsapp: '2349033901960',
  whatsappText: 'Hi Ajewole, I saw your portfolio.', // pre-fills the message; '' sends none

  /* Telegram username WITHOUT the @ — it becomes t.me/<username>.
     '' hides the row. */
  telegram: 'buildwithvortex',

  // Form field placeholders
  fields: {
    name: 'Your name',
    email: 'Email',
    website: 'Your website (If exists)',
    message: 'How can I help?*',
  },
  submitLabel: 'Get In Touch',

  /* Copy for the popup that greets a visitor on arrival. It runs its own
     welcome line instead of the blurb above — a greeting reads better than
     a mission statement when the dialog opens uninvited. */
  popup: {
    eyebrow: 'Welcome',
    welcome:
      "Glad you stopped by. Tell me what you're building and I'll get back to you within a day.",
    followLabel: 'Follow me',
  },
}

/* ─────────────────────────────────────────────────────────────────────
 * 10. SECTION HEADINGS
 *     Each is "light word" + "bold word", matching the original.
 * ─────────────────────────────────────────────────────────────────── */
export const headings = {
  skills: { light: 'My ', bold: 'Skills' },
  process: { light: 'How I ', bold: 'Work' },
  about: { light: 'About ', bold: 'Me' },
  projects: { light: 'My ', bold: 'Projects' },
  pricing: { light: 'Built for what ', bold: 'You Need' },
  whyMe: { light: 'Why Choose ', bold: 'Me?' },
  channels: { light: 'The ', bold: 'Link Tree' },
  contact: { light: 'Contact ', bold: 'Me' },
}

/* ─────────────────────────────────────────────────────────────────────
 * 11. FOOTER
 * ─────────────────────────────────────────────────────────────────── */
export const footer = {
  line1: `@ ${new Date().getFullYear()} Personal Portfolio`,
  line2: 'Made by -AO',
}

/* ─────────────────────────────────────────────────────────────────────
 * 12. MOTION SETTINGS — dial the animation up or down.
 *
 *     Visitors who have "reduce motion" enabled in their operating
 *     system get a calm version automatically, whatever you set here.
 * ─────────────────────────────────────────────────────────────────── */
export const motionSettings = {
  preloader: true, // the counting intro screen on first load
  preloaderMs: 1900, // how long the intro card holds, ms

  /* How long the hero gets to itself before the welcome dialog opens over
     it, counted from the moment the intro card has finished leaving.

     This is not a cosmetic number. The hero plays a staged entrance that
     runs about 2.5s end to end, and at the old 900ms the dialog opened on
     top of it while the buttons and the social row were still arriving,
     so the animation was performed and then immediately covered up. 3400
     lets the whole sequence land and leaves a beat to actually read it.
     Set it to 0 for the old behaviour, or turn the dialog off entirely by
     removing <ContactPopup /> from App.jsx. */
  popupDelayMs: 3400,
  typewriter: true, // hero line 1 types itself out (as on the original)
  typeSpeed: 55, // ms per character
  smoothScroll: true, // weighted, eased scrolling
  scrollLerp: 0.09, // lower = tighter, higher = floatier
  customCursor: true, // the blend-mode dot (as on the original)
  magneticButtons: true, // buttons lean toward the pointer
  revealDistance: 40, // scroll-reveal travel distance, px

  /* true  — reveals replay every time a section re-enters the viewport,
             so scrolling back up rewinds them.
     false — each reveal plays once and stays put.

     Replaying is livelier but busier: content you have already read
     animates again on every pass. Flip this one value to change the
     behaviour of every reveal on the site at once. */
  replayOnScrollBack: true,
  speed: 1, // global multiplier: 0.7 snappier, 1.4 slower

}
