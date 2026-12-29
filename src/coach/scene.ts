import * as T from 'three'
import { createCoach } from './skin'
import { propsFor } from './props'
import {
  solve,
  sample,
  envelope,
  project,
  type Joints,
  plus,
  scale,
  mix,
  sub,
  UP,
  FRONT,
  norm,
} from './pose'
import type { Exercise, V } from '../data/types'

let meshData: Promise<ArrayBuffer> | undefined
function loadMesh() {
  if (!meshData)
    meshData = fetch('/coach.mesh')
      .then((r) => {
        if (!r.ok) throw Error('Could not load coach')
        return r.arrayBuffer()
      })
      .catch((e) => {
        meshData = undefined
        throw e
      })
  return meshData
}
export interface View {
  yaw: number
  zoom: number
  tilt: number
  mirror: boolean
  t: number
}
export async function makeScene(canvas: HTMLCanvasElement, e: Exercise, current: View) {
  if (e.base) e = { ...e, id: e.base }
  const buf = await loadMesh()
  const r = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' })
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 40)
  const coach = createCoach(buf, e)
  scene.add(coach.mesh)
  const light = (x: number, y: number, z: number, intensity: number, color = 0xffffff) => {
    const l = new T.DirectionalLight(color, intensity)
    l.position.set(x, y, z)
    scene.add(l)
  }
  scene.add(new T.HemisphereLight(0xe3f0ff, 0xaabbd0, 1.42))
  light(3, 5, 4, 1.84)
  light(-4, 2, -3, 2.4, 0xb6ffe7)
  light(2, 1, -4, 0.64)
  const texCanvas = document.createElement('canvas')
  texCanvas.width = 256
  texCanvas.height = 128
  const ctx = texCanvas.getContext('2d')!
  ctx.scale(1, 0.5)
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
  g.addColorStop(0, 'rgba(0,0,0,.68)')
  g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 256)
  const tex = new T.CanvasTexture(texCanvas)
  const shadow = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.65, depthWrite: false }),
  )
  shadow.rotation.x = -Math.PI * 0.5
  scene.add(shadow)
  const grid = new T.GridHelper(4, 20, 0x597379, 0x597379)
  const mat = grid.material as T.Material
  mat.transparent = true
  mat.opacity = 0.12
  mat.depthWrite = false
  grid.position.y = -0.018
  scene.add(grid)
  let propScene = new T.Group()
  scene.add(propScene)
  let lastMirror = current.mirror,
    props = propsFor(propScene, e, lastMirror)
  const disposeObjects = (s: T.Object3D) => {
    s.traverse((obj) => {
      if (obj instanceof T.Mesh || obj instanceof T.LineSegments) {
        obj.geometry.dispose()
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose())
        else obj.material.dispose()
      }
    })
  }
  let lastT = -1,
    lastYaw = 9999,
    lastZoom = -1,
    lastTilt = -100,
    width = 0,
    height = 0
  let j: Joints
  function render(v: View) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    const resize = w !== width || h !== height,
      flip = v.mirror !== lastMirror
    if (
      !resize &&
      !flip &&
      lastT === v.t &&
      lastYaw === v.yaw &&
      lastZoom === v.zoom &&
      lastTilt === v.tilt
    )
      return
    if (resize) {
      r.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      r.setSize(w, h, false)
      width = w
      height = h
    }
    if (flip) {
      disposeObjects(propScene)
      scene.remove(propScene)
      propScene = new T.Group()
      scene.add(propScene)
      props = propsFor(propScene, e, v.mirror)
    }
    if (v.t !== lastT || flip) {
      j = coach.pose(sample(e.poses, v.t, v.mirror), v.mirror)
      props(j)
      const bounds = envelope(Object.values(j), 0.12)
      shadow.position.set(bounds.center[0], -0.012, bounds.center[2])
      shadow.scale.set(Math.max(0.86, bounds.size[0] * 1.18), Math.max(0.82, bounds.size[2] * 1.15), 1)
    }
    if (resize || flip || v.yaw !== lastYaw || v.zoom !== lastZoom || v.tilt !== lastTilt) {
      const angle = (v.yaw * Math.PI) / 180,
        tilt = (v.tilt * Math.PI) / 180
      const points = Array.from({ length: Math.max(4, e.poses.length * 2 - 1) }, (_, i) =>
        solve(sample(e.poses, i / (Math.max(4, e.poses.length * 2 - 1) - 1), v.mirror)),
      )
      const proj = points.flatMap((pts) => Object.values(pts).map((p) => project(p, v.yaw, v.tilt)))
      const { size, center } = envelope(proj, 0.147)
      const sy = (Math.max(size[1], (size[0] * h) / w) * 1.06) / v.zoom
      const sx = (sy * w) / h
      // Center on the desired joint group when the user requests a closer look.
      const close = points.map((f) => {
        const side = v.mirror ? 'R' : 'L'
        if (e.primary.includes('neck')) return mix(f.head, f.chest)
        if (e.primary.some((m) => ['hands', 'forearms'].includes(m)))
          return mix(f[`hand${side}`], f[`wrist${side}`])
        if (e.primary.some((m) => ['feet', 'shins', 'calves'].includes(m)))
          return mix(f[`ankle${side}`], f[`knee${side}`], 0.17)
        if (
          e.primary.some((m) =>
            ['shoulders', 'biceps', 'triceps', 'chest', 'traps', 'upper back'].includes(m),
          )
        )
          return f.chest
        return mix(f.hip, f[`knee${side}`], 0.15)
      })
      const aim = mix(
        center,
        envelope(close.map((p) => project(p, v.yaw, v.tilt))).center,
        Math.min(1, Math.max(0, v.zoom - 1)),
      )
      const toward: V = [
        Math.sin(angle) * Math.cos(tilt),
        Math.sin(tilt),
        Math.cos(angle) * Math.cos(tilt),
      ]
      const across: V = [Math.cos(angle), 0, -Math.sin(angle)],
        up: V = [-Math.sin(angle) * Math.sin(tilt), Math.cos(tilt), -Math.cos(angle) * Math.sin(tilt)]
      const target = plus(plus(scale(across, aim[0]), scale(up, aim[1])), scale(toward, aim[2]))
      camera.position.set(...plus(target, scale(toward, 6)))
      camera.lookAt(...target)
      camera.left = -sx / 2
      camera.right = sx / 2
      camera.top = sy / 2
      camera.bottom = -sy / 2
      camera.updateProjectionMatrix()
    }
    r.render(scene, camera)
    lastT = v.t
    lastMirror = v.mirror
    lastYaw = v.yaw
    lastZoom = v.zoom
    lastTilt = v.tilt
  }
  return {
    render,
    dispose: () => {
      tex.dispose()
      disposeObjects(scene)
      r.dispose()
    },
  }
}
