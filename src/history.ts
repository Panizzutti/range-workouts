import Papa from 'papaparse'
import { clean, findMovement } from './builder'
import { isGym, library } from './data/catalog'
import type { Exercise, Muscle } from './data/types'
import {
  addDays,
  asKg,
  day,
  displayWeight,
  toItem,
  uid,
  type History,
  type Logged,
  type Unit,
} from './model'
import { oneRM, volume } from './session'

export function summary(data: History[], map = library) {
  const muscles: Partial<Record<Muscle, number>> = {}
  const totals = {
    moves: new Set<string>(),
    seconds: 0,
    volume: 0,
    stretch: 0,
    left: 0,
    right: 0,
    sets: 0,
    days: new Set<string>(),
    muscles,
  }
  for (const h of data) {
    totals.seconds += h.seconds
    totals.volume += volume(h.logs)
    totals.days.add(day(h.start))
    for (const l of h.logs) {
      const e = map.get(l.ex)
      if (!e) continue
      for (const m of e.primary) muscles[m] = (muscles[m] ?? 0) + 1
      totals.moves.add(l.ex)
      if (isGym(e)) totals.sets++
      else {
        totals.stretch += l.secs
        if (l.side !== 'both') totals[l.side] += l.secs
      }
    }
  }
  return totals
}
export function streak(data: History[], now = Date.now()) {
  const days = new Set(data.map((h) => day(h.start)))
  let count = 0,
    t = days.has(day(now)) ? new Date(now) : addDays(now, -1)
  while (days.has(day(t))) {
    count++
    t = addDays(t, -1)
  }
  return count
}
export function records(data: History[], map = library) {
  const best = new Map<
    string,
    {
      name: string
      kg: number
      reps: number
      one: number
      repsBest: number
      time: number
      start: number
      id: string
    }
  >()
  for (const h of data)
    for (const l of h.logs) {
      const e = map.get(l.ex)
      if (!e || !isGym(e) || l.tag === 'Warm-up') continue
      const prev = best.get(l.ex) ?? {
        id: e.id,
        name: e.name,
        kg: 0,
        reps: 0,
        one: 0,
        repsBest: 0,
        time: 0,
        start: h.start,
      }
      if (l.kg > prev.kg || (l.kg === prev.kg && l.reps > prev.reps)) {
        prev.kg = l.kg
        prev.reps = l.reps
        prev.start = h.start
      }
      prev.repsBest = Math.max(prev.repsBest, l.reps)
      prev.one = Math.max(prev.one, oneRM(l.kg, l.reps))
      prev.time = Math.max(prev.time, l.secs)
      best.set(l.ex, prev)
    }
  return [...best.values()].sort((a, b) => b.start - a.start)
}
export function readSeconds(v: string) {
  if (!v) return 0
  if (/^\d+(?:\.\d+)?$/.test(v)) return +v
  if (/^\d+:\d+(?::\d+)?$/.test(v)) return v.split(':').reduce((n, x) => n * 60 + Number(x), 0)
  const unit = [...v.matchAll(/(\d+(?:\.\d+)?)\s*([hms])/gi)]
  return unit.reduce((n, x) => n + Number(x[1]) * ({ h: 3600, m: 60, s: 1 }[x[2].toLowerCase()] ?? 1), 0)
}
const number = (s: string) => Math.max(0, Number(s?.replace(',', '.')) || 0)
const cap = (s?: string, max = 512) => (s ?? '').trim().slice(0, max)
export function strongCSV(
  input: string,
  unit: Unit,
  existing: History[] = [],
  map = library,
  remap: Record<string, string> = {},
) {
  const parsed = Papa.parse<Record<string, string>>(input.replace(/^\uFEFF/, ''), {
    header: true,
    skipEmptyLines: 'greedy',
    transformHeader: (x) => clean(x),
  })
  const fields = parsed.meta.fields ?? []
  if (!fields.includes('date') || !fields.includes('exercise name'))
    throw Error('Choose a Strong CSV with Date and Exercise Name columns.')
  if (parsed.data.length > 50000) throw Error('Choose a file with at most 50,000 rows.')
  const entries = new Map<string, History>()
  const db = [...map.values()],
    miss = new Map<string, number>(),
    resolved = new Map<string, Exercise | undefined>()
  let skipped = 0,
    duplicates = 0
  const isLb = fields.some((f) => /^weight (lb|lbs)$/.test(f))
  const sourceUnit = isLb ? 'lb' : fields.includes('weight kg') ? 'kg' : unit
  for (const row of parsed.data) {
    const name = cap(row['workout name']) || 'Strong workout'
    const start = Date.parse((row.date ?? '').trim().replace(/^(\d{4}-\d\d-\d\d) /, '$1T'))
    if (!Number.isFinite(start) || start < 0) {
      skipped++
      continue
    }
    const move = cap(row['exercise name'])
    if (!resolved.has(move)) resolved.set(move, map.get(remap[move]) ?? findMovement(move, db))
    const e = resolved.get(move)
    if (!e) {
      miss.set(move, (miss.get(move) ?? 0) + 1)
      continue
    }
    const reps = Math.min(1000, Math.floor(number(row.reps))),
      secs = Math.min(86400, Math.round(readSeconds(row.seconds || row['duration seconds'] || '')))
    if (!reps && !secs) {
      skipped++
      continue
    }
    const rawKg = number(row.weight || row['weight kg'] || row['weight lbs'] || row['weight lb'])
    const kg = Math.min(2500, asKg(rawKg, sourceUnit))
    const key = start + '-' + name
    const tag =
      ({ w: 'Warm-up', 'warm up': 'Warm-up', d: 'Drop', f: 'Failure' } as Record<string, Logged['tag']>)[
        clean(row['set order'] || '')
      ] ?? 'Working'
    if (!entries.has(key))
      entries.set(key, {
        name,
        id: uid(),
        start,
        seconds: Math.min(604800, Math.round(readSeconds(row.duration || row['workout duration']))),
        plan: { id: uid(), name, items: [] },
        logs: [],
        note: cap(row['workout notes'], 4096),
        source: 'strong',
      })
    const h = entries.get(key)!
    let index = h.plan.items.findIndex((i) => i.ex === e.id)
    if (index < 0) {
      if (h.plan.items.length >= 120) {
        skipped++
        continue
      }
      index =
        h.plan.items.push({
          ...toItem(e),
          sets: 1,
          secs: Math.min(3600, secs || e.seconds),
          reps: reps || e.reps || 1,
          kg,
        }) - 1
    }
    const round = h.logs.filter((l) => l.index === index).length + 1
    const rpe = Math.min(10, number(row.rpe)) || undefined
    if (round > 50) {
      skipped++
      continue
    }
    h.plan.items[index].sets = round
    h.logs.push({
      ex: e.id,
      kg,
      reps,
      secs,
      index,
      round,
      side: 'both',
      tag,
      note: cap(row.notes || row['set notes']),
      rpe,
    })
  }
  const sessions = [...entries.values()]
    .filter((h) => {
      if (existing.some((x) => x.start === h.start && x.name === h.name)) {
        duplicates++
        return false
      }
      if (!h.seconds) h.seconds = h.logs.reduce((s, l) => s + (l.secs || 0), 0)
      return true
    })
    .sort((a, b) => b.start - a.start)
  return {
    sessions,
    unknown: [...miss.entries()],
    duplicates,
    skipped,
    sourceUnit,
    malformed: parsed.errors.length,
  }
}
export function toCSV(history: History[], unit: Unit, map = library) {
  const rows = history.flatMap((h) =>
    h.logs.map((l) => ({
      Date: new Date(h.start).toISOString(),
      'Workout Name': h.name,
      Duration: h.seconds,
      'Exercise Name': map.get(l.ex)?.name || l.ex,
      'Set Order': l.round,
      ['Weight (' + unit + ')']: displayWeight(l.kg, unit),
      Reps: l.reps,
      Seconds: l.secs,
      RPE: l.rpe ?? '',
      Side: l.side,
      'Set Type': l.tag,
      Notes: l.note ?? '',
      'Workout Notes': h.note,
    })),
  )
  return Papa.unparse(rows, { escapeFormulae: true })
}
export function plateLoad(total: number, bar: number, unit: Unit) {
  const sizes = unit === 'kg' ? [25, 20, 15, 10, 5, 2.5, 1.25] : [45, 35, 25, 10, 5, 2.5]
  let remaining = Math.max(0, (total - bar) / 2)
  const plates = sizes
    .map((size) => {
      const count = Math.floor((remaining + 0.0001) / size)
      remaining -= size * count
      return { size, count }
    })
    .filter((x) => x.count)
  return { plates, actual: Math.max(total - remaining * 2, bar), remaining: Math.max(0, remaining * 2) }
}
