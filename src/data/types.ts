export const muscles = [
  'neck',
  'traps',
  'shoulders',
  'chest',
  'biceps',
  'triceps',
  'forearms',
  'hands',
  'lats',
  'upper back',
  'lower back',
  'abs',
  'obliques',
  'glutes',
  'hip flexors',
  'adductors',
  'abductors',
  'quads',
  'hamstrings',
  'calves',
  'shins',
  'feet',
] as const
export type Muscle = (typeof muscles)[number]
export const surfaces = [
  'feet',
  'hands',
  'forearms',
  'elbows',
  'knees',
  'shins',
  'thighs',
  'hips',
  'back',
  'chest',
  'abdomen',
  'shoulders',
  'head',
] as const
export type Contact = (typeof surfaces)[number]
export const equipment = [
  'wall',
  'chair',
  'bench',
  'mat',
  'strap',
  'band',
  'dowel',
  'block',
  'roller',
  'ball',
  'stability ball',
  'doorway',
  'step',
  'towel',
  'barbell',
  'rack',
  'dumbbells',
  'kettlebell',
  'cable',
  'machine',
  'pull-up bar',
  'parallel bars',
  'plates',
  'landmine',
  'rings',
  'box',
  'rope',
  'medicine ball',
  'trap bar',
  'EZ bar',
  'sled',
  'bike',
  'rower',
  'treadmill',
] as const
export type Gear = (typeof equipment)[number]
export const positions = [
  'standing',
  'seated',
  'kneeling',
  'supine',
  'prone',
  'side-lying',
  'quadruped',
  'hanging',
  'plank',
  'inverted',
] as const
export type Position = (typeof positions)[number]
export const kinds = ['static', 'dynamic', 'mobility', 'release', 'strength', 'conditioning'] as const
export type Kind = (typeof kinds)[number]
export type V = [number, number, number]
// Directions in WORLD space. x towards subject's left (viewer's right), y up, z forward (toward viewer).
// Each is normalized by renderer. Use vectors freely e.g. [1,1,0] = 45deg up to subject's left.
// Pairs [left,right] from the subject's perspective. Default standing palms in. Pose coordinates relative to pelvis.
// Joints are chained from pelvis center (0,0,0), hips +/-0.095 along pelvis axis. Thigh .45, shin .44 to ankle, sole .09 below.
// Shoulders center .55 along spine, +/- .20 along shoulder axis. Upper arm .315, forearm .27, hand .17. Head center .19 above shoulders.
// Whole body shifted up so lowest point meets floor. Use lift to raise further (chair, bench, hanging). Poses are absolute, not deltas.
export type Pair = [V, V]
export interface Pose {
  curve?: number // signed displacement of the mid spine toward body front in metres.
  scapula?: V // offset applied to both shoulders in metres.
  spine?: V // pelvis to shoulders, default [0,1,0]
  shoulders?: V // right to left, default [1,0,0]
  pelvis?: V // right hip to left, default [1,0,0]
  neck?: V // shoulder center to head center, defaults to spine
  gaze?: V // nose direction, defaults to body forward (shoulders cross spine)
  arm?: Pair
  elbow?: Pair
  hand?: Pair // arm: shoulder to elbow. elbow: elbow to wrist. hand: wrist to fingertips (defaults to forearm dir).
  thigh?: Pair
  shin?: Pair
  foot?: Pair // foot: ankle toward toes. defaults [0,0,1]
  lift?: number // extra meters off ground, defaults zero
  offset?: V // optional pelvis translation after centering, to keep feet planted in motion
}
export interface Exercise {
  id: string
  base?: string
  name: string
  kind: Kind
  primary: Muscle[]
  secondary: Muscle[]
  gear: Gear[]
  contacts: Contact[] // union of direct ground contact in setup, movement and exit. On a mat still counts! Feet means sole of foot.
  position: Position
  level: 1 | 2 | 3
  rarity: 1 | 2 | 3 | 4 | 5
  unilateral: boolean // if true, repeat mirrored side, left side first
  seconds: number // recommended seconds per side for time-based, or time estimate for one gym set
  reps?: number
  sets?: number
  timed?: boolean
  loop?: boolean // gym sets
  setup: string
  move: string
  breathe: string
  avoid: string
  easier: string
  poses: Pose[] // minimum 2 distinct reliable keyframes, interpolated start toward hold (through intermediates), then back
  angle?: number // camera yaw in degrees, 0 frontal, 90 from subject's left, defaults 27
  aliases?: string[]
  support?:
    | 'chair-back'
    | 'chair-seat'
    | 'bench-seat'
    | 'foot'
    | 'heel'
    | 'knee'
    | 'forearm'
    | 'palm'
    | 'upper-back'
    | 'seated'
    | 'supine'
    | 'chest'
    | 'elbow'
    | 'shoulder'
    | 'toes'
    | 'calf'
    | 'hands'
    | 'spine'
    | 'hip'
    | 'thigh'
    | 'back'
    | 'head'
}
