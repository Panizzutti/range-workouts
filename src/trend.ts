import { isTimed } from './data/catalog'
import type { Exercise } from './data/types'
import { asDate, displayWeight, longTime, type History, type Measure, type Unit } from './model'
import { oneRM } from './session'
export type Point = { value: number; when: number }
export type Series = { label: string; points: Point[]; format: (v: number) => string; hint?: string }
export function exerciseSeries(recent: History[], e: Exercise, unit: Unit): Series[] {
  const weight = (kg: number) => displayWeight(kg, unit) + ' ' + unit
  const points = recent
    .map((h) => ({ when: h.start, logs: h.logs.filter((l) => l.ex === e.id && l.tag !== 'Warm-up') }))
    .filter((row) => row.logs.length)
    .sort((a, b) => a.when - b.when)
  const metric = (
    label: string,
    score: (logs: History['logs']) => number,
    format: Series['format'],
    hint?: string,
  ): Series => ({
    label,
    format,
    hint,
    points: points.map(({ when, logs }) => ({ when, value: score(logs) })).filter((p) => p.value > 0),
  })
  const series = isTimed(e)
    ? [
        metric(
          'Total time',
          (logs) => logs.reduce((a, l) => a + l.secs, 0),
          longTime,
          e.unilateral ? 'Adds up both sides for each session.' : undefined,
        ),
        metric(
          'Longest interval',
          (logs) => Math.max(...logs.map((l) => l.secs)),
          longTime,
          'Compare comfortable intervals. Longer holds are optional.',
        ),
      ]
    : [
        metric('Heaviest set', (logs) => Math.max(...logs.map((l) => l.kg)), weight),
        metric(
          'Total reps',
          (logs) => logs.reduce((a, l) => a + l.reps, 0),
          (n) => n + ' reps',
        ),
        metric('Volume', (logs) => logs.reduce((a, l) => a + l.reps * l.kg, 0), weight),
        metric(
          'Estimated 1RM',
          (logs) => Math.max(...logs.map((l) => oneRM(l.kg, l.reps))),
          weight,
          'Epley estimate for weighted sets of 1–12 reps. Use this for comparison only.',
        ),
      ]
  return series.filter((s) => s.points.length)
}
export function measureSeries(rows: Measure[], unit: Measure['unit']): Series {
  const scale = { cm: 1, in: 2.54, kg: 1, lb: 1 / 2.20462262, '%': 1 }
  const dimension = { cm: 'distance', in: 'distance', kg: 'mass', lb: 'mass', '%': 'percent' }
  // Stored newest first. Reverse for a stable order even on the same day.
  const points = rows
    .filter((m) => dimension[m.unit] === dimension[unit])
    .reverse()
    .map((m) => ({ when: +asDate(m.date), value: (m.value * scale[m.unit]) / scale[unit] }))
    .sort((a, b) => a.when - b.when)
  return {
    label: rows[0]?.metric ?? 'Measurements',
    points,
    format: (n) => Number(n.toFixed(2)) + ' ' + unit,
  }
}
