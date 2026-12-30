import assert from 'node:assert/strict'
import { test } from 'node:test'
import { muscleActivity, reviewTraining } from '../src/analysis'
import {
  alternatives,
  adaptPlan,
  baseOptions,
  coachOptions,
  parsePrompt,
  rememberOptions,
  safePlan,
  generate,
  requestFilters,
  shoeOnly,
  rank,
} from '../src/builder'
import { library, exercises, isGym, isTimed } from '../src/data/catalog'
import { equipment } from '../src/data/types'
import { progression, setTip, startingItem } from '../src/load'
import {
  blank,
  day,
  noFloor,
  toItem,
  validateData,
  asDate,
  gymHistory,
  uid,
  type History,
  type Item,
} from '../src/model'
import { buildProgram, scheduleProgram, splits } from '../src/programs'
import { begin, pause, swapRemaining, queue, confirmStep, skipMovement, undo } from '../src/session'
import { routineLink, readRoutineLink } from '../src/sharing'
const now = +asDate('2026-09-11')
const lift = library.get('gym-bench-press')!
const item = { ...toItem(lift), kg: 50, reps: 8, sets: 3 }
function workout(days: number, it: Item = item): History {
  const plan = { items: [it], id: uid(), name: 'Log' }
  return {
    plan,
    id: uid(),
    name: 'Private name',
    start: now - days * 86400000,
    seconds: 360,
    source: 'session',
    note: 'Private note',
    logs: Array.from({ length: it.sets }, (_, i) => ({
      ex: it.ex,
      side: 'both',
      tag: 'Working',
      kg: it.kg,
      reps: it.reps,
      secs: 0,
      round: i + 1,
      index: 0,
      rpe: 7,
    })),
  }
}
test('saved preferences rebuild dynamic favorites, avoidances and history after a backup', () => {
  const d = blank()
  d.stars = ['lo-draw-bow']
  d.prefs.hidden = ['gym-push-up']
  d.prefs.avoid = ['knees']
  d.history = [{ ...workout(1), start: Date.now() - 86400000 }]
  const o = parsePrompt(
    '12 min rare standing stretches, my favorites only, no repeats, I hate lunges',
    baseOptions(d.prefs),
    d,
  )
  d.prefs.coachDefaults = rememberOptions(o, d.prefs)
  assert.deepEqual(d.prefs.coachDefaults.onlyFavorites, [])
  assert.deepEqual(d.prefs.coachDefaults.avoidUsed?.ids, [])
  d.stars = ['up-side-bend']
  d.prefs.avoid = ['hands']
  d.prefs.hidden = ['up-neck-tilt']
  const restored = coachOptions(validateData(JSON.parse(JSON.stringify(d))))
  assert.equal(restored.minutes, 12)
  assert.equal(restored.standing, true)
  assert.equal(restored.rare, 4)
  assert.ok(restored.exclude.includes('gym-reverse-lunge'))
  assert.ok(restored.exclude.includes('up-neck-tilt'))
  assert.ok(!restored.exclude.includes('gym-push-up'))
  assert.deepEqual(restored.onlyFavorites, d.stars)
  assert.deepEqual(restored.avoid, d.prefs.avoid)
  assert.deepEqual(restored.avoidUsed?.ids, [lift.id])
  assert.doesNotMatch(
    JSON.stringify(requestFilters(restored)),
    /up-side-bend|up-neck-tilt|gym-bench-press/,
  )
  assert.ok(parsePrompt('Palestra 20 minuti, odio gli squat').exclude.includes('gym-bodyweight-squat'))
  const pair = [library.get('gym-bodyweight-squat')!, library.get('gym-goblet-squat')!]
  assert.equal(rank(pair, baseOptions(d.prefs), [], () => 0, [pair[1].id])[0], pair[1])
})
test('swaps for every movement keep the target, difficulty, mode and side', () => {
  const d = blank()
  const o = {
    ...baseOptions(d.prefs),
    focus: 'mixed' as const,
    level: 3,
    gear: [...equipment],
    exclude: ['gym-bodyweight-squat'],
  }
  let count = 0
  for (const e of exercises) {
    const choices = alternatives(e, o, exercises, ['gym-bench-press'], [], e.unilateral)
    for (const x of choices) {
      count++
      assert.ok(
        x.id !== e.id &&
          x.level <= e.level &&
          (!e.unilateral || x.unilateral) &&
          x.id !== 'gym-bench-press' &&
          x.id !== 'gym-bodyweight-squat',
      )
      assert.equal(isGym(x), isGym(e))
      assert.equal(isTimed(x), isTimed(e))
      assert.ok(x.primary.some((m) => e.primary.includes(m)))
    }
  }
  assert.ok(count > 800)
})
test('a live swap stays paused, drops weight and private cues, and respects a single side', () => {
  const p = blank().prefs
  const original = library.get('gym-dumbbell-split-squat')!
  const start = pause(
    begin(
      { id: 's', name: 's', items: [{ ...toItem(original), onlySide: 'right', note: 'test', kg: 22 }] },
      p,
      library,
      now,
    ),
    now + 1000,
  )
  const changed = swapRemaining(start, 0, library.get('gym-split-squat')!, p, library, now + 2200)
  assert.ok(changed.pausedAt)
  assert.equal(changed.plan.items[0].kg, 0)
  assert.equal(changed.plan.items[0].note, undefined)
  assert.equal(changed.plan.items[0].onlySide, 'right')
  assert.equal(changed.tasks[0].side, 'right')
})
test('a late circuit swap keeps skipped rounds and completed sets aligned for undo', () => {
  const p = blank().prefs
  const squat = library.get('gym-goblet-squat')!
  const split = library.get('gym-dumbbell-split-squat')!
  const plan = {
    name: 'Rounds',
    id: uid(),
    items: [split, lift].map((e) => ({ ...toItem(e), sets: 5, group: 'a', rest: 0 })),
  }
  let a = begin(plan, p, library, now)
  for (let i = 0; i < 4; i++) {
    a = skipMovement(a, now)
    assert.equal(a.tasks[a.pos].index, 1)
    a = confirmStep(a, undefined, now)
  }
  a = swapRemaining(pause(a, now), 0, squat, p, library, now + 1000)
  assert.equal(a.plan.items[0].ex, squat.id)
  assert.equal(a.tasks[a.pos].round, 5)
  assert.equal(a.logs.length, 4)
  for (const log of a.logs) {
    const t = a.tasks[log.step!]
    assert.equal(t.index, log.index)
    assert.equal(t.round, log.round)
  }
  assert.equal(undo(a, now + 2000).logs.length, 3)
})
test('all weekly programs are compatible, use local days and avoid calendar collisions', () => {
  const d = blank()
  d.prefs.avoid = noFloor
  for (const split of splits)
    for (const level of [1, 2]) {
      const days = buildProgram(d, split, level)
      for (const { ready, plan } of days) {
        assert.ok(ready)
        assert.equal(safePlan(plan, d.prefs).length, 0)
        assert.equal(new Set(plan.items.map((x) => x.ex)).size, plan.items.length)
        assert.ok(
          plan.items.every(
            (x) => shoeOnly(library.get(x.ex)!) && library.get(x.ex)!.level <= level && x.kg === 0,
          ),
        )
        assert.ok(queue(plan).length)
      }
      const schedule = scheduleProgram(d, split, days, '2027-03-08', 4)
      assert.equal(schedule.length, days.length * 4)
      assert.equal(schedule[days.length].date, '2027-03-15')
      assert.equal(new Set(schedule.map((x) => x.block)).size, 1)
      assert.equal(scheduleProgram({ ...d, schedule }, split, days, '2027-03-08', 4).length, 0)
      assert.equal(scheduleProgram(d, split, days, '', 4).length, 0)
      assert.equal(validateData({ ...d, schedule }).schedule.length, schedule.length)
    }
})
test('gym profiles constrain programs, suggestions, replacements, session records and links', () => {
  const d = blank()
  d.prefs.gyms = [
    { id: 'one', name: 'Private gym', gear: ['bench', 'dumbbells'] },
    { id: 'two', name: 'Other', gear: [] },
  ]
  d.prefs.activeGym = 'one'
  d.prefs.hidden = ['gym-goblet-squat', 'gym-hammer-curl']
  const days = buildProgram(d, 'Full body', 1)
  assert.ok(
    days.every(
      (x) =>
        x.ready &&
        x.plan.items.every(
          (i) =>
            !d.prefs.hidden.includes(i.ex) &&
            library.get(i.ex)!.gear.every((g) => ['dumbbells', 'bench'].includes(g)),
        ),
    ),
  )
  const o = parsePrompt('30 minutes gym', baseOptions(d.prefs))
  const gen = generate(o, exercises, [], d.prefs)!
  assert.equal(safePlan(gen, d.prefs).length, 0)
  const plan = { id: 'a', name: 'Chest', items: [item] }
  assert.equal(safePlan(plan, d.prefs).length, 1)
  const adapted = adaptPlan(plan, d.prefs)
  assert.equal(adapted.swaps.length, 1)
  assert.equal(safePlan(adapted.plan, d.prefs).length, 0)
  const session = begin(adapted.plan, d.prefs)
  assert.equal(session.gymId, 'one')
  assert.doesNotMatch(
    JSON.stringify(readRoutineLink(routineLink(adapted.plan, 'https://range.example')!)),
    /Private gym|gymId|gymGear/,
  )
  d.prefs.activeGym = 'two'
  d.history = [{ ...workout(1), gymId: 'one' }]
  assert.equal(gymHistory(d).length, 0)
  const base = toItem(lift, d.history)
  assert.equal(base.loadGym, 'one')
  assert.equal(startingItem(d, base, lift).kg, 0)
  assert.equal(startingItem(d, { ...base, keepLoad: true }, lift).kg, 50)
  assert.ok(buildProgram(d, 'Push / pull / legs', 1).some((x) => !x.ready))
})
test('progression requires opt-in, qualifying volume, effort, gym, spacing and a small increment', () => {
  const d = blank()
  d.history = [workout(4), workout(8)]
  assert.equal(progression(d, item, lift, now), undefined)
  d.prefs.progression = true
  assert.deepEqual(progression(d, item, lift, now), { kg: 50, next: 51.25 })
  assert.equal(progression(d, { ...item, keepLoad: true }, lift, now), undefined)
  assert.equal(progression(d, { ...item, reps: 9 }, lift, now), undefined)
  assert.equal(progression(d, { ...item, sets: 4 }, lift, now), undefined)
  d.prefs.activeGym = 'two'
  assert.equal(progression(d, item, lift, now), undefined)
  d.prefs.activeGym = undefined
  for (const patch of [
    { rpe: undefined },
    { rpe: 9 },
    { kg: 40 },
    { reps: 7 },
    { tag: 'Failure' as const },
    { tag: 'Warm-up' as const },
  ]) {
    d.history = [workout(4), workout(8)]
    Object.assign(d.history[0].logs[0], patch)
    assert.equal(progression(d, item, lift, now), undefined)
  }
  d.history = [workout(1), workout(8)]
  assert.equal(progression(d, item, lift, now), undefined)
  const light = { ...item, kg: 10 }
  d.history = [workout(4, light), workout(8, light)]
  assert.equal(progression(d, light, lift, now), undefined)
})
test('set tips are optional and cannot increase the previous weight', () => {
  const p = blank().prefs,
    l = workout(1).logs[0]
  assert.equal(setTip(p, lift, l, item), undefined)
  p.nextSet = true
  assert.equal(setTip(p, lift, l, item)?.kg, 50)
  assert.ok(setTip(p, lift, { ...l, reps: 6 }, item)!.kg! < 50)
  assert.equal(setTip(p, lift, { ...l, rpe: 10 }, item)?.kg, undefined)
  assert.equal(setTip(p, lift, { ...l, tag: 'Warm-up' }, item), undefined)
})
test('muscle charts separate primary from secondary and count actual completed logs', () => {
  const h = workout(2)
  h.logs[0].tag = 'Warm-up'
  const m = muscleActivity([h], library, lift.primary[0], 'Primary', 'kg')
  assert.equal(m.volume, 800)
  assert.equal(m.reps, 16)
  assert.equal(m.days, 1)
  assert.equal(muscleActivity([h], library, lift.secondary[0], 'Secondary', 'kg').sets, 2)
  assert.equal(muscleActivity([h], library, lift.secondary[0], 'Primary', 'kg').sets, 0)
})
test('review compares local 28-day periods without copying notes and respects exclusions', () => {
  const d = blank()
  d.history = [workout(0), workout(27), workout(28), workout(56)]
  d.prefs.avoid = noFloor
  d.measures = [
    { date: day(now), value: 5, side: 'left', id: uid(), unit: 'cm', metric: 'Knee to wall' },
    { date: day(now - 86400000), value: 1, side: 'left', id: uid(), unit: 'in', metric: 'Knee to wall' },
  ]
  const report = reviewTraining(d, library, now)
  assert.deepEqual(report.facts[0], { label: 'Active days', now: '2', before: '1' })
  assert.ok(report.notes.some((n) => n.includes('2.54 to 5 cm') || n.includes('2.5 to 5 cm')))
  assert.doesNotMatch(JSON.stringify(report), /Private/)
  assert.ok(report.suggestion)
  assert.equal(safePlan(report.suggestion.plan, d.prefs).length, 0)
  assert.ok(report.suggestion.plan.items.every((i) => library.get(i.ex)!.level === 1))
})
