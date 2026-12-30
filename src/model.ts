import { z } from 'zod'
import { isTimed, library } from './data/catalog'
import { equipment, kinds, muscles, positions, surfaces, type Exercise, type Gear } from './data/types'
export const uid = () =>
  globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2)
export const fmt = (n: number) => String(Math.max(0, Math.floor(n))).padStart(2, '0')
export const clock = (s: number) => Math.floor(s / 60) + ':' + fmt(s % 60)
export const longTime = (s: number) =>
  s >= 3600
    ? Math.floor(s / 3600) + 'h ' + Math.floor((s % 3600) / 60) + 'm'
    : s >= 60
      ? Math.floor(s / 60) + 'm' + (Math.floor(s % 60) ? ' ' + Math.floor(s % 60) + 's' : '')
      : Math.floor(s) + 's'
export const minutes = (s: number) => Math.max(1, Math.round(s / 60))
export const title = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
export function day(d: Date | number = new Date()) {
  const t = new Date(d)
  return t.getFullYear() + '-' + fmt(t.getMonth() + 1) + '-' + fmt(t.getDate())
}
export const asDate = (date: string) => new Date(date + 'T12:00:00')
export function addDays(d: Date | number, n: number) {
  const t = new Date(d)
  t.setDate(t.getDate() + n)
  return t
}
export function monday(d: Date | number) {
  return addDays(d, -((new Date(d).getDay() + 6) % 7))
}
export const formatDay = (d: Date | number, year = false) =>
  new Date(d).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: year ? 'numeric' : undefined,
  })
export const levelLabel = ['All levels', 'Beginner', 'Intermediate', 'Advanced']
export const rarityLabel = ['Any rarity', 'Common', 'Familiar', 'Uncommon', 'Rare', 'Hidden gem']
export const kindLabel = {
  static: 'Static stretch',
  dynamic: 'Dynamic stretch',
  mobility: 'Mobility',
  release: 'Release',
  strength: 'Strength',
  conditioning: 'Conditioning',
}
export const labelGear = (g: string) =>
  g === 'ball' ? 'Massage ball' : g === 'dumbbells' ? 'Dumbbells' : g === 'EZ bar' ? g : title(g)
export const weightUnits = ['kg', 'lb'] as const
export type Unit = (typeof weightUnits)[number]
export const displayWeight = (kg: number, unit: Unit, places = 2) =>
  Number((kg * (unit === 'lb' ? 2.20462262 : 1)).toFixed(places))
export const asKg = (n: number, unit: Unit) => (unit === 'kg' ? n : n / 2.20462262)
export const unique = <T>(a: T[]) => Array.from(new Set(a))
export const toggle = <T>(a: T[], v: T) => (a.includes(v) ? a.filter((x) => x !== v) : [...a, v])
export const summarize = (a: string[], n = 3) =>
  a.slice(0, n).map(title).join(' · ') + (a.length > n ? ' +' + (a.length - n) : '')
const targets = z.object({
  moves: z.number().int().min(1).max(28).optional(),
  seconds: z.number().int().min(10).max(45).optional(),
  sets: z.number().int().min(1).max(5).optional(),
  reps: z.number().int().min(1).max(30).optional(),
  rest: z.number().int().min(30).max(300).optional(),
})
export type Targets = z.infer<typeof targets>
export const choice = z.object({
  focus: z.enum(['stretch', 'gym', 'mixed']),
  minutes: z.number().int().min(1).max(180),
  muscles: z.array(z.enum(muscles)),
  gear: z.array(z.enum(equipment)),
  gymGear: z.array(z.enum(equipment)).optional(),
  avoid: z.array(z.enum(surfaces)),
  standing: z.boolean(),
  position: z.enum(positions).optional(),
  kind: z.enum(kinds).optional(),
  level: z.number().int().min(1).max(3),
  rare: z.number().int().min(1).max(5),
  exclude: z.array(z.string()),
  skipMuscles: z.array(z.enum(muscles)).default([]),
  onlyFavorites: z.array(z.string()).optional(),
  avoidUsed: z.object({ period: z.enum(['week', 'ever']), ids: z.array(z.string()) }).optional(),
  targets: targets.optional(),
})
export type Options = z.infer<typeof choice>
export const defaults: Options = {
  focus: 'stretch',
  minutes: 10,
  muscles: [],
  gear: [],
  avoid: [],
  standing: false,
  level: 1,
  rare: 1,
  exclude: [],
  skipMuscles: [],
}
export const noFloor = surfaces.filter((x) => x !== 'feet')
export const officeGear: Gear[] = ['chair', 'wall', 'doorway']
export const fullGym: Gear[] = [...equipment]
const text = z.string().max(512)
const isoDay = z
  .string()
  .regex(/^\d{4}-\d\d-\d\d$/)
  .refine((d) => Number.isFinite(asDate(d).getTime()) && day(asDate(d)) === d)
const date = z.number().finite().min(0).max(8640000000000000)
const count = z.number().int().min(1)
// A 1.1 swap could save a half second when a 15s suggestion got the 1.5× cap.
// Recover those old routines instead of rejecting an otherwise valid profile.
const legacyInterval = z.preprocess(
  (s) => (typeof s === 'number' && s >= 1 && s % 1 === 0.5 ? Math.round(s) : s),
  count.max(3600),
)
const step = z.object({
  ex: text,
  secs: legacyInterval,
  sets: count.max(50),
  reps: count.max(1000),
  kg: z.number().min(0).max(2500),
  rest: z.number().min(0).max(900),
  group: text.optional(),
  keepLoad: z.boolean().optional(),
  loadGym: text.optional(),
  onlySide: z.enum(['left', 'right']).optional(),
  note: text.optional(),
})
export type Item = z.infer<typeof step>
export const routine = z.object({
  id: text,
  name: text,
  items: z.array(step).min(1).max(120),
  art: z.number().int().min(0).max(4).optional(),
  filters: choice.optional(),
  note: text.optional(),
})
export type Routine = z.infer<typeof routine>
export const logTags = ['Working', 'Warm-up', 'Drop', 'Failure'] as const
const side = z.enum(['left', 'right', 'both'])
export const logged = z.object({
  ex: text,
  index: z.number().int().min(0),
  round: count,
  side,
  kg: z.number().min(0).max(2500),
  reps: z.number().int().min(0).max(1000),
  secs: z.number().min(0).max(86400),
  rpe: z.number().min(0).max(10).optional(),
  tag: z.enum(logTags),
  note: text.optional(),
  step: z.number().int().optional(),
})
export type Logged = z.infer<typeof logged>
export const record = z.object({
  gymId: text.optional(),
  id: text,
  name: text,
  start: date,
  seconds: z.number().min(0).max(604800),
  plan: routine,
  logs: z.array(logged).max(12000),
  note: z.string().max(4096),
  source: z.enum(['session', 'strong', 'quick']),
})
export type History = z.infer<typeof record>
export const metrics = [
  'Knee to wall',
  'Fingertip to floor',
  'Shoulder reach gap',
  'Seated forward reach',
  'Body weight',
  'Waist',
  'Body fat',
] as const
const measure = z.object({
  id: text,
  metric: z.enum(metrics),
  date: isoDay,
  side,
  value: z.number().finite(),
  unit: z.enum(['cm', 'in', 'kg', 'lb', '%']),
})
export type Measure = z.infer<typeof measure>
const task = z.object({
  kind: z.enum(['prepare', 'hold', 'set', 'switch', 'rest']),
  index: z.number().int().min(0),
  round: count,
  side,
  seconds: z.number().min(0).max(3600),
})
export type Task = z.infer<typeof task>
export const active = z.object({
  gymId: text.optional(),
  id: text,
  plan: routine,
  tasks: z.array(task).min(1).max(36000),
  pos: z.number().int().min(0),
  started: date,
  end: date,
  pausedAt: date,
  pausedMs: z.number().min(0),
  logs: z.array(logged).max(12000),
  stageMs: z.number().min(0),
  note: z.string().max(4096),
  overrun: z.boolean().optional(),
})
export type Active = z.infer<typeof active>
const customExercise = z.object({
  id: z.string().startsWith('custom-'),
  base: text,
  name: text,
  primary: z.array(z.enum(muscles)).min(1),
  kind: z.enum(kinds),
  move: text,
  setup: text,
  avoid: text,
  easier: text,
  breathe: text,
  gear: z.array(z.enum(equipment)),
  contacts: z.array(z.enum(surfaces)),
  position: z.enum(positions),
  seconds: count.max(600),
})
export type Custom = z.infer<typeof customExercise>
const schedule = z.object({
  id: text,
  date: isoDay,
  plan: routine,
  block: text.optional(),
  program: text.optional(),
})
const gym = z.object({
  id: text,
  name: z.string().trim().min(1).max(40),
  gear: z.array(z.enum(equipment)),
})
export type Gym = z.infer<typeof gym>
export const prefs = z.object({
  unit: z.enum(weightUnits),
  speech: z.boolean(),
  sounds: z.boolean(),
  wake: z.boolean(),
  rest: z.number().int().min(0).max(600),
  prepare: z.number().int().min(3).max(30),
  switchTime: z.number().int().min(3).max(30),
  goal: count.max(14),
  avoid: z.array(z.enum(surfaces)),
  hidden: z.array(text),
  coachDefaults: choice.optional(),
  gyms: z.array(gym).max(30).optional(),
  activeGym: text.optional(),
  progression: z.boolean().optional(),
  nextSet: z.boolean().optional(),
  increment: z.enum(['small', 'standard']).optional(),

  dark: z.boolean().optional(),
  installedHint: z.boolean().optional(),
})
export type Prefs = z.infer<typeof prefs>
export const currentGym = (p: Prefs) => p.gyms?.find((g) => g.id === p.activeGym)
export const gymHistory = (d: Data) => d.history.filter((h) => h.gymId === currentGym(d.prefs)?.id)
export const dataSchema = z.object({
  version: z.literal(1),
  prefs,
  saved: z.array(routine),
  stars: z.array(text),
  custom: z.array(customExercise),
  history: z.array(record),
  schedule: z.array(schedule),
  measures: z.array(measure),
  session: active.nullable(),
  lastBackup: date,
  usage: z
    .array(z.object({ when: date, input: z.number().min(0), output: z.number().min(0) }))
    .default([]),
})
export type Data = z.infer<typeof dataSchema>
export function blank(): Data {
  return {
    version: 1,
    prefs: {
      unit: 'kg',
      speech: true,
      sounds: true,
      wake: true,
      rest: 75,
      prepare: 10,
      switchTime: 5,
      goal: 4,
      avoid: [],
      hidden: [],
    },
    saved: [],
    history: [],
    measures: [],
    schedule: [],
    session: null,
    custom: [],
    stars: [],
    lastBackup: 0,
    usage: [],
  }
}
export function withCustom(custom: Custom[]) {
  const map = new Map(library)
  for (const x of custom) {
    const b = library.get(x.base)
    if (b)
      map.set(x.id, {
        ...b,
        ...x,
        kind: b.kind,
        position: b.position,
        aliases: [],
        contacts: unique([...b.contacts, ...x.contacts]),
        gear: unique([...b.gear, ...x.gear]),
        secondary: b.secondary.filter((m) => !x.primary.includes(m)),
      })
  }
  return map
}
export function validateData(raw: unknown): Data {
  const d = dataSchema.parse(raw)
  const map = withCustom(d.custom)
  if (map.size !== library.size + d.custom.length) throw Error('Missing or duplicated custom exercise')
  const plans = [...d.saved, ...d.schedule.map((x) => x.plan), ...d.history.map((x) => x.plan)]
  if (d.session) {
    const a = d.session
    plans.push(a.plan)
    if (
      a.tasks.some((t) => !a.plan.items[t.index]) ||
      a.pos > a.tasks.length ||
      a.logs.some((l) => !map.has(l.ex))
    )
      throw Error('Invalid active workout')
  }
  if (
    plans.some((p) => p.items.some((i) => !map.has(i.ex))) ||
    d.history.some((h) => h.logs.some((l) => !map.has(l.ex)))
  )
    throw Error('A movement is unavailable in this version. Update Range first.')
  return d
}
export function lastSet(history: History[], id: string, round?: number) {
  for (const h of history) {
    const matching = h.logs.filter((l) => l.ex === id && l.tag !== 'Warm-up')
    if (matching.length) return matching.find((l) => l.round === round) ?? matching.at(-1)
  }
}
export function toItem(e: Exercise, history: History[] = [], rest = 75): Item {
  const prev = lastSet(history, e.id)
  const loadGym = prev?.kg ? history.find((h) => h.logs.includes(prev))?.gymId : undefined
  return {
    ex: e.id,
    sets: e.sets ?? 1,
    secs: e.seconds,
    reps: prev?.reps || e.reps || 1,
    kg: prev?.kg || 0,
    ...(loadGym ? { loadGym } : {}),
    rest: isTimed(e) && !e.sets ? 0 : rest,
  }
}
export const primaryOf = (p: Routine, map = library) =>
  unique(p.items.flatMap((x) => map.get(x.ex)?.primary ?? []))
export const gearOf = (p: Routine, map = library) =>
  unique(p.items.flatMap((x) => map.get(x.ex)?.gear ?? []))
export function amount(i: Item, e: Exercise, u: Unit) {
  const side = e.unilateral ? (i.onlySide ? ' · ' + title(i.onlySide) : ' / side') : ''
  return isTimed(e)
    ? (i.sets > 1 ? i.sets + ' × ' : '') + longTime(i.secs) + side
    : i.sets + ' × ' + i.reps + ' reps' + (i.kg ? ' · ' + displayWeight(i.kg, u) + ' ' + u : '') + side
}
