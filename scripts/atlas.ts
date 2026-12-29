import sharp from 'sharp'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import {
  solve,
  project,
  mix,
  envelope,
  skeleton,
  sample,
  type Joints,
  type Joint,
} from '../src/coach/pose'
import { auditCollection } from '../src/coach/audit'
import type { Exercise, V } from '../src/data/types'
const domain = process.argv[2] ?? 'all'
if (!/^[a-z-]+$/.test(domain)) throw Error('Use npm run atlas -- lower, upper, gym or all')
const modules = domain === 'all' ? ['upper', 'lower', 'gym', 'additions'] : [domain]
const items: Exercise[] = []
for (const m of modules) {
  const mod = await import(pathToFileURL(resolve('src/data/' + m + '.ts')).href)
  const list = mod[m] ?? mod.default ?? Object.values(mod).find((v) => Array.isArray(v) && v[0]?.poses)
  if (!list) throw Error('Expected exported exercise array in ' + m)
  items.push(...list)
}
const reports = auditCollection(items)
const dir = resolve('.cache/atlas/' + domain)
mkdirSync(dir, { recursive: true })
const esc = (x: string) => x.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const cell = (e: Exercise, i: number) => {
  const report = reports[i],
    angle = e.angle ?? 27
  const frames = [0, 0.5, 1].map((t) => solve(sample(e.poses, t)))
  const box = envelope(frames.flatMap((j) => Object.values(j).map((p) => project(p, angle))))
  const s = Math.min(142 / box.size[0], 142 / box.size[1])
  const color = report.errors.length ? '#ff646b' : report.warnings.length ? '#ffc091' : '#83f5c0'
  const figures = frames
    .map((j, c) => {
      const at = (joint: Joint) => {
        const a = project(j[joint], angle)
        return [78 + c * 154 + (a[0] - box.center[0]) * s, 106 - (a[1] - box.center[1]) * s, a[2]]
      }
      const segs = skeleton.slice().sort(([a, b], [d, f]) => at(a)[2] + at(b)[2] - at(d)[2] - at(f)[2])
      return (
        segs
          .map(
            ([a, b, w]) =>
              '<line x1="' +
              at(a)[0] +
              '" y1="' +
              at(a)[1] +
              '" x2="' +
              at(b)[0] +
              '" y2="' +
              at(b)[1] +
              '" stroke-width="' +
              s * w * 1.6 +
              '" stroke="' +
              (b.endsWith('L') ? '#68e0ae' : b.endsWith('R') ? '#9caec0' : '#dce4ef') +
              '" stroke-linecap="round"/>',
          )
          .join('') +
        '<circle cx="' +
        at('head')[0] +
        '" cy="' +
        at('head')[1] +
        '" r="' +
        s * 0.107 +
        '" fill="#d0dbe6"/><circle cx="' +
        at('nose')[0] +
        '" cy="' +
        at('nose')[1] +
        '" r="2" fill="#6ee3ae"/>'
      )
    })
    .join('')
  return (
    '<g transform="translate(' +
    (i % 3) * 472 +
    ' ' +
    Math.floor((i % 18) / 3) * 205 +
    ')"><rect x="2" y="2" width="467" height="201" rx="8" fill="#182329"/><text x="12" y="24" font-size="15" font-weight="bold" fill="' +
    color +
    '">' +
    (i + 1) +
    ' · ' +
    esc(e.name) +
    '</text>' +
    figures +
    '<text x="14" y="192" font-size="12" fill="' +
    color +
    '">' +
    esc([...report.errors, ...report.warnings].join(' • ').slice(0, 68) || e.id) +
    '</text></g>'
  )
}
writeFileSync(dir + '/report.json', JSON.stringify(reports, null, 2))
for (let i = 0; i < items.length; i += 18) {
  const body = items
    .slice(i, i + 18)
    .map((e, k) => cell(e, i + k))
    .join('')
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="1416" height="1230" font-family="DejaVu Sans"><rect width="100%" height="100%" fill="#081311"/>' +
    body +
    '</svg>'
  await sharp(Buffer.from(svg))
    .png()
    .toFile(dir + '/sheet-' + String(1 + i / 18).padStart(2, '0') + '.png')
}
for (const r of reports)
  if (r.errors.length || r.warnings.length)
    console.log(r.id, ...r.errors.map((x) => 'ERROR: ' + x), ...r.warnings)
console.log(
  items.length +
    ' movements. ' +
    reports.filter((r) => r.errors.length).length +
    ' errors, ' +
    reports.filter((r) => r.warnings.length).length +
    ' for visual review. Sheets: ' +
    dir,
)
if (reports.some((r) => r.errors.length)) process.exitCode = 1
