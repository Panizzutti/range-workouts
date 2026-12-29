import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cueText } from '../src/audio'
import {
  alternatives,
  baseOptions,
  daily,
  eligible,
  generate,
  groupMap,
  parsePrompt,
  requestFilters,
  reason,
  safePlan,
  shoeOnly,
  starters,
  usedMoves,
} from '../src/builder'
import { auditCollection } from '../src/coach/audit'
import { sideGuide, sideText } from '../src/coach/cues'
import { candidateList, chatPrompt, parseRoutine } from '../src/coach/import'
import { exercises, isGym, isTimed, library } from '../src/data/catalog'
import { equipment, muscles, surfaces } from '../src/data/types'
import { plateLoad, readSeconds, records, streak, strongCSV, summary, toCSV } from '../src/history'
import {
  addDays,
  asKg,
  blank,
  defaults,
  displayWeight,
  type Item,
  noFloor,
  type Routine,
  toItem,
  uid,
  unique,
  validateData,
} from '../src/model'
import {
  advance,
  begin,
  confirmStep,
  duration,
  elapsed,
  extra,
  finish,
  oneRM,
  pause,
  queue,
  remaining,
  swapRemaining,
  undo,
  volume,
} from '../src/session'

const p = blank().prefs
const x = (id: string) => {
  const ex = library.get(id)
  assert.ok(ex, id)
  return ex
}
const item = (id: string, part: Partial<Item> = {}) => ({ ...toItem(x(id)), ...part })
const plan = (...items: Item[]): Routine => ({ name: 'Test routine', id: uid(), items })
const strength = { ...defaults, focus: 'gym' as const, gear: [...equipment], level: 3 }
const all = { ...strength, focus: 'mixed' as const }
const seeded =
  (initial = 10) =>
  () => {
    initial = (Math.imul(1664525, initial) + 1013904223) >>> 0
    return initial / 4294967296
  }

test('library has complete, distinct, anatomically checked demos', () => {
  assert.ok(exercises.length >= 600)
  assert.ok(exercises.filter((e) => !isGym(e)).length >= 360)
  assert.ok(exercises.filter(isGym).length >= 240)
  assert.ok(exercises.filter((e) => e.rarity >= 4).length > 100)
  assert.equal(exercises.length, library.size)
  const reports = auditCollection(exercises)
  assert.deepEqual(
    reports.filter((r) => r.errors.length || r.warnings.length),
    [],
  )
  for (const e of exercises) {
    assert.ok(e.primary.length > 0 && e.poses.length >= 2)
    assert.ok(
      e.setup.length > 10 &&
        e.move.length > 10 &&
        e.breathe.length > 10 &&
        e.avoid.length > 10 &&
        e.easier.length > 10,
      e.id,
    )
    if (e.position === 'standing') assert.ok(shoeOnly(e), e.id)
    if (!isTimed(e)) assert.ok(e.reps && e.sets, e.id)
    assert.deepEqual(unique(e.contacts), e.contacts, e.id)
    assert.ok(!e.primary.some((m) => e.secondary.includes(m)), e.id)
  }
  for (const m of muscles)
    assert.ok(
      exercises.some((e) => e.primary.includes(m)),
      m,
    )
})
test('dirty floor allows shoes and clean supports, including entry and exit', () => {
  for (const t of [
    'the floor is dirty',
    'avoid touching the floor',
    'filthy gym floor',
    'just my shoes on the ground',
    'no ground contact apart from feet',
    'feet only',
    'no mat',
    'no hands, body or head on the floor',
    'keep me off the ground',
    'standing only',
    'only shoes on the ground',
    'no floor touching cause it’s dirty',
  ]) {
    const o = parsePrompt(t, all)
    assert.deepEqual([...o.avoid].sort(), [...noFloor].sort(), t)
    const valid = eligible(exercises, o)
    assert.ok(valid.length > 50, t)
    assert.ok(valid.every(shoeOnly))
    assert.ok(valid.every((e) => e.contacts.every((c) => c === 'feet')))
  }
  for (const token of surfaces) {
    const o = { ...all, avoid: [token] }
    assert.ok(eligible(exercises, o).every((e) => !e.contacts.includes(token)))
  }
  assert.ok(reason(x('gym-push-up'), { ...all, avoid: ['hands'] }))
  assert.ok(!reason(x('gym-wall-push-up'), { ...all, avoid: noFloor }))
  assert.ok(shoeOnly(x('gym-bench-press')))
  assert.ok(!shoeOnly(x('up-child')))
})
test('ordered and multi-part exclusions stay separate from the target', () => {
  for (const [prompt, avoid] of [
    ['do not touch the floor with my hands or elbows', ['hands', 'elbows']],
    ['no knees and no hands touching the floor', ['knees', 'hands']],
    ['no head, knees or forearms on the ground', ['head', 'knees', 'forearms']],
    ['avoid my hands or my head touching the ground', ['head', 'hands']],
    ['keep my palms off the floor', ['hands']],
    ['no touching the floor with my head', ['head']],
  ] as const) {
    const o = parsePrompt(prompt)
    assert.deepEqual(o.muscles, [], prompt)
    assert.deepEqual(o.avoid.sort(), [...avoid].sort(), prompt)
  }
  const o = parsePrompt('gym, no hands or knees on floor, no barbell or dumbbells')
  assert.ok(!o.gear.includes('barbell') && !o.gear.includes('dumbbells') && o.gear.includes('cable'))
  assert.deepEqual(o.avoid.sort(), ['hands', 'knees'])
  const q = parsePrompt('hip stretches, only shoes on the ground')
  assert.deepEqual(q.muscles, groupMap.Hips)
  assert.deepEqual(parsePrompt('seated in a chair, five minutes').gear, ['chair'])
  assert.deepEqual(parsePrompt('with a stability ball').gear, ['stability ball'])
  assert.deepEqual(parsePrompt('no equipment except a chair').gear, ['chair'])
  assert.deepEqual(parsePrompt('hips excluding lower back, no chair or bench').gear, [])
  assert.deepEqual(parsePrompt('a gentle routine for shoulders. Avoid legs').skipMuscles, groupMap.Legs)
  assert.equal(parsePrompt('ten minutes').minutes, 10)
  assert.equal(parsePrompt('forty five minutes').minutes, 45)
  assert.equal(parsePrompt('rare and easy').level, 1)
  assert.equal(parsePrompt('less rare', { ...defaults, rare: 4 }).rare, 1)
})
test('rare 15-minute chair stretch prompt generates only compatible movements', () => {
  const o = parsePrompt(
    '15 minutes of unusual hip and shoulder stretches. The floor is dirty. I have a chair, and nothing intense.',
  )
  assert.equal(o.rare, 4)
  assert.equal(o.minutes, 15)
  assert.equal(o.level, 1)
  assert.deepEqual(o.gear, ['chair'])
  const pool = eligible(exercises, o)
  assert.ok(pool.length > 9)
  for (let n = 0; n < 12; n++) {
    const r = generate(o, exercises, [], p, seeded(n))
    assert.ok(r)
    assert.ok(Math.abs(duration(r, p) - 900) <= 1)
    assert.ok(
      r.items.every(
        (it) => x(it.ex).rarity >= 4 && shoeOnly(x(it.ex)) && it.secs >= 10 && it.secs <= 60,
      ),
    )
    assert.equal(new Set(r.items.map((i) => i.ex)).size, r.items.length)
    assert.deepEqual(safePlan(r, p), [])
  }
})
test('natural floor phrases, mat contact and no weights stay hard constraints', () => {
  for (const prompt of [
    'I can’t get down onto the floor',
    'I do not want to lie down on the floor',
    'without going down to the ground',
    'avoid exercises on the floor',
    'dirty gym floor',
    'I want to avoid touching the floor except the soles of my feet',
    'no bare skin on the mat',
    'the floor is too disgusting',
  ]) {
    const o = parsePrompt(prompt)
    assert.ok(
      noFloor.every((c) => o.avoid.includes(c)),
      prompt,
    )
    assert.ok(eligible(exercises, o).every(shoeOnly), prompt)
  }
  assert.equal(parsePrompt('dirty gym floor').focus, 'stretch')
  assert.deepEqual(parsePrompt('no wrists or elbows on the mat').avoid.sort(), [
    'elbows',
    'forearms',
    'hands',
  ])
  assert.deepEqual(parsePrompt('no contact of my hands with the ground').avoid, ['hands'])
  assert.deepEqual(parsePrompt('avoid leaning on hands or elbows').avoid.sort(), ['elbows', 'hands'])
  const o = parsePrompt('gym, no weights or machines, avoid squats and push ups')
  assert.ok(!o.gear.includes('cable') && !o.gear.includes('machine') && !o.gear.includes('dumbbells'))
  assert.ok(o.exclude.includes('gym-bodyweight-squat') && o.exclude.includes('gym-push-up'))
  assert.ok(o.exclude.includes('gym-wall-push-up'))
  assert.ok(!eligible(exercises, o).some((e) => /squat|push.up/i.test(e.name)))
  assert.ok(parsePrompt('no Qigong archer weight shifts').exclude.includes('lo-draw-bow'))
})
test('favorites and previously completed filters work locally, without serializing profile lists for AI', () => {
  const d = blank()
  d.stars = ['up-neck-tilt', 'up-cross-body', 'lo-standing-calf']
  const start = Date.now() - 15000
  const a = begin(daily, p, library, start)
  d.history = [
    finish(
      confirmStep(confirmStep(a, undefined, start + 1000), undefined, start + 10000),
      start + 10000,
    ),
  ]
  assert.equal(d.history[0].logs.length, 1)
  assert.deepEqual(usedMoves(d, 'week', start + 8 * 86400000).ids, [])
  assert.deepEqual(usedMoves(d, 'ever', start + 8 * 86400000).ids, ['up-neck-tilt'])
  const o = parsePrompt('use my favourites only, no repeats, dirty floor', defaults, d)
  assert.deepEqual(o.onlyFavorites, d.stars)
  assert.notEqual(o.onlyFavorites, d.stars)
  assert.equal(o.avoidUsed?.period, 'week')
  assert.deepEqual(
    eligible(exercises, o)
      .map((e) => e.id)
      .sort(),
    ['lo-standing-calf', 'up-cross-body'],
  )
  assert.equal(parseRoutine('up-neck-tilt 20 sec', o).plan, null)
  assert.equal(parseRoutine('up-side-bend 20 sec', o).plan, null)
  assert.ok(parseRoutine('up-cross-body 20 sec', o).plan)
  const plan = generate(o, exercises, d.history)
  assert.ok(plan)
  assert.deepEqual(safePlan(plan, d.prefs), [])
  assert.deepEqual(validateData({ ...d, saved: [plan] }).saved[0].filters, o)
  const filters = JSON.stringify(requestFilters(o))
  assert.ok(!filters.includes('up-neck-tilt') && !filters.includes('lo-standing-calf'))
  const prompt = chatPrompt(o, exercises, 'favourites only')
  assert.ok(!prompt.includes('up-neck-tilt') && prompt.includes('up-cross-body'))
  assert.equal(parsePrompt('only new moves', o, d).avoidUsed?.period, 'ever')
  assert.equal(parsePrompt('Allow repeats', o, d).avoidUsed, undefined)
  assert.equal(parsePrompt('include non-favorites', o, d).onlyFavorites, undefined)
  assert.equal(generate(parsePrompt('favorites only', defaults, blank())), null)
})
test('every generated, swapped and suggested plan respects hard filters', () => {
  const random = seeded()
  const prompts = [
    '10 min full body, dirty floor',
    'Rare hip and shoulder stretches with a chair',
    'Quick neck relief at my desk',
    '20 min strength with dumbbells',
    'rare standing hip stretches, 6 min',
    '5 minutes gentle calves',
    '12 min gym with machines',
    'just sitting in a chair',
    'intermediate back stretch',
    'no equipment with a dirty floor',
  ]
  for (const prompt of prompts) {
    const o = parsePrompt(prompt)
    const r = generate(o, exercises, [], p, random)
    assert.ok(r, prompt)
    assert.deepEqual(safePlan(r, p), [])
    const e = x(r.items[0].ex)
    const alts = alternatives(e, o)
    assert.ok(alts.every((y) => !reason(y, o) && y.id !== e.id))
    assert.ok(candidateList(o, exercises).every((y) => !reason(x(y.id), o)))
  }
  assert.equal(generate({ ...defaults, exclude: exercises.map((x) => x.id) }), null)
  const blocked = { ...p, hidden: ['up-neck-tilt'] }
  assert.equal(safePlan(daily, blocked).length, 1)
  assert.ok(!eligible(exercises, baseOptions(blocked)).some((e) => e.id === 'up-neck-tilt'))
})
test('daily and starter presets use real movement ids and deterministic session times', () => {
  assert.equal(duration(daily), 600)
  for (const preset of [daily, ...starters]) {
    assert.ok(preset.items.every((i) => library.has(i.ex)))
    assert.deepEqual(safePlan(preset, p), [])
    assert.ok(duration(preset) > 0)
  }
  assert.ok(starters.find((r) => r.id === 'nofloor')?.items.every((i) => shoeOnly(x(i.ex))))
})
test('rare starter is six minutes with gentle, no-gear shoes-only movements and side changes', () => {
  const r = starters.find((plan) => plan.id === 'rare')!
  assert.equal(duration(r), 360)
  assert.equal(r.items.length, 7)
  for (const i of r.items) {
    const e = x(i.ex)
    assert.ok(e.rarity >= 4 && e.level === 1 && e.position === 'standing')
    assert.ok(shoeOnly(e) && !e.gear.length && !isGym(e))
  }
  assert.equal(queue(r).filter((t) => t.kind === 'switch').length, 2)
  assert.equal(safePlan(r, { ...p, hidden: ['lo-draw-bow'] }).length, 1)
})
test('automatic left, change, right flow logs only actual holds', () => {
  let a = begin(daily, p, library, 100000)
  assert.deepEqual(
    a.tasks.slice(0, 4).map((t) => t.kind),
    ['prepare', 'hold', 'switch', 'hold'],
  )
  while (a.pos < a.tasks.length) a = advance(a, a.end)
  const h = finish(a, a.end)
  assert.equal(h.seconds, 600)
  assert.equal(h.logs.length, 16)
  assert.deepEqual(
    h.logs.slice(0, 2).map((l) => l.side),
    ['left', 'right'],
  )
  assert.equal(summary([h]).stretch, 480)
  assert.equal(summary([h]).left, 240)
  assert.equal(summary([h]).right, 240)
  assert.equal(volume(h.logs), 0)
  assert.equal(new Set(h.logs.map((l) => l.step)).size, 16)
  assert.equal(validateData({ ...blank(), history: [h] }).history[0].name, daily.name)
})
test('pause, app interruption and overtime never auto-log unattended holds', () => {
  let a = begin(daily, p, library, 1000)
  const frozen = pause(a, 5000)
  assert.equal(remaining(frozen, 25000), 6000)
  assert.equal(advance(frozen, 100000), frozen)
  a = pause(frozen, 25000)
  assert.equal(remaining(a, 25000), 6000)
  assert.equal(elapsed(a, 25000), 4)
  const resumed = advance(a, a.end + 50000)
  assert.ok(resumed.pausedAt && resumed.overrun)
  assert.equal(resumed.logs.length, 0)
  assert.equal(resumed.pos, 1)
  assert.equal(remaining(resumed, 500000), 30000)
  a = extra(pause(resumed, 100000), 10)
  assert.equal(a.stageMs, 40000)
  a = advance(a, a.end)
  assert.equal(a.logs[0].secs, 40)
  assert.equal(a.pos, 2)
  const undone = undo(a, a.end)
  assert.equal(undone.logs.length, 0)
  assert.equal(undone.pos, 1)
})
test('supersets, set entry, manual weight, rest and undo', () => {
  const a1 = item('gym-bench-press', { group: 'a', sets: 2, reps: 8, rest: 60, kg: 40 })
  const a2 = item('gym-bodyweight-squat', { group: 'a', sets: 2, reps: 10, rest: 75 })
  const r = plan(a1, a2)
  const tasks = queue(r)
  assert.deepEqual(
    tasks.map((t) => t.kind + t.index),
    ['set0', 'set1', 'rest1', 'set0', 'set1'],
  )
  let a = begin(r, p, library, 1000)
  assert.equal(advance(a, 999999), a)
  a = confirmStep(a, { reps: 9, rpe: 7, tag: 'Working' }, 18000)
  a = confirmStep(a, undefined, 28000)
  assert.equal(a.tasks[a.pos].kind, 'rest')
  assert.equal(volume(a.logs), 360)
  assert.equal(oneRM(40, 9), 52)
  a = advance(a, a.end)
  assert.equal(a.pos, 3)
  a = undo(a, a.end)
  assert.equal(a.pos, 1)
  assert.equal(a.logs.length, 1)
  assert.equal(swapRemaining(a, 0, x('gym-push-up'), p), a)
  const swapped = swapRemaining(a, 1, x('gym-push-up'), p)
  assert.equal(swapped.plan.items[1].ex, 'gym-push-up')
  assert.equal(swapped.logs.length, 1)
  assert.equal(records([finish(swapped)])[0].one, 52)
})
test('mirrored directions swap side words, preserving technical terms', () => {
  assert.equal(
    sideText('Left leg, right arm, right angle. Upright.', true),
    'Right leg, left arm, right angle. Upright.',
  )
  const e = { ...x('up-neck-tilt'), breathe: 'Keep the left shoulder down.' }
  const t = queue(daily)[3]
  assert.ok(cueText(t, e).includes('right shoulder'))
  assert.equal(sideGuide(e, true).breathe, 'Keep the right shoulder down.')
})
test('structured ChatGPT and plain text imports obey the same floor rules', () => {
  const o = { ...all, avoid: noFloor }
  const output = parseRoutine(
    JSON.stringify({
      name: 'Compact session',
      items: [
        { id: 'up-neck-tilt', sets: 2, seconds: 25 },
        { id: 'gym-push-up' },
        { id: 'unknown' },
        { id: 'up-side-bend', seconds: 12000 },
      ],
    }),
    o,
  )
  assert.equal(output.plan?.items.length, 1)
  assert.equal(output.plan?.items[0].secs, 25)
  assert.equal(output.plan?.items[0].sets, 2)
  assert.equal(output.warnings.length, 2)
  assert.deepEqual(output.unmatched, ['unknown'])
  const plain = parseRoutine(
    'Morning flow\n1. Standing hamstring stretch — 30 sec each side\nLateral neck stretch — 20 sec each side',
    o,
  )
  assert.equal(plain.plan?.items.length, 2)
  assert.equal(plain.plan?.name, 'Morning flow')
  assert.equal(plain.plan?.items[1].secs, 20)
  const weights = parseRoutine('Bench press 3 x 8 @ 50 kg', all)
  assert.equal(weights.plan?.items[0].kg, 50)
  assert.equal(weights.plan?.items[0].reps, 8)
  assert.equal(weights.plan?.items[0].sets, 3)
  assert.ok(!parseRoutine('{"items":[', o).plan)
  const prompt = chatPrompt(o, exercises, 'Only standing')
  assert.ok(!prompt.includes('\ngym-push-up |'))
  assert.ok(prompt.includes('Only standing'))
})
test('Strong import validates units, unknown rows, time, duplicates and formula export', () => {
  const input =
    'Date,Workout Name,Duration,Exercise Name,Set Order,Weight (lbs),Reps,Seconds,Notes,Workout Notes,RPE\n2026-03-13 12:20:00,Upper pull,45m,Bench Press (Barbell),1,100,8,0,=2+2,Good,8.5\n2026-03-13 12:20:00,Upper pull,45m,My favorite row,1,50,5,0,,,7'
  const r = strongCSV(input, 'kg')
  assert.equal(r.sourceUnit, 'lb')
  assert.equal(r.sessions.length, 1)
  assert.equal(r.sessions[0].seconds, 2700)
  assert.equal(displayWeight(r.sessions[0].logs[0].kg, 'lb'), 100)
  assert.equal(r.sessions[0].logs[0].rpe, 8.5)
  assert.deepEqual(r.unknown, [['My favorite row', 1]])
  const matched = strongCSV(input, 'kg', [], library, { 'My favorite row': 'gym-bent-over-barbell-row' })
  assert.equal(matched.sessions[0].logs.length, 2)
  assert.equal(strongCSV(input, 'kg', matched.sessions).duplicates, 1)
  const csv = toCSV(r.sessions, 'lb')
  assert.match(csv, /'=2\+2/)
  assert.equal(strongCSV(csv, 'kg').sessions.length, 1)
  assert.throws(() => strongCSV('bad,csv', 'kg'))
  assert.equal(readSeconds('1h 12m 4s'), 4324)
  assert.equal(readSeconds('01:12:04'), 4324)
})
test('history validation, counts, unit conversion and plate arithmetic', () => {
  assert.throws(() => validateData({ ...blank(), version: 99 }))
  assert.throws(() =>
    validateData({ ...blank(), saved: [plan({ ...item('gym-push-up'), ex: 'inexistent' })] }),
  )
  const v = blank()
  v.history = [0, 1, 2, 2, 4].map((i) => finish(begin(daily, p, library, +addDays(Date.now(), -i))))
  assert.equal(streak(v.history), 3)
  assert.equal(displayWeight(asKg(225, 'lb'), 'lb'), 225)
  assert.deepEqual(plateLoad(100, 20, 'kg').plates, [
    { size: 25, count: 1 },
    { size: 15, count: 1 },
  ])
  assert.equal(plateLoad(135, 45, 'lb').actual, 135)
  assert.equal(plateLoad(63, 20, 'kg').actual, 62.5)
  assert.equal(oneRM(85, 1), 85)
  assert.equal(oneRM(85, 16), 0)
})
