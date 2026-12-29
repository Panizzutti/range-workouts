import { Matrix4, Vector3 } from 'three'
import { clamp, cross, dot, norm, perp, scale, sub, RIGHT, UP, FRONT, type Joints } from './pose'
import type { Exercise, V } from '../data/types'

type Grip = 'neutral' | 'overhand' | 'underhand' | 'vertical' | 'hammer' | 'top' | 'open'
type Hands = [Grip, Grip]
/** Both anatomical hands, before mirroring. Only curl a hand that holds a prop. */
export function grips(e: Exercise): Hands {
  const id = e.id
  const pair = (v: Grip): Hands => [v, v]
  if (id === 'lo-dowel-ankle') return ['vertical', 'open']
  if (id === 'lo-dowel-overhead-squat') return pair('overhand')
  if (!id.startsWith('gym-')) return pair('open')
  if (e.gear.includes('rings') || id.includes('neutral-grip-pull-up')) return pair('neutral')
  if (e.gear.includes('pull-up bar')) return pair(id.includes('chin-up') ? 'top' : 'underhand')
  if (e.gear.includes('parallel bars')) return pair('neutral')
  if (e.gear.includes('trap bar')) return pair('neutral')
  if (e.gear.includes('dumbbells')) {
    if (/dumbbell-hip-thrust|calf-raise|dumbbell-pullover/.test(id)) return pair('open')
    if (id === 'gym-single-leg-dumbbell-deadlift') return ['open', 'neutral']
    const both =
      !e.unilateral || /(offset-dumbbell|kickstand|split-squat|reverse-lunge|uneven-rack)/.test(id)
    let g: Grip = 'neutral'
    if (/kickback|hammer/.test(id)) g = 'hammer'
    else if (
      /reverse-wrist-curl|dumbbell-bench-press|incline-dumbbell-press|offset-dumbbell-press|floor-press|standing-dumbbell-press|dumbbell-shoulder-press|front-raise|romanian-deadlift|bent-arm-lateral/.test(
        id,
      )
    )
      g = 'overhand'
    else if (/curl/.test(id)) g = 'underhand'
    return [g, both ? g : 'open']
  }
  if (e.gear.includes('barbell') || e.gear.includes('EZ bar')) {
    if (/hip-thrust|front-squat/.test(id)) return pair('open')
    if (id.includes('landmine')) return e.unilateral ? ['neutral', 'open'] : pair('neutral')
    return pair(/underhand|curl|inverted-row/.test(id) ? 'underhand' : 'overhand')
  }
  if (e.gear.includes('kettlebell')) {
    if (/single|suitcase/.test(id)) return ['neutral', 'open']
    return pair(id.includes('deadlift') ? 'overhand' : 'vertical')
  }
  if (e.gear.includes('cable') && !/cable-(?:hip|glute)/.test(id)) {
    const g: Grip = /curl/.test(id)
      ? 'underhand'
      : /pressdown|wide-grip|straight-arm/.test(id)
        ? 'overhand'
        : 'neutral'
    return [g, !e.unilateral || /pallof|chop|lift/.test(id) ? g : 'open']
  }
  if (e.gear.includes('band') && !/hip|calf|ankle|knee|band-walk|monster|bridge/.test(id))
    return pair(id.includes('curl') ? 'underhand' : 'neutral')
  if (id === 'gym-lat-pulldown') return pair('underhand')
  if (id === 'gym-underhand-pulldown') return pair('top')
  if (
    /chest-press-machine|shoulder-press-machine|chest-supported-machine-row|elliptical|ski-ergometer|dip-machine/.test(
      id,
    )
  )
    return pair('neutral')
  if (e.gear.includes('rower')) return pair('overhand')
  return pair('open')
}

// Neutral hand basis for the hm08 mesh, measured between the wrist,
// third fingertip and second/fifth metacarpals. +X points to the thumb.
const across: V = [-0.4574, 0.5644, 0.6872],
  along: V = [0.2671, -0.6499, 0.7116],
  dorsal: V = [0.8482, 0.5091, 0.1465]
export function curledHand(v: V, wrist: V): [number, number, number, number] {
  const offset = sub([Math.abs(v[0]), v[1], v[2]], wrist)
  const x = dot(offset, across),
    y = dot(offset, along) * 0.962,
    z = dot(offset, dorsal)
  const weight = clamp((y - 0.002) / 0.044)
  const blend = weight * weight * (3 - 2 * weight)
  // The thumb opposes the fingers and meets the side of the index finger.
  const thumb = clamp((x - 0.023) * 65) * clamp((-z - 0.003) * 80)
  const bend = clamp((y - 0.078) / 0.089)
  const a = bend * 3.86
  const width = x * (1 - 0.28 * bend)
  const radius = 0.025 + 0.9 * (z - 0.007 + 0.009 * bend)
  const curlY = y < 0.078 ? y : 0.078 + Math.sin(a) * radius
  const curlZ = y < 0.078 ? z + clamp(y / 0.078) * 0.018 : Math.cos(a) * radius
  const flex = clamp((y - 0.029) / 0.072)
  const thumbX = x - 0.043 * flex * flex,
    thumbY = y - 0.008 * flex
  const thumbZ = z + 0.008 * flex
  return [
    width + (thumbX - width) * thumb,
    curlY + (thumbY - curlY) * thumb,
    curlZ + (thumbZ - curlZ) * thumb,
    blend,
  ]
}
export function gripMatrix(j: Joints, s: 'L' | 'R', kind: Grip) {
  if (kind === 'open') return null
  const sign = s === 'L' ? 1 : -1
  const wrist = j[('wrist' + s) as 'wristL' | 'wristR']
  const y = norm(sub(j[('hand' + s) as 'handL' | 'handR'], wrist))
  let x: V
  if (kind === 'vertical') x = scale(perp(y, UP), -sign)
  else if (kind === 'overhand' || kind === 'underhand' || kind === 'top')
    x = scale(perp(y, RIGHT), sign * (kind === 'underhand' ? 1 : -1))
  else if (kind === 'hammer') x = norm(cross(RIGHT, y), FRONT)
  else x = norm(cross(y, RIGHT), FRONT)
  const z = scale(cross(x, y), sign)
  return new Matrix4()
    .makeBasis(new Vector3(...x), new Vector3(...y), new Vector3(...z))
    .setPosition(...wrist).elements
}
