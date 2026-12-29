/**
 * Rig helpers for the strength library. Units are metres and degrees.
 * The left side is positive X. Positive pitch hinges the torso forward.
 * Pose data is resolved once, outside the renderer.
 */
import { solve as joints } from '../coach/pose'
import type { Contact, Exercise, Gear, Muscle, Pair, Pose, V } from './types'

export const up: V = [0, 1, 0], down: V = [0, -1, 0], front: V = [0, 0, 1], rear: V = [0, 0, -1]
export const rad = Math.PI / 180
export const sn = (a: number) => Math.sin(a * rad)
export const cs = (a: number) => Math.cos(a * rad)
export const add = (a: V, b: V): V => [a[0]+b[0], a[1]+b[1], a[2]+b[2]]
export const scale = (v: V, k: number): V => [v[0]*k, v[1]*k, v[2]*k]
export const sub = (a: V, b: V): V => add(a,scale(b,-1))
export const dot = (a: V,b: V) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
export const unit = (v: V): V => scale(v,1/Math.hypot(...v))
export const cross = (a: V,b: V): V => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
export const mirror = ([x,y,z]:V): V => [-x,y,z]
export const pair = (l: V, r?: V): Pair => [l,r ?? mirror(l)]
export const same = (v:V): Pair => [v,v]
export const reflect = ([a,b]:Pair):Pair => [mirror(b),mirror(a)]
// Sagittal angle starts down at 0, then forward at 90 and overhead at 180.
// Positive opening fans the segment out towards the left.
export const arc = (pitch: number, opening = 0): V => [sn(pitch)*sn(opening), -cs(pitch), sn(pitch)*cs(opening)]
export const arms = (upper: V, lower: V = upper, hand?: V): Pose =>
  ({arm:pair(upper),elbow:pair(lower),...(hand?{hand:pair(hand)}:{})})
export const left = (upper:V, lower:V = upper, otherUpper: V = [.15,-1,0], otherLower: V = [.05,-1,.1]): Pose =>
  ({arm:pair(upper,mirror(otherUpper)),elbow:pair(lower,mirror(otherLower))})
export const legs = (thigh:V, shin:V, foot:V = front): Pose => ({thigh:pair(thigh),shin:pair(shin),foot:pair(foot)})
export const torso = (pitch = 0, yaw = 0, lean = 0): Pose => {
  const axis: V = [cs(yaw),0,-sn(yaw)]
  const lift: V = [sn(pitch)*sn(yaw),cs(pitch),sn(pitch)*cs(yaw)]
  return {spine:add(scale(lift,cs(lean)),scale(axis,sn(lean))),shoulders:sub(scale(axis,cs(lean)),scale(lift,sn(lean)))}
}
// Roll the shoulder line while keeping the thorax in its original direction.
export const twist = (pitch: number, roll: number): Pose => ({
  spine:[0,cs(pitch),sn(pitch)], shoulders:[cs(roll),sn(roll)*sn(pitch),-sn(roll)*cs(pitch)]
})
export function reverse(p:Pose):Pose {
  const out:Pose = { ...p }
  for(const key of ['arm','elbow','hand','thigh','shin','foot'] as const) {
    const parts=p[key]
    if(parts) out[key]=reflect(parts)
  }
  for(const key of ['spine','neck','gaze','offset','scapula'] as const) {
    const v=p[key]
    if(v) out[key]=mirror(v)
  }
  for(const key of ['pelvis','shoulders'] as const) {
    const v=p[key]
    if(v) out[key]=scale(mirror(v),-1)
  }
  return out
}
/** Two-bone inverse kinematics. pole points toward the inside of the desired bend. */
export function solve(target: V, pole: V, proximal=.45, distal=.44): Pair {
  const distance = Math.min(proximal+distal-.00005,Math.max(Math.abs(proximal-distal)+.001,Math.hypot(...target)))
  const axis=unit(target)
  const length=(distance*distance+proximal*proximal-distal*distal)/(2*distance)
  const raw=sub(pole,scale(axis,dot(pole,axis)))
  const normal=Math.hypot(...raw)<.00001 ? unit(cross(axis,Math.abs(axis[0])<.9?[1,0,0]:up)) : unit(raw)
  const bend=add(scale(axis,length),scale(normal,Math.sqrt(Math.max(0,proximal*proximal-length*length))))
  return [unit(bend),unit(sub(scale(axis,distance),bend))]
}
export function reach(target:V,pole:V):Pose {
  const [a,e]=solve(target,pole,.315,.27)
  return arms(a,e)
}
export const toes = (out=7, heel=0): V => [sn(out)*cs(heel),-sn(heel),cs(out)*cs(heel)]
export const relax = arms([.1,-1,0],[.03,-1,.06])
export const prayer = arms([.475,-.86,.36],[-.77,.64,.21],[-.45,.84,.18])
export const goblet = arms([.23,-.88,.5],[-.8,.84,.19])
export const forward = arms([.05,-.05,1],[-.02,.08,1])
export const reachUp = arms([.18,1,.04],[.06,1,.1])
export const hips = arms([.6,-1,-.12],[-.6,-.87,.33],[-.1,-1,.2])
export const backRack = arms([.53,-.82,-.5],[.17,.98,.18])
export const frontRack = arms([.21,-.897,1],[.6,1.1,-1],[.06,.676,.737])
export const crossChest = arms([.13,-1,.39],[-.9,.86,.27],[-1,.35,0])
export const chairLegs = legs([.09,-.03,1],[0,-1,.04],toes(6))
export const sit: Pose = {...chairLegs,...relax}
export const standing = (width=.16,out=7):Pose => {
  const v:V = [width-.095,-Math.sqrt(.89**2-(width-.095)**2),0]
  return legs(v,v,toes(out))
}
export function planted(width:number, height:number, sitBack:number, out:number, kneeTurn=out): Pose {
  const [thigh,shin]=solve([width-.095,-height,sitBack],toes(kneeTurn))
  return {...legs(thigh,shin,toes(out)),offset:[0,0,-sitBack]}
}
// The mesh has a flatter toe box than the sole proxy used by the viewer.
// On a raised heel, the lowest point moves from the sole to the toe cap.
export function shoeHeight(heel:number){
  return Math.max(.09,.087*cs(heel)+.198*sn(heel)+.014*Math.max(0,(heel-70)/20))
}
export function hipHeight(p:Pose,y:number):Pose{
  const [x,,z]=p.offset??[0,0,0]
  return {...p,offset:[x,y-joints({...p,offset:[x,0,z]}).hip[1],z]}
}
// Displacements are relative to the original ankle positions. Front and back
// offsets from hip centre are specified by the caller on each frame.
export function stride(h:number, fore:number, back:number, heel=56, lateral=.04, height=0, step=0): Pose {
  const [l,s]=solve([lateral,-h+step,fore],[.06,0,1])
  const [r,t]=solve([-lateral,-h+height+shoeHeight(heel)-.09,back],[0,0,1])
  return hipHeight({thigh:[l,r],shin:[s,t],foot:[front,toes(-4,heel)],offset:[0,0,-fore]},h+.09)
}
export function seatSquat(h:number, back:number, pitch:number, width=.2, turn=18): Pose {
  return {...planted(width,h,back,turn),...torso(pitch)}
}
export function mount(p:Pose,a:Pose):Pose {return {...p,...a}}
export const feet:Contact[] = ['feet']
export const supine:Contact[] = ['feet','hips','back','shoulders','head','hands','forearms','elbows','knees','shins']
export const plank:Contact[] = ['feet','hands','knees','shins']
export const forearms:Contact[] = [...plank,'elbows','forearms']
export const prone:Contact[] = [...forearms,'thighs','hips','chest','abdomen']
export const kneel:Contact[] = ['feet','knees','shins']
export const side:Contact[] = [...forearms,'hips','thighs']
export const squats: Muscle[] = ['quads','glutes']
export const push: Muscle[] = ['chest','triceps']
export const hinge: Muscle[] = ['hamstrings','glutes']
export const pull: Muscle[] = ['lats','upper back']
export const trunk: Muscle[] = ['abs','obliques']
export const DB: Gear[] = ['dumbbells'], KB: Gear[] = ['kettlebell'], BB: Gear[] = ['barbell']
export const DBbench: Gear[] = ['dumbbells','bench'], rack: Gear[] = ['barbell','rack']
export const band: Gear[] = ['band'], machine: Gear[] = ['machine'], cable: Gear[] = ['cable']
export type Extra = Partial<Pick<Exercise,'kind'|'position'|'contacts'|'support'|'angle'|'unilateral'|'aliases'|'seconds'|'loop'>> & { timed?: boolean; id?: string }
export const one: Extra = {unilateral:true}
export const bench: Extra = {position:'supine',angle:53}
export const seated: Extra = {position:'seated',angle:40}
export const knee: Extra = {position:'kneeling',contacts:kneel}
export const floor: Extra = {contacts:supine,position:'supine',angle:61}
export const hands: Extra = {contacts:plank,position:'plank',angle:57}
export const hang: Extra = {position:'hanging',angle:32}
export const air = {
  squat: 'Breathe in on the descent, then exhale as you drive the floor away.',
  brace: 'Inhale to brace all around your waist. Breathe out as you pass the hardest point.',
  pull: 'Exhale through the pull. Breathe in as you lengthen your arms.',
  push: 'Exhale during the press, then inhale through the controlled return.',
  lift: 'Exhale on the lift, inhale slowly as you lower.',
  hold: 'Take quiet breaths into your sides. Keep gentle tension as you exhale.',
  core: 'Exhale slowly as your limbs move away. Breathe in as you return.',
  curl: 'Breathe out as you curl, then in as you straighten your elbows.',
  jump: 'Exhale on takeoff and breathe in as you absorb the landing.',
  step: 'Breathe rhythmically with your steps. Keep the pace conversational.',
}
type Dose = [level: Exercise['level'], rarity: Exercise['rarity'], sets: number, reps: number]
// Compact typed authoring format. IDs remain independent of display-name aliases.
export function ex(name:string, primary:Muscle[], secondary:Muscle[], gear:Gear[], dose:Dose, poses:Pose[],
  setup:string, move:string, breathe:string, avoid:string, easier:string, cfg:Extra={}):Exercise {
  const [level,rarity,sets,reps]=dose
  const { id, ...opts }=cfg
  return {
    id:'gym-'+(id ?? name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')), name, primary, secondary, gear,
    level,rarity,sets,reps,poses,setup,move,breathe,avoid,easier,kind:'strength',position:'standing',
    contacts:feet,angle:38,unilateral:false,seconds:Math.max(15,Math.round(reps*3.5)),...opts
  }
}

// Some seated and suspended poses must keep the seat or grip fixed even when
// the lowest knee, ankle or toe rises during a repetition.
export function anchor(p:Pose, joint: keyof ReturnType<typeof joints>, at:V):Pose {
  const pos=joints({...p,lift:0,offset:[0,0,0]})
  const [x,y,z]=sub(at,pos[joint])
  return {...p,lift:Math.max(0,y),offset:[x,0,z]}
}
export function seatedAt(p:Pose,height=.52):Pose {
  return {...p,lift:Math.max(0,height-joints({...p,lift:0}).hip[1])}
}
export const flatLegs=legs([.06,0,1],[.02,0,1],up)
export const floorArms=arms([.46,-.085,1],[.18,-.12,1],[.05,-.13,1])
export const flat:Pose={...torso(-90),...floorArms,...flatLegs}
export const bentSupine:Pose={...torso(-90),...floorArms,...legs([.1,.94,.48],[.05,-.96,.5],front)}

/** In a push-up, preserve the back line while the arms bend around fixed wrists.
 * The knee or toe pivot stays planted, including on an incline. */
export function highPlank(height=.58, width=.252, xHand=.14, elbowSpread=.6, opts:{
  knees?:boolean, platform?:number, feetRise?:number, feetWidth?:number,
  lateralShift?:number, stagger?:number, leftSpread?:number
}={}): Pose {
  const {knees=false, platform=0, feetRise=0, feetWidth=.043,lateralShift=0,stagger=0,leftSpread}=opts
  const base=(knees?.062:.086+.172*.964)+feetRise, shoulderY=height+platform
  const leg=knees?.45:.89, full=leg+.55
  const incline=Math.asin((shoulderY-base)/full)
  const dy=Math.sin(incline), dz=Math.cos(incline)
  const alpha=Math.asin((.58+platform-base)/full)
  const z = full*Math.cos(alpha)-xHand-full*dz
  const [a,e]=solve([width-.2-lateralShift,.034-height,z+stagger],[leftSpread??elbowSpread,0,-1],.315,.27)
  const [b,f]=solve([-(width-.2)-lateralShift,.034-height,z-stagger],[-elbowSpread,0,-1],.315,.27)
  const l:V=[feetWidth-lateralShift/leg,-dy,-dz]
  const r:V=[-feetWidth-lateralShift/leg,-dy,-dz]
  return {
    spine:[0,dy,dz],thigh:[l,r],shin:knees?pair([.08,.31,-1]):[l,r],
    foot:knees?pair([.04,-.32,-1]):pair([.06,-.964,-.26]),
    arm:[a,b],elbow:[e,f],hand:pair([.06,-.07,1]),
    offset:[lateralShift,0,leg*(dz-1)]
  }
}
