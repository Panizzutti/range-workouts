import { PRIMARY, SECONDARY } from '../coach/focus'
import { useId } from 'react'
import { groupMap } from '../builder'
import groups from '../data/muscle-paths.json'
import { muscles, type Muscle } from '../data/types'
import { title, toggle } from '../model'

const names: Record<string, Muscle> = {
  chest: 'chest',
  obliques: 'obliques',
  abs: 'abs',
  biceps: 'biceps',
  triceps: 'triceps',
  neck: 'neck',
  trapezius: 'traps',
  deltoids: 'shoulders',
  adductors: 'adductors',
  quadriceps: 'quads',
  tibialis: 'shins',
  calves: 'calves',
  forearm: 'forearms',
  hands: 'hands',
  ankles: 'feet',
  feet: 'feet',
  'upper-back': 'upper back',
  'lower-back': 'lower back',
  gluteal: 'glutes',
  hamstring: 'hamstrings',
}
function region(x: { id: string; k: number; d: string }) {
  if (x.id === 'upper-back' && (x.d.startsWith('M1017.44') || x.d.startsWith('M1161.19'))) return 'lats'
  if (x.id === 'gluteal' && x.k === 0) return 'abductors'
  if (x.id === 'adductors' && (x.d.startsWith('M280.26') || x.d.startsWith('M453.65')))
    return 'hip flexors'
  return names[x.id]
}
const paths = groups.map((group) => {
  const byRegion = new Map<string, string[]>()
  for (const x of group) {
    const key = region(x) ?? 'other'
    byRegion.set(key, [...(byRegion.get(key) ?? []), x.d])
  }
  return [...byRegion.entries()]
})
export function MuscleMap({
  primary = [],
  secondary = [],
  weights,
  onPick,
  compact = false,
}: {
  primary?: Muscle[]
  secondary?: Muscle[]
  weights?: Partial<Record<Muscle, number>>
  onPick?: (m: Muscle) => void
  compact?: boolean
}) {
  const uid = 'b' + useId().replace(/\W/g, '')
  const peak = Math.max(1, ...Object.values(weights ?? {}))
  return (
    <div className={'body-map' + (compact ? ' compact' : '')}>
      {paths.map((view, k) => {
        const id = uid + k
        return (
          <div key={id}>
            <svg
              className="anatomy"
              role={onPick ? 'group' : 'img'}
              aria-label={(k ? 'Back' : 'Front') + ' muscle map'}
              viewBox={k ? '738 5 696 1439' : '14 5 696 1439'}
              preserveAspectRatio="xMidYMid meet"
            >
              <defs>
                {['#77828c', '#4daa8f', PRIMARY, '#52d9a1', SECONDARY].map((c, i) => (
                  <linearGradient key={i} id={id + i} x1={0} x2=".8" y1={0} y2="1">
                    <stop stopColor={c} />
                    <stop
                      offset="1"
                      stopColor={['#3a434c', '#296252', '#37ce95', '#34936f', '#8862dc'][i]}
                    />
                  </linearGradient>
                ))}
              </defs>
              {view.map(([name, ds]) => {
                const m = name as Muscle,
                  enabled = name !== 'other' && !!onPick
                const power = weights ? (weights[m] ?? 0) / peak : 0
                const color = weights
                  ? power > 0.65
                    ? 2
                    : power > 0.25
                      ? 3
                      : power > 0
                        ? 1
                        : 0
                  : primary.includes(m)
                    ? 2
                    : secondary.includes(m)
                      ? 4
                      : 0
                return (
                  <g
                    key={m}
                    className={enabled ? 'touch-muscle' : ''}
                    aria-label={enabled ? title(m) : undefined}
                    role={enabled ? 'button' : undefined}
                    tabIndex={enabled ? 0 : undefined}
                    onClick={enabled ? () => onPick(m) : undefined}
                    onKeyDown={
                      enabled
                        ? (ev) => {
                            if (ev.key === 'Enter' || ev.key === ' ') {
                              ev.preventDefault()
                              onPick(m)
                            }
                          }
                        : undefined
                    }
                    fill={'url(#' + id + color + ')'}
                    stroke="#121a1d"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                    opacity={name === 'other' ? 0.7 : 1}
                  >
                    {enabled && <title>{title(m)}</title>}
                    {ds.map((d, i) => (
                      <path d={d} key={i} />
                    ))}
                  </g>
                )
              })}
            </svg>
            {!compact && <small>{k ? 'Back' : 'Front'}</small>}
          </div>
        )
      })}
    </div>
  )
}
export function MuscleSelector({
  value,
  onChange,
  label = 'Target muscles',
  withMap = true,
}: {
  value: Muscle[]
  onChange: (m: Muscle[]) => void
  label?: string
  withMap?: boolean
}) {
  return (
    <div className="muscle-selector">
      <div className="sub-title">
        <h3>{label}</h3>
        {value.length > 0 && (
          <button className="text-button" onClick={() => onChange([])}>
            Clear
          </button>
        )}
      </div>
      {withMap && (
        <div className="selector-map">
          <MuscleMap primary={value} onPick={(m) => onChange(toggle(value, m))} />
          <p>Tap the muscles you want to focus on.</p>
        </div>
      )}
      <div className="chips">
        <button aria-pressed={!value.length} onClick={() => onChange([])}>
          Full body
        </button>
        {Object.entries(groupMap).map(([name, ms]) => (
          <button
            key={name}
            aria-pressed={ms.every((m) => value.includes(m))}
            onClick={() =>
              onChange(
                ms.every((m) => value.includes(m))
                  ? value.filter((m) => !ms.includes(m))
                  : [...new Set([...value, ...ms])],
              )
            }
          >
            {name}
          </button>
        ))}
      </div>
      <details className="all-muscles">
        <summary>Individual muscles{value.length ? ' (' + value.length + ')' : ''}</summary>
        <div className="chips">
          {muscles.map((m) => (
            <button key={m} aria-pressed={value.includes(m)} onClick={() => onChange(toggle(value, m))}>
              {title(m)}
            </button>
          ))}
        </div>
      </details>
    </div>
  )
}
