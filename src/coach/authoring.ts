import { z } from 'zod'
import { equipment, kinds, muscles, positions, surfaces, type Exercise } from '../data/types'
import { auditCollection } from './audit'

const coord = z.number().finite().min(-10).max(10)
const vector = z.tuple([coord, coord, coord])
const direction = vector.refine((v) => Math.hypot(...v) > 0.00001, 'Use a nonzero direction')
const pair = z.tuple([direction, direction])
const position = z.number().finite().min(-1).max(1)
const offset = z.tuple([position, position, position])
export const poseSchema = z.strictObject({
  curve: z.number().min(-0.24).max(0.24).optional(),
  scapula: offset.optional(),
  spine: direction.optional(),
  shoulders: direction.optional(),
  pelvis: direction.optional(),
  neck: direction.optional(),
  gaze: direction.optional(),
  arm: pair.optional(),
  elbow: pair.optional(),
  hand: pair.optional(),
  thigh: pair.optional(),
  shin: pair.optional(),
  foot: pair.optional(),
  lift: z.number().min(0).max(2).optional(),
  offset: offset.optional(),
})
const descriptor = z.string().trim().min(2).max(100)
const instruction = z.string().trim().min(12).max(512)
export const supports = [
  'chair-back',
  'chair-seat',
  'bench-seat',
  'foot',
  'heel',
  'knee',
  'forearm',
  'palm',
  'upper-back',
  'seated',
  'supine',
  'chest',
  'elbow',
  'shoulder',
  'toes',
  'calf',
  'hands',
  'spine',
  'hip',
  'thigh',
  'back',
  'head',
] as const
const distinct = (v: string[]) => new Set(v).size === v.length
export const movementSchema = z
  .strictObject({
    id: z
      .string()
      .regex(/^[a-z][a-z0-9-]{2,99}$/)
      .refine((s) => !s.startsWith('custom-'), 'The custom prefix is reserved for personal variations'),
    name: descriptor,
    kind: z.enum(kinds),
    position: z.enum(positions),
    level: z.literal([1, 2, 3]),
    rarity: z.literal([1, 2, 3, 4, 5]),
    primary: z.array(z.enum(muscles)).min(1).max(6).refine(distinct, 'Duplicate primary muscle'),
    secondary: z.array(z.enum(muscles)).max(12).refine(distinct, 'Duplicate secondary muscle'),
    contacts: z
      .array(z.enum(surfaces))
      .min(1)
      .max(surfaces.length)
      .refine(distinct, 'Duplicate floor tag'),
    gear: z.array(z.enum(equipment)).max(12).refine(distinct, 'Duplicate equipment'),
    unilateral: z.boolean(),
    timed: z.boolean().optional(),
    loop: z.boolean().optional(),
    seconds: z.number().int().min(5).max(600),
    reps: z.number().int().min(1).max(50).optional(),
    sets: z.number().int().min(1).max(10).optional(),
    setup: instruction,
    move: instruction,
    breathe: instruction,
    avoid: instruction,
    easier: instruction,
    angle: z.number().min(-180).max(180).optional(),
    support: z.enum(supports).optional(),
    aliases: z.array(descriptor).max(40).optional(),
    poses: z.array(poseSchema).min(2).max(64),
  })
  .superRefine((e, ctx) => {
    const error = (message: string) => ctx.addIssue({ code: 'custom', message })
    if (e.primary.some((m) => e.secondary.includes(m)))
      error('A muscle cannot be both primary and secondary')
    const gym = e.kind === 'strength' || e.kind === 'conditioning'
    if (gym && !e.timed && (!e.reps || !e.sets))
      error('Specify sets and repetitions for a lifted exercise')
    if (!gym && e.seconds > 60) error('Use a shorter default stretch')
    if (
      ['supine', 'prone', 'kneeling', 'plank', 'side-lying', 'quadruped', 'inverted'].includes(
        e.position,
      ) &&
      e.contacts.every((c) => c === 'feet') &&
      !e.gear.some((g) => g === 'bench' || g === 'machine')
    )
      error('Review floor contacts during setup, movement and exit')
  })
export function describeProblems(raw: unknown) {
  const result = movementSchema.safeParse(raw)
  return result.success
    ? []
    : result.error.issues.map((x) => (x.path.join('.') || 'Exercise') + ' · ' + x.message)
}
export function readPack(input: unknown): Exercise[] {
  return z
    .array(movementSchema)
    .min(1)
    .max(1000)
    .parse(Array.isArray(input) ? input : [input])
}
export function packProblems(current: Exercise[], items: Exercise[]) {
  const results = auditCollection([...current, ...items]).slice(current.length)
  return results.flatMap((r) => [...r.errors, ...r.warnings].map((x) => r.id + ' · ' + x))
}
