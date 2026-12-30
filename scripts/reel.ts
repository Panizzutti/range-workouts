/** Export short silent demonstration clips from Range keyframes. This is
 * an authoring tool only, so no codec or video payload ships to the phone.
 * npm run reel -- up-side-bend lo-draw-bow gym-goblet-squat
 * STILLS=1 to render only a review image for each exercise.
 */
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { readFile, mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import * as T from 'three'
import sharp from 'sharp'
import { createCoach } from '../src/coach/skin'
import { propsFor } from '../src/coach/props'
import { phase, sample } from '../src/coach/pose'
import { library } from '../src/data/catalog'
import { kindLabel, title } from '../src/model'
import { sideGuide } from '../src/coach/cues'
import type { Exercise } from '../src/data/types'
import { draw } from './raster'

const dest = resolve(process.env.OUT_DIR ?? '.cache/reel')
await mkdir(dest, { recursive: true })
const dat = await readFile('public/coach.mesh')
const buf = dat.buffer.slice(dat.byteOffset, dat.byteOffset + dat.byteLength) as ArrayBuffer
const width = 810,
  height = 1440,
  fps = 24,
  modelSize = 770
const config = { width, height, channels: 3 as const }
const mirror = process.env.MIRROR === '1',
  stills = process.env.STILLS === '1'
const selection = process.argv.slice(2)
const list = (
  selection.length
    ? selection
    : ['up-side-bend', 'lo-draw-bow', 'up-overhead-triceps', 'gym-goblet-squat']
).map((id) => {
  const e = library.get(id)
  if (!e) throw new Error('Unknown exercise ID ' + id)
  return e
})
const dash = (i: number) => String(i).padStart(2, '0')
const escape = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const wrap = (s: string, limit: number) => {
  const all: string[] = []
  for (const word of s.split(' ')) {
    if (!all.length || all.at(-1)!.length + 1 + word.length > limit) all.push(word)
    else all[all.length - 1] += ' ' + word
  }
  return all
}
function lettering(e: Exercise, index: number) {
  const cue = sideGuide(e, mirror)
  const lines = wrap(cue.move, 44)
  const warnings = wrap(cue.avoid, 51)
  const fs = Math.min(29, Math.floor(113 / lines.length))
  const small = Math.min(23, Math.floor(73 / warnings.length))
  const header = Math.min(54, Math.floor(1170 / e.name.length))
  const mint = '#74f5ba',
    white = '#eff6f4',
    dim = '#adc2c0'
  const txt = (
    content: string,
    x: number,
    y: number,
    size: number,
    color = white,
    weight = 400,
    anchor = 'start',
  ) =>
    '<text fill="' +
    color +
    '" x="' +
    x +
    '" y="' +
    y +
    '" font-size="' +
    size +
    '" font-weight="' +
    weight +
    '" text-anchor="' +
    anchor +
    '">' +
    escape(content) +
    '</text>'
  return Buffer.from(
    [
      '<svg xmlns="http://www.w3.org/2000/svg" width="810" height="1440" font-family="DejaVu Sans">',
      '<rect width="810" height="1440" fill="#101819"/>',
      '<g transform="translate(48,52) scale(1.13)"><path fill="' +
        mint +
        '" d="M.6 28.5 16.3 2h11L11.6 28.5zM15 28.5 30.7 2H36a5 5 0 0 1 4.3 7.6l-4.9 8.2H32l6.3 10.7H26.7l-4.1-7-4.2 7z"/></g>',
      txt('Range', 106, 81, 35, white, 700),
      txt(
        'MOVEMENT GUIDE     ' + dash(index + 1) + ' / ' + dash(list.length),
        762,
        78,
        20,
        dim,
        600,
        'end',
      ),
      txt(e.name, 48, 158, header, white, 700),
      '<circle cx="56" cy="199" r="7" fill="' + mint + '"/>',
      txt(e.primary.map(title).join(' · '), 74, 207, 24, mint, 700),
      txt(
        kindLabel[e.kind] + (e.unilateral ? '  /  ' + (mirror ? 'Right' : 'Left') + ' side' : ''),
        762,
        207,
        21,
        dim,
        400,
        'end',
      ),
      '<path d="M48 1031h714" stroke="#304240" stroke-width="5"/>',
      txt('MOVEMENT', 48, 1095, 21, mint, 700),
      ...lines.map((s, i) => txt(s, 48, 1135 + i * fs * 1.32, fs)),
      txt('FORM CHECK', 48, 1300, 21, '#b4c6ff', 700),
      ...warnings.map((s, i) => txt(s, 48, 1337 + i * small * 1.3, small, dim, 500)),
      '</svg>',
    ].join(''),
  )
}
const video = stills
  ? null
  : spawn(
      'ffmpeg',
      [
        '-hide_banner',
        '-loglevel',
        'error',
        '-y',
        '-f',
        'rawvideo',
        '-pix_fmt',
        'rgb24',
        '-s',
        width + 'x' + height,
        '-framerate',
        String(fps),
        '-i',
        'pipe:0',
        '-an',
        '-c:v',
        'libx264',
        '-preset',
        'fast',
        '-threads',
        '3',
        '-crf',
        '17',
        '-pix_fmt',
        'yuv420p',
        '-movflags',
        '+faststart',
        resolve(dest, 'Range-coach.mp4'),
      ],
      { stdio: ['pipe', 'ignore', 'inherit'] },
    )
const done = video ? once(video, 'close') : null
for (const [idx, e] of list.entries()) {
  const bg = await sharp(lettering(e, idx)).removeAlpha().raw().toBuffer()
  const legend = await sharp(
    Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" width="370" height="52"><rect x="1" y="1" width="368" height="50" rx="25" fill="#121b21" stroke="#304240"/><circle cx="27" cy="26" r="8" fill="#42f5ad"/><circle cx="191" cy="26" r="8" fill="#b39aff"/><g fill="#e1ebe9" font-family="DejaVu Sans" font-size="21" font-weight="600"><text x="46" y="34">Primary</text><text x="209" y="34">Secondary</text></g></svg>',
    ),
  )
    .raw()
    .toBuffer()

  const scene = new T.Scene(),
    coach = createCoach(buf, e)
  scene.add(coach.mesh)
  const equipment = propsFor(scene, e, mirror)
  const length = e.loop ? 4 : e.kind === 'static' ? 7.2 : e.kind === 'strength' ? 4.8 : 5.4
  const frames = Math.round((e.kind === 'strength' ? 9.6 : e.kind === 'static' ? 8 : 7.5) * fps)
  for (
    let f = stills ? Math.round(frames * (e.kind === 'strength' ? 0.25 : 0.45)) : 0;
    f < frames;
    f++
  ) {
    const u = f / (frames - 1)
    const t = e.loop ? u : phase(e.kind, (e.kind === 'strength' ? 2 : 1) * u * length)
    const j = coach.pose(sample(e.poses, t, mirror), mirror)
    equipment(j)
    const yaw = ((e.angle ?? 27) - Math.cos(Math.PI * u) * 20) * (mirror ? -1 : 1)
    const size = Math.round(modelSize * 1.45)
    const rgb = draw(scene, e, yaw, {
      width: size,
      height: size,
      tilt: 8,
      phase: t,
      stable: true,
      shaded: true,
      mirror,
      padding: 0.18,
    })
    const tile = await sharp(rgb, { raw: { width: size, height: size, channels: 3 } })
      .resize(modelSize, modelSize)
      .raw()
      .toBuffer()
    const frame = Buffer.from(bg)
    // Round the corners of the rendered scene and draw a deterministic progress line.
    for (let y = 0; y < modelSize; y++) {
      const radius = 34
      const dy = Math.max(0, radius - Math.min(y, modelSize - 1 - y))
      const inset = Math.ceil(radius - Math.sqrt(radius ** 2 - dy ** 2))
      tile.copy(
        frame,
        ((y + 238) * width + 20 + inset) * 3,
        (y * modelSize + inset) * 3,
        ((y + 1) * modelSize - inset) * 3,
      )
    }
    for (let y = 1028; y < 1034; y++)
      frame.fill(
        Buffer.from([116, 245, 186]),
        (y * width + 48) * 3,
        (y * width + 48 + Math.round(u * 714)) * 3,
      )
    if (e.secondary.length) {
      for (let y = 0; y < 52; y++)
        for (let x = 0; x < 370; x++) {
          const k = (y * 370 + x) * 4
          const alpha = legend[k + 3] / 255
          const at = ((1051 + y) * width + 392 + x) * 3
          for (let c = 0; c < 3; c++) frame[at + c] = frame[at + c] * (1 - alpha) + legend[k + c] * alpha
        }
    }
    if (stills || f === Math.round(frames * (e.kind === 'strength' ? 0.25 : 0.45))) {
      await sharp(frame, { raw: config })
        .webp({ quality: 90 })
        .toFile(resolve(dest, e.id + '.webp'))
      if (stills) break
    }
    if (video && !video.stdin.write(frame)) await once(video.stdin, 'drain')
  }
  scene.traverse((o) => {
    if (o instanceof T.Mesh) {
      o.geometry.dispose()
      o.material.dispose()
    }
  })
  console.log('Rendered', e.id)
}
if (video && done) {
  video.stdin.end()
  const [code] = await done
  if (code !== 0) throw new Error('ffmpeg exited with ' + code)
}
