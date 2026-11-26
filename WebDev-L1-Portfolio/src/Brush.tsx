import { useEffect, useRef } from 'react'
import { chaikin, drawnLength, sample } from './brushPath'
import type { Pt, Samples } from './brushPath'
import { onFrame } from './frame'
import { reduced } from './fx'

// Custom canvas, not Inspira UI / Animate UI: neither ships a scroll-painted brush. Canvas 2D over SVG
// because the ribbon needs variable width; two plain canvases let it pass behind and in front of the titles.

const SPACING = 5 // px between ribbon samples
const TWIST = 1100 // px of path per full turn of the ribbon
const MIN_RATE = 0.25 // px of scroll per px of path, so loops still take scroll to paint
const TIP = 140 // px of tapered brush tip
const PEN = 0.6 // pen line, as a fraction of the viewport height

type Box = { l: number; t: number; r: number; b: number; w: number; h: number; cx: number; cy: number }
const box = (l: number, t: number, w: number, h: number): Box => ({ l, t, r: l + w, b: t + h, w, h, cx: l + w / 2, cy: t + h / 2 })

/** Document box from layout offsets. Ignores transforms, so entrance animations can't skew anchors. */
const layout = (el: HTMLElement) => {
  let l = 0
  let t = 0
  for (let e: HTMLElement | null = el; e; e = e.offsetParent as HTMLElement | null) {
    l += e.offsetLeft
    t += e.offsetTop
  }
  return box(l, t, el.offsetWidth, el.offsetHeight)
}

const need = (sel: string) => {
  const el = document.querySelector<HTMLElement>(sel)
  if (!el) throw new Error(`brush anchor missing: ${sel}`)
  return el
}

/** Waypoints through every section, measured from the live layout. */
function route(): Pt[] {
  const V = document.documentElement.clientWidth
  const H = window.innerHeight
  const side = V < 700 ? 0.97 : 0.9 // side runs hug the edge on phones, where text spans the width
  const reel = layout(need('.reel'))
  const top = layout(need('.reel .mq'))
  const low = layout(need('.reel .mq + .mq'))
  const about = layout(need('.about'))
  const resume = layout(need('.about .btn'))
  const panel = layout(need('.panel'))
  const row = layout(need('.panel .row'))
  const stack = layout(need('.pstack'))
  const tech = layout(need('.tech'))
  const xp = layout(need('.xp'))
  const [tAbout, tSkills, tWork, tJourney, tContact] = ['.about', '.panel', '.work', '.journey', '.contact'].map((s) => layout(need(`${s} .big-title .split`)))

  const pts: Pt[] = []
  const pt = (x: number, y: number, o: Partial<Pt> = {}) => {
    pts.push({ x, y, front: 0, k: 1, ring: 0, rc: 0, rw: 0, ...o })
  }
  /** Tilted elliptical loop round a title. The lower arc is the near side: front layer, lit face. Negative turns run the other way. */
  const titleRing = (b: Box, a0: number, turns: number) => {
    const n = Math.ceil(Math.abs(turns) * 48)
    const cos = Math.cos(-0.09)
    const sin = Math.sin(-0.09)
    for (let i = 0; i <= n; i++) {
      const a = a0 + (i / n) * turns * 2 * Math.PI
      const ex = b.w * 0.58 * Math.cos(a)
      const ey = b.h * 0.36 * Math.sin(a)
      const near = Math.sin(a)
      pt(b.cx + ex * cos - ey * sin, b.cy + b.h * 0.06 + ex * sin + ey * cos, { front: near > 0 ? 1 : 0, ring: 1, rc: near, rw: 0.42 + 0.58 * Math.abs(near) })
    }
  }
  /** Zig-zag that chaikin rounds off into a wave. */
  const wave = (x: number, y0: number, y1: number, amp: number, step: number) => {
    for (let y = y0, i = 0; y <= y1; y += step, i++) pt(x + (i % 2 ? amp : -amp), y)
  }

  // Reel: enter off the left edge and thread behind the moving screens. Along the top margin, down behind
  // the top row, back along the seam between the rows, down behind the bottom row, out along the bottom margin.
  // Three points per run keep each visible run straight through the smoothing.
  const above = (reel.t + top.t) / 2
  const seam = (top.b + low.t) / 2
  const below = (low.b + reel.b) / 2
  pt(-80, above)
  pt(V * 0.5, above)
  pt(V * 0.92, above)
  pt(V * 0.92, seam)
  pt(V * 0.5, seam)
  pt(V * 0.08, seam)
  pt(V * 0.08, below)
  pt(V * 0.5, below)
  pt(V * 0.86, below)
  // About: ring the title, slip down the right edge, pass under the button, into the panel.
  pt(tAbout.r + tAbout.w * 0.12, tAbout.t - tAbout.h * 0.35)
  titleRing(tAbout, -0.3 * Math.PI, 1.15)
  pt(V * side, (tAbout.b + resume.t) / 2)
  pt(V * 0.62, (resume.b + about.b) / 2)
  pt(V * 0.12, about.b - (about.b - resume.b) * 0.15)
  // Skills panel, in ink: swoop under the title, then down the right gutter.
  pt(panel.l + panel.w * 0.05, (panel.t + tSkills.t) / 2)
  pt(tSkills.l + tSkills.w * 0.3, (tSkills.b + row.t) / 2)
  pt(row.r, (tSkills.b + row.t) / 2)
  wave((row.r + panel.r) / 2, row.t + H * 0.06, panel.b - H * 0.1, Math.min((panel.r - row.r) * 0.22, 20), H * 0.22)
  pt(V * 0.62, panel.b + (tWork.t - panel.b) * 0.35)
  // Projects: ring the title, then weave down the left gutter, ducking behind the cards.
  titleRing(tWork, -0.5 * Math.PI, -1.25)
  pt(stack.l * 0.5, stack.t + H * 0.12)
  wave(stack.l * 0.5, stack.t + H * 0.4, stack.b - H * 0.25, Math.max(stack.l * 0.45, 8), H * 0.45)
  // Journey: sweep the tech marquee, ring the title, run down the right gutter past the timeline.
  pt(V * 0.05, tech.t - H * 0.04)
  pt(V * 0.5, tech.cy)
  pt(V * 0.95, tech.cy + tech.h * 0.3)
  pt(tJourney.r + tJourney.w * 0.25, tJourney.cy)
  titleRing(tJourney, 0, 1)
  wave((xp.r + V) / 2, tJourney.b + H * 0.14, xp.b - H * 0.08, Math.min((V - xp.r) * 0.25, 30), H * 0.35)
  // Contact: ring the title and lift the brush off to the right.
  pt(V * 0.86, tContact.t - H * 0.1)
  titleRing(tContact, -0.25 * Math.PI, 1.1)
  pt(tContact.r + tContact.w * 0.18, tContact.t - tContact.h * 0.1, { k: 0.6 })
  return pts
}

const VIOLET = [124, 74, 235]
const BLUE = [77, 141, 255]
const DEEP = [24, 16, 46]
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t))
const rgb = (c: number[]) => `rgb(${c.join(',')})`

/** Colour by ribbon side and shade. The underside drifts violet to blue along the path. */
const palette = (edge: number[], face: number[]) => {
  const front = Array.from({ length: 17 }, (_, i) => rgb(mix(edge, face, i / 16)))
  const back = Array.from({ length: 8 }, (_, h) => Array.from({ length: 17 }, (_, i) => rgb(mix(DEEP, mix(VIOLET, BLUE, h / 7), 0.3 + 0.7 * (i / 16)))))
  return (c: number, s: number) => (c >= 0 ? front[Math.round(c * 16)] : back[Math.round((0.5 + 0.5 * Math.sin(s / 650)) * 7)][Math.round(-c * 16)])
}

// Chrome on dark sections (matches the 3D floaters), ink on the light Skills panel.
const CHROME = { fill: palette([92, 98, 118], [238, 241, 250]), light: 'rgba(255,255,255,0.5)', dark: 'rgba(16,14,30,0.28)' }
const INK = { fill: palette([88, 88, 104], [16, 16, 22]), light: 'rgba(255,255,255,0.16)', dark: 'rgba(0,0,0,0.4)' }
type Look = typeof CHROME

/** Streaks along the ribbon: offset across it, line width (px, or a share of the ribbon when `rel`), how far behind the tip it ends. */
const BRISTLES = [
  { o: -0.36, w: 1, light: false, lag: 14, rel: false },
  { o: -0.22, w: 1.4, light: true, lag: 40, rel: false },
  { o: -0.1, w: 0.12, light: true, lag: 0, rel: true },
  { o: 0.08, w: 0.9, light: false, lag: 60, rel: false },
  { o: 0.22, w: 1.6, light: true, lag: 24, rel: false },
  { o: 0.37, w: 1, light: false, lag: 80, rel: false },
]

const smooth = (t: number) => t * t * (3 - 2 * t)

export default function Brush() {
  const backRef = useRef<HTMLCanvasElement>(null)
  const frontRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvases = [backRef.current!, frontRef.current!]
    const [B, F] = canvases.map((c) => c.getContext('2d')!)
    const panel = document.querySelector<HTMLElement>('.panel')
    const born = performance.now()
    let alive = true
    let S: Samples | null = null
    let radius = 0
    let width = 40
    let drawn = 0
    let last = born
    let sig = ''
    let vw = 0
    let vh = 0
    let dpr = 1

    const build = () => {
      vw = canvases[0].clientWidth
      vh = canvases[0].clientHeight
      dpr = Math.min(devicePixelRatio, 2)
      for (const c of canvases) {
        c.width = Math.round(vw * dpr)
        c.height = Math.round(vh * dpr)
      }
      let pts: Pt[] = []
      try {
        pts = route()
      } catch {
        // an anchor is missing: no ribbon rather than a broken one
      }
      S = pts.length > 1 ? sample(chaikin(pts, 4), SPACING, TWIST, MIN_RATE) : null
      if (S) drawn = Math.min(drawn, S.length)
      radius = panel ? parseFloat(getComputedStyle(panel).borderTopLeftRadius) || 0 : 0
      width = Math.min(58, Math.max(16, document.documentElement.clientWidth * 0.034))
      sig = ''
    }

    const widthAt = (s: Samples, i: number) => {
      const left = drawn - s.s[i]
      const tip = left >= TIP ? 1 : 0.12 + 0.88 * smooth(Math.max(0, left) / TIP)
      return width * s.k[i] * s.wf[i] * tip * (1 + 0.07 * Math.sin(s.s[i] / 23) * Math.sin(s.s[i] / 61))
    }

    const paint = (sy: number, pr: DOMRect | undefined) => {
      for (const ctx of [B, F]) {
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
        ctx.setTransform(dpr, 0, 0, dpr, 0, -sy * dpr)
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'
      }
      const s = S
      if (!s || drawn <= 0) return
      const { x: X, y: Y } = s
      const top = sy - width * 2
      const bot = sy + vh + width * 2
      const end = Math.min(s.n - 2, Math.floor(drawn / SPACING))
      const t = Math.min(1, (drawn - s.s[end]) / SPACING)
      const tipX = X[end] + (X[end + 1] - X[end]) * t
      const tipY = Y[end] + (Y[end + 1] - Y[end]) * t
      const off = (i: number) => (Y[i] < top && Y[i + 1] < top) || (Y[i] > bot && Y[i + 1] > bot)

      const layer = (look: Look, clip?: (ctx: CanvasRenderingContext2D) => void, rule?: CanvasFillRule) => {
        for (const ctx of [B, F]) {
          ctx.save()
          if (clip) {
            ctx.beginPath()
            clip(ctx)
            ctx.clip(rule)
          }
        }
        // body: short round-capped strokes, so width and shade can change every sample
        for (let i = 0; i <= end; i++) {
          if (off(i)) continue
          const ctx = s.front[i] ? F : B
          ctx.lineWidth = widthAt(s, i)
          ctx.strokeStyle = look.fill(s.c[i], s.s[i])
          ctx.beginPath()
          ctx.moveTo(X[i], Y[i])
          if (i === end) ctx.lineTo(tipX, tipY)
          else ctx.lineTo(X[i + 1], Y[i + 1])
          ctx.stroke()
        }
        // bristles: thin streaks that follow the twist and stop short of the tip at staggered points
        for (const b of BRISTLES) {
          const paths = [new Path2D(), new Path2D()]
          let open = -1
          for (let i = 0; i <= end; i++) {
            if (s.s[i] > drawn - b.lag) break
            if (off(i)) {
              open = -1
              continue
            }
            const o = (b.o + 0.035 * Math.sin(s.s[i] / 41 + b.o * 9)) * widthAt(s, i)
            const x = X[i] + s.nx[i] * o
            const y = Y[i] + s.ny[i] * o
            const f = s.front[i]
            if (open !== f) paths[f].moveTo(x, y)
            else paths[f].lineTo(x, y)
            open = f
          }
          for (const [f, ctx] of [B, F].entries()) {
            ctx.lineWidth = b.rel ? b.w * width : b.w
            ctx.strokeStyle = b.light ? look.light : look.dark
            ctx.stroke(paths[f])
          }
        }
        for (const ctx of [B, F]) ctx.restore()
      }

      if (!pr || pr.bottom < 0 || pr.top > vh) return layer(CHROME)
      const panelPath = (ctx: CanvasRenderingContext2D) => ctx.roundRect(pr.left, pr.top + sy, pr.width, pr.height, radius)
      layer(
        CHROME,
        (ctx) => {
          ctx.rect(0, top, vw, bot - top)
          panelPath(ctx)
        },
        'evenodd',
      )
      layer(INK, panelPath)
    }

    const frame = () => {
      const s = S
      if (!s || !alive) return
      const now = performance.now()
      const dt = Math.min(64, now - last)
      last = now
      const sy = window.scrollY
      if (reduced) drawn = s.length
      else {
        // Pen sits 60% down the screen; over the last screenful it speeds up so the stroke finishes at the bottom.
        // Holds off 1.2s after load so a reload mid-page doesn't paint against the layout before web fonts land.
        const maxScroll = document.documentElement.scrollHeight - vh
        const nearEnd = Math.max(0, 1 - (maxScroll - sy) / vh)
        const penY = sy + vh * PEN + nearEnd * Math.max(0, s.r[s.n - 1] - (maxScroll + vh * PEN))
        const target = now - born < 1200 ? 0 : drawnLength(s.r, s.s, penY)
        drawn += (target - drawn) * (1 - Math.pow(0.88, dt / 16.7))
        if (Math.abs(target - drawn) < 0.5) drawn = target
      }
      const pr = panel?.getBoundingClientRect()
      const next = [sy, drawn.toFixed(1), vw, vh, pr?.top, pr?.left, pr?.width, pr?.height].join('|')
      if (next === sig) return
      sig = next
      paint(sy, pr)
    }

    let queued = 0
    const rebuild = () => {
      if (alive && !queued)
        queued = requestAnimationFrame(() => {
          queued = 0
          if (alive) build()
        })
    }
    const ro = new ResizeObserver(rebuild)
    ro.observe(document.body)
    window.addEventListener('resize', rebuild)
    document.fonts?.ready.then(rebuild)
    const off = onFrame(frame)
    return () => {
      alive = false
      off()
      ro.disconnect()
      window.removeEventListener('resize', rebuild)
      cancelAnimationFrame(queued)
    }
  }, [])

  return (
    <>
      <canvas ref={backRef} className="brush" aria-hidden />
      <canvas ref={frontRef} className="brush front" aria-hidden />
    </>
  )
}
