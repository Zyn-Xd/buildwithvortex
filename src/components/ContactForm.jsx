/* ══════════════════════════════════════════════════════════════════════
 * CONTACT FORM
 *
 * The form itself, lifted out of the Contact section so the section and
 * the welcome popup can share one implementation. Two copies of this
 * markup would mean two places to keep the delivery wiring correct, and
 * the popup would quietly rot the first time the section changed.
 *
 * HOW THE MAIL ACTUALLY GETS SENT
 * A static site has no mail server, so the message has to be handed to
 * something that does. This posts to FormSubmit's JSON endpoint, which
 * forwards it to `contact.email`. Chosen over the alternatives because it
 * needs no account and no API key — the address in content.js IS the
 * configuration. The one cost is a single confirmation click the first
 * time the form is used; see the note above `email` in content.js.
 *
 * The `/ajax/` endpoint matters: FormSubmit's default endpoint answers
 * with a redirect to its own thank-you page, which would throw the
 * visitor off the site. The ajax one answers with JSON, so the form can
 * stay put and show its own confirmation.
 *
 * IF YOU WOULD RATHER USE NETLIFY (messages stay on your own host):
 *   1. point `ENDPOINT` below back at '/'
 *   2. send the body urlencoded with a `form-name: "contact"` field
 *      instead of JSON
 *   3. restore the hidden form in index.html that Netlify scans at deploy
 *   4. turn on Forms ▸ Form notifications ▸ Email notification in the
 *      Netlify dashboard — without step 4 it captures but never emails
 * ══════════════════════════════════════════════════════════════════════ */

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { contact } from '../data/content'
import { useMagnetic } from '../lib/motion'

export const FORM_NAME = 'contact'

/* Subject line of the email that lands in your inbox. */
const SUBJECT = 'New message from your portfolio contact form'

/* Built from the address in content.js, so there is exactly one place to
   change where the mail goes. */
const ENDPOINT = `https://formsubmit.co/ajax/${contact.email}`

const inputCls =
  'border-2 px-5 py-3 border-line rounded placeholder:text-muted text-sm w-full bg-page text-ink focus:outline-none focus:ring-0 transition-colors'

/* Builds a mailto: that already contains everything they typed, for when
   the POST fails — off Netlify, offline, or a bad response. Without this
   the fallback asked them to retype the whole message into a blank email,
   which is where most people abandon it. */
function mailtoFallback({ name, email, website, message }) {
  const body = [
    message,
    '',
    '---',
    name && `From: ${name}`,
    email && `Email: ${email}`,
    website && `Site: ${website}`,
  ]
    .filter(Boolean)
    .join('\n')

  return (
    `mailto:${contact.email}` +
    `?subject=${encodeURIComponent(SUBJECT)}` +
    `&body=${encodeURIComponent(body)}`
  )
}

/**
 * @param {object}   props
 * @param {string}   [props.className]        extra classes on the <form>
 * @param {boolean}  [props.submitFullWidth]  stretch the button — the section's
 *                                            `w-fit` default looks stranded in
 *                                            a narrow dialog
 * @param {function} [props.onSent]           called once a submission succeeds
 */
export default function ContactForm({
  className = '',
  submitFullWidth = false,
  onSent,
}) {
  const [form, setForm] = useState({ name: '', email: '', website: '', message: '' })
  const [state, setState] = useState('idle') // idle | sending | sent | error
  const btnRef = useMagnetic(0.22)

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const onSubmit = async (e) => {
    e.preventDefault()
    // A honeypot hit is a bot. Show it the success state and send nothing,
    // so it has no signal to learn from.
    if (e.currentTarget.elements['bot-field']?.value) {
      setState('sent')
      return
    }

    setState('sending')
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          website: form.website,
          message: form.message,
          /* Underscore keys are FormSubmit's own settings, not fields:
             `_subject` sets the subject line, `_template: 'table'` makes
             the email readable instead of a wall of text, and `_captcha`
             off skips the challenge page that would otherwise interrupt
             the visitor after they have already pressed send. */
          _subject: SUBJECT,
          _template: 'table',
          _captcha: 'false',
        }),
      })
      if (!res.ok) throw new Error('bad response')
      setState('sent')
      setForm({ name: '', email: '', website: '', message: '' })
      onSent?.()
    } catch {
      setState('error')
    }
  }

  return (
    <form
      className={`w-full space-y-3 lg:space-y-5 ${className}`}
      name={FORM_NAME}
      method="POST"
      onSubmit={onSubmit}
    >
      {/* Spam trap — invisible to people, checked in onSubmit */}
      <p className="hidden">
        <label>
          Leave this empty:{' '}
          <input name="bot-field" tabIndex={-1} autoComplete="off" />
        </label>
      </p>

      <input
        name="name"
        type="text"
        required
        value={form.name}
        onChange={set('name')}
        placeholder={contact.fields.name}
        aria-label={contact.fields.name}
        className={inputCls}
      />
      <input
        name="email"
        type="email"
        required
        value={form.email}
        onChange={set('email')}
        placeholder={contact.fields.email}
        aria-label={contact.fields.email}
        className={inputCls}
      />
      <input
        name="website"
        type="url"
        value={form.website}
        onChange={set('website')}
        placeholder={contact.fields.website}
        aria-label={contact.fields.website}
        className={inputCls}
      />
      <textarea
        name="message"
        required
        value={form.message}
        onChange={set('message')}
        placeholder={contact.fields.message}
        aria-label={contact.fields.message}
        className={`resize-none h-32 ${inputCls}`}
      />

      <div className="flex justify-between gap-3 lg:gap-5 flex-col lg:flex-row">
        <button
          ref={btnRef}
          type="submit"
          disabled={state === 'sending' || state === 'sent'}
          data-cursor
          className={`bg-ink justify-center hover:shadow-lg text-page px-3 py-2 rounded flex items-center gap-x-3 font-medium transition-shadow disabled:opacity-60 ${
            submitFullWidth ? 'w-full' : 'w-fit lg:w-auto lg:flex-1'
          }`}
        >
          {state === 'sent'
            ? 'Sent ✓'
            : state === 'sending'
              ? 'Sending…'
              : contact.submitLabel}
        </button>

      </div>

      <AnimatePresence>
        {state === 'sent' && (
          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-sm font-medium text-ink/80"
          >
            Thanks! I'll get back to you shortly.
          </motion.p>
        )}
        {state === 'error' && (
          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-sm font-medium text-ink/80"
          >
            Couldn't send that.{' '}
            {/* The link carries what they already typed, so a failure
                costs them a click rather than the whole message. A bare
                mailto: would have made them write it out again, which is
                when people give up instead. */}
            <a className="underline" href={mailtoFallback(form)}>
              Send it as an email instead
            </a>
            . It opens ready to go.
          </motion.p>
        )}
      </AnimatePresence>
    </form>
  )
}
