import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { pointer, reduced } from './fx'

// Custom three.js rather than Inspira UI / Animate UI: neither ships standalone chrome 3D objects for React.

export type Floater = {
  kind: 'plane' | 'mug' | 'key' | 'ring'
  /** centre as a fraction of the canvas, size as a fraction of its width */
  x: number
  y: number
  size: number
  minPx?: number
  color: number
  /** mouse parallax factor, sign flips direction */
  drift: number
  /** radians per second around Y; 0 = gentle wobble only */
  spin: number
  tilt: [number, number, number]
  /** overrides below 700px wide */
  narrow?: { x?: number; y?: number; size?: number }
}

const metal = (color: number) =>
  new THREE.MeshPhysicalMaterial({ color, metalness: 1, roughness: 0.16, iridescence: 1, iridescenceIOR: 1.9, envMapIntensity: 1.5, side: THREE.DoubleSide })

function build(kind: Floater['kind'], color: number): THREE.Object3D {
  const m = metal(color)
  const g = new THREE.Group()
  const add = (geo: THREE.BufferGeometry, pos: [number, number, number] = [0, 0, 0], mat: THREE.Material = m) => {
    const mesh = new THREE.Mesh(geo, mat)
    mesh.position.set(...pos)
    g.add(mesh)
    return mesh
  }
  if (kind === 'ring') {
    add(new THREE.TorusGeometry(0.34, 0.15, 40, 120))
  } else if (kind === 'plane') {
    // Folded paper dart: two wings and a keel, nose on +Z.
    const N = [0, 0.02, 0.95], WL = [-0.78, 0.14, -0.75], WR = [0.78, 0.14, -0.75]
    const TL = [-0.06, 0.14, -0.75], TR = [0.06, 0.14, -0.75], K = [0, -0.34, -0.62]
    const geo = new THREE.BufferGeometry()
    const tris = [[N, WL, TL], [N, TR, WR], [N, TL, K], [N, K, TR]].map((t) => t.map((p) => new THREE.Vector3(...p)))
    // Flat faces reflect one flat colour. Fanning each corner's normal away from the face
    // centre fakes a slight curve so the metal picks up a gradient.
    const normals = tris.flatMap(([a, b, c]) => {
      const face = b.clone().sub(a).cross(c.clone().sub(a)).normalize()
      const mid = a.clone().add(b).add(c).divideScalar(3)
      return [a, b, c].map((v) => v.clone().sub(mid).normalize().multiplyScalar(0.55).add(face).normalize())
    })
    geo.setAttribute('position', new THREE.Float32BufferAttribute(tris.flat().flatMap((v) => v.toArray()), 3))
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals.flatMap((v) => v.toArray()), 3))
    add(geo)
  } else if (kind === 'mug') {
    const wall = [[0, -0.42], [0.3, -0.42], [0.34, -0.38], [0.38, 0.42], [0.33, 0.42], [0.3, -0.34], [0, -0.34]]
    add(new THREE.LatheGeometry(wall.map(([x, y]) => new THREE.Vector2(x, y)), 72))
    add(new THREE.TorusGeometry(0.2, 0.05, 20, 48, Math.PI), [0.35, 0, 0]).rotation.z = -Math.PI / 2
    add(new THREE.CircleGeometry(0.325, 48), [0, 0.3, 0], new THREE.MeshStandardMaterial({ color: 0x2b1709, roughness: 0.25, metalness: 0.3 })).rotation.x = -Math.PI / 2
  } else {
    add(new THREE.TorusGeometry(0.22, 0.075, 24, 64), [0, 0.42, 0])
    add(new THREE.CylinderGeometry(0.055, 0.055, 0.82, 24), [0, -0.2, 0])
    add(new THREE.BoxGeometry(0.2, 0.08, 0.08), [0.11, -0.52, 0])
    add(new THREE.BoxGeometry(0.14, 0.08, 0.08), [0.08, -0.36, 0])
  }
  return g
}

export default function Floaters({ items, className = '' }: { items: Floater[]; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
    } catch {
      return // no WebGL: the page simply has no floating objects
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping

    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    const violet = new THREE.DirectionalLight(0x7c4aeb, 4)
    violet.position.set(-2, 1, 2)
    const blue = new THREE.DirectionalLight(0x4d8dff, 3)
    blue.position.set(2, -1, 1.5)
    scene.add(violet, blue)

    // Pixel-space orthographic camera: object positions and sizes are plain CSS pixels.
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -4000, 4000)
    const objects = items.map((f) => {
      const o = build(f.kind, f.color)
      scene.add(o)
      return o
    })

    let w = 0
    let h = 0
    const resize = () => {
      w = canvas.clientWidth
      h = canvas.clientHeight
      if (!w || !h) return
      renderer.setSize(w, h, false)
      camera.left = -w / 2
      camera.right = w / 2
      camera.top = h / 2
      camera.bottom = -h / 2
      camera.updateProjectionMatrix()
    }
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    resize()

    let visible = true
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(canvas)

    let cx = 0
    let cy = 0
    let raf = 0
    const tick = (ms: number) => {
      raf = requestAnimationFrame(tick)
      if (!visible || !w) return
      const t = reduced ? 0 : ms / 1000
      cx += (pointer.x - cx) * 0.06
      cy += (pointer.y - cy) * 0.06
      const turn = reduced ? 0 : window.scrollY * 0.0025
      items.forEach((f, i) => {
        const o = objects[i]
        const n = w < 700 ? f.narrow : undefined
        const size = Math.max((n?.size ?? f.size) * w, f.minPx ?? 0)
        o.scale.setScalar(size)
        o.position.set(
          ((n?.x ?? f.x) - 0.5) * w + cx * 80 * f.drift,
          (0.5 - (n?.y ?? f.y)) * h - cy * 56 * f.drift + Math.sin(t * 1.5 + i * 1.7) * size * 0.07,
          0,
        )
        o.rotation.set(
          f.tilt[0] + cy * 0.9 + Math.sin(t * 0.8 + i) * 0.12,
          f.tilt[1] + cx * 1.3 + (f.spin ? t * f.spin + turn : Math.sin(t * 0.6 + i * 2) * 0.28),
          f.tilt[2] + Math.cos(t * 0.7 + i) * 0.1,
        )
      })
      renderer.render(scene, camera)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose()
          ;(o.material as THREE.Material).dispose()
        }
      })
      pmrem.dispose()
      renderer.dispose()
    }
  }, [items])

  return <canvas ref={ref} className={`floaters ${className}`} aria-hidden />
}
