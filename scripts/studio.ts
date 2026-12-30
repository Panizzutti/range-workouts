/** Offline reference renderer for artist QA. Uses the same 3D mesh, poses,
 * equipment models and colors as the WebGL scene. No browser required. */
import * as T from 'three'
import { readFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import sharp from 'sharp'
import { createCoach } from '../src/coach/skin'
import { propsFor } from '../src/coach/props'
import { sample } from '../src/coach/pose'
import { draw } from './raster'
import type { Exercise } from '../src/data/types'
const dat = readFileSync('public/coach.mesh')
const buf = dat.buffer.slice(dat.byteOffset, dat.byteOffset + dat.byteLength) as ArrayBuffer
const opts = process.argv.slice(2)
const ids = opts.filter((x) => x.startsWith('lo-') || x.startsWith('gym-') || x.startsWith('up-'))
const moduleNames = opts.filter((x) => !ids.includes(x))
const library: Exercise[] = []
for (const name of moduleNames.length ? moduleNames : ['demo', 'upper', 'lower', 'gym', 'additions']) {
  try {
    if (!/^[a-z-]+$/.test(name)) throw Error('invalid module')
    const mod = await import(pathToFileURL(resolve('src/data/' + name + '.ts')).href)
    for (const a of Object.values(mod)) if (Array.isArray(a) && a[0]?.poses) library.push(...a)
  } catch (err) {
    if (moduleNames.length) throw err
  }
}
const target = ids.length
  ? (ids.map((id) => library.find((e) => e.id === id)).filter(Boolean) as Exercise[])
  : library
const W = Number(process.env.WIDTH ?? 300),
  H = Math.round(1.12 * W)
const cols = Number(process.env.COLS ?? 4)
const targetDir = '.cache/studio/' + (process.env.GROUP ?? 'review')
mkdirSync(targetDir, { recursive: true })
const tilt = Number(process.env.TILT ?? 8),
  mirror = !!process.env.MIRROR
const groupSize = Number(process.env.ROWS ?? 4) * cols
for (let base = 0; base < target.length; base += groupSize) {
  const sub = target.slice(base, base + groupSize),
    rows = Math.ceil(sub.length / cols)
  const files: sharp.OverlayOptions[] = []
  for (const [i, e] of sub.entries()) {
    const scene = new T.Scene(),
      coach = createCoach(buf, e)
    scene.add(coach.mesh)
    const focus = process.env.FOCUS
    const j = coach.pose(
      sample(e.poses, Number(process.env.POSE ?? 1), mirror),
      mirror,
      focus === 'primary' || focus === 'secondary' ? focus : 'both',
    )
    propsFor(scene, e, mirror)(j)
    const pix = draw(scene, e, Number(process.env.ANGLE ?? e.angle ?? 27), {
      width: W,
      height: H,
      shaded: true,
      tilt,
      phase: Number(process.env.POSE ?? 1),
      mirror,
    })
    const top = Math.floor(i / cols) * (H + 28),
      left = (i % cols) * W
    files.push({ input: pix, raw: { width: W, height: H, channels: 3 }, left, top })
    files.push({
      input: Buffer.from(
        '<svg xmlns="http://www.w3.org/2000/svg" width="' +
          W +
          '" height="28"><text fill="#88ecc3" x="10" y="18" font-family="DejaVu Sans" font-size="12">' +
          e.id +
          '</text></svg>',
      ),
      left,
      top: top + H,
    })
    scene.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.geometry.dispose()
        o.material.dispose()
      }
    })
  }
  const name = targetDir + '/render-' + String(1 + base / groupSize).padStart(2, '0') + '.png'
  await sharp({
    create: { width: W * cols, height: (H + 28) * rows, channels: 3, background: '#0f171b' },
  })
    .composite(files)
    .png()
    .toFile(name)
  console.log(name)
}
