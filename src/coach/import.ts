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
const optInt = (a: number, b: number) => z.coerce.number().int().min(a).max(b).optional()
const imported = z.object({
  id: z.string().optional(),
  name: z.string().optional(),
  seconds: optInt(1, 600),
  secs: optInt(1, 600),
  reps: optInt(1, 100),
  sets: optInt(1, 15),
  rest: optInt(0, 600),
  kg: z.coerce.number().min(0).max(1000).optional(),
})
export type Imported = { plan: Routine | null; warnings: string[]; unmatched: string[] }
function parseLine(text: string, db: Exercise[], unit: Unit) {
  let s = text
    .replace(/[*_#\x60]/g, '')
    .trim()
    .replace(/^\s*(?:[-•–—]|\d+[\.\)])\s*/, '')
    .trim()
  if (!s) return null
  const id = db.find((e) => s === e.id || s.startsWith(e.id + ' '))
  const name = s
    .split(
      /\s*(?:\s[–—-]\s|:|\||,|\(|\s+\d+(?:\.\d+)?\s*(?:x|×|sets?|reps?|s\b|sec|min|kg|lb|@)|\s+for\s+\d+|\s+@\s*)/i,
    )[0]
    .trim()
  const normalized = name.replace(/\s+for$/i, '').trim()
  const e = id ?? findMovement(normalized, db) ?? findMovement(s, db)
  if (!e) return null
  s = s.toLowerCase().replace(/(\d)\s*×\s*(\d)/g, '$1x$2')
  const multi = s.match(/(\d+)\s*x\s*(\d+)/),
    sec = s.match(/(\d+)\s*(sec(?:onds?)?s?|s|min(?:ute)?s?)\b/i)
  const weight = s.match(/(\d+(?:\.\d+)?)\s*(kg|lbs?)\b/i)
  const reps = s.match(/(\d+)\s*(?:reps?|repetitions?)\b/i)
  const sets = s.match(/(\d+)\s*(?:sets?|rounds?)\b/i)
  return {
    id: e.id,
    seconds: sec ? Number(sec[1]) * (sec[2].startsWith('m') ? 60 : 1) : undefined,
    sets: multi ? Number(multi[1]) : sets ? Number(sets[1]) : undefined,
    reps: !isTimed(e) && multi ? Number(multi[2]) : reps ? Number(reps[1]) : undefined,
    kg: weight ? asKg(+weight[1], weight[2].startsWith('lb') ? 'lb' : 'kg') : undefined,
  }
}
export function parseRoutine(
  text: string,
  o: Options,
  db = exercises,
  history: History[] = [],
  rest = 75,
  unit: Unit = 'kg',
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
      .split(/[\n;]+/)
      .map((x) => x.trim())
      .filter(Boolean)
    rows = []
    for (const [i, s] of lines.entries()) {
      const match = parseLine(s, db, unit)
      if (match) {
        rows.push(match)
        continue
      }
      if (i === 0 && lines.length > 1 && !/\d+\s*(?:x|sec|reps|sets)/i.test(s)) {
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
      e = findMovement(x.id ?? x.name ?? '', db)
    if (!e) {
      unmatched.push(x.name || x.id || 'Unknown exercise')
      continue
    }
    const why = reason(e, o)
    if (why) {
      warnings.push(e.name + ' · ' + why)
      continue
    }
    const base = toItem(e, history, rest)
    const secs = x.seconds ?? x.secs ?? e.seconds
    const cap = isTimed(e) && !isGym(e) ? Math.max(e.seconds, 60) : 600
    if (secs > cap) {
      warnings.push(e.name + ' · Shortened the hold to ' + cap + 's.')
    }
    items.push({
      ...base,
      sets: x.sets ?? base.sets,
      reps: x.reps ?? base.reps,
      rest: x.rest ?? base.rest,
      kg: isGym(e) ? (x.kg ?? base.kg) : 0,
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
export function candidateList(o: Options, db: Exercise[], history: History[] = []) {
  return rank(eligible(db, o), o, history)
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
export function chatPrompt(o: Options, db: Exercise[], prompt: string) {
  const pool = candidateList(o, db)
  return [
    'Build a workout for the Range training app. ' +
      (prompt.trim() || 'Choose an enjoyable, balanced routine.'),
    'Filters: ' +
      previewOptions(o) +
      '. Skill limit ' +
      o.level +
      '/3. Only choose from the approved movements below.',
    'Return ONLY JSON shaped like {"name":"My workout","items":[{"id":"exact-id","seconds":25,"sets":1,"reps":1,"rest":0}]}. Keep holds gentle and do not prescribe weights. Seconds are per side for single-side movements. Allow 10 seconds for setup and 5 for side switches. Use one entry per movement. No medical advice.',
    'Each row contains id, exercise, primary muscles, seconds per side, sides, sets and reps.',
    ...pool.map((x) =>
      [x.id, x.name, x.targets.join('/'), x.seconds, x.side ? 2 : 1, x.sets, x.reps].join(' | '),
    ),
  ].join('\n')
}
