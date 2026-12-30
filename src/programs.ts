import { reason, baseOptions } from './builder'
import { library } from './data/catalog'
import { equipment, type Exercise } from './data/types'
import { addDays, asDate, day, toItem, uid, type Data, type Routine } from './model'

// Each slot has a short curated list in preference order. Do not fill an
// unavailable push or pull with an unrelated lift just to reach a quota.
const slots = {
  squat: [
    'goblet-squat',
    'dumbbell-suitcase-squat',
    'leg-press',
    'bodyweight-squat',
    'chair-sit-to-stand',
  ],
  hinge: [
    'dumbbell-romanian-deadlift',
    'kettlebell-deadlift',
    'bodyweight-good-morning',
    'hip-hinge-to-wall',
  ],
  split: [
    'split-squat',
    'wall-supported-split-squat',
    'reverse-lunge',
    'forward-step-up',
    'lateral-lunge',
  ],
  curlLeg: [
    'seated-leg-curl',
    'lying-leg-curl',
    'standing-hamstring-curl',
    'long-lever-bridge',
    'glute-bridge',
  ],
  calves: ['standing-calf-raise', 'seated-dumbbell-calf-raise', 'bent-knee-calf-raise'],
  press: [
    'dumbbell-bench-press',
    'chest-press-machine',
    'standing-cable-chest-press',
    'dumbbell-floor-press',
    'band-chest-press',
    'incline-push-up',
    'knee-push-up',
    'wall-push-up',
  ],
  overhead: [
    'seated-dumbbell-shoulder-press',
    'shoulder-press-machine',
    'standing-dumbbell-press',
    'two-hand-landmine-press',
    'dumbbell-scaption',
    'band-lateral-raise',
    'isometric-lateral-wall-press',
  ],
  delts: [
    'dumbbell-lateral-raise',
    'lateral-raise-machine',
    'band-lateral-raise',
    'cable-lateral-raise',
    'isometric-lateral-wall-press',
  ],
  extend: [
    'triceps-pressdown',
    'triceps-extension-machine',
    'band-triceps-extension',
    'bench-supported-kickback',
    'dumbbell-triceps-kickback',
    'wall-triceps-extension',
  ],
  row: [
    'seated-cable-row',
    'dumbbell-row',
    'chest-supported-machine-row',
    'standing-band-row',
    'bent-over-dumbbell-row',
    'ring-row',
    'inverted-row',
  ],
  pull: [
    'lat-pulldown',
    'band-pulldown',
    'half-kneeling-cable-pulldown',
    'foot-assisted-pull-up',
    'chest-supported-dumbbell-row',
    'split-stance-dumbbell-row',
    'standing-band-row',
    'seated-cable-row',
  ],
  rear: [
    'reverse-pec-deck',
    'band-pull-apart',
    'face-pull',
    'bent-over-reverse-fly',
    'incline-w-raise',
    'prone-reverse-snow-angel',
    'dumbbell-shrug',
  ],
  curl: ['hammer-curl', 'barbell-curl', 'cable-curl', 'resistance-band-curl', 'dumbbell-curl'],
  trunk: ['pallof-press', 'dead-bug', 'bird-dog', 'suitcase-hold', 'seated-knee-lift', 'forearm-plank'],
}
type Slot = keyof typeof slots
interface TrainingDay {
  label: string
  offset: number
  slots: Slot[]
}
export const splits = ['Full body', 'Upper / lower', 'Push / pull / legs'] as const
export type Split = (typeof splits)[number]
export const programs: Record<Split, TrainingDay[]> = {
  'Full body': [
    { label: 'Full body A', offset: 0, slots: ['squat', 'press', 'row', 'hinge', 'trunk'] },
    { label: 'Full body B', offset: 3, slots: ['hinge', 'overhead', 'pull', 'split', 'trunk'] },
  ],
  'Upper / lower': [
    { label: 'Upper A', offset: 0, slots: ['press', 'row', 'overhead', 'curl'] },
    { label: 'Lower A', offset: 1, slots: ['squat', 'hinge', 'calves', 'trunk'] },
    { label: 'Upper B', offset: 3, slots: ['pull', 'press', 'rear', 'extend'] },
    { label: 'Lower B', offset: 4, slots: ['split', 'curlLeg', 'squat', 'trunk'] },
  ],
  'Push / pull / legs': [
    { label: 'Push', offset: 0, slots: ['press', 'overhead', 'delts', 'extend'] },
    { label: 'Pull', offset: 2, slots: ['row', 'pull', 'rear', 'curl'] },
    { label: 'Legs', offset: 4, slots: ['squat', 'hinge', 'split', 'calves'] },
  ],
}
export function buildProgram(d: Data, split: Split, level: number) {
  const rules = { ...baseOptions(d.prefs), focus: 'gym' as const, gear: [...equipment], level }
  return programs[split].map(({ label, offset, slots: pattern }) => {
    const used = new Set<string>()
    const missing: Slot[] = []
    const items = pattern.flatMap((key) => {
      const candidates = slots[key]
        .map((id) => library.get('gym-' + id))
        .filter((x): x is Exercise => !!x && !used.has(x.id) && !reason(x, rules))
      const e = candidates.find((x) => d.stars.includes(x.id)) ?? candidates[0]
      if (!e) {
        missing.push(key)
        return []
      }
      used.add(e.id)
      const it = toItem(e, [], Math.max(90, d.prefs.rest))
      return [{ ...it, sets: Math.min(level === 1 ? 2 : 3, it.sets), reps: Math.min(12, it.reps) }]
    })
    const plan: Routine = { id: uid(), name: label, art: 3, items }
    // Guard the core training intent. Optional accessories can be left out,
    // but a session cannot lose its main lift or a complete movement family.
    const ready =
      items.length >= 3 &&
      !missing.some(
        (s) => pattern.indexOf(s) < 2 || s === 'row' || (s === 'pull' && label === 'Full body B'),
      )
    return { label, offset, plan, missing, ready }
  })
}
export function plannedDates(split: Split, start: string, weeks: number) {
  const first = asDate(start)
  if (![1, 4, 8].includes(weeks) || !Number.isFinite(+first) || day(first) !== start) return []
  const dates = Array.from({ length: weeks }, (_, w) =>
    programs[split].map(({ offset }, index) => ({ date: day(addDays(first, 7 * w + offset)), index })),
  ).flat()
  return dates.every((x) => /^\d{4}-\d\d-\d\d$/.test(x.date)) ? dates : []
}
export function scheduleProgram(
  d: Data,
  split: Split,
  days: ReturnType<typeof buildProgram>,
  start: string,
  weeks: number,
) {
  const dates = plannedDates(split, start, weeks)
  if (
    !dates.length ||
    dates.some((x) => !days[x.index]?.ready || d.schedule.some((t) => t.date === x.date))
  )
    return []
  const block = uid()
  return dates.map(({ index, date }) => ({
    id: uid(),
    date,
    plan: days[index].plan,
    block,
    program: split,
  }))
}
