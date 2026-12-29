import { isTimed, library } from './data/catalog'
import type { Exercise } from './data/types'
import {
  blank,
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
        const start = e.unilateral ? 'left' : 'both'
        if (isTimed(e) && (round === 1 || b - a > 1 || item.rest === 0)) q('prepare', p.prepare, start)
        q(isTimed(e) ? 'hold' : 'set', item.secs, start)
        if (e.unilateral) {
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
  return { ...a, end: a.end + seconds * 1000, stageMs: a.stageMs + seconds * 1000 }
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
export function advance(a: Active, now = Date.now()): Active {
  const task = a.tasks[a.pos]
  if (a.pausedAt || !task || task.kind === 'set' || now < a.end) return a
  // Never run an unobserved chain of holds after sleep or an iOS interruption.
  if (now - a.end > 3000) {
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
    name: a.plan.name,
    start: a.started,
    seconds: Math.min(604800, elapsed(a, now)),
    plan: a.plan,
    logs: a.logs,
    note: a.note,
    source: 'session',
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
  const items = a.plan.items.map((it, k) =>
    k === index ? { ...it, ex: e.id, kg: 0, reps: e.reps ?? 1, secs: e.seconds } : it,
  )
  const plan = { ...a.plan, items }
  const t = a.tasks[a.pos],
    tasks = queue(plan, prefs, map)
  const pos = tasks.findIndex((x) => x.index === index && x.round === t.round)
  if (pos < 0 || !item || a.logs.some((l) => l.index === index)) return a
  return go({ ...a, plan, tasks }, pos, now)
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
