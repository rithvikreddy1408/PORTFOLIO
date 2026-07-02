/**
 * ThroughMyLens — Interactive cursor image trail section
 *
 * Dependencies (npm install):
 *   gsap
 *
 * Tailwind CSS must be configured in your project.
 * Fonts: Space Grotesk, Inter, JetBrains Mono (Google Fonts).
 *
 * ─── ADD YOUR PHOTOS ────────────────────────────────────────────
 * Place images in your public/photos/ folder, then fill in the
 * src fields below. Add as many entries as you like — the trail
 * loops through them automatically.
 *
 * Example entry:
 *   { id: 1, src: '/photos/shot-01.jpg' }
 * ────────────────────────────────────────────────────────────────
 */

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/* ─── Photos — replace src values with your own images ─────────── */
const PHOTOS = [
  { id: 1, src: null },
  { id: 2, src: null },
  { id: 3, src: null },
  { id: 4, src: null },
  { id: 5, src: null },
  { id: 6, src: null },
  { id: 7, src: null },
  { id: 8, src: null },
]

/* ─── Constants ────────────────────────────────────────────────── */
const MAX_TRAIL = 9       // max simultaneous images
const THRESHOLD = 62      // px of movement to spawn next image
const IMG_W = 220
const IMG_H = 240

/* ─── Component ────────────────────────────────────────────────── */
export default function ThroughMyLens() {
  const sectionRef   = useRef(null)
  const containerRef = useRef(null)
  const headingRef   = useRef(null)
  const glowRef      = useRef(null)

  /* trail state (all via refs — no setState in hot path) */
  const trailRef    = useRef([])
  const imgIdxRef   = useRef(0)
  const lastPosRef  = useRef({ x: -9999, y: -9999 })
  const zRef        = useRef(10)
  const rafRef      = useRef(null)
  const mouseRef    = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const section   = sectionRef.current
    const container = containerRef.current
    const glow      = glowRef.current
    if (!section || !container) return

    /* ── disable on touch devices ── */
    const isPointer = window.matchMedia(
      '(hover: hover) and (pointer: fine)'
    ).matches
    if (!isPointer) return

    /* ── entrance animation (ScrollTrigger) ── */
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 70%',
          toggleActions: 'play none none reverse',
        },
      })

      tl.fromTo(
        headingRef.current,
        { opacity: 0, y: 50, filter: 'blur(8px)' },
        { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1, ease: 'power3.out' }
      )
    }, section)

    /* ── smooth cursor glow via rAF ── */
    let glowX = 0, glowY = 0
    let targetX = 0, targetY = 0

    const tickGlow = () => {
      glowX += (targetX - glowX) * 0.06
      glowY += (targetY - glowY) * 0.06
      if (glow) {
        glow.style.transform = `translate(${glowX - 300}px, ${glowY - 300}px)`
      }
      rafRef.current = requestAnimationFrame(tickGlow)
    }
    rafRef.current = requestAnimationFrame(tickGlow)

    /* ── create one trail card ── */
    const createCard = (photo, x, y) => {
      const wrapper = document.createElement('div')
      wrapper.style.cssText = [
        'position: absolute',
        `left: ${x - IMG_W / 2}px`,
        `top: ${y - IMG_H / 2}px`,
        `width: ${IMG_W}px`,
        `height: ${IMG_H}px`,
        `z-index: ${++zRef.current}`,
        'pointer-events: none',
        'will-change: transform, opacity',
        'transform-origin: center center',
      ].join(';')

      /* card shell */
      const card = document.createElement('div')
      card.style.cssText = [
        'width: 100%',
        'height: 100%',
        'border-radius: 16px',
        'overflow: hidden',
        'position: relative',
        'box-shadow: 0 0 0 1px rgba(255,255,255,0.07),0 4px 8px rgba(0,0,0,0.4),0 16px 48px rgba(0,0,0,0.7),0 32px 80px rgba(0,0,0,0.5)',
        'background: #111111',
      ].join(';')

      /* glass shimmer ring */
      const ring = document.createElement('div')
      ring.style.cssText = [
        'position: absolute',
        'inset: 0',
        'border-radius: 16px',
        'box-shadow: inset 0 0 0 1px rgba(255,255,255,0.1)',
        'z-index: 2',
        'pointer-events: none',
      ].join(';')

      if (photo.src) {
        const img = document.createElement('img')
        img.src      = photo.src
        img.alt      = ''
        img.loading  = 'lazy'
        img.decoding = 'async'
        img.style.cssText = 'width:100%;height:100%;object-fit:cover;object-position:center;display:block'
        card.appendChild(img)
      } else {
        /* placeholder shown until photos are added */
        const fill = document.createElement('div')
        fill.style.cssText = [
          'width: 100%',
          'height: 100%',
          'background: linear-gradient(135deg, #141414 0%, #1c1c1c 100%)',
          'display: flex',
          'align-items: center',
          'justify-content: center',
        ].join(';')
        const ico = document.createElement('span')
        ico.textContent = '◎'
        ico.style.cssText = 'font-size:36px;color:rgba(249,115,22,0.25);line-height:1'
        fill.appendChild(ico)
        card.appendChild(fill)
      }

      card.appendChild(ring)
      wrapper.appendChild(card)
      return wrapper
    }

    /* ── spawn one card at (x, y) ── */
    const spawn = (x, y) => {
      const photo = PHOTOS[imgIdxRef.current % PHOTOS.length]
      imgIdxRef.current++

      const rotation = (Math.random() - 0.5) * 7 // –3.5° to +3.5°
      const el       = createCard(photo, x, y)
      container.appendChild(el)

      /* animate in */
      gsap.fromTo(
        el,
        {
          scale: 0,
          opacity: 0,
          rotation: rotation - (Math.random() > 0.5 ? 4 : -4),
        },
        {
          scale: 1,
          opacity: 1,
          rotation,
          duration: 0.5,
          ease: 'back.out(1.6)',
          overwrite: true,
        }
      )

      trailRef.current.push(el)

      /* retire oldest when over limit */
      if (trailRef.current.length > MAX_TRAIL) {
        const old = trailRef.current.shift()
        gsap.to(old, {
          opacity: 0,
          scale: 1.07,
          duration: 0.38,
          ease: 'power2.in',
          onComplete: () => {
            if (old.parentNode) old.remove()
          },
        })
      }

      lastPosRef.current = { x, y }
    }

    /* ── mouse move handler ── */
    const onMove = (e) => {
      const rect = section.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top

      /* update glow target */
      targetX = x
      targetY = y

      /* bound check */
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return

      /* distance threshold */
      const dx   = x - lastPosRef.current.x
      const dy   = y - lastPosRef.current.y
      const dist = Math.hypot(dx, dy)

      if (dist >= THRESHOLD) spawn(x, y)
    }

    section.addEventListener('mousemove', onMove, { passive: true })

    /* ── cleanup ── */
    return () => {
      section.removeEventListener('mousemove', onMove)
      cancelAnimationFrame(rafRef.current)
      ctx.revert()
      trailRef.current.forEach((el) => el.remove())
      trailRef.current = []
      imgIdxRef.current = 0
      zRef.current = 10
      lastPosRef.current = { x: -9999, y: -9999 }
    }
  }, [])

  return (
    <section
      ref={sectionRef}
      className="relative w-full min-h-screen overflow-hidden flex items-center justify-center select-none"
      style={{ background: '#0A0A0A' }}
      aria-label="Projects — Through My Lens"
    >
      {/* ── static background layers ─────────────────────────── */}

      {/* subtle grid */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: [
            'repeating-linear-gradient(0deg, rgba(255,255,255,0.025) 0, rgba(255,255,255,0.025) 1px, transparent 1px, transparent 60px)',
            'repeating-linear-gradient(90deg, rgba(255,255,255,0.025) 0, rgba(255,255,255,0.025) 1px, transparent 1px, transparent 60px)',
          ].join(','),
        }}
      />

      {/* vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 70% 70% at 50% 50%, transparent 30%, rgba(0,0,0,0.7) 100%)',
        }}
      />

      {/* top + bottom edge fades */}
      <div
        className="absolute inset-x-0 top-0 h-32 pointer-events-none"
        style={{ background: 'linear-gradient(to bottom, #0A0A0A, transparent)' }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-32 pointer-events-none"
        style={{ background: 'linear-gradient(to top, #0A0A0A, transparent)' }}
      />

      {/* ── cursor glow (follows mouse with lag) ─────────────── */}
      <div
        ref={glowRef}
        className="absolute pointer-events-none"
        style={{
          top: 0,
          left: 0,
          width: 600,
          height: 600,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(249,115,22,0.06) 0%, rgba(249,115,22,0.02) 40%, transparent 70%)',
          filter: 'blur(40px)',
          willChange: 'transform',
        }}
      />

      {/* ── trail container (images live here) ───────────────── */}
      <div
        ref={containerRef}
        className="absolute inset-0"
        aria-hidden="true"
      />

      {/* ── centre heading ────────────────────────────────────── */}
      <div className="relative z-50 text-center pointer-events-none">
        {/* main heading */}
        <h2
          ref={headingRef}
          className="opacity-0"
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: 'clamp(3rem, 9vw, 8rem)',
            fontWeight: 800,
            letterSpacing: '-0.055em',
            lineHeight: 0.9,
            color: '#F0F0F0',
            marginBottom: '28px',
          }}
        >
          My Lens
        </h2>

        {/* subtitle */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
          }}
        >
          <span
            style={{
              display: 'block',
              width: 28,
              height: 1,
              background: 'rgba(240,240,240,0.2)',
            }}
          />
          <p
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: '12px',
              letterSpacing: '0.1em',
              color: 'rgba(240,240,240,0.25)',
            }}
          >
            Move your cursor to explore my work
          </p>
          <span
            style={{
              display: 'block',
              width: 28,
              height: 1,
              background: 'rgba(240,240,240,0.2)',
            }}
          />
        </div>

        {/* mobile fallback */}
        <p
          className="mt-8 md:hidden"
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: '11px',
            letterSpacing: '0.08em',
            color: 'rgba(240,240,240,0.2)',
          }}
        >
          [desktop interactive mode]
        </p>
      </div>

      {/* ── corner count badge ───────────────────────────────── */}
      <div
        className="absolute bottom-8 right-8 pointer-events-none"
        style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: '10px',
          letterSpacing: '0.12em',
          color: 'rgba(240,240,240,0.18)',
          textTransform: 'uppercase',
        }}
      >
        {PHOTOS.filter(p => p.src).length} / {PHOTOS.length} Photos
      </div>
    </section>
  )
}
