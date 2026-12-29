import { z } from 'zod'
import { isGym, library } from './data/catalog'
import { uid, type Routine } from './model'

// A share link is deliberately a separate, small format. The fragment doesn't
// reach the web server and has no profile identifiers, loads, notes or history.
const count = (n: number) => z.number().int().min(1).max(n)
const shared = z.tuple([
  z.string().trim().min(1).max(100),
  z
    .array(
      z.tuple([
        z.string().max(100),
        count(600),
        count(15),
        count(100),
        z.number().int().min(0).max(600),
        z.number().int().min(0).max(120),
        z.enum(['left', 'right']).optional(),
      ]),
    )
    .min(1)
    .max(120),
])
export const prefix = '#workout='
export function routineLink(plan: Routine, origin: string) {
  let group = 0
  const fields = plan.items.map((it, i) => {
    const e = library.get(it.ex)
    if (!e || (!isGym(e) && it.secs > 120)) return null
    if (it.group && it.group !== plan.items[i - 1]?.group) group++
    return [
      it.ex,
      it.secs,
      it.sets,
      it.reps,
      it.rest,
      it.group ? group : 0,
      ...(it.onlySide ? [it.onlySide] : []),
    ]
  })
  const result = shared.safeParse([plan.name, fields])
  if (!result.success) return null
  const bytes = new TextEncoder().encode(JSON.stringify(result.data))
  if (bytes.length > 5700) return null
  const code = btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '')
  return origin + '/' + prefix + code
}
export function readRoutineLink(input: string): Routine | null {
  const i = input.indexOf(prefix)
  if (i < 0) return null
  const code = input.slice(i + prefix.length).trim()
  if (!/^[A-Za-z0-9_-]{1,7800}$/.test(code)) return null
  try {
    const b = atob(code.replaceAll('-', '+').replaceAll('_', '/'))
    const text = new TextDecoder('utf-8', { fatal: true }).decode(
      Uint8Array.from(b, (c) => c.charCodeAt(0)),
    )
    const [name, rows] = shared.parse(JSON.parse(text))
    const id = uid()
    const items = rows.map(([ex, secs, sets, reps, rest, g, onlySide]) => {
      const e = library.get(ex)
      if (!e || (!isGym(e) && secs > 120) || (onlySide && !e.unilateral))
        throw Error('Unsupported movement')
      return {
        ex,
        secs,
        sets,
        reps,
        rest,
        kg: 0,
        keepLoad: true,
        onlySide,
        group: g ? id + '-' + g : undefined,
      }
    })
    return { name, id, items }
  } catch {
    return null
  }
}
