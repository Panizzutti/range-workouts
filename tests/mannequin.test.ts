import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { Color } from 'three'
import { PRIMARY, SECONDARY, type MuscleFocus } from '../src/coach/focus'
import { sample } from '../src/coach/pose'
import { createCoach } from '../src/coach/skin'
import { library } from '../src/data/catalog'
import { muscles } from '../src/data/types'

const f = readFileSync('public/coach.mesh')
const buf = f.buffer.slice(f.byteOffset, f.byteOffset + f.byteLength) as ArrayBuffer
const view = new DataView(buf)
const n = view.getUint32(0, true)
const region = (vertex: number) => view.getUint8(128 + vertex * 16 + 15)

test('each anatomical panel has a well-defined muscle region and four normalized rig weights', () => {
  const sides = muscles.map(() => [0, 0])
  for (let i = 0; i < n; i++) {
    const k = 128 + i * 16
    const weights = new Uint8Array(buf, k + 10, 4)
    assert.equal(weights[0] + weights[1] + weights[2] + weights[3], 255)
    const m = region(i)
    if (m) sides[m - 1][view.getInt16(k, true) > 0 ? 0 : 1]++
  }
  for (const [i, [l, r]] of sides.entries()) assert.ok(l >= 30 && r >= 30, muscles[i])
  const index = new Uint16Array(buf, 128 + n * 16)
  for (let i = 0; i < index.length; i += 3) {
    assert.equal(region(index[i]), region(index[i + 1]))
    assert.equal(region(index[i]), region(index[i + 2]))
  }
})

test('the 3D focus control can isolate triceps or shoulder and lat panels on either side', () => {
  const e = library.get('up-overhead-triceps')!
  const coach = createCoach(buf, e)
  const primary = new Color(PRIMARY),
    secondary = new Color(SECONDARY)
  const read = new Color()
  for (const mirror of [false, true]) {
    const pose = sample(e.poses, 0.91, mirror)
    let before: Float32Array | undefined
    const modes: MuscleFocus[] = ['primary', 'secondary', 'both']
    for (const focus of modes) {
      coach.pose(pose, mirror, focus)
      const geometry = coach.mesh.geometry
      const c = geometry.getAttribute('color')
      const p = geometry.getAttribute('position').array as Float32Array
      if (before) assert.deepEqual(before, p)
      else before = p.slice()
      const highlighted = new Set<string>()
      for (let i = 0; i < n; i++) {
        read.fromBufferAttribute(c, i)
        const m = muscles[region(i) - 1]
        if (read.g > 0.72 && read.r < 0.2) {
          assert.equal(m, 'triceps')
          assert.equal(view.getInt16(128 + i * 16, true) > 0, !mirror)
          assert.ok(Math.abs(primary.r - read.r) < 1e-5)
          highlighted.add(m)
        }
        if (read.b > 0.98 && read.r < 0.6) {
          assert.ok(e.secondary.includes(m))
          assert.ok(Math.abs(secondary.g - read.g) < 1e-5)
          highlighted.add(m)
        }
      }
      assert.deepEqual(
        highlighted,
        new Set([
          ...(focus === 'primary' ? [] : e.secondary),
          ...(focus === 'secondary' ? [] : e.primary),
        ]),
      )
    }
  }
  coach.mesh.material.dispose()
  coach.mesh.geometry.dispose()
})

test('near-contact poses keep a finite skinned surface, normalized normals and bounded lighting data', () => {
  for (const id of ['gym-goblet-squat', 'gym-pull-up', 'lo-half-pigeon', 'up-eagle-arms']) {
    const e = library.get(id)!
    const coach = createCoach(buf, e)
    for (const t of [0, 0.51, 1]) {
      coach.pose(sample(e.poses, t))
      const g = coach.mesh.geometry
      assert.ok(g.getAttribute('position').array.every((x) => Number.isFinite(x) && Math.abs(x) < 4))
      const v = g.getAttribute('normal')
      for (let i = 0; i < n; i++)
        assert.ok(Math.abs(Math.hypot(v.getX(i), v.getY(i), v.getZ(i)) - 1) < 0.001)
      for (const light of coach.mesh.material.uniforms.centers.value) {
        assert.ok(light.toArray().every(Number.isFinite) && light.w > 0 && light.w < 0.2)
      }
    }
    coach.mesh.material.dispose()
    coach.mesh.geometry.dispose()
  }
})
