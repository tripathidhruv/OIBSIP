// Pure geometry for the scroll brush: waypoints in, evenly spaced ribbon samples out. No DOM here.

/** Waypoint. `front` 1 = drawn on the front layer, over the titles; `k` width multiplier;
 *  `ring` 0..1 blends the free twist toward the ring's own side (`rc`) and width (`rw`). */
export type Pt = { x: number; y: number; front: number; k: number; ring: number; rc: number; rw: number }

export type Samples = {
  n: number
  length: number
  x: Float32Array
  y: Float32Array
  s: Float32Array
  nx: Float32Array
  ny: Float32Array
  front: Uint8Array
  k: Float32Array
  /** -1..1: sign = which face of the ribbon shows, magnitude = how square-on it faces the viewer */
  c: Float32Array
  /** width factor from the twist */
  wf: Float32Array
  /** pen-line y at which each sample gets painted */
  r: Float32Array
}

const KEYS = ['x', 'y', 'front', 'k', 'ring', 'rc', 'rw'] as const

const lerp = (a: Pt, b: Pt, t: number): Pt => {
  const o = {} as Pt
  for (const key of KEYS) o[key] = a[key] + (b[key] - a[key]) * t
  return o
}

/** Chaikin corner cutting. Keeps both endpoints, doubles the point count per pass. */
export function chaikin(pts: Pt[], iterations: number): Pt[] {
  let p = pts
  for (let it = 0; it < iterations; it++) {
    const out = [p[0]]
    for (let i = 0; i < p.length - 1; i++) out.push(lerp(p[i], p[i + 1], 0.25), lerp(p[i], p[i + 1], 0.75))
    out.push(p[p.length - 1])
    p = out
  }
  return p
}

/** Resample at even arc spacing and derive normals, twist and reveal thresholds. */
export function sample(pts: Pt[], spacing: number, twistPeriod: number, minRate: number): Samples {
  const picked: Pt[] = []
  const at: number[] = []
  let acc = 0
  let next = 0
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i]
    const b = pts[i + 1]
    const seg = Math.hypot(b.x - a.x, b.y - a.y)
    while (next <= acc + seg) {
      picked.push(lerp(a, b, seg ? (next - acc) / seg : 0))
      at.push(next)
      next += spacing
    }
    acc += seg
  }

  const n = picked.length
  const S: Samples = {
    n,
    length: n ? at[n - 1] : 0,
    x: new Float32Array(n),
    y: new Float32Array(n),
    s: Float32Array.from(at),
    nx: new Float32Array(n),
    ny: new Float32Array(n),
    front: new Uint8Array(n),
    k: new Float32Array(n),
    c: new Float32Array(n),
    wf: new Float32Array(n),
    r: new Float32Array(n),
  }
  picked.forEach((p, i) => {
    S.x[i] = p.x
    S.y[i] = p.y
    S.front[i] = p.front > 0.5 ? 1 : 0
    S.k[i] = p.k
    const phase = (2 * Math.PI * at[i]) / twistPeriod + 0.9 * Math.sin(at[i] / 1300)
    const c = Math.cos(phase)
    S.c[i] = c + (p.rc - c) * p.ring
    const wf = Math.max(0.14, Math.abs(c))
    S.wf[i] = wf + (p.rw - wf) * p.ring
  })
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - 1)
    const b = Math.min(n - 1, i + 1)
    const tx = S.x[b] - S.x[a]
    const ty = S.y[b] - S.y[a]
    const len = Math.hypot(tx, ty) || 1
    S.nx[i] = -ty / len
    S.ny[i] = tx / len
  }
  S.r = revealThresholds(S.y, S.s, minRate)
  return S
}

/** Pen-line y needed to paint each sample: follows y going down, and still costs
 *  `minRate` px of scroll per px of path where the path runs sideways or climbs (loops). */
export function revealThresholds(y: Float32Array, s: Float32Array, minRate: number): Float32Array {
  const r = new Float32Array(y.length)
  for (let i = 0; i < y.length; i++) r[i] = i ? Math.max(r[i - 1] + minRate * (s[i] - s[i - 1]), y[i]) : y[0]
  return r
}

/** Arc length painted when the pen line sits at document y `penY`. */
export function drawnLength(r: Float32Array, s: Float32Array, penY: number): number {
  const n = r.length
  if (!n || penY <= r[0]) return 0
  if (penY >= r[n - 1]) return s[n - 1]
  let lo = 0
  let hi = n - 1
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (r[mid] < penY) lo = mid
    else hi = mid
  }
  return s[lo] + ((penY - r[lo]) / (r[hi] - r[lo] || 1)) * (s[hi] - s[lo])
}
