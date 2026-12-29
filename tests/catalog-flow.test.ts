import assert from 'node:assert/strict'
import { test } from 'node:test'
import { eligible, findMovement, generate, reason, safePlan } from '../src/builder'
import { parseRoutine } from '../src/coach/import'
import { exercises, library, isTimed } from '../src/data/catalog'
import { equipment, muscles } from '../src/data/types'
import { blank, validateData, defaults, noFloor, toItem, type Options } from '../src/model'
import { readBackup } from '../src/persistence'
import { advance, begin, finish, confirmStep, duration } from '../src/session'
import { readRoutineLink, routineLink } from '../src/sharing'

const every: Options = { ...defaults, gear: [...equipment], level: 3, focus: 'mixed' }

test('every built-in movement is searchable, importable and shareable and logs the expected sides', () => {
  const profile = blank()
  const started = Date.parse('2026-03-04T12:00:00Z')
  for (const [index, e] of exercises.entries()) {
    assert.equal(findMovement(e.name)?.id, e.id, e.id)
    const plan = { id: e.id, name: e.name, items: [toItem(e)] }
    const expected = plan.items[0].sets * (e.unilateral ? 2 : 1)
    const url = routineLink(plan, 'https://range.example')
    assert.ok(url, e.id)
    const shared = readRoutineLink(url)
    assert.ok(shared, e.id)
    assert.equal(shared.items[0].ex, e.id)
    // Each queue runs to completion on an independent clock. A gym set needs
    // confirmation, while timed stages advance only at their deadlines.
    let a = begin(shared, profile.prefs, library, started - index * 3600000)
    while (a.pos < a.tasks.length) {
      const task = a.tasks[a.pos],
        previous = a.pos
      a =
        task.kind === 'set' ? confirmStep(a, undefined, a.end + 1000 * task.seconds) : advance(a, a.end)
      assert.ok(a.pos > previous, e.id)
    }
    const session = finish(a, a.end)
    assert.equal(session.logs.length, expected, e.id)
    assert.equal(session.seconds, duration(plan), e.id)
    assert.equal(
      session.logs.filter((x) => x.side === 'right').length,
      e.unilateral ? expected / 2 : 0,
      e.id,
    )
    assert.ok(
      session.logs.every(
        (x) => x.ex === e.id && (isTimed(e) ? x.secs === e.seconds : x.reps === e.reps),
      ),
      e.id,
    )
    const imported = parseRoutine(JSON.stringify({ name: e.name, items: [{ id: e.id }] }), every)
    assert.equal(imported.plan?.items[0].ex, e.id)
    for (const c of e.contacts)
      assert.equal(safePlan(plan, { ...profile.prefs, avoid: [c] }).length, 1, e.id + ' · ' + c)
    profile.history.push(session)
  }
  const json = JSON.stringify(profile)
  const restored = readBackup(json)
  assert.equal(restored.history.length, exercises.length)
  assert.deepEqual(restored.history, validateData(JSON.parse(json)).history)
})

test('500 combinations of constraints return a valid compatible plan or a genuinely empty pool', () => {
  let seed = 4321
  const random = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  const index = (n: number) => Math.floor(n * random())
  const profile = blank()
  let made = 0,
    empty = 0
  for (let i = 0; i < 500; i++) {
    const options: Options = {
      ...defaults,
      minutes: 1 + index(89),
      focus: (['stretch', 'gym', 'mixed'] as const)[index(3)],
      gear: random() > 0.4 ? [...equipment] : [],
      level: 1 + index(3),
      rare: 1 + index(5),
      avoid: random() > 0.5 ? noFloor : ['hands', 'forearms', 'head'],
      standing: random() < 0.22,
      muscles: random() > 0.35 ? [muscles[index(muscles.length)]] : [],
    }
    const plan = generate(options, exercises, [], profile.prefs, random)
    if (!plan) {
      assert.equal(eligible(exercises, options).length, 0, JSON.stringify(options))
      empty++
      continue
    }
    assert.equal(safePlan(plan, profile.prefs).length, 0)
    for (const item of plan.items) {
      const exercise = library.get(item.ex)!
      assert.equal(reason(exercise, options), '', item.ex)
      assert.ok(
        exercise.contacts.every((c) => !options.avoid.includes(c)),
        item.ex,
      )
      assert.ok(
        exercise.gear.every((g) => options.gear.includes(g)),
        item.ex,
      )
      assert.ok(exercise.rarity >= options.rare && exercise.level <= options.level, item.ex)
      assert.ok(!options.standing || exercise.position === 'standing', item.ex)
    }
    assert.equal(new Set(plan.items.map((item) => item.ex)).size, plan.items.length)
    validateData({ ...profile, saved: [plan] })
    made++
  }
  assert.ok(made > 0 && empty > 0)
})
