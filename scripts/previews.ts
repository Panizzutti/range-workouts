/**
 * Generate the small library posters with the same mesh and equipment as the
 * interactive WebGL demonstration. Each lossless source tile is supersampled,
 * then packed into a 10 by 10 WebP sheet to limit iPhone resource requests.
 */
import * as T from 'three'
import sharp from 'sharp'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { createCoach } from '../src/coach/skin'
import { propsFor } from '../src/coach/props'
import { sample } from '../src/coach/pose'
import { exercises } from '../src/data/catalog'
import { draw } from './raster'
const dat = await readFile('public/coach.mesh')
const buf = dat.buffer.slice(dat.byteOffset, dat.byteOffset + dat.byteLength) as ArrayBuffer
const size = 144,
  scale = 2
const mapping: Record<string, number> = {}
await mkdir('public/previews', { recursive: true })
const targets = process.argv.slice(2).map(Number)
for (let start = 0; start < exercises.length; start += 100) {
  const number = start / 100
  if (targets.length && !targets.includes(number)) continue
  const tiles: sharp.OverlayOptions[] = []
  for (const [index, e] of exercises.slice(start, start + 100).entries()) {
    const scene = new T.Scene(),
      coach = createCoach(buf, e)
    scene.add(coach.mesh)
    const phase = e.loop ? 0.4 : 1
    const j = coach.pose(sample(e.poses, phase))
    propsFor(scene, e, false)(j)
    const width = size * scale,
      height = width
    const pix = draw(scene, e, e.angle ?? 27, { width, height, phase, shaded: true, padding: 0.185 })
    const top = Math.floor(index / 10) * size,
      left = (index % 10) * size
    const bytes = await sharp(pix, { raw: { width, height, channels: 3 } })
      .resize(size, size)
      .raw()
      .toBuffer()
    tiles.push({ input: bytes, raw: { width: size, height: size, channels: 3 }, left, top })
    mapping[e.id] = start + index
    scene.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.geometry.dispose()
        o.material.dispose()
      }
    })
  }
  const name = 'public/previews/moves-' + number + '.webp'
  await sharp({ create: { width: size * 10, height: size * 10, channels: 3, background: '#182327' } })
    .composite(tiles)
    .webp({ quality: 82, effort: 5 })
    .toFile(name)
  console.log('Prepared', name)
}
if (!targets.length)
  await writeFile('src/data/preview-map.json', JSON.stringify(mapping, null, 1) + '\n')
