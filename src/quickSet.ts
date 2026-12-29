import { asKg, type Logged, type Unit } from './model'

// Text can come from the keyboard, paste, or standard iPhone Dictation.
// Only apply a parse after the athlete reviews the interpreted values.
export function quickSet(input: string, unit: Unit): Partial<Logged> | null {
  const s = input
    .trim()
    .toLowerCase()
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/\bkilograms?\b|\bkilos?\b/g, 'kg')
    .replace(/\bpounds?\b|\blbs?\b/g, 'lb')
    .replace(/[,;]+/g, ' ')
    .replace(/\s+/g, ' ')
  if (!s || s.length > 150 || /(^|\s)-\d/.test(s)) return null
  const v = s.match(/^(\d+(?:\.\d+)?)\s*(kg|lb)?\s*(?:[x×]|for|times|by)\s*(\d+)\b/)
  const load = s.match(/(\d+(?:\.\d+)?)\s*(kg|lb)\b/)
  const count = s.match(/\b(\d+)\s*(?:reps?|repetitions?)\b/)
  const perceived = s.match(/\b(?:rpe|effort)\s*(?:of\s*)?(\d+(?:\.\d+)?)\b/)
  const weight = v?.[1] ?? load?.[1],
    reps = v?.[3] ?? count?.[1]
  if (!reps && !weight) return null
  const result: Partial<Logged> = {}
  if (weight !== undefined) {
    const kg = asKg(+weight, (v?.[2] ?? load?.[2] ?? unit) as Unit)
    if (kg > 1500 || !Number.isFinite(kg)) return null
    result.kg = kg
  }
  if (reps) {
    if (+reps > 500 || +reps < 1) return null
    result.reps = +reps
  }
  if (perceived) {
    if (+perceived[1] > 10 || +perceived[1] < 1) return null
    result.rpe = +perceived[1]
  }
  if (/warm[ -]?up/.test(s)) result.tag = 'Warm-up'
  else if (/drop/.test(s)) result.tag = 'Drop'
  else if (/failure/.test(s)) result.tag = 'Failure'
  return result
}
