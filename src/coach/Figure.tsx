import { memo, useId } from 'react'
import { envelope, project, sample, solve, type Joint } from './pose'
import type { Exercise, Muscle, V } from '../data/types'

const segs: [Joint, Joint, number, number, Muscle[]][] = [
  [
    'hip',
    'chest',
    0.135,
    0.19,
    ['chest', 'lats', 'upper back', 'lower back', 'obliques', 'abs', 'traps'],
  ],
  ['chest', 'head', 0.069, 0.048, ['neck']],
]
for (const s of ['L', 'R'] as const) {
  segs.push(
    ['hip', `thigh${s}`, 0.105, 0.096, ['glutes', 'hip flexors', 'abductors', 'adductors']],
    [`thigh${s}`, `knee${s}`, 0.092, 0.071, ['quads', 'hamstrings', 'adductors']],
    [`knee${s}`, `ankle${s}`, 0.062, 0.039, ['calves', 'shins']],
    [`ankle${s}`, `toe${s}`, 0.072, 0.053, ['feet']],
    ['chest', `shoulder${s}`, 0.105, 0.074, ['traps', 'shoulders']],
    [`shoulder${s}`, `elbow${s}`, 0.066, 0.044, ['shoulders', 'biceps', 'triceps']],
    [`elbow${s}`, `wrist${s}`, 0.052, 0.031, ['forearms']],
    [`wrist${s}`, `hand${s}`, 0.039, 0.028, ['hands']],
  )
}
export const Figure = memo(function Figure({
  e,
  t = 0.94,
  yaw,
  tilt = 10,
  zoom = 1,
  mirror = false,
  fixed = false,
}: {
  e: Exercise
  t?: number
  yaw?: number
  tilt?: number
  zoom?: number
  mirror?: boolean
  fixed?: boolean
}) {
  const uid = 'm' + useId().replace(/\W/g, '')
  const view = (p: V) => project(p, yaw ?? e.angle ?? 27, tilt)
  const pts = solve(sample(e.poses, t, mirror))
  const box = envelope(
    fixed
      ? e.poses.flatMap((_, i) =>
          Object.values(solve(sample(e.poses, i / (e.poses.length - 1), mirror))).map(view),
        )
      : Object.values(pts).map(view),
    0.16,
  )
  const at = (k: Joint) => {
    const [x, y, z] = view(pts[k])
    return [x, -y, z] as V
  }
  const [x, y] = box.lo
  const [w, h] = box.size
  const gradient = (id: string, a: string, b: string) => (
    <linearGradient id={uid + id} key={id} x1="0%" x2="95%" y1="0%" y2="100%">
      <stop stopColor={a} />
      <stop offset="100%" stopColor={b} />
    </linearGradient>
  )
  const ordered = segs.map(([a, b, r, s, ms], k) => {
    const [x0, y0, z0] = at(a),
      [x1, y1, z1] = at(b)
    const dx = x1 - x0,
      dy = y1 - y0
    const d = Math.hypot(dx, dy)
    const target =
      ms.some((m) => e.primary.includes(m)) && (!e.unilateral || !b.endsWith(mirror ? 'L' : 'R'))
    const color = target ? 'hi' : b.endsWith('R') ? 'far' : 'light'
    return {
      z: (z0 + z1) / 2,
      el: (
        <g key={k} transform={`translate(${x0} ${y0}) rotate(${(Math.atan2(dy, dx) * 180) / Math.PI})`}>
          <path
            d={`M0 ${-r} Q${d * 0.6} ${-r * 1.1} ${d} ${-s} A${s} ${s} 0 1 1 ${d} ${s} Q${d * 0.46} ${r * 0.9} 0 ${r} A${r} ${r} 0 0 1 0 ${-r}`}
            fill={'url(#' + uid + color + ')'}
            stroke="#17272c"
            strokeOpacity={0.27}
            strokeWidth=".007"
          />
        </g>
      ),
    }
  })
  const [hx, hy, hz] = at('head'),
    [nx, ny] = at('nose')
  ordered.push({
    z: hz + 0.03,
    el: (
      <g key="h">
        <ellipse cx={hx} cy={hy} rx=".106" ry=".128" fill={'url(#' + uid + 'light)'} />
        <circle cx={nx} cy={ny} r=".024" fill="#abc2c4" />
      </g>
    ),
  })
  return (
    <svg
      className="figure"
      viewBox={[
        x + (w * (1 - 1 / zoom)) / 2,
        -box.hi[1] + (h * (1 - 1 / zoom)) / 2,
        w / zoom,
        h / zoom,
      ].join(' ')}
      aria-hidden="true"
    >
      <defs>
        {gradient('hi', '#a3ffd5', '#2acb91')}
        {gradient('light', '#f0f7f8', '#718b96')}
        {gradient('far', '#a7b9c3', '#485863')}
      </defs>
      {ordered.sort((a, b) => a.z - b.z).map((x) => x.el)}
    </svg>
  )
})
