import { animate, motion, useInView, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react'
import type { MotionValue } from 'motion/react'
import { useEffect, useRef } from 'react'
import type { ComponentProps, PointerEvent, ReactNode } from 'react'

export const EASE = [0.22, 1, 0.36, 1] as const
export const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Shared, non-reactive input state read inside animation frames.
export const pointer = { x: 0, y: 0 } // -0.5..0.5 of the viewport
export const scroll = { v: 0 } // Lenis velocity
window.addEventListener(
  'pointermove',
  (e) => {
    pointer.x = e.clientX / window.innerWidth - 0.5
    pointer.y = e.clientY / window.innerHeight - 0.5
  },
  { passive: true },
)

/** Letter-by-letter masked rise. `show` drives it manually, otherwise it plays once in view. */
export function Split({ text, grad = true, delay = 0, show }: { text: string; grad?: boolean; delay?: number; show?: boolean }) {
  const manual = show !== undefined
  return (
    <motion.span
      className="split"
      initial="hidden"
      animate={manual ? (show ? 'show' : 'hidden') : undefined}
      whileInView={manual ? undefined : 'show'}
      viewport={{ once: true, amount: 0.5 }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05, delayChildren: delay } } }}
    >
      <span className="sr-only">{text}</span>
      {[...text].map((ch, i) => (
        <span className="split-mask" aria-hidden key={i}>
          <motion.span
            className={grad ? 'split-char grad' : 'split-char'}
            variants={{ hidden: { y: '115%', rotate: 10 }, show: { y: 0, rotate: 0, transition: { duration: 0.9, ease: EASE } } }}
          >
            {ch === ' ' ? ' ' : ch}
          </motion.span>
        </span>
      ))}
    </motion.span>
  )
}

// Glitch / Rise / Decode are custom on `motion`, like the rest of this file: Animate UI's text set has no checker
// glitch, scroll-scrubbed mask rise or scramble decode, and would pull in its Tailwind + shadcn setup.

/** Hero word with the reference's checker glitch: a band of colour-swapped cells that jumps sideways.
 *  The band is a static copy with the same per-letter markup as `Split`, so the letters line up. */
export function Glitch({ text, show, delay = 0 }: { text: string; show: boolean; delay?: number }) {
  const band = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (!show || reduced) return
    const el = band.current!
    let timer = 0
    const step = (n: number) => {
      if (n === 9) {
        el.style.opacity = '0'
        timer = window.setTimeout(() => step(0), 3500 + Math.random() * 3500)
        return
      }
      el.style.opacity = '1'
      el.style.setProperty('--gy', `${15 + Math.random() * 55}%`)
      el.style.setProperty('--gh', `${14 + Math.random() * 24}%`)
      el.style.setProperty('--gx', `${Math.floor(Math.random() * 4) * 0.2}em`)
      el.style.transform = `translateX(${((Math.random() - 0.5) * 0.14).toFixed(3)}em)`
      timer = window.setTimeout(() => step(n + 1), 55 + Math.random() * 85)
    }
    timer = window.setTimeout(() => step(0), 1700 + delay * 1000)
    return () => clearTimeout(timer)
  }, [show, delay])
  return (
    <span className="glitch">
      <Split text={text} show={show} delay={delay} />
      <span className="glitch-band" ref={band} aria-hidden>
        {[...text].map((ch, i) => (
          <span className="split-mask" key={i}>
            <span className="split-char">{ch}</span>
          </span>
        ))}
      </span>
    </span>
  )
}

/** Block that rises out of a mask, scrubbed by scroll, like the reference's data list. `lag` staggers siblings. */
export function Rise({ children, className = '', lag = 0 }: { children: ReactNode; className?: string; lag?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: [`start ${0.98 - lag}`, `start ${0.72 - lag}`] })
  const y = useTransform(scrollYProgress, [0, 1], ['105%', '0%'])
  return (
    <div ref={ref} className={`rise ${className}`}>
      <motion.div className="rise-in" style={reduced ? undefined : { y }}>
        {children}
      </motion.div>
    </div>
  )
}

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=/<>'

/** Label that types itself in behind a scrambled cursor, once, when it scrolls into view.
 *  Every letter is in the DOM from the start (just invisible), so nothing reflows while it types. */
export function Decode({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.8 })
  useEffect(() => {
    if (!seen || reduced) return
    const chars = [...ref.current!.children] as HTMLElement[]
    const final = [...text]
    let f = 0
    let raf = 0
    const tick = () => {
      f++
      chars.forEach((c, i) => {
        const d = f - i * 0.8
        if (d < 0 || c.dataset.done) return
        c.style.opacity = '1'
        if (d >= 4 || final[i] === ' ') {
          c.textContent = final[i]
          c.dataset.done = '1'
        } else c.textContent = GLYPHS[(Math.random() * GLYPHS.length) | 0]
      })
      if (f < chars.length * 0.8 + 6) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [seen, text])
  return (
    <div className={className}>
      <span className="sr-only">{text}</span>
      <span ref={ref} aria-hidden>
        {[...text].map((ch, i) => (
          <span key={i} style={reduced ? undefined : { opacity: 0 }}>
            {ch}
          </span>
        ))}
      </span>
    </div>
  )
}

/** Paragraph whose words light up as it scrolls through the viewport. */
export function ScrollWords({ text, className, end = 0.55 }: { text: string; className: string; end?: number }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.95', `start ${end}`] })
  const words = text.split(' ')
  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => (
        <Word key={i} p={scrollYProgress} from={i / words.length} to={Math.min(1, (i + 4) / words.length)}>
          {w}
        </Word>
      ))}
    </p>
  )
}

function Word({ p, from, to, children }: { p: MotionValue<number>; from: number; to: number; children: ReactNode }) {
  const opacity = useTransform(p, [from, to], [0.2, 1])
  return <motion.span style={{ opacity }}>{children} </motion.span>
}

/** Pill button that leans toward the cursor. */
export function Magnetic({ children, className = '', ...rest }: ComponentProps<typeof motion.a>) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 220, damping: 16 })
  const sy = useSpring(y, { stiffness: 220, damping: 16 })
  const move = (e: PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    x.set((e.clientX - r.left - r.width / 2) * 0.3)
    y.set((e.clientY - r.top - r.height / 2) * 0.4)
  }
  const leave = () => {
    x.set(0)
    y.set(0)
  }
  return (
    <motion.a className={`btn ${className}`} style={{ x: sx, y: sy }} whileTap={{ scale: 0.95 }} onPointerMove={move} onPointerLeave={leave} {...rest}>
      {children}
    </motion.a>
  )
}

/** Endless row. Speeds up and leans with scroll velocity. dir 1 = leftward, -1 = rightward. */
export function Marquee({ dir, speed = 70, children }: { dir: 1 | -1; speed?: number; children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = track.current!
    let x = 0
    let skew = 0
    let last = performance.now()
    let raf = 0
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(0.05, (t - last) / 1000)
      last = t
      const half = el.scrollWidth / 2
      if (!half) return
      x += dir * (reduced ? 0 : speed + Math.abs(scroll.v) * 16) * dt
      x = ((x % half) + half) % half
      skew += (Math.max(-7, Math.min(7, scroll.v * 0.22)) - skew) * 0.1
      el.style.transform = `translate3d(${-x.toFixed(1)}px,0,0) skewX(${(-skew * dir).toFixed(2)}deg)`
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [dir, speed])
  return (
    <div className="mq">
      <div className="mq-track" ref={track}>
        {children}
        {children}
      </div>
    </div>
  )
}

/** Number that counts up the first time it is seen. */
export function Counter({ to, decimals = 0, suffix = '' }: { to: number; decimals?: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.3 })
  useEffect(() => {
    if (!seen || !ref.current) return
    const el = ref.current
    const controls = animate(0, to, {
      duration: reduced ? 0 : 1.6,
      ease: EASE,
      onUpdate: (v) => {
        el.textContent = v.toFixed(decimals) + suffix
      },
    })
    return () => controls.stop()
  }, [seen, to, decimals, suffix])
  return <span ref={ref}>{(0).toFixed(decimals) + suffix}</span>
}
