import { isTimed, isGym } from './data/catalog'
import type { Exercise } from './data/types'
import {
  lastSet,
  gymHistory,
  asKg,
  day,
  displayWeight,
  type Data,
  type Item,
  type Logged,
  type Prefs,
} from './model'

// A weight typed in a routine remains a manual target. Automatically
// recalled loads follow the gym, including when a saved routine is reused.
export function startingItem(d: Data, item: Item, e: Exercise, previous = gymHistory(d)) {
  if (item.keepLoad || !isGym(e) || isTimed(e)) return item
  const switched = item.loadGym !== d.prefs.activeGym
  const last = lastSet(previous, e.id)
  if (item.kg && !switched && !d.prefs.progression) return item
  const kg =
    last && item.reps <= last.reps ? last.kg : switched || (last && item.reps > last.reps) ? 0 : item.kg
  return { ...item, kg, loadGym: d.prefs.activeGym }
}

// Only external resistance with an unambiguous direction. Exclude assistance,
// timed work, user-defined variations and advanced lifts.
export function loadable(e: Exercise) {
  return (
    e.kind === 'strength' &&
    !isTimed(e) &&
    !e.base &&
    e.level < 3 &&
    !/assist|bodyweight|banded/i.test(e.name) &&
    e.gear.some((g) =>
      [
        'barbell',
        'dumbbells',
        'cable',
        'machine',
        'kettlebell',
        'trap bar',
        'EZ bar',
        'landmine',
        'plates',
      ].includes(g),
    )
  )
}
export function stepSize(p: Prefs) {
  return (p.unit === 'kg' ? 1.25 : 2.5) * (p.increment === 'standard' ? 2 : 1)
}
// Require two recent, separate days of controlled working sets at the same
// weight, at least the planned volume and effort deliberately logged.
export function progression(d: Data, item: Item, e: Exercise, now = Date.now()) {
  const p = d.prefs
  if (
    !p.progression ||
    !loadable(e) ||
    item.keepLoad ||
    item.onlySide ||
    item.reps < 4 ||
    item.reps > 20 ||
    item.sets < 2
  )
    return
  const sessions = d.history
    .filter(
      (h) =>
        h.gymId === p.activeGym &&
        h.start <= now &&
        now - h.start <= 42 * 86400000 &&
        h.logs.some((l) => l.ex === e.id),
    )
    .sort((a, b) => b.start - a.start)
    .slice(0, 2)
  if (
    sessions.length !== 2 ||
    day(sessions[0].start) === day(sessions[1].start) ||
    now - sessions[0].start < 48 * 3600000 ||
    now - sessions[0].start > 14 * 86400000
  )
    return
  const logs = sessions.map((h) => h.logs.filter((l) => l.ex === e.id && l.tag !== 'Warm-up'))
  const kg = logs[0][0]?.kg
  if (!kg || (item.kg && Math.abs(item.kg - kg) > 0.01)) return
  for (const [i, sets] of logs.entries()) {
    const planned = sessions[i].plan.items.filter((it) => it.ex === e.id)
    if (
      planned.length !== 1 ||
      planned[0].onlySide ||
      sets.some(
        (l) =>
          l.tag !== 'Working' ||
          Math.abs(l.kg - kg) > 0.01 ||
          l.reps < Math.max(item.reps, planned[0].reps) ||
          !l.rpe ||
          l.rpe > 7,
      )
    )
      return
    for (const side of e.unilateral ? ['left', 'right'] : ['both']) {
      const rounds = new Set(sets.filter((l) => l.side === side).map((l) => l.round))
      if (rounds.size < Math.max(item.sets, planned[0].sets)) return
    }
  }
  const next = asKg(displayWeight(kg, p.unit) + stepSize(p), p.unit)
  if (next > kg * 1.05 + 0.00001 || displayWeight(next, p.unit) > 1500) return
  return { kg, next }
}

export function setTip(p: Prefs, e: Exercise, last: Logged | undefined, item: Item) {
  if (!p.nextSet || !last || last.tag === 'Warm-up' || e.unilateral || !loadable(e) || !last.kg) return
  if (last.tag === 'Failure' || (last.rpe ?? 0) >= 9)
    return { message: 'High effort. Consider ending this exercise or resting longer.' }
  if (last.tag !== 'Working') return
  if (last.reps < item.reps) {
    const less = displayWeight(last.kg, p.unit) - stepSize(p)
    return less > 0
      ? { message: 'Below target. If comfortable, try less.', kg: asKg(less, p.unit) }
      : { message: 'Below target. Take a break or stop here.' }
  }
  return { message: 'Target met. Repeat only if form feels steady.', kg: last.kg }
}
