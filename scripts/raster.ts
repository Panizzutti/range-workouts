// CPU rasterizer for exercise proof sheets and offline library art.
import * as T from 'three'
import { solve, sample, project, norm, envelope, dot } from '../src/coach/pose'
import type { Exercise } from '../src/data/types'
const light = norm([0.48, 0.78, 0.7])
/** Match the interactive athlete shader. The offline renders are already
 * supersampled for the small screens on which they appear. */
function studio(c: number[], n: number[], p: T.Vector3, world: T.Vector3, centers: T.Vector4[]) {
  let shade = 0
  for (const s of centers) {
    const dx = s.x - p.x,
      dy = s.y - p.y,
      dz = s.z - p.z
    const facing = dx * world.x + dy * world.y + dz * world.z
    if (facing <= 0) continue
    const d2 = dx * dx + dy * dy + dz * dz + 0.0004
    shade += (facing * s.w * s.w) / (Math.sqrt(d2) * (d2 + s.w * s.w))
  }
  const floor = Math.min(1, Math.max(0, p.y / 0.07))
  const occlusion = Math.max(0.27, 1 - 0.78 * shade) * (0.48 + 0.52 * floor * floor * (3 - 2 * floor))
  const [x, y, z] = n
  const key = Math.max(0, -0.562 * x + 0.694 * y + 0.449 * z)
  const fill = Math.max(0, 0.317 * x + 0.382 * y + 0.867 * z)
  const rim = Math.max(0, 0.921 * x + 0.343 * y - 0.18 * z)
  const back = Math.max(0, -0.953 * x + 0.17 * y - 0.249 * z)
  const edge = (1 - Math.abs(z)) ** 4
  const gloss = Math.max(0, -0.389 * x + 0.507 * y + 0.768 * z) ** 22
  const glint = Math.max(0, 0.765 * x + 0.301 * y + 0.569 * z) ** 35
  const tint = Math.max(c[1] - c[0], c[2] - c[1]) >= 0.24 ? 0.23 : 0
  const base = key * 0.785 + fill * 0.235 + rim * 0.375 + tint
  const gl = 0.46 * rim ** 4 + glint * 0.13
  const bounce = 0.36 * back ** 3 + edge * 0.091
  return c.map((v, k) => {
    const a = ([0.116, 0.144, 0.186][k] + base) * v
    const b = [0.49, 0.85, 1][k] * gl + [0.31, 0.98, 0.8][k] * bounce + gloss * 0.103
    const value = (a + b) * occlusion
    return Math.min(255, 255 * (value <= 0.0031308 ? 12.92 * value : 1.055 * value ** (1 / 2.4) - 0.055))
  })
}

export function draw(
  scene: T.Scene,
  e: Exercise,
  yaw: number,
  opts: {
    width: number
    height: number
    phase: number
    tilt?: number
    mirror?: boolean
    stable?: boolean
    shaded?: boolean
    padding?: number
  },
) {
  const {
    width: W,
    height: H,
    phase,
    tilt = 8,
    mirror = false,
    stable = false,
    shaded = false,
    padding = 0.153,
  } = opts
  const zbuf = new Float32Array(W * H).fill(-10000),
    pixels = Buffer.alloc(W * H * 3)
  const cloud = stable
    ? Array.from(
        { length: Math.max(3, 2 * e.poses.length - 1) },
        (_, i) => i / Math.max(2, 2 * e.poses.length - 2),
      )
    : [phase]
  const points = cloud.flatMap((t) =>
    Object.values(solve(sample(e.poses, t, mirror))).map((p) => project(p, yaw, tilt)),
  )
  const { size, center } = envelope(points, padding)
  const k = Math.min(W / size[0], H / size[1])
  for (let i = 0; i < zbuf.length; i++) {
    const u = (i % W) / W - 0.5,
      v = i / W / H - 0.39
    const light = shaded ? Math.max(0, 1.08 - (u * u + v * v) * 3.2) : 0
    pixels[3 * i] = shaded ? 21 + light * 17 : 24
    pixels[3 * i + 1] = shaded ? 29 + light * 22 : 35
    pixels[3 * i + 2] = shaded ? 33 + light * 21 : 39
  }
  if (shaded) {
    const body = solve(sample(e.poses, phase, mirror))
    for (const [label, p] of Object.entries(body)) {
      if (p[1] > 0.19 || label === 'nose') continue
      const [x, y] = project([p[0], 0, p[2]], yaw, tilt)
      const cx = x * k + W / 2 - center[0] * k,
        cy = (center[1] - y) * k + H / 2
      const rx = k * (label.startsWith('toe') || label.startsWith('ankle') ? 0.19 : 0.27)
      const ry = rx * (0.15 + 0.72 * Math.abs(Math.sin((tilt * Math.PI) / 180)))
      for (let j = Math.max(0, Math.floor(cy - ry)); j < Math.min(H, cy + ry); j++)
        for (let i = Math.max(0, Math.floor(cx - rx)); i < Math.min(W, cx + rx); i++) {
          const distance = ((i - cx) / rx) ** 2 + ((j - cy) / ry) ** 2
          if (distance > 1) continue
          const intensity = 1 - 0.68 * (1 - distance) ** 2 * (1 - p[1] / 0.24)
          const offset = 3 * (j * W + i)
          for (let c = 0; c < 3; c++) pixels[offset + c] *= intensity
        }
    }
  }
  scene.updateMatrixWorld(true)
  scene.traverse((obj) => {
    if (!(obj instanceof T.Mesh) || !obj.visible) return
    const g = obj.geometry as T.BufferGeometry
    const pos = g.getAttribute('position'),
      no = g.getAttribute('normal'),
      cc = g.getAttribute('color')
    const normalMatrix = new T.Matrix3().getNormalMatrix(obj.matrixWorld)
    const fallback = obj.material.color?.toArray()
    const centers = obj.material.uniforms?.centers?.value
    const vs = Array.from({ length: pos.count }, (_, i) => {
      const worldPos = new T.Vector3().fromBufferAttribute(pos, i).applyMatrix4(obj.matrixWorld)
      const worldNormal = new T.Vector3()
        .fromBufferAttribute(no, i)
        .applyMatrix3(normalMatrix)
        .normalize()
      const [x, y, z] = project(worldPos.toArray(), yaw, tilt)
      const normal = project(worldNormal.toArray(), yaw, tilt)
      const brightness =
        0.42 + 0.65 * Math.max(0, dot(normal, light)) + 0.26 * (1 - Math.abs(normal[2])) ** 4
      const color = cc ? [cc.getX(i), cc.getY(i), cc.getZ(i)] : fallback
      return [
        (x - center[0]) * k + W / 2,
        (center[1] - y) * k + H / 2,
        z,
        ...(centers
          ? studio(color, normal, worldPos, worldNormal, centers)
          : color.map((f: number) => Math.min(255, 255 * Math.pow(f * brightness, 0.4545)))),
      ]
    })
    const idx = g.index?.array || vs.map((v, i) => i)
    for (let i = 0; i < idx.length; i += 3) {
      const a = vs[idx[i]],
        b = vs[idx[i + 1]],
        c = vs[idx[i + 2]]
      const minX = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))),
        maxX = Math.min(W - 1, Math.ceil(Math.max(a[0], b[0], c[0])))
      const minY = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))),
        maxY = Math.min(H - 1, Math.ceil(Math.max(a[1], b[1], c[1])))
      const bx = b[0] - a[0],
        by = b[1] - a[1],
        cx = c[0] - a[0],
        cy = c[1] - a[1],
        area = bx * cy - cx * by
      if (!area) continue
      for (let y = minY; y <= maxY; y++)
        for (let x = minX; x <= maxX; x++) {
          const px = x - a[0],
            py = y - a[1],
            u = (px * cy - py * cx) / area,
            v = (py * bx - px * by) / area
          if (u < 0 || v < 0 || u + v > 1) continue
          const w = 1 - u - v,
            z = w * a[2] + u * b[2] + v * c[2],
            p = y * W + x
          if (z < zbuf[p]) continue
          const op = obj.material.opacity
          if (op > 0.95) zbuf[p] = z
          for (let ch = 0; ch < 3; ch++)
            pixels[3 * p + ch] = Math.round(
              (1 - op) * pixels[3 * p + ch] + op * (w * a[ch + 3] + u * b[ch + 3] + v * c[ch + 3]),
            )
        }
    }
  })
  return pixels
}
