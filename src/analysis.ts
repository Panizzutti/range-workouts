import { coachOptions, eligible, generate } from './builder'
import { loadable } from './load'
import { isGym } from './data/catalog'
import { type Exercise, type Muscle } from './data/types'
import { summary } from './history'
import {
  addDays,
  asDate,
  day,
  displayWeight,
  longTime,
  title,
  type Data,
  type History,
  type Unit,
} from './model'
import { measureSeries, type Series } from './trend'

export type Role = 'Primary' | 'Secondary'
export function muscleActivity(
  history: History[],
  map: Map<string, Exercise>,
  muscle: Muscle,
  role: Role,
  unit: Unit,
) {
  const rows = new Map<
    string,
    {
      when: number
      seconds: number
      sets: number
      reps: number
      volume: number
      left: number
      right: number
    }
  >()
  const exercises = new Map<string, number>()
  const field = role === 'Primary' ? 'primary' : 'secondary'
  for (const session of history) {
    const date = day(session.start)
    for (const l of session.logs) {
      const e = map.get(l.ex)
      if (!e || !e[field].includes(muscle) || l.tag === 'Warm-up') continue
      const row = rows.get(date) ?? {
        when: +asDate(date),
        seconds: 0,
        sets: 0,
        reps: 0,
        volume: 0,
        left: 0,
        right: 0,
      }
      row.sets++
      if (!isGym(e)) row.seconds += l.secs
      row.reps += l.reps
      row.volume += l.kg * l.reps
      if (l.side !== 'both') row[l.side]++
      exercises.set(e.id, (exercises.get(e.id) ?? 0) + 1)
      rows.set(date, row)
    }
  }
  const days = [...rows.values()].sort((a, b) => a.when - b.when)
  const sum = (k: keyof (typeof days)[number]) => days.reduce((a, b) => a + b[k], 0)
  function series(
    label: string,
    field: 'sets' | 'seconds' | 'reps' | 'volume',
    format: Series['format'],
  ): Series {
    return {
      label,
      format,
      points: days.map((row) => ({ when: row.when, value: row[field] })).filter((p) => p.value > 0),
    }
  }
  return {
    days: days.length,
    sets: sum('sets'),
    seconds: sum('seconds'),
    volume: sum('volume'),
    reps: sum('reps'),
    left: sum('left'),
    right: sum('right'),
    exercises: [...exercises].sort((a, b) => b[1] - a[1]),
    series: [
      series('Sets & holds', 'sets', String),
      series('Stretch', 'seconds', longTime),
      series('Reps', 'reps', String),
      series('Volume', 'volume', (n) => displayWeight(n, unit, 1) + ' ' + unit),
    ].filter((s) => s.points.length),
  }
}

export function reviewTraining(d: Data, map: Map<string, Exercise>, now = Date.now()) {
  const from = day(addDays(now, -27)),
    prior = day(addDays(now, -55)),
    end = day(now)
  const sessions = d.history
    .filter((h) => day(h.start) >= prior && h.start <= now && h.logs.some((l) => l.tag !== 'Warm-up'))
    .map((h) => ({ ...h, logs: h.logs.filter((l) => l.tag !== 'Warm-up') }))
  const current = sessions.filter((h) => day(h.start) >= from),
    previous = sessions.filter((h) => day(h.start) < from)
  const a = summary(current, map),
    b = summary(previous, map)
  const facts = [
    { label: 'Active days', now: String(a.days.size), before: String(b.days.size) },
    { label: 'Stretch time', now: longTime(a.stretch), before: longTime(b.stretch) },
    { label: 'Gym sets', now: String(a.sets), before: String(b.sets) },
    {
      label: 'Muscle groups',
      now: String(Object.keys(a.muscles).length),
      before: String(Object.keys(b.muscles).length),
    },
  ]
  const notes: string[] = []
  if (!a.days.size)
    notes.push(
      'No sessions logged in the last four weeks. Start with one comfortable routine to set a baseline.',
    )
  else {
    const days = a.days.size,
      goal = Math.min(7, d.prefs.goal) * 4
    notes.push(
      'You logged ' +
        days +
        ' of ' +
        goal +
        ' target days across four weeks. ' +
        (days < goal
          ? 'Try scheduling one short session on a day you can keep.'
          : 'Keep a rhythm that leaves time to rest.'),
    )
    if (previous.length && a.stretch !== b.stretch)
      notes.push(
        'You logged ' +
          longTime(Math.abs(a.stretch - b.stretch)) +
          (a.stretch > b.stretch ? ' more' : ' less') +
          ' stretching than in the previous 28 days. Use a mobility test to track range of motion.',
      )
    if (a.left + a.right >= 60 && Math.max(a.left, a.right) > 1.5 * Math.min(a.left, a.right))
      notes.push(
        'Single-side stretching totals ' +
          longTime(a.left) +
          ' left and ' +
          longTime(a.right) +
          ' right. Check your side selections if the difference was unintentional.',
      )
  }
  // Compare like-for-like working sets, never different machines or rep counts.
  if (a.sets) {
    const best = (data: History[]) => {
      const set = new Map<string, number>()
      for (const h of data)
        for (const l of h.logs) {
          const e = map.get(l.ex)
          if (!e || !loadable(e) || l.kg <= 0 || l.tag !== 'Working' || l.reps <= 0) continue
          const key = JSON.stringify([l.ex, h.gymId, l.reps, l.side])
          set.set(key, Math.max(l.kg, set.get(key) ?? 0))
        }
      return set
    }
    const old = best(previous),
      latest = best(current)
    const compare = [...latest].find(([k]) => old.has(k))
    if (compare) {
      const [key, kg] = compare
      const [id, , reps, side] = JSON.parse(key)
      const unit = d.prefs.unit
      notes.push(
        map.get(id)!.name +
          ' · ' +
          reps +
          ' reps' +
          (side !== 'both' ? ' · ' + side : '') +
          '. Heaviest working set went from ' +
          displayWeight(old.get(key)!, unit) +
          ' to ' +
          displayWeight(kg, unit) +
          ' ' +
          unit +
          '. Compare similar form and effort before changing weight.',
      )
    } else if (a.sets >= 2)
      notes.push(
        'For a useful strength comparison, repeat a familiar lift with the same setup and rep target. Log your effort after each working set.',
      )
  }
  // Only compare like-for-like mobility measurements (same test, side and units).
  const mobility = d.measures
    .filter(
      (x) =>
        ['Knee to wall', 'Fingertip to floor', 'Shoulder reach gap', 'Seated forward reach'].includes(
          x.metric,
        ) &&
        x.date >= prior &&
        x.date <= end,
    )
    .sort((a, b) => b.date.localeCompare(a.date))
  for (const m of mobility) {
    if (m.date < from) break
    const older = mobility.find((y) => y.metric === m.metric && y.side === m.side && y.date < m.date)
    if (!older) continue
    const pts = measureSeries([m, older], m.unit).points
    if (pts.length !== 2) continue
    notes.push(
      m.metric +
        (m.side === 'both' ? '' : ' · ' + m.side) +
        ' went from ' +
        Number(pts[0].value.toFixed(1)) +
        ' to ' +
        m.value +
        ' ' +
        m.unit +
        '. Use the same setup next time for a useful comparison.',
    )
    break
  }
  const preferences = coachOptions(d)
  const rules = {
    ...preferences,
    focus: 'stretch' as const,
    minutes: 5,
    level: 1,
    targets: undefined,
    kind: preferences.focus === 'gym' ? undefined : preferences.kind,
    muscles: [],
    gear: preferences.focus === 'gym' ? [] : preferences.gear,
  }
  const pool = eligible([...map.values()], rules)
  // Prefer less frequently logged primary targets with compatible movements.
  const focus: Muscle[] = preferences.muscles.length
    ? preferences.muscles
    : [
        'shoulders',
        'glutes',
        'hamstrings',
        'upper back',
        'quads',
        'calves',
        'chest',
        'forearms',
        'hip flexors',
      ]
  const score = (m: Muscle) => a.muscles[m] ?? 0
  const candidates = focus
    .filter((m) => pool.filter((e) => e.primary.includes(m)).length >= 2)
    .sort((m, n) => score(m) - score(n))
  const target = candidates[0]
  const plan = target
    ? generate({ ...rules, muscles: [target] }, pool, d.history, d.prefs, Math.random, d.stars)
    : null
  const suggestion =
    target && plan
      ? {
          plan,
          target,
          copy: a.days.size
            ? title(target) +
              ' featured in ' +
              score(target) +
              ' logged sets or holds as a primary target. Try this short flow if you want more variety.'
            : 'A short beginner flow that fits your filters.',
        }
      : undefined
  return { facts, notes, suggestion, from, end, baseline: !!previous.length }
}
