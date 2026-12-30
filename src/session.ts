import { isTimed, library } from './data/catalog'
import type { Exercise } from './data/types'
import {
  blank,
  toItem,
  type Item,
  uid,
  type Active,
  type History,
  type Logged,
  type Prefs,
  type Routine,
  type Task,
} from './model'

// A circuit visits all exercises before repeating. The same compiled sequence
// supplies the estimate on the preview and the actual guided session.
export function queue(plan: Routine, p: Prefs = blank().prefs, map = library): Task[] {
  const tasks: Task[] = []
  for (let a = 0; a < plan.items.length;) {
    const group = plan.items[a].group
    let b = a + 1
    while (group && group === plan.items[b]?.group) b++
    const rounds = Math.max(...plan.items.slice(a, b).map((it) => it.sets))
    for (let round = 1; round <= rounds; round++) {
      for (let index = a; index < b; index++) {
        const item = plan.items[index],
          e = map.get(item.ex)
        if (!e || round > item.sets) continue
        const q = (kind: Task['kind'], seconds: number, side: Task['side']) =>
          tasks.push({ kind, index, seconds, side, round })
        const start = e.unilateral ? (item.onlySide ?? 'left') : 'both'
        if (isTimed(e) && (round === 1 || b - a > 1 || item.rest === 0)) q('prepare', p.prepare, start)
        q(isTimed(e) ? 'hold' : 'set', item.secs, start)
        if (e.unilateral && !item.onlySide) {
          q('switch', p.switchTime, 'right')
          q(isTimed(e) ? 'hold' : 'set', item.secs, 'right')
        }
      }
      const last = plan.items
        .slice(a, b)
        .filter((x) => round <= x.sets)
        .at(-1)
      if (last && last.rest && (round < rounds || b < plan.items.length)) {
        tasks.push({
          kind: 'rest',
          index: plan.items.indexOf(last),
          seconds: last.rest,
          side: 'both',
          round,
        })
      }
    }
    a = b
  }
  return tasks
}
export const duration = (plan: Routine, prefs?: Prefs, map = library) =>
  queue(plan, prefs, map).reduce((a, t) => a + t.seconds, 0)
const durationMs = (t?: Task) => (!t || t.kind === 'set' ? 0 : t.seconds * 1000)
export function begin(plan: Routine, prefs: Prefs, map = library, now = Date.now()): Active {
  const tasks = queue(plan, prefs, map)
  if (!tasks.length) throw Error('Choose a movement to begin')
  const stageMs = durationMs(tasks[0])
  return {
    id: uid(),
    gymId: prefs.activeGym,
    plan,
    tasks,
    pos: 0,
    started: now,
    end: now + stageMs,
    pausedAt: 0,
    pausedMs: 0,
    logs: [],
    stageMs,
    note: '',
  }
}
export const elapsed = (a: Active, now = Date.now()) =>
  Math.max(0, Math.round(((a.pausedAt || now) - a.started - a.pausedMs) / 1000))
export const remaining = (a: Active, now = Date.now()) => Math.max(0, a.end - (a.pausedAt || now))
export function go(a: Active, pos: number, now: number) {
  const stageMs = durationMs(a.tasks[pos])
  return {
    ...a,
    pos,
    stageMs,
    end: now + stageMs,
    pausedAt: 0,
    pausedMs: a.pausedMs + (a.pausedAt ? Math.max(0, now - a.pausedAt) : 0),
    overrun: false,
  }
}
export function pause(a: Active, now = Date.now()): Active {
  return a.pausedAt
    ? {
        ...a,
        pausedAt: 0,
        end: a.end + Math.max(0, now - a.pausedAt),
        pausedMs: a.pausedMs + Math.max(0, now - a.pausedAt),
        overrun: false,
      }
    : { ...a, pausedAt: now }
}
export function extra(a: Active, seconds: number) {
  const ms = Math.min(seconds * 1000, 3600000 - a.stageMs)
  return { ...a, end: a.end + ms, stageMs: a.stageMs + ms }
}
export function confirmStep(a: Active, log?: Partial<Logged>, now = Date.now()): Active {
  const t = a.tasks[a.pos],
    it = a.plan.items[t.index],
    logs = [...a.logs]
  if (t.kind === 'hold' || t.kind === 'set') {
    const timed = t.kind === 'hold'
    logs.push({
      tag: 'Working',
      kg: it.kg,
      reps: timed ? 0 : it.reps,
      secs: timed ? Math.round(a.stageMs / 1000) : 0,
      ...log,
      ex: it.ex,
      side: t.side,
      index: t.index,
      round: t.round,
      step: a.pos,
    })
  }
  return go({ ...a, logs }, a.pos + 1, now)
}
export function advance(a: Active, now = Date.now(), lastObserved = a.end - a.stageMs): Active {
  const task = a.tasks[a.pos]
  if (a.pausedAt || !task || task.kind === 'set' || now < a.end) return a
  // Never run an unobserved chain of holds after sleep or an iOS interruption.
  if (now - a.end > 3000) {
    if (task.kind === 'hold')
      return { ...a, pausedAt: Math.max(a.started, Math.min(lastObserved, a.end - 1)), overrun: true }
    const next = confirmStep(a, undefined, a.end)
    return { ...next, overrun: true, pausedAt: a.end }
  }
  return confirmStep(a, undefined, a.end)
}
export function undo(a: Active, now = Date.now()) {
  let pos = Math.max(a.pos - 1, 0)
  while (pos > 0 && !['set', 'hold'].includes(a.tasks[pos].kind)) pos--
  return go({ ...a, logs: a.logs.filter((l) => (l.step ?? -1) < pos) }, pos, now)
}
export function finish(a: Active, now = Date.now()): History {
  return {
    id: a.id,
    gymId: a.gymId,
    name: a.plan.name,
    start: a.started,
    seconds: Math.min(604800, elapsed(a, now)),
    plan: a.plan,
    logs: a.logs,
    note: a.note,
    source: 'session',
  }
}
export function replacementItem(it: Item, e: Exercise, prefs: Prefs): Item {
  const next = toItem(e, [], prefs.rest)
  return {
    ...next,
    kg: 0,
    keepLoad: true,
    note: undefined,
    group: it.group,
    onlySide: e.unilateral ? it.onlySide : undefined,
    sets: Math.min(it.sets, next.sets),
    rest: Math.max(it.rest, next.rest),
    secs: Math.min(it.secs, next.secs),
    reps: Math.min(it.reps, next.reps),
  }
}
export function swapRemaining(
  a: Active,
  index: number,
  e: Exercise,
  prefs: Prefs,
  map = library,
  now = Date.now(),
) {
  const item = a.plan.items[index]
  const t = a.tasks[a.pos]
  if (!item || t?.index !== index || a.logs.some((l) => l.index === index)) return a
  const replacement = replacementItem(item, e, prefs)
  // Already skipped rounds stay skipped. Only cap the sets still to do.
  replacement.sets = Math.min(item.sets, t.round - 1 + replacement.sets)
  const items = a.plan.items.map((it, k) => (k === index ? replacement : it))
  const plan = { ...a.plan, id: uid(), items }
  const tasks = queue(plan, prefs, map)
  const pos = tasks.findIndex((x) => x.index === index && x.round === t.round)
  if (pos < 0) return a
  // A different side count can move other, completed tasks in an earlier
  // circuit round. Undo must still point at the right set after the swap.
  let logs = a.logs
  if (item.group && t.round > 1 && logs.length) {
    const steps = new Map<string, number>()
    for (let i = 0; i < pos; i++) {
      const x = tasks[i]
      if (x.kind === 'set' || x.kind === 'hold') steps.set([x.index, x.round, x.side].join('/'), i)
    }
    logs = logs.map((l) => ({ ...l, step: steps.get([l.index, l.round, l.side].join('/')) ?? l.step }))
  }
  const next = go({ ...a, plan, tasks, logs }, pos, now)
  return a.pausedAt ? pause(next, now) : next
}
export const oneRM = (kg: number, reps: number) =>
  kg > 0 && reps >= 1 && reps <= 12 ? (reps === 1 ? kg : kg * (1 + reps / 30)) : 0
export const volume = (logs: Logged[]) => logs.reduce((s, l) => s + l.kg * l.reps, 0)
export function shareStats(h: History) {
  return {
    secs: h.seconds,
    reps: h.logs.reduce((s, l) => s + l.reps, 0),
    tonnage: volume(h.logs),
    moves: new Set(h.logs.map((l) => l.ex)).size,
  }
}

// Recompile only when all completed and current stages keep their positions.
// Timers and completed logs can then survive a mid-session edit untouched.
function extend(a: Active, items: Routine['items'], prefs: Prefs, map: Map<string, Exercise>): Active {
  if (items.length > 120 || items.some((x) => x.sets > 50)) return a
  const plan = { ...a.plan, id: uid(), items }
  const tasks = queue(plan, prefs, map)
  for (let i = 0; i <= a.pos; i++) {
    const prev = a.tasks[i],
      next = tasks[i]
    if (
      !prev ||
      !next ||
      prev.kind !== next.kind ||
      prev.index !== next.index ||
      prev.side !== next.side ||
      prev.round !== next.round
    )
      return a
  }
  return { ...a, plan, tasks }
}
export function addRound(a: Active, prefs: Prefs, map = library) {
  const curr = a.tasks[a.pos]
  if (!curr) return a
  const id = curr.index,
    { items } = a.plan,
    group = items[id].group
  let first = id,
    last = id
  if (group) {
    while (first > 0 && items[first - 1].group === group) first--
    while (last + 1 < items.length && items[last + 1].group === group) last++
  }
  const count = Math.max(...items.slice(first, last + 1).map((it) => it.sets))
  return extend(
    a,
    items.map((it, i) =>
      i >= first && i <= last && it.sets === count ? { ...it, sets: it.sets + 1 } : it,
    ),
    prefs,
    map,
  )
}
export function addMovement(a: Active, item: Routine['items'][number], prefs: Prefs, map = library) {
  if (!map.has(item.ex)) return a
  return extend(a, [...a.plan.items, { ...item, group: undefined }], prefs, map)
}
export function skipMovement(a: Active, now = Date.now()) {
  const current = a.tasks[a.pos]
  if (!current) return a
  let n = a.pos + 1
  while (
    a.tasks[n]?.index === current.index &&
    (!a.plan.items[current.index].group || a.tasks[n].round === current.round)
  )
    n++
  return go(a, n, now)
}
