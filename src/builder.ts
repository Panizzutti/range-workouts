import { exercises, isGym, isTimed, library } from './data/catalog'
import { equipment, muscles, type Exercise, type Muscle } from './data/types'
import { interpret } from './language'
import {
  blank,
  currentGym,
  defaults,
  gearOf,
  noFloor,
  title,
  toItem,
  uid,
  unique,
  type Data,
  type History,
  type Item,
  type Options,
  type Prefs,
  type Routine,
} from './model'
import { duration } from './session'
import { applyTargets, readTargets, targetLabels } from './targets'

export const groupMap: Record<string, Muscle[]> = {
  Hips: ['glutes', 'hip flexors', 'adductors', 'abductors'],
  Legs: ['hamstrings', 'quads', 'calves', 'shins', 'feet', 'glutes', 'adductors', 'abductors'],
  Shoulders: ['shoulders', 'traps'],
  Back: ['upper back', 'lower back', 'lats', 'traps'],
  Core: ['abs', 'obliques', 'lower back'],
  Arms: ['biceps', 'triceps', 'forearms', 'hands'],
  Neck: ['neck', 'traps'],
  Chest: ['chest'],
  'Upper body': [
    'neck',
    'traps',
    'shoulders',
    'upper back',
    'lats',
    'chest',
    'forearms',
    'biceps',
    'triceps',
  ],
  'Lower body': [
    'glutes',
    'hip flexors',
    'adductors',
    'abductors',
    'quads',
    'hamstrings',
    'calves',
    'shins',
    'feet',
  ],
}
const words: Record<string, Muscle[]> = {
  ...Object.fromEntries(muscles.map((m) => [m, [m]])),
  ...Object.fromEntries(Object.entries(groupMap).map(([m, x]) => [m.toLowerCase(), x])),
  hip: groupMap.Hips,
  leg: groupMap.Legs,
  pecs: ['chest'],
  glute: ['glutes'],
  butt: ['glutes'],
  hamstring: ['hamstrings'],
  groin: ['adductors'],
  'inner thigh': ['adductors'],
  'inner thighs': ['adductors'],
  'outer hip': ['abductors'],
  calf: ['calves'],
  quadriceps: ['quads'],
  quad: ['quads'],
  shoulder: ['shoulders', 'traps'],
  'rotator cuff': ['shoulders'],
  arm: groupMap.Arms,
  'low back': ['lower back'],
  thoracic: ['upper back'],
  spine: groupMap.Back,
  ankle: ['feet', 'calves', 'shins'],
  ankles: ['feet', 'calves', 'shins'],
  wrist: ['forearms', 'hands'],
  wrists: ['forearms', 'hands'],
  forearm: ['forearms'],
  foot: ['feet'],
  'hip flexor': ['hip flexors'],
  'hip mobility': groupMap.Hips,
  'posterior chain': ['hamstrings', 'glutes', 'lower back'],
}
export const clean = (x: string) =>
  x
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
export const titleFor = (m: Muscle[]) =>
  Object.keys(groupMap).find(
    (k) => m.length === groupMap[k].length && m.every((x) => groupMap[k].includes(x)),
  ) ?? (m.length === 0 ? 'Full body' : m.length < 3 ? m.map(title).join(' & ') : 'Targeted')
export function findMuscles(text: string): Muscle[] {
  let s = ' ' + clean(text) + ' ',
    ms: Muscle[] = []
  for (const key of Object.keys(words).sort((a, b) => b.length - a.length))
    if (s.includes(' ' + key + ' ')) {
      ms.push(...words[key])
      s = s.replaceAll(' ' + key + ' ', ' ')
    }
  return unique(ms) as Muscle[]
}
export function normalizeSearch(e: Exercise) {
  return clean(
    [
      e.name,
      e.id.replace(/^(gym|up|lo)-/, ''),
      e.kind,
      e.position,
      ...(e.aliases ?? []),
      ...e.primary,
      ...e.secondary,
      ...e.gear,
    ].join(' '),
  )
}
export function findMovement(text: string, db = exercises): Exercise | undefined {
  const name = clean(text)
  const match =
    db.find((e) => e.id === text.trim() || clean(e.name) === name) ||
    db.find(
      (e) =>
        e.aliases?.some((a) => clean(a) === name) || clean(e.id.replace(/^(gym|up|lo)-/, '')) === name,
    )
  if (match) return match
  const aliases: Record<string, string> = {
    squat: 'gym-bodyweight-squat',
    squats: 'gym-bodyweight-squat',
    'bodyweight squats': 'gym-bodyweight-squat',
    'push ups': 'gym-push-up',
    pushups: 'gym-push-up',
    'barbell squat': 'gym-barbell-back-squat',
    bench: 'gym-bench-press',
    'bench press barbell': 'gym-bench-press',
    'barbell bench press': 'gym-bench-press',
    'bench presses': 'gym-bench-press',
    'bench pressing': 'gym-bench-press',
    deadlifts: 'gym-deadlift',
    'barbell back squats': 'gym-barbell-back-squat',
    'dumbbell curls': 'gym-dumbbell-curl',
    'bicep curls': 'gym-dumbbell-curl',
    'barbell deadlift': 'gym-deadlift',
    'deadlift barbell': 'gym-deadlift',
    'hip flexor stretch': 'lo-standing-hip-flexor',
    'calf stretch': 'lo-standing-calf',
    'quad stretch': 'lo-standing-quad',
    'shoulder stretch': 'up-cross-body',
    'neck stretch': 'up-neck-tilt',
    'triceps stretch': 'up-overhead-triceps',
    'hamstring stretch': 'lo-standing-hamstring',
    'figure four': 'lo-standing-figure-four',
    'standing figure 4': 'lo-standing-figure-four',
    'pull ups': 'gym-pull-up',
    'pull up': 'gym-pull-up',
    'air squats': 'gym-bodyweight-squat',
  }
  if (aliases[name]) return db.find((e) => e.id === aliases[name])
  const near = name.length >= 7 ? db.filter((e) => clean(e.name).includes(name)) : []
  return near.length === 1 ? near[0] : undefined
}
export function shoeOnly(e: Exercise) {
  return (
    e.contacts.every((c) => c === 'feet') &&
    (!['supine', 'prone', 'kneeling', 'quadruped', 'side-lying', 'plank', 'inverted'].includes(
      e.position,
    ) ||
      e.gear.some((g) => ['bench', 'machine'].includes(g)))
  )
}
/** Show a short contact cue in search results, with the full list in the guide. */
export function floorLabel(e: Exercise) {
  if (shoeOnly(e)) return 'Shoes only'
  const priority = [
    'head',
    'hands',
    'forearms',
    'elbows',
    'knees',
    'back',
    'hips',
    'chest',
    'abdomen',
    'shoulders',
    'shins',
    'thighs',
  ] as const
  const parts = priority.filter((c) => e.contacts.includes(c))
  const short = parts.slice(0, 2).map(title).join(' + ')
  return (short || 'Floor contact') + (parts.length > 2 ? ' +' + (parts.length - 2) : '')
}
export function reason(e: Exercise, o: Options) {
  if (
    e.contacts.some((c) => o.avoid.includes(c)) ||
    (noFloor.every((t) => o.avoid.includes(t)) && !shoeOnly(e))
  )
    return 'Excluded floor contact'
  if (e.gear.some((g) => !o.gear.includes(g) || (isGym(e) && o.gymGear && !o.gymGear.includes(g))))
    return 'Unavailable equipment'
  if (o.standing && e.position !== 'standing') return 'Standing only'
  if (o.position && o.position !== e.position) return 'Different position'
  if (o.kind && o.kind !== e.kind) return 'Different movement type'
  if (o.targets?.reps && isGym(e) && isTimed(e)) return 'Requires a rep-based exercise'
  if (e.level > o.level) return 'Above your difficulty limit'
  if (e.rarity < o.rare) return 'Below your rarity filter'
  if (o.onlyFavorites && !o.onlyFavorites.includes(e.id)) return 'Outside your favorites'
  if (o.avoidUsed && o.avoidUsed.ids.includes(e.base ?? e.id))
    return o.avoidUsed.period === 'ever' ? 'Already tried' : 'Used in the last seven days'
  if (
    o.exclude.includes(e.id) ||
    (!!e.base && o.exclude.includes(e.base)) ||
    o.skipMuscles.some((m) => e.primary.includes(m) || e.secondary.includes(m))
  )
    return 'Excluded movement or muscle'
  if (o.focus === 'stretch' && isGym(e)) return 'Stretching only'
  if (o.focus === 'gym' && !isGym(e)) return 'Strength only'
  if (o.muscles.length && !e.primary.some((m) => o.muscles.includes(m)))
    return 'Outside muscle selection'
  return ''
}
export const eligible = (db: Exercise[], o: Options) => db.filter((e) => !reason(e, o))
export function withGym(o: Options, p: Prefs): Options {
  const gym = currentGym(p)
  const { gymGear, ...rules } = o
  if (!gym) return rules
  return {
    ...rules,
    gymGear: gym.gear,
    gear: o.focus === 'gym' ? o.gear.filter((g) => gym.gear.includes(g)) : o.gear,
  }
}
export function baseOptions(prefs: Prefs): Options {
  return withGym({ ...defaults, avoid: [...prefs.avoid], exclude: [...prefs.hidden] }, prefs)
}
// For repeat filters a custom variation and its original demo count as the same
// movement. Only completed exercises count, not skipped items on the plan.
export type Personal = Pick<Data, 'stars' | 'history' | 'custom'>
export function usedMoves(profile: Personal, period: 'week' | 'ever', now = Date.now()) {
  const bases = new Map(profile.custom.map((e) => [e.id, e.base]))
  const ids = unique(
    profile.history
      .filter((h) => h.start <= now && (period === 'ever' || h.start >= now - 7 * 86400000))
      .flatMap((h) => h.logs.map((l) => bases.get(l.ex) ?? l.ex)),
  )
  return { period, ids }
}
// Keep rules, never copies of private history/favorites or transient gym restrictions.
export function rememberOptions(o: Options, p: Prefs): Options {
  return {
    ...o,
    gymGear: undefined,
    avoid: o.avoid.filter((c) => !p.avoid.includes(c)),
    exclude: o.exclude.filter((id) => !p.hidden.includes(id)),
    onlyFavorites: o.onlyFavorites ? [] : undefined,
    avoidUsed: o.avoidUsed ? { period: o.avoidUsed.period, ids: [] } : undefined,
  }
}
export function coachOptions(d: Data) {
  const p = d.prefs,
    s = p.coachDefaults
  if (!s) return baseOptions(p)
  return withGym(
    {
      ...s,
      avoid: unique([...s.avoid, ...p.avoid]),
      exclude: unique([...s.exclude, ...p.hidden]),
      onlyFavorites: s.onlyFavorites ? [...d.stars] : undefined,
      avoidUsed: s.avoidUsed ? usedMoves(d, s.avoidUsed.period) : undefined,
    },
    p,
  )
}
const families: [RegExp, RegExp][] = [
  [/\bsquats?\b/, /\bsquats?\b/],
  [/\blunges?\b/, /\blunges?\b/],
  [/\bpush ?ups?\b/, /\bpush ?ups?\b/],
  [/\bpull ?ups?\b/, /\bpull ?ups?\b/],
  [/\bchin ?ups?\b/, /\bchin ?ups?\b/],
  [/\bdead ?lifts?\b/, /\bdead ?lifts?\b/],
  [/\bplanks?\b/, /\bplanks?\b/],
  [/\b(?:crunch(?:es)?|sit ?ups?)\b/, /\b(?:crunch(?:es)?|sit ?ups?)\b/],
  [/\bbench press(?:es|ing)?\b/, /\bbench press|\b(?:incline|offset|neutral grip) dumbbell press/],
  [
    /\b(?:overhead|shoulder) press(?:es|ing)?\b/,
    /\b(?:overhead|shoulder|standing dumbbell|kettlebell|half kneeling dumbbell) press/,
  ],
  [
    /\b(?:twists?|twisting|rotations?)\b/,
    /\b(?:twist|turn|rotation|rotating|pivot|spiral|windmill|rollover)\b/,
  ],
]
const exerciseNames = exercises.map((e) => ({
  id: e.id,
  names: [e.name, ...(e.aliases ?? [])].map(clean),
  search: clean([e.id, e.name, ...(e.aliases ?? [])].join(' ')),
}))
function omittedMovements(s: string) {
  const ids = new Set<string>()
  for (const match of s.matchAll(
    /\b(?:no|avoid|avoiding|without|skip|exclude|excluding|except|never|don t include|do not include|can t do|cannot do|i hate) ([a-z0-9 ]{1,110}?)(?=\b(?:but|please|with|for|focus|target|using|instead|no|include|except|exclude|avoid)\b|$)/g,
  )) {
    const phrase = ' ' + match[1].trim() + ' '
    const tests = families.filter(([request]) => request.test(phrase)).map(([, name]) => name)
    for (const e of exerciseNames)
      if (
        tests.some((pattern) => pattern.test(e.search)) ||
        e.names.some((name) => name.length >= 5 && phrase.includes(' ' + name + ' '))
      )
        ids.add(e.id)
  }
  return [...ids]
}
export function parsePrompt(input: string, o: Options = defaults, personal?: Personal): Options {
  const request = clean(input)
    .slice(0, 2400)
    .replace(
      /\b(?:i dislike|i really hate|i don t like|odio|non mi piacciono|non mi piace)\b/g,
      'i hate',
    )
    .replace(/\baffondi\b/g, 'lunges')
    .replace(/\bpiegamenti\b/g, 'push ups')
    .replace(/\bstacchi\b/g, 'deadlifts')
    .replace(/\bpalestra\b/g, 'gym')
    .replace(/\bpavimento sporco\b/g, 'dirty floor')
    .replace(/\b(?:senza attrezzi|a corpo libero)\b/g, 'no equipment')
    .replace(/\bminuti\b/g, 'minutes')
    .replace(/\bin piedi\b/g, 'standing')
    .replace(/\b(?:rari|rare|insoliti)\b/g, 'rare')
  // A disliked exercise should not set the session's muscle or gear.
  const positive = request.replace(
    /\bi hate .{1,110}?(?=\b(?:but|please|with|for|focus|target|using|instead|no|include|except|exclude|avoid)\b|$)/g,
    ' ',
  )
  const next = interpret(positive, o, clean, findMuscles)
  next.targets = readTargets(input, o.targets)
  if (
    next.targets?.reps &&
    next.focus === 'stretch' &&
    !/stretch|mobility|flexibility|yoga/.test(request)
  ) {
    next.focus = 'gym'
    next.kind = undefined
  }
  if (!next.targets) delete next.targets
  if (next.targets?.sets && next.focus === 'stretch') next.targets.sets = Math.min(2, next.targets.sets)
  if (next.targets && next.focus === 'gym') delete next.targets.seconds
  if (next.targets && next.focus === 'stretch') {
    delete next.targets.reps
    delete next.targets.rest
  }
  next.exclude = unique([...next.exclude, ...omittedMovements(request)])
  if (
    /\b(?:any exercises?|whole library|all exercises?|not just (?:my )?favou?rites|include non favou?rites)\b/.test(
      request,
    )
  )
    next.onlyFavorites = undefined
  else if (
    /\b(?:(?:my|only|use|just|from|using) (?:my )?(?:favou?rites?|starred)|(?:favou?rites?|starred) only)\b/.test(
      request,
    ) ||
    next.onlyFavorites
  )
    next.onlyFavorites = personal ? [...personal.stars] : (next.onlyFavorites ?? [])
  if (
    /\b(?:allow repeats?|repeats? (?:ok|okay|allowed)|use old moves|any exercises?|whole library|all exercises?)\b/.test(
      request,
    )
  )
    next.avoidUsed = undefined
  else {
    let period = next.avoidUsed?.period
    if (
      /\b(?:never (?:tried|used|done)|haven t (?:tried|used|done)|untried|only new (?:moves|movements|stretches|exercises)|new (?:moves|movements|stretches|exercises) only)\b/.test(
        request,
      )
    )
      period = 'ever'
    else if (
      /\b(?:no repeats?|avoid repeats?|skip repeats?|nothing from (?:this|last) week|avoid recent|skip recent|nothing recent|nothing i ve done (?:recently|this week))\b/.test(
        request,
      )
    )
      period = 'week'
    if (period && personal) next.avoidUsed = usedMoves(personal, period)
  }
  return next
}
/** The server only needs the approved candidate list. Keep saved preferences
 * and movement history out of the filters sent to the model. */
export function requestFilters(o: Options) {
  const { onlyFavorites, avoidUsed, exclude, gymGear, ...filters } = o
  return filters
}
export function previewOptions(o: Options) {
  const parts = [
    ...(o.targets?.moves ? [] : [o.minutes + ' min']),
    titleFor(o.muscles),
    title(o.focus),
    ...targetLabels(o.targets),
  ]
  if (o.kind) parts.push(title(o.kind))
  if (o.onlyFavorites) parts.push('Favorites only')
  if (o.avoidUsed) parts.push(o.avoidUsed.period === 'ever' ? 'Never tried' : 'No repeats in 7 days')
  if (o.skipMuscles.length) parts.push('Skip ' + o.skipMuscles.join(', '))
  if (o.rare >= 4) parts.push(o.rare === 5 ? 'Hidden gems' : 'Rare moves')
  if (noFloor.every((t) => o.avoid.includes(t))) parts.push('Shoes only')
  else if (o.avoid.length) parts.push('No floor on ' + o.avoid.join(', '))
  if (o.standing) parts.push('Standing')
  else if (o.position) parts.push(title(o.position))
  parts.push(
    o.gear.length === 0
      ? 'No equipment'
      : o.gear.length === equipment.length
        ? 'Full gym'
        : o.gear.join(', '),
  )
  return parts.join(' · ')
}
export function rank(
  pool: Exercise[],
  o: Options,
  history: History[],
  random = Math.random,
  stars: string[] = [],
) {
  const recent = new Set(history.slice(0, 3).flatMap((h) => h.logs.map((l) => l.ex)))
  const scored = pool.map((e) => ({
    e,
    score:
      random() * 2 +
      (stars.includes(e.id) ? 1.15 : 0) +
      (recent.has(e.id) ? -0.9 : 0) +
      (o.rare >= 4 ? (e.rarity - 3) * 0.4 : (4 - e.rarity) * 0.19) +
      (o.gear.length && o.gear.length < 4 && e.gear.length ? (o.focus === 'gym' ? 2.9 : 0.5) : 0),
  }))
  const chosen: Exercise[] = [],
    seen = new Map<Muscle, number>()
  while (scored.length && chosen.length < 90) {
    const score = ({ e, score }: { e: Exercise; score: number }) => {
      const mains = e.primary.filter((m) => !o.muscles.length || o.muscles.includes(m))
      const coverage = Math.min(...mains.map((m) => seen.get(m) ?? 0))
      const balance =
        o.focus === 'mixed' && chosen.length && isGym(chosen.at(-1)!) === isGym(e) ? -0.9 : 0
      return score - coverage * 2 + balance
    }
    let best = 0
    for (let i = 1; i < scored.length; i++) if (score(scored[i]) > score(scored[best])) best = i
    const e = scored.splice(best, 1)[0].e
    chosen.push(e)
    for (const m of e.primary) seen.set(m, (seen.get(m) ?? 0) + 1)
  }
  return chosen
}
export function fitItems(items: Item[], budget: number, prefs: Prefs, map: Map<string, Exercise>) {
  const timed = items.filter((i) => !isGym(map.get(i.ex)!))
  const plan = { items, id: '', name: '' }
  const cost = (it: Item) => it.sets * (map.get(it.ex)?.unilateral && !it.onlySide ? 2 : 1)
  let delta = budget - duration(plan, prefs, map)
  // Hold lengths stay between 10s and a conservative ceiling. Very short
  // sessions can still include the complete side switch and prep countdown.
  for (let pass = 0; pass < 70 && delta !== 0; pass++) {
    const before = delta
    for (const item of timed) {
      const unit = cost(item),
        dir = Math.sign(delta),
        e = map.get(item.ex)!
      const limit = Math.min(60, Math.max(e.seconds, Math.round(e.seconds * 1.5)))
      if (Math.abs(delta) < unit || item.secs + dir < 10 || item.secs + dir > limit) continue
      item.secs += dir
      delta -= dir * unit
    }
    if (before === delta) break
  }
}
export function generate(
  o: Options,
  db = exercises,
  history: History[] = [],
  p = blank().prefs,
  random = Math.random,
  stars: string[] = [],
): Routine | null {
  o = withGym(
    { ...o, avoid: unique([...o.avoid, ...p.avoid]), exclude: unique([...o.exclude, ...p.hidden]) },
    p,
  )
  const map = new Map(db.map((e) => [e.id, e]))
  const pool = eligible(db, o)
  if (!pool.length) return null
  const order = rank(pool, o, history, random, stars)
  const items: Item[] = [],
    budget = o.minutes * 60,
    plan = {
      items,
      id: uid(),
      name:
        (o.rare >= 4 ? 'Rare ' : '') +
        titleFor(o.muscles) +
        (o.focus === 'gym' ? ' strength' : o.focus === 'mixed' ? ' circuit' : ' flow'),
      filters: structuredClone(o),
    }
  const count = o.targets?.moves
  for (let i = 0; i < Math.min(order.length, count ?? 36); i++) {
    const e = order[i],
      item = applyTargets(
        toItem(
          e,
          history.filter((h) => h.gymId === p.activeGym),
          p.rest,
        ),
        e,
        o.targets,
      )
    if (e.position === 'hanging' && e.level === 3 && o.level < 3) continue
    const before = duration(plan, p, map)
    if (!count && before >= budget * 0.99) break
    items.push(item)
    if (count) continue
    if (isGym(e) && !o.targets?.sets)
      while (item.sets > 1 && duration(plan, p, map) > budget) item.sets--
    const after = duration(plan, p, map)
    if (before && after > budget && after - budget > budget - before) {
      items.pop()
      continue
    }
    if (after >= budget) break
  }
  if (!items.length) return null
  // Put dynamic prep before long holds and reduce repeated floor transitions.
  const priority = (i: Item) => {
    const e = map.get(i.ex)!
    return (
      (isGym(e) ? 2 : e.kind === 'static' || e.kind === 'release' ? 3 : 1) * 10 +
      (e.position === 'standing' ? 0 : e.position === 'seated' ? 1 : 2)
    )
  }
  items.sort((a, b) => priority(a) - priority(b))
  if (!o.targets?.seconds && !count) fitItems(items, budget, p, map)
  return plan
}
// Rank only genuinely compatible options. Preserve timing mode and focus,
// then prefer similar movement patterns, side, setup and favorite exercises.
export function alternatives(
  e: Exercise,
  o: Options,
  db = exercises,
  omit: string[] = [],
  stars: string[] = [],
  oneSide = false,
) {
  const words = (x: Exercise) =>
    clean(x.name)
      .split(' ')
      .filter(
        (t) =>
          t.length >= 3 &&
          ![
            'the',
            'and',
            'with',
            'stretch',
            'seated',
            'standing',
            'dumbbell',
            'barbell',
            'machine',
            'cable',
            'single',
            'arm',
            'leg',
          ].includes(t),
      )
  const pattern = words(e)
  const score = (m: Exercise) =>
    (m.kind === e.kind ? 10 : 0) +
    (m.primary[0] === e.primary[0] ? 7 : 0) +
    4 * m.primary.filter((t) => e.primary.includes(t)).length +
    2 * m.secondary.filter((t) => e.secondary.includes(t)).length +
    5 * words(m).filter((t) => pattern.includes(t)).length +
    (m.unilateral === e.unilateral ? 4 : 0) +
    (m.position === e.position ? 3 : 0) +
    (stars.includes(m.id) ? 6 : 0) +
    (shoeOnly(m) && shoeOnly(e) ? 2 : 0) -
    m.gear.filter((g) => !e.gear.includes(g)).length * 1.5 -
    Math.abs(e.level - m.level)
  return eligible(db, o)
    .filter(
      (v) =>
        (v.base ?? v.id) !== (e.base ?? e.id) &&
        !omit.includes(v.base ?? v.id) &&
        !omit.includes(v.id) &&
        v.level <= e.level &&
        (!oneSide || v.unilateral) &&
        isGym(v) === isGym(e) &&
        isTimed(e) === isTimed(v) &&
        (!isGym(e) || v.kind === e.kind) &&
        v.primary.some((m) => e.primary.includes(m)),
    )
    .sort((a, b) => score(b) - score(a))
}
export function unavailableAtGym(e: Exercise, p: Prefs) {
  const gym = currentGym(p)
  return !!gym && isGym(e) && e.gear.some((g) => !gym.gear.includes(g))
}
export function safePlan(plan: Routine, p: Prefs, map = library) {
  return plan.items.filter((i) => {
    const e = map.get(i.ex)
    return (
      !e ||
      unavailableAtGym(e, p) ||
      p.hidden.includes(e.id) ||
      (!!e.base && p.hidden.includes(e.base)) ||
      e.contacts.some((c) => p.avoid.includes(c)) ||
      (noFloor.every((t) => p.avoid.includes(t)) && !shoeOnly(e)) ||
      (plan.filters && !!reason(e, plan.filters))
    )
  })
}
/** Never mutate the source plan. Preserve its hard constraints, training type,
 * primary target and difficulty. A missed swap is explicit and blocks Start. */
export function adaptPlan(
  plan: Routine,
  p: Prefs,
  map = library,
  shoesOnly = false,
  stars: string[] = [],
) {
  const original = plan.filters ?? {
    ...defaults,
    focus: 'mixed' as const,
    level: 3,
    gear: unique([...gearOf(plan, map), ...(currentGym(p)?.gear ?? [])]),
    minutes: Math.min(180, Math.max(1, Math.round(duration(plan, p, map) / 60))),
  }
  const filters: Options = {
    ...original,
    gymGear: currentGym(p)?.gear,
    avoid: unique([...original.avoid, ...p.avoid, ...(shoesOnly ? noFloor : [])]),
    exclude: unique([...original.exclude, ...p.hidden]),
  }
  const pool = eligible(
    [...map.values()].filter((e) => !e.base),
    filters,
  )
  const taken = new Set(plan.items.map((x) => x.ex))
  const swaps: { from: string; to: string }[] = [],
    unresolved: string[] = []
  const items = plan.items.map((it) => {
    const e = map.get(it.ex)
    if (!e) {
      unresolved.push(it.ex)
      return it
    }
    if (!reason(e, filters)) return it
    const replacement = alternatives(e, filters, pool, [...taken], stars, !!it.onlySide)[0]
    if (!replacement) {
      unresolved.push(e.name)
      return it
    }
    taken.add(replacement.id)
    swaps.push({ from: e.name, to: replacement.name })
    const next = toItem(replacement, [], p.rest)
    return {
      ...next,
      group: it.group,
      onlySide: it.onlySide,
      keepLoad: true,
      sets: Math.min(it.sets, next.sets),
      rest: Math.max(it.rest, next.rest),
      secs: Math.min(it.secs, next.secs),
      reps: Math.min(it.reps, next.reps),
    }
  })
  const adapted: Routine = { ...plan, id: uid(), items, filters }
  return { plan: adapted, swaps, unresolved }
}
function ready(id: string, name: string, ids: string[], art: number, seconds?: number): Routine {
  return {
    id,
    name,
    art,
    items: ids.map((key) => {
      const e = library.get(key)
      if (!e) throw new Error('Missing preset movement ' + key)
      const item = toItem(e)
      return seconds ? { ...item, secs: seconds } : item
    }),
  }
}
export const daily = ready(
  'daily',
  'Full body reset',
  [
    'up-neck-tilt',
    'up-cross-body',
    'up-overhead-triceps',
    'up-side-bend',
    'lo-standing-hip-flexor',
    'lo-standing-adductor-lunge',
    'lo-standing-hamstring',
    'lo-standing-calf',
  ],
  0,
  30,
)
// Seven standing movements. The extra five seconds on the archer shifts
// make six minutes including the standard preparation and side changes.
const rareStarter = ready(
  'rare',
  'Rare standing flow',
  [
    'lo-cloud-hands',
    'up-arm-wave',
    'up-rib-glide',
    'lo-draw-bow',
    'lo-bow-empty',
    'lo-elephant-walk',
    'up-diagonal-lat',
  ],
  4,
)
rareStarter.items.find((i) => i.ex === 'lo-draw-bow')!.secs = 40
rareStarter.filters = { ...defaults, minutes: 6, rare: 4, standing: true, avoid: noFloor }
rareStarter.note =
  'Warm up gently first. Clear space for both arms and take small steps. Keep the weight shifts shallow and use a comfortable reach.'
export const starters = [
  ready(
    'desk',
    'Desk relief',
    ['up-neck-tilt', 'up-wrist-flexors', 'up-cross-body', 'up-overhead-triceps', 'up-chest-opener'],
    1,
    24,
  ),
  ready(
    'hips',
    'Hips & legs',
    [
      'lo-standing-hip-flexor',
      'lo-standing-adductor-lunge',
      'lo-standing-quad',
      'lo-standing-hamstring',
      'lo-soleus-split',
      'lo-standing-calf',
    ],
    2,
    32,
  ),
  ready(
    'strength',
    'Strength basics',
    [
      'gym-bodyweight-squat',
      'gym-wall-push-up',
      'gym-bodyweight-good-morning',
      'gym-standing-calf-raise',
    ],
    3,
  ),
  rareStarter,
  ready(
    'nofloor',
    'Off the floor',
    [
      'up-small-circles',
      'up-side-bend',
      'up-thoracic-twist',
      'lo-standing-hip-flexor',
      'lo-standing-hamstring',
      'lo-standing-calf',
    ],
    4,
    28,
  ),
  ready(
    'arms',
    'Shoulder reset',
    ['up-cross-body', 'up-overhead-triceps', 'up-chest-opener', 'up-wrist-extensors'],
    4,
    30,
  ),
]
