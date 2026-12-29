import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { cueText } from '../src/audio'
import {
  adaptPlan,
  daily,
  eligible,
  generate,
  parsePrompt,
  reason,
  safePlan,
  shoeOnly,
} from '../src/builder'
import { describeProblems, packProblems, readPack } from '../src/coach/authoring'
import { parseRoutine } from '../src/coach/import'
import { sample } from '../src/coach/pose'
import { createCoach } from '../src/coach/skin'
import { exercises, library } from '../src/data/catalog'
import { demo } from '../src/data/demo'
import previewIndex from '../src/data/preview-map.json'
import { equipment } from '../src/data/types'
import {
  blank,
  defaults,
  displayWeight,
  noFloor,
  toItem,
  validateData,
  type Routine,
} from '../src/model'
import { quickSet } from '../src/quickSet'
import {
  addMovement,
  addRound,
  advance,
  begin,
  confirmStep,
  finish,
  queue,
  remaining,
  skipMovement,
} from '../src/session'
import { readRoutineLink, routineLink } from '../src/sharing'
import { applyTargets, readTargets, tunePlan } from '../src/targets'
import { exerciseSeries, measureSeries } from '../src/trend'
const item = (id: string) => toItem(library.get(id)!)
const p = blank().prefs
const all = { ...defaults, focus: 'mixed' as const, level: 3, gear: [...equipment] }
const r: Routine = {
  id: 'private',
  name: 'Routine · mañana 🧘',
  note: 'private note',
  items: [
    { ...item('gym-bench-press'), sets: 2, kg: 45, note: 'private', group: 'private-id' },
    { ...item('gym-push-up'), sets: 2, group: 'private-id' },
  ],
}
test('links preserve structure, exclude personal attributes and enforce receiving filters', () => {
  const url = routineLink(r, 'https://range.example')
  assert.ok(url)
  assert.ok(url.startsWith('https://range.example/#workout='))
  const copy = readRoutineLink(url)
  assert.ok(copy)
  assert.ok(!JSON.stringify(copy).includes('private'))
  assert.ok(copy.items.every((x) => x.kg === 0))
  assert.equal(copy.items[0].group, copy.items[1].group)
  assert.equal(copy.name, r.name)
  assert.equal(safePlan(copy, { ...p, avoid: noFloor }).length, 1)
  const parsed = parseRoutine(url, { ...all, avoid: noFloor })
  assert.equal(parsed.warnings.length, 1)
  assert.equal(parsed.plan?.items.length, 1)
  assert.equal(parsed.plan?.items[0].ex, 'gym-bench-press')
  assert.equal(readRoutineLink('#workout=}'), null)
  assert.equal(readRoutineLink('#workout=' + btoa('["Name",[["bad",20,2,4,0,0]]]')), null)
  assert.equal(
    routineLink({ ...r, items: [{ ...item('up-child'), ex: 'custom-123' }] }, 'https://range.example'),
    null,
  )
})
test('spoken movement counts, seconds per side and gym targets are honored offline', () => {
  const gym = parsePrompt('4 gym exercises with dumbbells, three sets of eight, 90 seconds rest')
  assert.deepEqual(gym.targets, { moves: 4, sets: 3, reps: 8, rest: 90 })
  const lift = generate(gym)!
  assert.equal(lift.items.length, 4)
  assert.deepEqual(safePlan(lift, p), [])
  assert.ok(lift.items.every((i) => i.reps === 8 && i.sets === 3 && i.rest === 90))
  const flow = generate(parsePrompt('6 standing stretches, twenty-five seconds each, no equipment'))!
  assert.equal(flow.items.length, 6)
  assert.ok(flow.items.every((i) => i.secs <= 25 && i.secs >= 10))
  assert.ok(
    flow.items.every(
      (i) => library.get(i.ex)?.position === 'standing' && library.get(i.ex)?.gear.length === 0,
    ),
  )
  assert.deepEqual(safePlan(flow, p), [])
  assert.deepEqual(readTargets('three by eight, rest 60 seconds'), { sets: 3, reps: 8, rest: 60 })
  assert.deepEqual(readTargets('2×12, 45s between sets'), { sets: 2, reps: 12, rest: 45 })
  assert.deepEqual(readTargets('reset targets', gym.targets), undefined)
  assert.deepEqual(parsePrompt('hold for 100 seconds each, 5 sets').targets, { sets: 2, seconds: 45 })
  assert.equal(parsePrompt('20 minutes of stretches').targets, undefined)
  assert.equal(readTargets('make it shorter', flow.filters?.targets)?.moves, 3)
})
test('bulk timing changes preserve the original and cap holds and reps without adding weight', () => {
  const base = { ...daily, filters: defaults }
  const adjusted = tunePlan(base, { seconds: 45, sets: 5 }, p)
  assert.notEqual(adjusted.id, base.id)
  assert.ok(base.items.every((i) => i.secs === 30 && i.sets === 1))
  assert.ok(adjusted.items.every((i) => i.secs <= 45 && i.sets === 2))
  assert.deepEqual(safePlan(adjusted, p), [])
  assert.ok(validateData({ ...blank(), saved: [adjusted] }))
  const e = library.get('gym-bench-press')!
  const load = { ...r.items[0], reps: 5, kg: 60 }
  const changed = applyTargets(load, e, { sets: 3, reps: 10, rest: 90 })
  assert.equal(changed.kg, 0)
  assert.equal(changed.keepLoad, true)
  assert.equal(changed.reps, 10)
  assert.equal(changed.rest, 90)
  assert.equal(applyTargets(load, e, { reps: 4 }).kg, 60)
  assert.equal(load.kg, 60)
})
test('new gym circuit round preserves the active countdown, prior sets, and original routine', () => {
  let a = begin(r, p, library, 5000)
  a = confirmStep(a, undefined, 22000)
  a = confirmStep(a, undefined, 40000)
  const extended = addRound(a, p)
  assert.equal(extended.end, a.end)
  assert.equal(extended.pos, a.pos)
  assert.equal(extended.tasks[extended.pos].kind, 'rest')
  assert.deepEqual(extended.logs, a.logs)
  assert.deepEqual(
    extended.plan.items.map((it) => it.sets),
    [3, 3],
  )
  assert.deepEqual(
    r.items.map((it) => it.sets),
    [2, 2],
  )
  assert.notEqual(extended.plan.id, r.id)
  assert.deepEqual(
    extended.tasks.map((t) => t.kind),
    ['set', 'set', 'rest', 'set', 'set', 'rest', 'set', 'set'],
  )
  const longer = addMovement(extended, item('up-neck-tilt'), p)
  assert.deepEqual(
    longer.tasks.slice(-4).map((t) => t.kind),
    ['prepare', 'hold', 'switch', 'hold'],
  )
  assert.deepEqual(validateData({ ...blank(), session: longer }).session?.logs, a.logs)
})
test('skipping the whole exercise moves directly to the next setup', () => {
  const a = begin(daily, p)
  const b = skipMovement(a)
  assert.equal(b.tasks[b.pos].index, 1)
  assert.equal(b.tasks[b.pos].kind, 'prepare')
  assert.equal(b.logs.length, 0)
})
test('suspended timer does not log the part of the hold the app missed', () => {
  const a = begin(daily, p)
  const hold = advance(a, a.end)
  const interrupted = advance(hold, hold.end + 20000, a.end + 10000)
  assert.ok(interrupted.pausedAt)
  assert.equal(interrupted.logs.length, 0)
  assert.equal(remaining(interrupted), 20000)
})
test('dictated single sets support both units, decimals, RPE and type with review', () => {
  assert.deepEqual(quickSet('40.5 kg for 8, effort 7', 'lb'), { kg: 40.5, reps: 8, rpe: 7 })
  assert.deepEqual(quickSet('42,5 × 10 drop set', 'kg'), { kg: 42.5, reps: 10, tag: 'Drop' })
  assert.equal(displayWeight(quickSet('8 reps at 95 pounds', 'kg')!.kg!, 'lb'), 95)
  assert.deepEqual(quickSet('15 reps', 'kg'), { reps: 15 })
  assert.equal(quickSet('exercise feels fine', 'kg'), null)
  assert.equal(quickSet('10 x 6 RPE 12', 'kg'), null)
  assert.equal(quickSet('2000 kg for 1', 'kg'), null)
})
test('swaps for a dirty floor preserve movement intent and never alter a saved routine', () => {
  const plan = { name: 'Gentle stretch', id: 'local', items: [item('up-child'), item('up-neck-tilt')] }
  const { plan: adapted, swaps, unresolved } = adaptPlan(plan, p, library, true)
  assert.notEqual(adapted.id, plan.id)
  assert.equal(swaps.length, 1)
  assert.equal(unresolved.length, 0)
  assert.equal(plan.items[0].ex, 'up-child')
  assert.equal(adapted.items[1].ex, plan.items[1].ex)
  const e = library.get(adapted.items[0].ex)!
  assert.ok(shoeOnly(e))
  assert.ok(e.primary.some((m) => library.get('up-child')!.primary.includes(m)))
  assert.equal(e.level, 1)
  assert.equal(e.gear.length, 0)
  assert.deepEqual(safePlan(adapted, p), [])
  const difficult = {
    ...plan,
    filters: { ...all, rare: 5, gear: [], level: 1, exclude: exercises.map((e) => e.id) },
  }
  const blocked = adaptPlan(difficult, p, library, true)
  assert.equal(blocked.unresolved.length, 2)
  assert.equal(blocked.swaps.length, 0)
  assert.equal(safePlan(blocked.plan, p).length, 2)
})
test('new contact phrases handle clean supports, seats and missing floor words', () => {
  for (const s of [
    'avoid touching any floor',
    'nothing but my feet should touch the floor',
    'the gym floor is filthy',
    'I do not want to touch the ground',
    'avoiding floor touching cause it is dirty',
    'avoid any contact with the floor',
    'no part of my body touching the ground',
  ]) {
    const o = parsePrompt(s)
    assert.ok(
      noFloor.every((t) => o.avoid.includes(t)),
      s,
    )
    assert.ok(eligible(exercises, o).every(shoeOnly), s)
  }
  const seated = parsePrompt('sit on a chair for ten minutes')
  const pool = eligible(exercises, seated)
  assert.ok(pool.length > 5)
  assert.ok(pool.every((e) => e.position === 'seated' && shoeOnly(e) && e.gear.includes('chair')))
  const skip = parsePrompt('hips excluding lower back, no chair or bench')
  assert.ok(skip.skipMuscles.includes('lower back'))
  assert.ok(!skip.muscles.includes('lower back'))
})
test('a short hold omits long sentences and spoken cues describe the selected side', () => {
  const e = {
    ...library.get('up-neck-tilt')!,
    move: 'Look over your left shoulder. Never force it.',
    breathe: 'Breathe easily.',
  }
  const t = { ...queue(daily)[3], seconds: 30 }
  assert.match(cueText(t, e), /Look over your right shoulder\. Breathe easily\./)
  assert.equal(cueText({ ...t, seconds: 5 }, e), 'Hold. right side.')
})
test('every exercise maps to a unique tile on an existing offline poster', () => {
  assert.equal(Object.keys(previewIndex).length, exercises.length)
  exercises.forEach((e, i) => {
    assert.equal((previewIndex as Record<string, number>)[e.id], i)
    assert.ok(existsSync('public/previews/moves-' + Math.floor(i / 100) + '.webp'))
  })
})
test('trends convert units without mutating measurements or counting warmups', () => {
  const rows = [
    {
      id: 'one',
      date: '2026-09-10',
      side: 'left' as const,
      unit: 'cm' as const,
      metric: 'Knee to wall' as const,
      value: 10.16,
    },
    {
      id: 'two',
      date: '2026-09-09',
      side: 'left' as const,
      unit: 'in' as const,
      metric: 'Knee to wall' as const,
      value: 3,
    },
  ]
  const chart = measureSeries(rows, 'in')
  assert.deepEqual(
    chart.points.map((p) => p.value),
    [3, 4],
  )
  assert.equal(rows[0].value, 10.16)
  const a = begin(r, p)
  const h = finish(confirmStep(a, { kg: 40, reps: 9 }))
  h.logs.push({ ...h.logs[0], kg: 100, reps: 5, tag: 'Warm-up' })
  const series = exerciseSeries([h], library.get('gym-bench-press')!, 'kg')
  assert.deepEqual(
    series.map((s) => s.points[0].value),
    [40, 9, 360, 52],
  )
  assert.equal(series[3].format(52), '52 kg')
  const flow = begin(daily, p)
  const done = finish(confirmStep(confirmStep(confirmStep(confirmStep(flow)))))
  assert.deepEqual(
    exerciseSeries([done], library.get('up-neck-tilt')!, 'kg').map((s) => s.points[0].value),
    [60, 30],
  )
})
test('unilateral highlighted primary muscles switch with mirrored limbs', () => {
  const data = readFileSync('public/coach.mesh')
  const raw = data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer
  const e = library.get('up-side-bend')!,
    coach = createCoach(raw, e)
  const intensity = (mirror: boolean) => {
    coach.pose(sample(e.poses, 0, mirror), mirror)
    const geometry = coach.mesh.geometry,
      xyz = geometry.getAttribute('position'),
      tint = geometry.getAttribute('color')
    let l = 0,
      r = 0
    for (let i = 0; i < xyz.count; i++) {
      if (tint.getY(i) < 0.72 || tint.getX(i) > 0.2) continue
      if (xyz.getX(i) > 0) l++
      else r++
    }
    return { l, r }
  }
  const a = intensity(false),
    b = intensity(true)
  assert.ok(a.l > 20 && a.r < 5, JSON.stringify(a))
  assert.ok(b.r > 20 && b.l < 5, JSON.stringify(b))
  assert.deepEqual(intensity(false), a)
})
test('a single side remains single through dictation, timing, link sharing and restore', () => {
  const parsed = parseRoutine(
    'Yesterday I did three sets of eight bench presses at 50 kilos, then calf stretch 30 seconds, right only, then 10 push ups',
    all,
    exercises,
    [],
    75,
    'lb',
    'history',
  )
  assert.deepEqual(parsed.warnings, [])
  assert.deepEqual(parsed.unmatched, [])
  const plan = parsed.plan!
  assert.ok(plan)
  assert.equal(plan.items[0].kg, 50)
  assert.equal(plan.items[0].sets, 3)
  assert.equal(plan.items[0].reps, 8)
  assert.equal(plan.items[1].onlySide, 'right')
  assert.equal(plan.items[2].sets, 1)
  assert.equal(plan.items[2].reps, 10)
  const copy = readRoutineLink(routineLink(plan, 'https://range.example')!)!
  assert.equal(copy.items[1].onlySide, 'right')
  const tasks = queue(copy, p)
  assert.equal(tasks.filter((t) => t.kind === 'hold').length, 1)
  assert.equal(tasks.filter((t) => t.kind === 'switch').length, 0)
  assert.equal(tasks.find((t) => t.kind === 'hold')!.side, 'right')
  assert.equal(validateData({ ...blank(), saved: [copy] }).saved[0].items[1].onlySide, 'right')
  assert.ok(!parseRoutine('Bench press', all, exercises, [], 75, 'kg', 'history').plan)
  assert.ok(!parseRoutine('Bench press 3x10 left only', all).plan)
})
test('dynamic, static and seated-only requests constrain search, generator and imports', () => {
  for (const [text, kind] of [
    ['dynamic stretches for legs', 'dynamic'],
    ['standing static stretches', 'static'],
    ['seated mobility only in a chair', 'mobility'],
  ] as const) {
    const o = parsePrompt(text),
      pool = eligible(exercises, o)
    assert.equal(o.kind, kind)
    assert.ok(pool.length > 0, text)
    assert.ok(pool.every((e) => e.kind === kind))
    assert.ok(pool.every((e) => !reason(e, o)))
  }
})
test('exercise packs validate before additions, including motion duplicates and malformed JSON', () => {
  assert.equal(readPack(exercises).length, exercises.length)
  assert.equal(describeProblems(demo[0]).length, 0)
  const duplicate = { ...demo[0], name: 'Copied movement', id: 'different-name' }
  assert.ok(packProblems(demo, [duplicate]).some((s) => s.includes('Same joint path')))
  assert.ok(packProblems(demo, demo).some((s) => s.includes('Duplicate ID')))
  assert.throws(() => readPack({ ...demo[0], avoid: '' }))
  assert.throws(() => readPack({ ...demo[0], poses: [{}, { arm: [1, 2, 3] }] }))
  assert.throws(() => readPack({ ...demo[0], contacts: [] }))
  assert.throws(() => readPack({ ...demo[0], position: 'supine' }))
  assert.throws(() => readPack({ ...demo[0], primary: ['undiscovered muscle'] }))
  assert.throws(() => readPack({ ...demo[0], id: 'custom-me' }))
  assert.throws(() => readPack({ ...demo[0], poses: [{}, { neck: [Infinity, 1, 1] }] }))
})
