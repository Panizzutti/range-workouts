import { z } from 'zod'
import { eligible, findMovement, previewOptions, rank, reason } from '../builder'
import { exercises, isGym, isTimed } from '../data/catalog'
import type { Exercise } from '../data/types'
import {
  asKg,
  toItem,
  uid,
  type History,
  type Item,
  type Options,
  type Routine,
  type Unit,
} from '../model'
import { prefix, readRoutineLink } from '../sharing'
const optInt = (a: number, b: number) => z.coerce.number().int().min(a).max(b).optional()
const imported = z.object({
  id: z.string().optional(),
  name: z.string().optional(),
  seconds: optInt(1, 600),
  secs: optInt(1, 600),
  reps: optInt(1, 100),
  sets: optInt(1, 15),
  rest: optInt(0, 600),
  onlySide: z.enum(['left', 'right']).optional(),
  kg: z.coerce.number().min(0).max(1000).optional(),
})
export type Imported = { plan: Routine | null; warnings: string[]; unmatched: string[] }
const numbers: Record<string, string> = {
  one: '1',
  two: '2',
  three: '3',
  four: '4',
  five: '5',
  six: '6',
  seven: '7',
  eight: '8',
  nine: '9',
  ten: '10',
  eleven: '11',
  twelve: '12',
  fifteen: '15',
  twenty: '20',
  thirty: '30',
  forty: '40',
  fifty: '50',
  sixty: '60',
}
const quantityWords = new RegExp(
  '\\b(' +
    Object.keys(numbers).join('|') +
    ')(?= (?:sets?|rounds?|reps?|seconds?|minutes?|kilos?|kilograms?|pounds?|times|by)\\b)',
  'gi',
)
const spokenReps = new RegExp(
  '\\b(sets? of|rounds? of|by|times) (' + Object.keys(numbers).join('|') + ')\\b',
  'gi',
)
function parseLine(text: string, db: Exercise[], unit: Unit) {
  let s = text
    .replace(/[*_#\x60]/g, '')
    .trim()
    .replace(/^\s*(?:[-•–—]|\d+[\.\)])\s*/, '')
    .replace(/^(?:yesterday|today)[, ]+/i, '')
    .replace(/^(?:i )?(?:did|completed|finished|logged|performed) /i, '')
    .replace(quantityWords, (x) => numbers[x.toLowerCase()])
    .replace(spokenReps, (_, type, word) => type + ' ' + numbers[word.toLowerCase()])
    .replace(
      /^(\d+)\s+(squats?|push[ -]?ups?|bench presses|deadlifts?|dumbbell curls?)\b/i,
      '$2 $1 reps',
    )
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/\b(?:kilos?|kilograms?)\b/gi, 'kg')
    .replace(/\bpounds?\b/gi, 'lb')
    .replace(/(\d+)\s+(?:by|times)\s+(\d+)/gi, '$1x$2')
    .replace(/\s+(?:with|using|at)\s+(?=\d)/gi, ' @ ')
    .replace(
      /^(\d+\s*(?:x|×|sets? of|rounds? of)\s*\d+(?:\s*(?:reps?|seconds?|minutes?))?|\d+\s*(?:reps?|seconds?|minutes?|sets?))\s+(?:of\s+)?(.+)$/i,
      '$2 $1',
    )
    .trim()
  if (!s) return null
  const id = db.find((e) => s === e.id || s.startsWith(e.id + ' '))
  const name = s
    .split(
      /\s*(?:\s[–—-]\s|:|\||,|\(|\s+\d+(?:\.\d+)?\s*(?:x|×|sets?|reps?|s\b|sec|min|kg|lb|@)|\s+for\s+\d+|\s+@\s*)/i,
    )[0]
    .trim()
  const phrase = s.match(/\b(?:on (?:my |the )?)?(left|right)(?: side)? only\b/i)
  const normalized = name
    .replace(/\s+for$/i, '')
    .replace(phrase?.[0] ?? '', '')
    .trim()
  const e = id ?? findMovement(normalized, db) ?? findMovement(s, db)
  if (!e) return null
  s = s.toLowerCase().replace(/(\d)\s*×\s*(\d)/g, '$1x$2')
  const multi = s.match(/(\d+)\s*(?:x|sets?\s+of|rounds?\s+of)\s*(\d+)/),
    sec = s.match(/(\d+)\s*(sec(?:onds?)?s?|s|min(?:ute)?s?)\b/i)
  const weight =
    s.match(/(\d+(?:\.\d+)?)\s*(kg|lbs?)\b/i) ?? s.match(/@\s*(\d+(?:\.\d+)?)(?![\d.])(?:\s|$)/)
  const reps = s.match(/(\d+)\s*(?:reps?|repetitions?)\b/i)
  const weighted = s.match(/\d+(?:\.\d+)?\s*(?:kg|lbs?)\s*(?:x|for)\s*(\d+)\b/)
  const sets = s.match(/(\d+)\s*(?:sets?|rounds?)\b/i)
  return {
    id: e.id,
    seconds: sec ? Number(sec[1]) * (sec[2].startsWith('m') ? 60 : 1) : undefined,
    sets: multi ? Number(multi[1]) : sets ? Number(sets[1]) : undefined,
    reps:
      !isTimed(e) && multi
        ? Number(multi[2])
        : reps
          ? Number(reps[1])
          : weighted
            ? Number(weighted[1])
            : undefined,
    kg: weight
      ? asKg(+weight[1], weight[2] ? (weight[2].startsWith('lb') ? 'lb' : 'kg') : unit)
      : undefined,
    onlySide: phrase?.[1].toLowerCase(),
  }
}
export function parseRoutine(
  text: string,
  o: Options,
  db = exercises,
  history: History[] = [],
  rest = 75,
  unit: Unit = 'kg',
  mode: 'plan' | 'history' = 'plan',
): Imported {
  const warnings: string[] = [],
    unmatched: string[] = [],
    items: Item[] = []
  const raw = text
    .replace(/^\s*\x60\x60\x60(?:json)?\s*/i, '')
    .replace(/\s*\x60\x60\x60\s*$/, '')
    .trim()
  let name = 'Imported workout',
    rows: unknown[]
  const incomplete = () => ({ plan: null, warnings, unmatched })
  if (raw.length > 150000) {
    warnings.push('Choose a shorter workout.')
    return incomplete()
  }
  if (raw.includes(prefix)) {
    const plan = readRoutineLink(raw)
    if (!plan) {
      warnings.push('Check the Range link. Copy the full URL including the workout code.')
      return incomplete()
    }
    const safe = plan.items.filter((it) => {
      const e = db.find((e) => e.id === it.ex)
      const why = e ? reason(e, o) : 'Unknown exercise'
      if (why) warnings.push((e?.name || it.ex) + ' · ' + why)
      return !why
    })
    if (!safe.length) return incomplete()
    return { plan: { ...plan, items: safe, filters: structuredClone(o) }, warnings, unmatched }
  }
  if (raw.startsWith('{') || raw.startsWith('[')) {
    try {
      const j = JSON.parse(raw)
      if (typeof j?.name === 'string' && j.name.trim()) name = j.name.trim().slice(0, 80)
      rows = Array.isArray(j) ? j : (j.items ?? j.exercises)
      if (!Array.isArray(rows)) throw Error()
    } catch {
      warnings.push('The JSON is incomplete. Paste the entire workout, including its closing bracket.')
      return incomplete()
    }
  } else {
    const lines = raw
      .split(/[\n;]+|[,.]?\s+(?:and then|then|next)[, ]+/i)
      .map((x) => x.trim())
      .filter(Boolean)
    rows = []
    if (lines.length > 101) warnings.push('Only the first 101 lines were read.')
    for (const [i, s] of lines.slice(0, 101).entries()) {
      const match = parseLine(s, db, unit)
      if (match) {
        rows.push(match)
        continue
      }
      if (
        mode === 'plan' &&
        i === 0 &&
        lines.length > 1 &&
        !/\d+\s*(?:x|sec|reps|sets|kg|lb)/i.test(s)
      ) {
        name = s.replace(/^[#*]+/, '').slice(0, 80)
        continue
      }
      unmatched.push(s.slice(0, 100))
    }
  }
  for (const v of rows.slice(0, 100)) {
    const row = imported.safeParse(v)
    if (!row.success) {
      warnings.push('Check the sets, reps or duration for entry ' + (items.length + 1) + '.')
      continue
    }
    const x = row.data,
      e = x.id ? db.find((e) => e.id === x.id) : findMovement(x.name ?? '', db)
    if (!e) {
      unmatched.push(x.name || x.id || 'Unknown exercise')
      continue
    }
    const why = reason(e, o)
    if (why) {
      warnings.push(e.name + ' · ' + why)
      continue
    }
    if (x.onlySide && !e.unilateral) {
      warnings.push(e.name + ' · This movement requires both sides together.')
      continue
    }
    if (mode === 'history' && (isTimed(e) ? !x.seconds && !x.secs : !x.reps)) {
      warnings.push(
        e.name + (isTimed(e) ? ' · Add the time you completed.' : ' · Add the reps you completed.'),
      )
      continue
    }
    const base = toItem(e, history, rest)
    const secs = x.seconds ?? x.secs ?? e.seconds
    const cap = mode === 'plan' && isTimed(e) && !isGym(e) ? Math.max(e.seconds, 60) : 600
    if (secs > cap) {
      warnings.push(e.name + ' · Shortened the hold to ' + cap + 's.')
    }
    items.push({
      ...base,
      onlySide: x.onlySide,
      sets: x.sets ?? (mode === 'history' ? 1 : base.sets),
      reps: x.reps ?? base.reps,
      rest: x.rest ?? base.rest,
      kg: isGym(e) ? (x.kg ?? (x.reps && x.reps > base.reps ? 0 : base.kg)) : 0,
      keepLoad: x.kg !== undefined || !!(x.reps && x.reps > base.reps),
      secs: Math.min(cap, secs),
    })
  }
  if (rows.length > 100) warnings.push('Only the first 100 movements were read.')
  return {
    plan: items.length ? { name, id: uid(), items, filters: structuredClone(o) } : null,
    unmatched,
    warnings,
  }
}
export function candidateList(
  o: Options,
  db: Exercise[],
  history: History[] = [],
  stars: string[] = [],
) {
  return rank(eligible(db, o), o, history, Math.random, stars)
    .slice(0, 84)
    .map((e) => ({
      id: e.id,
      name: e.name,
      kind: e.kind,
      targets: e.primary,
      gear: e.gear,
      rarity: e.rarity,
      level: e.level,
      side: e.unilateral,
      seconds: e.seconds,
      sets: e.sets ?? 1,
      reps: e.reps ?? 1,
      contacts: e.contacts,
    }))
}
export function chatPrompt(o: Options, db: Exercise[], prompt: string, setup = 10, change = 5) {
  const pool = candidateList(
    o,
    db.filter((e) => !e.base),
  )
  return [
    'Build a workout for the Range training app. ' +
      (prompt.trim() || 'Choose an enjoyable, balanced routine.'),
    'Filters: ' +
      previewOptions(o) +
      '. Skill limit ' +
      o.level +
      '/3. Only choose from the approved movements below.',
    'Return ONLY JSON shaped like {"name":"My workout","items":[{"id":"exact-id","seconds":25,"sets":1,"reps":1,"rest":0}]}. Keep holds gentle (10–45s, 1–2 sets) and do not prescribe weights. Seconds are per side for single-side movements. Allow ' +
      setup +
      ' seconds for setup and ' +
      change +
      ' for side switches. Use one entry per movement. No medical advice.',
    'Each row contains id, exercise, style, primary muscles, gear, floor contacts, rarity out of 5, seconds per side, sides, sets and reps.',
    ...pool.map((x) =>
      [
        x.id,
        x.name,
        x.kind,
        x.targets.join('/'),
        x.gear.join('/') || 'none',
        x.contacts.join('/') || 'none',
        x.rarity,
        x.seconds,
        x.side ? 2 : 1,
        x.sets,
        x.reps,
      ].join(' | '),
    ),
  ].join('\n')
}
