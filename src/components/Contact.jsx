/* ══════════════════════════════════════════════════════════════════════
 * CONTACT
 *
 * The original layout exactly:
 *   div.lg:my-16.lg:px-28.my-8.px-5
 *     h2 "Contact Me"
 *     div.flex.justify-between.items-center.mt-8.lg:mt-16.flex-col.lg:flex-row
 *       ├─ div.lg:w-[40%]   the form
 *       └─ div.lg:w-1/2     "Let's talk for / Something special" + details
 *
 * Fixed from the live site:
 *   • the form had no action, method="get" and no field names, so the
 *     button did nothing — it posts to Netlify Forms now
 *   • the phone link used "tele:", which no browser recognises — it is a
 *     wa.me click-to-chat link now, so tapping the number opens WhatsApp
 *     rather than a dialler (see `contact.whatsapp` in content.js)
 * ══════════════════════════════════════════════════════════════════════ */

import { contact, headings } from '../data/content'
import { WhatsappIcon, TelegramIcon } from '../data/icons'
import { Reveal, SplitText, SectionTitle } from './ui'
import ContactForm from './ContactForm'

function MailIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m2 7 10 6 10-6" />
    </svg>
  )
}
function PhoneIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z" />
    </svg>
  )
}

/* Every detail row is the same thing: an icon in a ring that draws itself
   on hover, then the text. It was written out once per row before, which
   was fine at two rows and is not at three. */
function Row({ href, icon: Icon, children, delay, external }) {
  return (
    <Reveal delay={delay}>
      <a
        href={href}
        data-cursor
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        className="flex items-center gap-2 group w-fit"
      >
        <span className="border-2 transition-all border-transparent group-hover:border-ink rounded-full p-[5px]">
          <Icon className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
        </span>
        {children}
      </a>
    </Reveal>
  )
}

export default function Contact() {
  const hasPhone = contact.phone && contact.phone.trim() !== ''

  /* The number is DISPLAYED the readable way (+234 903 390 1960) but has to
     TRAVEL as bare digits, so the link strips it down itself — that way the
     pretty version in content.js can be reformatted freely without anything
     breaking.

     With `contact.whatsapp` set, the row opens the CHAT rather than the
     dialler: wa.me is WhatsApp's own click-to-chat endpoint, so it hands
     off to the app on a phone and to WhatsApp Web on a desktop, with the
     conversation already open and the first message optionally filled in —
     nobody has to save the number first. Empty that field and the row
     quietly reverts to a plain tel: link. */
  const wa = contact.whatsapp?.replace(/\D/g, '')
  const phoneHref = wa
    ? `https://wa.me/${wa}${
        contact.whatsappText
          ? `?text=${encodeURIComponent(contact.whatsappText)}`
          : ''
      }`
    : `tel:${contact.phone.replace(/[^\d+]/g, '')}`

  // Tolerates a leading @ in content.js even though the docs there say not to.
  const tg = contact.telegram?.trim().replace(/^@/, '')

  return (
    <div className="lg:my-16 lg:px-28 my-8 px-5" id="contact">
      <SectionTitle light={headings.contact.light} bold={headings.contact.bold} />

      <div className="flex justify-between items-center mt-8 lg:mt-16 flex-col lg:flex-row">
        {/* ── Form ── */}
        <Reveal className="lg:w-[40%] w-full" direction="right">
          <ContactForm />
        </Reveal>

        {/* ── Heading + details ── */}
        <div className="lg:w-1/2 w-full">
          <div className="font-extrabold text-2xl lg:text-5xl mt-5 lg:mt-0 space-y-1 lg:space-y-3">
            <h2>
              {contact.headingPrefix.split(contact.headingOutline)[0]}
              <span className="text-outline">{contact.headingOutline}</span>
              {contact.headingPrefix.split(contact.headingOutline)[1]}
            </h2>
            <h2>
              <SplitText text={contact.headingSecond} />
            </h2>
          </div>

          <Reveal delay={0.05}>
            <p className="text-muted text-sm/6 lg:text-base mt-3 lg:mt-6">
              {contact.blurb}
            </p>
          </Reveal>

          <div className="font-semibold text-sm lg:text-xl flex flex-col mt-6 gap-2 lg:gap-4">
            <Row href={`mailto:${contact.email}`} icon={MailIcon} delay={0.1}>
              {contact.email}
            </Row>

            {hasPhone && (
              <Row
                href={phoneHref}
                icon={wa ? WhatsappIcon : PhoneIcon}
                delay={0.15}
                external={!!wa}
              >
                {contact.phone}
              </Row>
            )}

            {tg && (
              <Row
                href={`https://t.me/${tg}`}
                icon={TelegramIcon}
                delay={0.2}
                external
              >
                @{tg}
              </Row>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
