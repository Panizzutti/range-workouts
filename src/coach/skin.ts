import { studioFinish, updateLights } from './lighting'
import { curledHand, grips, gripMatrix } from './grasp'
import { Matrix4, Vector3, Color, BufferGeometry, DynamicDrawUsage, BufferAttribute, Mesh } from 'three'
import {
  plus,
  scale,
  sub,
  perp,
  cross,
  norm,
  length,
  mix,
  UP,
  RIGHT,
  FRONT,
  sides,
  resolve,
  solve,
  type Joints,
} from './pose'
import { PRIMARY, SECONDARY, type MuscleFocus } from './focus'
import { muscles } from '../data/types'
import type { Exercise, Pose, V } from '../data/types'

type Bind = [V, V, V, number?, number?]
function transform([anchor, end, side, width = 1, scaleLength]: Bind) {
  const direction = sub(end, anchor),
    y = norm(direction),
    x = perp(y, side),
    z = cross(x, y)
  return new Matrix4()
    .makeBasis(
      new Vector3(...scale(x, width)),
      new Vector3(...scale(y, scaleLength ?? length(direction))),
      new Vector3(...scale(z, width)),
    )
    .setPosition(...anchor)
}
function localAxes(p: Required<Pose>, j: Joints): Matrix4[] {
  const { pelvis, shoulders, spine, neck, gaze } = p
  const chestForward = norm(cross(shoulders, spine), FRONT)
  const headAcross = norm(cross(neck, gaze), shoulders)
  const delta = sub(j.waist, mix(j.hip, j.chest, 0.26 / 0.55)),
    width = 1.066
  // Bend at the waist while preserving upper-body length.
  const bones: Bind[] = [
    [
      j.hip,
      plus(
        j.hip,
        norm(
          sub(spine, scale(pelvis, pelvis[0] * spine[0] + pelvis[1] * spine[1] + pelvis[2] * spine[2])),
          spine,
        ),
      ),
      pelvis,
      width,
      0.54,
    ],
    [plus(j.hip, delta), plus(j.chest, delta), norm(mix(pelvis, shoulders, 0.36)), width],
    [plus(j.hip, scale(delta, 1.4)), plus(j.chest, scale(p.scapula, 0.25)), shoulders, 1.1, 0.55],
    [j.chest, j.head, norm(mix(shoulders, headAcross, 0.48)), 1.08],
    [j.head, plus(j.head, norm(cross(gaze, headAcross), neck)), headAcross, 1.033, 1.015],
  ]
  for (const [i, s] of sides.entries()) {
    const arm = p.arm[i],
      fore = p.elbow[i],
      thigh = p.thigh[i],
      shin = p.shin[i],
      foot = p.foot[i]
    // Bend planes locate the elbows and knees. Blend toward the trunk axis
    // as a joint straightens to avoid a flip at full extension.
    const byElbow = cross(fore, arm)
    const byKnee = cross(thigh, shin)
    const base = norm(
      plus(scale(shoulders, 1 - Math.abs(arm[0]) * 0.65), scale(chestForward, -arm[0] * 0.85)),
      RIGHT,
    )
    const armSide = norm(plus(byElbow, scale(base, 0.28)), base)
    const legSide = norm(plus(byKnee, scale(pelvis, 0.32)), pelvis)
    const toeSide = norm(cross(foot, shin), legSide)
    const handSide = norm(plus(armSide, scale(shoulders, 0.15)), armSide)
    bones.push(
      [j[`shoulder${s}`], j[`elbow${s}`], armSide, 1.16],
      [j[`elbow${s}`], j[`wrist${s}`], armSide, 1.094],
      [j[`wrist${s}`], j[`hand${s}`], handSide, 1.05],
      [j[`thigh${s}`], j[`knee${s}`], legSide, 1.013],
      [j[`knee${s}`], j[`ankle${s}`], norm(plus(legSide, scale(toeSide, 0.5)), legSide), 1.04],
      [j[`ankle${s}`], j[`toe${s}`], toeSide, 1.095, 0.177],
    )
  }
  return bones.map(transform)
}
function neutral(rest: V[]) {
  const [hip, chest, head, shoulder, elbow, wrist, hand, thigh, knee, ankle] = rest
  const base: Bind = [hip, chest, RIGHT]
  const bones: Bind[] = [base, base, base, [chest, head, RIGHT], [head, plus(head, UP), RIGHT]]
  for (const sign of [1, -1]) {
    const f = (a: V): V => [sign * a[0], a[1], a[2]]
    const armSide = norm(cross(sub(f(wrist), f(elbow)), sub(f(elbow), f(shoulder))))
    const legSide = norm(cross(sub(f(knee), f(thigh)), sub(f(ankle), f(knee))))
    bones.push(
      [f(shoulder), f(elbow), armSide],
      [f(elbow), f(wrist), armSide],
      [f(wrist), f(hand), armSide],
      [f(thigh), f(knee), legSide],
      [f(knee), f(ankle), legSide],
      [f(ankle), plus(f(ankle), FRONT), RIGHT, 1, 0.177],
    )
  }
  return bones.map((b) => transform(b).invert())
}

// Pigments and muscle IDs are baked into the rest mesh. Panel edges have
// coincident vertices for crisp borders even at high magnification.
const finish = [
  0x253341, // charcoal undersuit
  0xe9f0f3, // pearl
  0xabbcc6, // brushed alloy
  0x94a9b5, // glove
  0x667783, // collar
  0x6bb2b4, // trim
  0x19232b, // inset
  0x758693, // slate
  0x42525e, // deep slate
  0x8c9fae, // backing
]
const seams = new WeakMap<ArrayBuffer, { indices: Uint32Array; copies: Uint32Array }>()
// Weld normals across the UV-like splits in the surface. Keep colored
// vertices split for drawing. Build the correspondence once per asset.
function welded(buf: ArrayBuffer, n: number, triangles: Uint16Array) {
  const cache = seams.get(buf)
  if (cache) return cache
  const dv = new DataView(buf)
  const seen = new Map<number, number>()
  const copies: number[] = []
  const mapped = new Set<number>()
  const table = Uint16Array.from({ length: n }, (_, i) => {
    const offset = 128 + i * 16
    mapped.add(dv.getUint8(offset + 15))
    const key = dv.getUint16(offset, true) * 4294967296 + dv.getUint32(offset + 2, true)
    const found = seen.get(key)
    if (found !== undefined) {
      copies.push(i * 3, found * 3)
      return found
    }
    seen.set(key, i)
    return i
  })
  // During an update an old cached suit may lack region IDs. Prefer
  // the labeled SVG fallback over displaying a misleading unlit pose.
  if (!muscles.every((_, i) => mapped.has(i + 1))) throw Error('Coach panels unavailable')
  const result = {
    indices: Uint32Array.from(triangles, (i) => table[i] * 3),
    copies: Uint32Array.from(copies),
  }
  seams.set(buf, result)
  return result
}
// Accumulate area-weighted normals directly into the dynamic buffer. The
// three vertices in each face already reference their shared seam offsets.
function smoothNormals(
  position: Float32Array,
  normal: Float32Array,
  indices: Uint32Array,
  copies: Uint32Array,
) {
  normal.fill(0)
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i],
      b = indices[i + 1],
      c = indices[i + 2]
    const abx = position[a] - position[b],
      aby = position[a + 1] - position[b + 1],
      abz = position[a + 2] - position[b + 2]
    const cbx = position[c] - position[b],
      cby = position[c + 1] - position[b + 1],
      cbz = position[c + 2] - position[b + 2]
    const x = cby * abz - cbz * aby,
      y = cbz * abx - cbx * abz,
      z = cbx * aby - cby * abx
    normal[a] += x
    normal[a + 1] += y
    normal[a + 2] += z
    normal[b] += x
    normal[b + 1] += y
    normal[b + 2] += z
    normal[c] += x
    normal[c + 1] += y
    normal[c + 2] += z
  }
  for (let i = 0; i < normal.length; i += 3) {
    const x = normal[i],
      y = normal[i + 1],
      z = normal[i + 2]
    const lengthSq = x * x + y * y + z * z
    if (lengthSq > 0) {
      const inv = 1 / Math.sqrt(lengthSq)
      normal[i] = x * inv
      normal[i + 1] = y * inv
      normal[i + 2] = z * inv
    } else normal[i + 1] = 1
  }
  for (let i = 0; i < copies.length; i += 2) {
    const a = copies[i],
      b = copies[i + 1]
    normal[a] = normal[b]
    normal[a + 1] = normal[b + 1]
    normal[a + 2] = normal[b + 2]
  }
}

export function createCoach(buf: ArrayBuffer, e: Exercise) {
  const dv = new DataView(buf),
    n = dv.getUint32(0, true),
    faces = dv.getUint32(4, true)
  if (n > 65000 || n < 1000 || buf.byteLength !== 128 + n * 16 + faces * 6)
    throw Error('Invalid coach file')
  const rest = Array.from(
    { length: 10 },
    (_, i) => Array.from(new Float32Array(buf, 8 + i * 12, 3)) as V,
  )
  const bind = neutral(rest),
    raw = new Uint8Array(buf, 128, n * 16)
  const pos = new Float32Array(n * 3),
    out = pos.slice(),
    colors = pos.slice()
  const palette = finish.map((v) => new Color(v))
  const highlight = new Color(PRIMARY),
    secondary = new Color(SECONDARY)
  for (let i = 0; i < n; i++)
    for (let axis = 0; axis < 3; axis++)
      pos[i * 3 + axis] = dv.getInt16(128 + i * 16 + 2 * axis, true) / 10000
  let lastMirror: boolean | undefined, lastFocus: MuscleFocus | undefined
  function tint(mirror: boolean, focus: MuscleFocus) {
    if (lastMirror === mirror && lastFocus === focus) return
    for (let i = 0; i < n; i++) {
      const m = muscles[raw[i * 16 + 15] - 1]
      const side = !e.unilateral || (mirror ? -pos[i * 3] : pos[i * 3]) >= -0.002
      const primary = m && side && e.primary.includes(m)
      const auxiliary = m && e.secondary.includes(m)
      const color =
        primary && focus !== 'secondary'
          ? highlight
          : auxiliary && focus !== 'primary'
            ? secondary
            : palette[raw[i * 16 + 14]]
      color.toArray(colors, 3 * i)
    }
    lastMirror = mirror
    lastFocus = focus
    shades.needsUpdate = true
  }

  const hands = grips(e)
  const grasped = hands.some((g) => g !== 'open')
  const handVertices: { index: number; side: number; x: number; y: number; z: number; w: number }[] = []
  if (grasped)
    for (let i = 0; i < n; i++) {
      const k = i * 16,
        l = i * 3
      if (raw[k + 14] !== 3) continue
      const [x, y, z, w] = curledHand([pos[l], pos[l + 1], pos[l + 2]], rest[5])
      if (w > 0) handVertices.push({ index: l, side: pos[l] > 0 ? 0 : 1, x, y, z, w })
    }
  const geometry = new BufferGeometry()
  const attribute = new BufferAttribute(out, 3).setUsage(DynamicDrawUsage)
  const normals = pos.slice()
  const normalAttribute = new BufferAttribute(normals, 3).setUsage(DynamicDrawUsage)
  geometry.setAttribute('normal', normalAttribute)
  geometry.setAttribute('position', attribute)
  const triangles = new Uint16Array(buf, 128 + n * 16, faces * 3)
  const shades = new BufferAttribute(colors, 3)
  const smooth = welded(buf, n, triangles)
  tint(false, 'both')
  geometry.setAttribute('color', shades)
  geometry.setIndex(new BufferAttribute(triangles, 1))
  const { material, centers } = studioFinish()
  const mesh = new Mesh(geometry, material)
  mesh.frustumCulled = false
  function pose(p: Pose, mirror = false, focus: MuscleFocus = 'both') {
    tint(mirror, focus)
    const f = resolve(p),
      joints = solve(f)
    const ms = localAxes(f, joints).map((mat, i) => mat.multiply(bind[i]).elements)
    for (let i = 0; i < n; i++) {
      const k = i * 16 + 6,
        l = i * 3,
        x = pos[l],
        y = pos[l + 1],
        z = pos[l + 2]
      let px = 0,
        py = 0,
        pz = 0
      for (let b = 0; b < 4; b++) {
        const w = raw[k + b + 4] / 255
        if (!w) break
        const m = ms[raw[k + b]]
        px += w * (x * m[0] + y * m[4] + z * m[8] + m[12])
        py += w * (x * m[1] + y * m[5] + z * m[9] + m[13])
        pz += w * (x * m[2] + y * m[6] + z * m[10] + m[14])
      }
      out[l] = px
      out[l + 1] = py
      out[l + 2] = pz
    }
    if (grasped) {
      const matrices = [
        gripMatrix(joints, 'L', hands[mirror ? 1 : 0]),
        gripMatrix(joints, 'R', hands[mirror ? 0 : 1]),
      ]
      for (const { index, side, x, y, z, w } of handVertices) {
        const m = matrices[side]
        if (m)
          for (let a = 0; a < 3; a++)
            out[index + a] += (x * m[a] + y * m[a + 4] + z * m[a + 8] + m[a + 12] - out[index + a]) * w
      }
    }
    attribute.needsUpdate = true
    smoothNormals(out, normals, smooth.indices, smooth.copies)
    normalAttribute.needsUpdate = true
    updateLights(centers, joints)
    return joints
  }
  return { mesh, pose }
}
