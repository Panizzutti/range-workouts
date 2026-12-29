import type { Exercise } from './data/types'
import { isGym, isTimed, library } from './data/catalog'
import { uid, type Item, type Routine, type Targets, type Prefs } from './model'
import { duration } from './session'

const numbers: Record<string, number> = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  fifteen: 15,
  twenty: 20,
  'twenty five': 25,
  thirty: 30,
  'thirty five': 35,
  forty: 40,
  'forty five': 45,
  sixty: 60,
  ninety: 90,
}
const quantity = new RegExp(
  '\\b(' +
    Object.keys(numbers)
      .sort((a, b) => b.length - a.length)
      .join('|') +
    ')\\b',
  'g',
)
/** Interpret per-exercise quantities separately from the total session length. */
export function readTargets(input: string, previous?: Targets): Targets | undefined {
  const s = input
    .toLowerCase()
    .slice(0, 2400)
    .replace(/×/g, 'x')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(quantity, (v) => String(numbers[v]))
  if (
    /\b(?:default|suggested|usual|reset) (?:sets|timings?|times|reps|targets|intervals?|durations?)\b/.test(
      s,
    )
  )
    return undefined
  const result = { ...previous }
  const restPattern =
    /\b(?:(?:rest(?:s|ing)?|breaks?) (?:of |for )?(\d+)\s*(?:seconds?|secs?|s)|(\d+)\s*(?:seconds?|secs?|s)(?: of)? (?:rests?|breaks?|between sets))\b/g
  const remaining = s.replace(restPattern, (_, a, b) => {
    result.rest = Math.max(30, Math.min(300, Number(a ?? b)))
    return ' '
  })
  const seconds = remaining.match(/\b(\d+)\s*(?:seconds?|secs?|s)\b/)
  const combo = remaining.match(
    /\b(\d+)\s*(?:x|by|sets? of|rounds? of|times)\s*(\d+)\b(?!\s*(?:seconds?|secs?|s|exercises?|moves?)\b)/,
  )
  const sets = remaining.match(/\b(\d+) (?:sets?|rounds?)\b/)
  const reps = remaining.match(/\b(\d+) (?:reps?|repetitions?)\b/)
  const moves = remaining.match(
    /\b(\d+) (?:(?:different|unique|new|gym|full body|upper body|lower body|back|leg|hips?|neck|shoulder|easy|beginner|gentle|quick|simple|advanced|rare|hidden|unusual|standing|seated|static|dynamic|dumbbell|bodyweight|mobility|strength|stretching|yoga) ){0,5}(?:movements?|exercises?|moves?|stretches?|drills?)\b/,
  )
  if (seconds) result.seconds = Math.min(45, Math.max(10, +seconds[1]))
  if (combo || sets) result.sets = Math.min(5, Math.max(1, Number(combo?.[1] ?? sets?.[1])))
  if (combo || reps) result.reps = Math.min(30, Math.max(1, Number(combo?.[2] ?? reps?.[1])))
  if (moves) result.moves = Math.min(28, Math.max(1, +moves[1]))
  else if (result.moves && /\bshorter\b/.test(s))
    result.moves = Math.max(1, Math.floor(result.moves * 0.65))
  else if (result.moves && /\blonger\b/.test(s)) result.moves = Math.min(28, result.moves + 2)
  return Object.keys(result).length ? result : undefined
}

export function targetLabels(targets?: Targets) {
  const values: string[] = []
  if (!targets) return values
  if (targets.moves) values.push(targets.moves + ' move' + (targets.moves === 1 ? '' : 's'))
  if (targets.seconds) values.push('Up to ' + targets.seconds + 's per stretch')
  if (targets.sets) values.push(targets.sets + ' set' + (targets.sets === 1 ? '' : 's'))
  if (targets.reps) values.push(targets.reps + ' reps')
  if (targets.rest) values.push(targets.rest + 's gym rest')
  return values
}
/** Never reuse a previous load for an increased rep target. */
export function applyTargets(it: Item, e: Exercise, t?: Targets): Item {
  if (!t) return { ...it }
  const next = { ...it }
  if (t.sets) next.sets = Math.min(isGym(e) ? 5 : 2, t.sets)
  if (!isGym(e) && t.seconds) {
    next.secs = Math.min(Math.max(10, t.seconds), 45, Math.round(e.seconds * 1.5))
  }
  if (isGym(e)) {
    if (t.rest) next.rest = t.rest
    if (!isTimed(e) && t.reps) {
      if (t.reps > it.reps) {
        next.kg = 0
        next.keepLoad = true
      }
      next.reps = t.reps
      if (e.reps) next.secs = Math.max(8, Math.min(300, Math.round((e.seconds * t.reps) / e.reps)))
    }
  }
  return next
}
export function tunePlan(plan: Routine, t: Targets, p: Prefs, map = library): Routine {
  const items = plan.items.map((i) => applyTargets(i, map.get(i.ex)!, t))
  const copy = { ...plan, id: uid(), items }
  // An explicit adjustment only changes the items already in this plan. A
  // rep target must not invalidate timed intervals in the same circuit.
  if (plan.filters)
    copy.filters = {
      ...plan.filters,
      targets: undefined,
      minutes: Math.max(1, Math.min(180, Math.round(duration(copy, p, map) / 60))),
    }
  return copy
}
