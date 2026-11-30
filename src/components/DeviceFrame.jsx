/* ══════════════════════════════════════════════════════════════════════
 * DEVICE FRAME
 *
 * Wraps a project screenshot in a laptop, with a phone tucked onto the
 * outer corner. The whole rig tilts toward the pointer on hover, and
 * opens the project when clicked if `link` is set.
 *
 * TWO SCREENSHOTS, NOT ONE
 * `image` is the desktop shot in the lid; `mobile` is the phone's own
 * shot. Pass both and the rig shows the site as it actually is on each
 * machine, which is the point of drawing two devices at all. `mobile` is
 * optional: without it the phone falls back to the desktop shot cropped
 * to its left edge — readable, but obviously not a real mobile view, so
 * it is a placeholder rather than a finish.
 *
 * HARDWARE, NOT SURFACE
 * The device colours are hard-coded rather than themed. A laptop that
 * inverts with the colour scheme reads as a bug. The zinc/neutral tones
 * here sit correctly on the Projects band in both modes.
 *
 * What makes it read as a real machine rather than a rounded rectangle:
 *   • a dark bezel around the screen, thicker under the display
 *   • a camera dot in the top bezel
 *   • the base is TALLER and WIDER than the lid, with a lip and a notch
 *   • a diagonal screen glare, masked to the display area
 *   • the phone has a squircle body, an island notch, and side buttons
 *
 * The tilt is a 3D rotation on a `perspective` parent, spring-smoothed so
 * it settles instead of snapping. Reduced motion skips the rotation and
 * renders a flat, static device.
 * ══════════════════════════════════════════════════════════════════════ */

import { useRef } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { usePrefersReducedMotion } from '../lib/motion'

const SPRING = { stiffness: 150, damping: 18, mass: 0.6 }

/* How far the frame leans, in degrees, at the very edge of the card. */
const MAX_TILT_X = 7
const MAX_TILT_Y = 10

function TrafficLights() {
  return (
    <div className="flex items-center gap-[3px]">
      <span className="h-[5px] w-[5px] rounded-full bg-[#ff5f57]" />
      <span className="h-[5px] w-[5px] rounded-full bg-[#febc2e]" />
      <span className="h-[5px] w-[5px] rounded-full bg-[#28c840]" />
    </div>
  )
}

/* A diagonal sheen across the display. Pointer-events off so it never
   eats a hover, and low enough opacity to read as glass, not fog. */
function Glare() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 opacity-[0.13]"
      style={{
        background:
          'linear-gradient(105deg, transparent 30%, rgba(255,255,255,0.9) 44%, rgba(255,255,255,0.5) 52%, transparent 62%)',
      }}
    />
  )
}

export default function DeviceFrame({
  image,
  mobile,
  alt = '',
  flipped = false,
  link = null,
}) {
  /* A real mobile screenshot is already phone-shaped, so it is shown from
     the top and fills the display. The desktop fallback is a wide image in
     a tall hole: anchoring it left-top keeps the nav and the headline in
     frame instead of centring on empty page middle. */
  const phoneSrc = mobile || image
  const phoneFit = mobile ? 'object-top' : 'object-left-top'

  const reduced = usePrefersReducedMotion()
  const ref = useRef(null)

  // -0.5 … 0.5 across each axis of the card
  const px = useMotionValue(0)
  const py = useMotionValue(0)

  const rotateX = useSpring(
    useTransform(py, [-0.5, 0.5], [MAX_TILT_X, -MAX_TILT_X]),
    SPRING
  )
  const rotateY = useSpring(
    useTransform(px, [-0.5, 0.5], [-MAX_TILT_Y, MAX_TILT_Y]),
    SPRING
  )

  const onMove = (e) => {
    if (reduced) return
    const r = ref.current?.getBoundingClientRect()
    if (!r) return
    px.set((e.clientX - r.left) / r.width - 0.5)
    py.set((e.clientY - r.top) / r.height - 0.5)
  }

  const onLeave = () => {
    px.set(0)
    py.set(0)
  }

  /* THE WHOLE RIG IS THE LINK.
     A laptop showing a website reads as something you can open, so the
     hardware itself is the click target rather than only the small arrow
     beside the copy. The anchor is merged INTO the tilting element rather
     than wrapped around it: an extra wrapper whose type flips between a
     and div would remount the subtree and reset the tilt springs.

     It is hidden from the accessibility tree on purpose. Projects.jsx
     already renders a labelled `Open {title}` link for the same URL, and
     two adjacent links to one destination just get announced twice. This
     copy is the mouse affordance; that one is the real link. tabIndex -1
     keeps it out of the tab order, so nothing focusable sits inside an
     aria-hidden node. */
  const Rig = link ? motion.a : motion.div
  const rigProps = link
    ? {
        href: link,
        target: '_blank',
        rel: 'noopener noreferrer',
        'aria-hidden': 'true',
        tabIndex: -1,
        'data-cursor': true,
        draggable: false,
      }
    : {}

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className="relative w-full [perspective:1400px]"
    >
      <Rig
        {...rigProps}
        style={
          reduced
            ? undefined
            : { rotateX, rotateY, transformStyle: 'preserve-3d' }
        }
        whileHover={reduced ? undefined : { scale: 1.02 }}
        transition={{ type: 'spring', ...SPRING }}
        className={`relative block ${link ? 'cursor-pointer' : ''}`}
      >

        {/* ══ LAPTOP ═════════════════════════════════════════════════
         * A real laptop photo with a transparent screen. The project
         * screenshot sits BEHIND it, positioned over the screen hole
         * (measured from the artwork: 1470x919 crop, screen at
         * 11.7% / 5.66%, 76.6% x 74.1%), so the hardware, keyboard and
         * shadows are the real image and the site shows through.
         * ════════════════════════════════════════════════════════ */}
        <div className="relative w-full" style={{ aspectRatio: '1470 / 919' }}>
          <div
            className="absolute overflow-hidden bg-zinc-900"
            style={{ left: '11.7%', top: '5.66%', width: '76.6%', height: '74.1%' }}
          >
            <img
              src={image}
              alt={alt}
              loading="lazy"
              draggable={false}
              data-cursor
              className="block h-full w-full object-cover object-top"
            />
            <Glare />
          </div>
          <img
            src="/assets/laptop-frame.webp"
            alt=""
            aria-hidden="true"
            draggable={false}
            width={1470}
            height={919}
            className="pointer-events-none absolute inset-0 h-full w-full select-none drop-shadow-[0_30px_40px_rgb(0_0_0/0.35)]"
          />
        </div>

        {/* ══ PHONE ═══════════════════════════════════════════════════
         * Sits on the outer edge — the side away from the text column —
         * so it never covers the copy. Lifted on the Z axis so the tilt
         * parallaxes it against the laptop instead of moving as one flat
         * sheet. Tucked inside the frame on phones, where the page
         * padding is only 20px and a negative offset would run off.
         * ────────────────────────────────────────────────────────── */}
        <div
          style={reduced ? undefined : { transform: 'translateZ(55px)' }}
          className={`absolute -bottom-6 w-[20%] min-w-[62px] ${
            flipped ? 'left-1 lg:-left-7' : 'right-1 lg:-right-7'
          }`}
        >
          <div className="relative">
            {/* side buttons, behind the body */}
            <span className="absolute -left-[1.5px] top-[22%] h-[7%] w-[2px] rounded-l bg-zinc-400" />
            <span className="absolute -left-[1.5px] top-[33%] h-[11%] w-[2px] rounded-l bg-zinc-400" />
            <span className="absolute -right-[1.5px] top-[28%] h-[13%] w-[2px] rounded-r bg-zinc-400" />

            {/* titanium band */}
            <div className="rounded-[18%/9%] bg-gradient-to-b from-zinc-300 to-zinc-400 p-[2.5px] shadow-[0_20px_35px_-12px_rgb(0_0_0/0.3)] dark:shadow-[0_20px_35px_-12px_rgb(0_0_0/0.75)] ring-1 ring-white/20">
              {/* inner bezel */}
              <div className="rounded-[17%/8.5%] bg-[#0d0d0f] p-[2px]">
                <div className="relative overflow-hidden rounded-[16%/8%] bg-zinc-900">
                  <img
 draggable={false}
                    src={phoneSrc}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    className={`block aspect-[9/19] w-full object-cover ${phoneFit}`}
                  />

                  {/* island notch */}
                  <div className="absolute left-1/2 top-[2.5%] h-[3.5%] w-[38%] -translate-x-1/2 rounded-full bg-black" />

                  <Glare />
                </div>
              </div>
            </div>
          </div>
        </div>
      </Rig>
    </div>
  )
}
