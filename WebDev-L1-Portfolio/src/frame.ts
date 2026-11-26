import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { reduced, scroll } from './fx'

// One frame loop for the page: Lenis moves the page first, then subscribers draw, so canvases
// pinned to the viewport (the brush) never trail the content by a frame.
const lenis = reduced ? null : new Lenis({ anchors: true })
lenis?.on('scroll', (l) => {
  scroll.v = l.velocity
})

const subs = new Set<() => void>()

export function onFrame(f: () => void) {
  subs.add(f)
  return () => {
    subs.delete(f)
  }
}

const loop = (t: number) => {
  lenis?.raf(t)
  subs.forEach((f) => f())
  requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
