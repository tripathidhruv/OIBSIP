// Self-check for the brush geometry. Run: node scripts/brushPath.check.ts
import assert from 'node:assert/strict'
import { chaikin, drawnLength, revealThresholds, sample } from '../src/brushPath.ts'
import type { Pt } from '../src/brushPath.ts'

const P = (x: number, y: number, o: Partial<Pt> = {}): Pt => ({ x, y, front: 0, k: 1, ring: 0, rc: 0, rw: 0, ...o })

// chaikin: keeps both endpoints, doubles the point count per pass, lerps every field
const line = [P(0, 0), P(100, 0), P(100, 100)]
const smooth = chaikin(line, 2)
assert.equal(smooth.length, line.length * 4)
assert.deepEqual([smooth[0].x, smooth[0].y], [0, 0])
assert.deepEqual([smooth.at(-1)!.x, smooth.at(-1)!.y], [100, 100])
const ramp = chaikin([P(0, 0, { k: 0 }), P(10, 0, { k: 1 })], 3)
assert.ok(ramp.every((p, i, a) => i === 0 || p.k >= a[i - 1].k), 'k lerps monotonically')

// sample: even arc spacing, unit normals, ring values override the free twist
const S = sample([P(0, 0), P(0, 1000), P(500, 1000)], 5, 900, 0.25)
for (let i = 1; i < S.n; i++) assert.ok(Math.abs(Math.hypot(S.x[i] - S.x[i - 1], S.y[i] - S.y[i - 1]) - 5) < 1, `gap at ${i}`)
assert.ok(Math.abs(S.length - 1500) < 6, `length ${S.length}`)
for (let i = 0; i < S.n; i++) assert.ok(Math.abs(Math.hypot(S.nx[i], S.ny[i]) - 1) < 1e-3, `normal ${i}`)
for (let i = 0; i < S.n; i++) assert.ok(S.wf[i] >= 0.14 - 1e-6 && Math.abs(S.c[i]) <= 1 + 1e-6)
const R = sample([P(0, 0, { ring: 1, rc: -0.5, rw: 0.7 }), P(0, 100, { ring: 1, rc: -0.5, rw: 0.7 })], 5, 900, 0.25)
assert.ok(Math.abs(R.c[3] + 0.5) < 1e-6 && Math.abs(R.wf[3] - 0.7) < 1e-6, 'ring override')

// revealThresholds: never decrease, never below y, keep advancing while the path climbs back up
const y = Float32Array.from([0, 100, 200, 150, 100, 150, 300])
const s = Float32Array.from([0, 100, 200, 250, 300, 350, 500])
const r = revealThresholds(y, s, 0.5)
for (let i = 1; i < r.length; i++) {
  assert.ok(r[i] > r[i - 1], `r rises at ${i}`)
  assert.ok(r[i] >= y[i], `r >= y at ${i}`)
}
assert.equal(r[3], 225)
assert.equal(r[6], 350)

// drawnLength: 0 above the path, all of it below, monotonic between
assert.equal(drawnLength(r, s, -10), 0)
assert.equal(drawnLength(r, s, 1e6), 500)
assert.equal(drawnLength(r, s, 225), 250)
let prev = 0
for (let pen = 0; pen <= 400; pen += 7) {
  const d = drawnLength(r, s, pen)
  assert.ok(d >= prev, `monotonic at ${pen}`)
  prev = d
}

console.log('brushPath ok')
