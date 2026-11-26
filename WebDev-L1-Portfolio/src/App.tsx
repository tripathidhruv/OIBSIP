import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'motion/react'
import type { MotionValue } from 'motion/react'
import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import Brush from './Brush'
import { journey, marquee, me, projects, skills, stats, tech } from './data'
import type { Project, Shot, Tile } from './data'
import type { Floater } from './Floaters'
import { Counter, Decode, EASE, Glitch, Magnetic, Marquee, Rise, ScrollWords, Split, reduced } from './fx'

// Interactive primitives here are one pill button and one menu overlay, built on `motion`
// (the engine under Animate UI) instead of pulling in Animate UI's Tailwind + shadcn setup.

const Floaters = lazy(() => import('./Floaters'))

const YEAR = new Date().getFullYear()

const NAV = [
  ['Home', '#home'],
  ['Work', '#work'],
  ['About', '#about'],
  ['Contact', '#contact'],
] as const

const HERO_PLANE: Floater[] = [{ kind: 'plane', x: 0.5, y: 0.5, size: 0.62, color: 0xdfe3f0, drift: 0.12, spin: 0, tilt: [0.95, 1.2, -0.15] }]

const ABOUT_OBJECTS: Floater[] = [
  { kind: 'mug', x: 0.145, y: 0.19, size: 0.1, minPx: 62, color: 0xdfe3f0, drift: 1.2, spin: 0.35, tilt: [0.45, 0, -0.25], narrow: { x: 0.16, y: 0.1 } },
  { kind: 'key', x: 0.84, y: 0.27, size: 0.105, minPx: 76, color: 0xffcf8a, drift: -0.9, spin: 0.5, tilt: [0.2, 0, 0.6], narrow: { x: 0.83, y: 0.15 } },
  { kind: 'plane', x: 0.205, y: 0.76, size: 0.105, minPx: 84, color: 0xff5fa8, drift: -1.1, spin: 0, tilt: [0.7, 2.3, 0.25], narrow: { x: 0.2, y: 0.88 } },
  { kind: 'ring', x: 0.825, y: 0.78, size: 0.11, minPx: 76, color: 0x9a7bff, drift: 0.8, spin: 0.6, tilt: [1.0, 0, 0.3], narrow: { x: 0.82, y: 0.9 } },
]

function Nav() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <motion.nav className="nav" initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.9, ease: EASE, delay: 0.2 }}>
        {NAV.map(([label, href]) => (
          <a key={href} href={href} className="nav-link">
            {label}
          </a>
        ))}
        <button className={open ? 'burger open' : 'burger'} onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>
          <span />
          <span />
          <span />
        </button>
      </motion.nav>
      <AnimatePresence>
        {open && (
          <motion.div className="mobile-menu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            {NAV.map(([label, href], i) => (
              <motion.a
                key={href}
                href={href}
                className="grad"
                onClick={() => setOpen(false)}
                initial={{ y: 40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, ease: EASE, delay: 0.05 * i }}
              >
                {label}
              </motion.a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

function Hero() {
  const ref = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)

  // Intro waits for the head image, with a ceiling so a slow network never leaves a blank hero.
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 1500)
    return () => clearTimeout(t)
  }, [])

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const headY = useTransform(scrollYProgress, [0, 1], [0, 160])
  const headScale = useTransform(scrollYProgress, [0, 1], [1, 0.88])
  const textY = useTransform(scrollYProgress, [0, 1], [0, -90])
  const glowScale = useTransform(scrollYProgress, [0, 1], [1, 1.35])

  // Mouse parallax: same 36px / 24px travel as the reference, spring-smoothed, plus a slight tilt.
  const mx = useSpring(0, { stiffness: 50, damping: 16 })
  const my = useSpring(0, { stiffness: 50, damping: 16 })
  useEffect(() => {
    if (reduced) return
    const move = (e: PointerEvent) => {
      mx.set((e.clientX / window.innerWidth - 0.5) * 36)
      my.set((e.clientY / window.innerHeight - 0.5) * 24)
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [mx, my])
  const rotY = useTransform(mx, [-18, 18], [-7, 7])
  const rotX = useTransform(my, [-12, 12], [5, -5])
  const backX = useTransform(mx, (v) => v * -0.45)
  const backY = useTransform(my, (v) => v * -0.45)

  return (
    <div className="hero" id="home" ref={ref}>
      <Nav />
      <motion.div className="hero-glow" style={{ scale: glowScale }} initial={{ opacity: 0 }} animate={{ opacity: ready ? 1 : 0 }} transition={{ duration: 1.6 }}>
        <div className="glow-a" />
        <div className="glow-b" />
      </motion.div>

      <motion.div className="hero-text" style={{ y: textY }}>
        <motion.div className="hero-hello" style={{ x: backX, y: backY }}>
          <Glitch text="HELLO" show={ready} />
        </motion.div>
        <motion.div className="hero-line" style={{ x: backX, y: backY }}>
          <span className="hero-im">
            <Split text="I'M" show={ready} delay={0.25} />
            <motion.span className="hero-arrow" initial={{ scale: 0, rotate: -40 }} animate={ready ? { scale: 1, rotate: 0 } : {}} transition={{ type: 'spring', stiffness: 120, damping: 12, delay: 0.9 }}>
              <Suspense fallback={null}>
                <Floaters items={HERO_PLANE} />
              </Suspense>
            </motion.span>
          </span>
          <span className="hero-gap" />
          <span className="hero-name">
            <Glitch text={me.first} show={ready} delay={0.4} />
          </span>
        </motion.div>
      </motion.div>

      <div className="hero-head">
        <motion.div initial={{ y: 120, opacity: 0, scale: 0.9 }} animate={ready ? { y: 0, opacity: 1, scale: 1 } : {}} transition={{ duration: 1.3, ease: EASE, delay: 0.35 }}>
          <motion.div style={{ y: headY, scale: headScale }}>
            <motion.img
              src="/avatar.webp"
              alt={`Portrait of ${me.name}`}
              width={1200}
              height={1300}
              draggable={false}
              onLoad={() => setReady(true)}
              style={{ x: mx, y: my, rotateX: rotX, rotateY: rotY, transformPerspective: 900 }}
            />
          </motion.div>
        </motion.div>
      </div>

      <motion.footer className="hero-footer" initial={{ y: 30, opacity: 0 }} animate={ready ? { y: 0, opacity: 1 } : {}} transition={{ duration: 0.9, ease: EASE, delay: 1 }}>
        <p className="hero-p">{me.hero}</p>
        <Magnetic href="#contact">Contact Me</Magnetic>
      </motion.footer>
    </div>
  )
}

function ShotCard({ s }: { s: Shot }) {
  const inner = (
    <>
      <img src={s.src} width={s.w} height={s.h} alt={`${s.name}: ${s.kind}`} loading="lazy" draggable={false} />
      <span className="mq-label">
        <b>{s.name}</b>
        {s.kind}
      </span>
    </>
  )
  return s.href ? (
    <a className="mq-item" href={s.href} target="_blank" rel="noreferrer">
      {inner}
    </a>
  ) : (
    <div className="mq-item">{inner}</div>
  )
}

function Work() {
  return (
    <section className="reel" aria-label="Project screens">
      <Marquee dir={1}>
        {marquee[0].map((s) => (
          <ShotCard key={s.src} s={s} />
        ))}
      </Marquee>
      <Marquee dir={-1}>
        {marquee[1].map((s) => (
          <ShotCard key={s.src} s={s} />
        ))}
      </Marquee>
    </section>
  )
}

function About() {
  return (
    <section className="about" id="about">
      <Suspense fallback={null}>
        <Floaters items={ABOUT_OBJECTS} className="about-floaters" />
      </Suspense>
      <h2 className="big-title">
        <Split text="ABOUT" />
      </h2>
      <ScrollWords className="lede" text={me.about} />
      <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, ease: EASE }}>
        <Magnetic href={me.resume} target="_blank" rel="noreferrer">
          Resume
        </Magnetic>
      </motion.div>
    </section>
  )
}

function Skills() {
  return (
    <section className="panel-wrap">
      <motion.div className="panel" initial={{ y: 80, scale: 0.94 }} whileInView={{ y: 0, scale: 1 }} viewport={{ once: true, amount: 0.1 }} transition={{ duration: 1, ease: EASE }}>
        <h2 className="big-title dark">
          <Split text="SKILLS" grad={false} />
        </h2>
        <div>
          {skills.map((s, i) => (
            // The row watches the viewport: a fully clipped image reads as 0% visible and would never trigger itself.
            <motion.div className="row" key={s.title} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.4 }}>
              <Rise className="row-num">{String(i + 1).padStart(2, '0')}</Rise>
              <div className="row-body">
                <Rise lag={0.03}>
                  <h3 className="row-title">{s.title}</h3>
                </Rise>
                <Decode className="row-p" text={s.text} />
              </div>
              {/* clip-path, not transform, so the CSS hover tilt still applies */}
              <motion.img
                className="row-img"
                src={s.img}
                width={360}
                height={360}
                alt=""
                loading="lazy"
                variants={{ hidden: { clipPath: 'inset(100% 0% 0% 0%)' }, show: { clipPath: 'inset(0% 0% 0% 0%)', transition: { duration: 0.9, ease: EASE } } }}
              />
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  )
}

function TileView({ t, big }: { t: Tile; big?: boolean }) {
  const cls = big ? 'ptile big' : 'ptile'
  if ('img' in t)
    return (
      <div className={t.fit ? `${cls} contain` : cls}>
        <img src={t.img} alt="" loading="lazy" style={{ objectPosition: t.pos }} />
      </div>
    )
  return (
    <div className={`${cls} fact`}>
      <span className="fact-big grad">{t.big}</span>
      <span className="fact-small">{t.small}</span>
    </div>
  )
}

function Card({ p, i, n, progress }: { p: Project; i: number; n: number; progress: MotionValue<number> }) {
  // As later cards slide over, this one shrinks back and dims so the stack reads as depth.
  const scale = useTransform(progress, [i / n, 1], [1, 1 - (n - 1 - i) * 0.03])
  const dim = useTransform(progress, [i / n, (i + 1) / n], [0, i === n - 1 ? 0 : 0.5])
  return (
    <div className="pcard-wrap" style={{ top: `calc(9vh + ${i * 12}px)` }}>
      <motion.article className="pcard" style={{ scale }}>
        <div className="pcard-head">
          <div className="pcard-num">{String(i + 1).padStart(2, '0')}</div>
          <div className="pcard-meta">
            <h3 className="pcard-title">{p.title}</h3>
            <Decode className="pcard-tag" text={p.tag} />
          </div>
          {p.link ? (
            <Magnetic className="sm" href={p.link.href} target="_blank" rel="noreferrer">
              {p.link.label}
            </Magnetic>
          ) : (
            <span className="pcard-note">{p.note}</span>
          )}
        </div>
        <div className="pgrid">
          <TileView t={p.tiles[0]} big />
          <TileView t={p.tiles[1]} />
          <TileView t={p.tiles[2]} />
          <ul className="chips">
            {p.stack.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
        <motion.div className="pcard-dim" style={{ opacity: dim }} />
      </motion.article>
    </div>
  )
}

function Projects() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  return (
    <section className="work" id="work">
      <h2 className="big-title">
        <Split text="PROJECTS" />
      </h2>
      <div className="pstack" ref={ref}>
        {projects.map((p, i) => (
          <Card key={p.title} p={p} i={i} n={projects.length} progress={scrollYProgress} />
        ))}
      </div>
    </section>
  )
}

function Journey() {
  return (
    <section className="journey">
      <div className="tech" aria-hidden>
        <Marquee dir={1} speed={90}>
          {tech.map((t) => (
            <span key={t}>
              {t}
              <i />
            </span>
          ))}
        </Marquee>
      </div>
      <h2 className="big-title">
        <Split text="JOURNEY" />
      </h2>
      <div className="stats">
        {stats.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.5 }} transition={{ duration: 0.8, ease: EASE, delay: 0.1 * i }}>
            <div className="stat-num grad">
              <Counter to={s.to} decimals={s.decimals} suffix={s.suffix} />
            </div>
            <Decode className="stat-label" text={s.label} />
          </motion.div>
        ))}
      </div>
      <div className="xp">
        {journey.map((j) => (
          <div className="xp-row" key={j.role}>
            <Decode className="xp-when" text={j.when} />
            <div className="xp-body">
              <Rise>
                <h3 className="xp-role">{j.role}</h3>
              </Rise>
              <Rise className="xp-org" lag={0.02}>
                {j.org}
              </Rise>
            </div>
            {j.text && (
              <Rise className="xp-text" lag={0.04}>
                {j.text}
              </Rise>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}

function Contact() {
  return (
    <section className="contact" id="contact">
      <h2 className="big-title">
        <Split text="CONTACT" />
      </h2>
      <ScrollWords className="lede" text={me.contact} end={0.8} />
      <Magnetic href={`mailto:${me.email}`}>Email Me</Magnetic>
      <div className="socials">
        <a href={me.github} target="_blank" rel="noreferrer">GitHub</a>
        <a href={me.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
        <a href={me.resume} target="_blank" rel="noreferrer">Resume</a>
      </div>
      <Decode className="fine" text={`© ${YEAR} ${me.name} · ${me.location}`} />
    </section>
  )
}

export default function App() {
  return (
    <main>
      <Hero />
      <Work />
      <About />
      <Skills />
      <Projects />
      <Journey />
      <Contact />
      <Brush />
    </main>
  )
}
