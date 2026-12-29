/**
 * Directional kinematics for Range's lower-body library.
 * All dimensions are metres, angles are degrees. Poses are evaluated once
 * when the catalogue loads. The same geometry drives mirrored demonstrations.
 */
import type { Pose, V, Pair } from './types'

export type Leg = [V, V, V]
type Arm = [V,V,V?]
type Axes = {spine:V; shoulders:V; neck?:V; gaze?:V; pelvis?:V}
export const up:V=[0,1,0], down:V=[0,-1,0], front:V=[0,0,1], out:V=[1,0,0], back:V=[0,0,-1]
export const sin = (d:number) => Math.sin(d*Math.PI/180)
export const cos = (d:number) => Math.cos(d*Math.PI/180)
export const add = (a:V,b:V):V => [a[0]+b[0],a[1]+b[1],a[2]+b[2]]
export const scale = (a:V,n:number):V => [a[0]*n,a[1]*n,a[2]*n]
const dot=(a:V,b:V) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const unit=(a:V):V=>scale(a,1/(Math.hypot(...a)||1))
export const move=(a:V,b:V,d:number)=>add(a,scale(unit(b),d))
const mirror=(a:V):V=>[-a[0],a[1],a[2]]
export const flip=(leg:Leg):Leg=>[mirror(leg[0]),mirror(leg[1]),mirror(leg[2])]
export const yaw=(v:V,t:number):V=>[v[0]*cos(t)+v[2]*sin(t),v[1],v[2]*cos(t)-v[0]*sin(t)]
const pitch=(v:V,t:number):V=>[v[0], v[1]*cos(t)-v[2]*sin(t),v[1]*sin(t)+v[2]*cos(t)]
const roll=(v:V,t:number):V=>[v[0]*cos(t)-v[1]*sin(t),v[0]*sin(t)+v[1]*cos(t),v[2]]
export const toes=(turn=0,rise=0):V=>yaw(pitch(front,-rise),turn)
export const arc=(flexion:number,turn=0):V=>yaw(pitch(down,-flexion),turn)
// Hip flexion, knee flexion, rotation out of the sagittal plane, toe elevation, lateral lean.
export const leg=(f=3,k=6,t=0,h=0,a=0):Leg=>[
  yaw(roll(arc(f),a),t),yaw(roll(arc(f-k),a),t),toes(t,h)
]
export const stand=leg()
export const chairLeg=leg(90,90)
// Resting on the top of a shoe needs less vertical space than a flat sole.
// The toe joint sits 8 mm above the floor here instead of the solver's 86 mm.
// Apply only with a grounded knee or thigh. This keeps the supporting shin level.
export const restingShin:V=[0,-.03,-1]
export const restingFoot:V=[0,-.247,-1]
export const kneelLeg:Leg=[down,restingShin,restingFoot]
export function instepOnFloor(pose:Pose,drop=.078):Pose{
  const [x,y,z]=pose.offset??[0,0,0]
  return {...pose, offset:[x,y-drop,z]}
}
export const longLeg:Leg=[front,front,up]
export function bend(f=0,twist=0,side=0):Axes{
  const tf=(v:V)=>pitch(roll(v,-side),f)
  return {spine:tf(up), shoulders:tf(yaw(out,twist))}
}
// Two links with a preferred direction of bend, e.g. knee pointing out in a turned-out stance.
function solve(target:V,bias:V,a:number,b:number,minimum:number):Pair {
  const d=unit(target)
  const len=Math.max(minimum, Math.min(Math.hypot(...target),a+b-.00008))
  let p=add(bias,scale(d,-dot(bias,d)))
  if(Math.hypot(...p)<.0001) {
    const axis=Math.abs(d[0])<.9 ? out : up
    p=add(axis,scale(d,-dot(axis,d)))
  }
  const along=(a*a + len*len - b*b)/(2*len)
  const joint=add(scale(d,along),scale(unit(p),Math.sqrt(Math.max(0,a*a-along*along))))
  return [unit(joint),unit(add(scale(d,len),scale(joint,-1)))]
}
export function target(ankle:V, direction:V=front, toe:V=front):Leg{
  return [...solve(ankle,direction,.45,.44,.255),toe]
}
// h is drop to ankle; x and z are displacements from the same-side hip.
export const plant=(h:number,z=0,x=0,turn=0,rise=0):Leg=>target([x,-h,z],toes(turn),toes(turn,rise))
export const footOnFloor=(turn=0):Leg=>plant(.44,.45,0,turn)
export const heelOut=(turn=0,rise=54):Leg=>plant(.44,.772,0,turn,rise)
export const ankle=(l:Leg,left=true)=>move(knee(l,left),l[1],.44)
export const knee=(l:Leg,left=true):V=>move([left?.095:-.095,0,0],l[0],.45)

export type Mark={hip:V;knee:V;ankle:V;toe:V;shoulder:V;otherKnee:V;otherAnkle:V;sign:number}
type Reach = (m:Mark)=>Arm
export function reach(destination:V|((m:Mark)=>V), elbow?:V|((m:Mark)=>V), fingers?:V, distance=.344):Reach {
  return m=>{
    const goal=typeof destination==='function'?destination(m):destination
    const hint=typeof elbow==='function'?elbow(m):elbow||[.55*m.sign,-1,-.38] as V
    const [upper,lower]=solve(add(goal,scale(m.shoulder,-1)),hint,.315,distance,.195)
    return [upper,lower,fingers??lower]
  }
}
function symmetric(a:V,b:V=a,c:V=b):Reach{
  return ({sign})=>sign>0?[a,b,c]:[mirror(a),mirror(b),mirror(c)]
}
export const relax=symmetric([.09,-1,-.03],[.04,-1,.17])
export const hips=reach(m=>add(m.hip,[m.sign*.057,.055,.048]),m=>[m.sign,.04,-.65],down)
export const bentArm=symmetric([.2,-1,.07],[-.3,0,1])
export const open=symmetric([1,-.11,.03],[1,-.12,.13])
export const high=symmetric([.24,1,.05],[0,1,.17])
export const forward=symmetric([.05,-.16,1],[-.04,.02,1])
export const prayer=reach(m=>[m.sign*.022,.355,.283],m=>[.62*m.sign,-1,0],up,.27)
export const tableArm=symmetric([.015,-1,-.04],[0,-1,.04],front)
export const brace=reach(m=>add(m.knee,[-.008*m.sign,.068,-.06]),m=>[m.sign,-.4,-1])
export const hug=reach(m=>add(m.sign===1?m.knee:m.otherKnee,[.053*m.sign,-.035,.053]),m=>[m.sign,-1,-.28])
export const belt=symmetric([.40,-1,-.15],[-.45,.08,1])
export const holdChair=symmetric([.13,-1,-.23],[-.05,-1,.38],front)
export const sitArms=symmetric([.14,-1,-.53],[.08,-1,-.33],back)
export type Arms=Reach|[Reach,Reach]
export function pose(l:Leg=stand,r:Leg=stand,axes:Axes|number=0,arms:Arms=relax,extras:Pose={}):Pose{
  const b=typeof axes==='number'?bend(axes):axes
  const armFor=(sign:number,a:Reach,legA:Leg,legB:Leg)=>{
    const hip=scale(unit(b.pelvis??out),sign*.095)
    const shoulder=move(scale(unit(b.spine),.55),b.shoulders,.20*sign)
    const otherHip=scale(hip,-1)
    const k=move(hip,legA[0],.45)
    const otherKnee=move(otherHip,legB[0],.45)
    return a({hip,shoulder,knee:k,ankle:move(k,legA[1],.44),toe:move(move(k,legA[1],.44),legA[2],.15),otherKnee,otherAnkle:move(otherKnee,legB[1],.44),sign})
  }
  const [a,d]=Array.isArray(arms)?arms:[arms,arms]
  const left=armFor(1,a,l,r), right=armFor(-1,d,r,l)
  return {...b, thigh:[l[0],r[0]],shin:[l[1],r[1]],foot:[l[2],r[2]],
    arm:[left[0],right[0]],elbow:[left[1],right[1]],hand:[left[2]??left[1],right[2]??right[1]],...extras}
}
// Reorient the entire body for a reclined, face-down or side-lying posture.
export function orient(p:Pose,d:number,s=0,y=0):Pose{
  const tf=(v:V)=>yaw(roll(pitch(v,d),s),y)
  return { ...p,spine:tf(p.spine??up),shoulders:tf(p.shoulders??out),pelvis:tf(p.pelvis??out),
    neck:tf(p.neck??p.spine??up),gaze:p.gaze?tf(p.gaze):undefined,
    ...Object.fromEntries((['thigh','shin','foot','arm','elbow','hand'] as const).map(k=>[k,p[k]?.map(tf)])) }
}
export const both=(l:Leg,axes:Axes|number=0,arms:Arms=relax,extras:Pose={})=>pose(l,flip(l),axes,arms,extras)
export const anchor=(l:Leg, x=0,z=0):Pose=>{
  const [dx,,dz]=ankle(l)
  return {offset:[x-dx+.095,0,z-dz]}
}
export const frames=(degrees:number[],fn:(i:number)=>Pose)=>degrees.map(i=>fn(i))
export const crossLeg=(r:Leg=chairLeg):Leg=>{
  const [x,y,z]=knee(r,false)
  return target([x-.087,y+.125,z-.065],[1,.3,.78],[-.16,.5,1])
}
export const standingQuad=(k:number,t=0)=>pose(leg(-t,k,0,-128),stand,bend(5),[
  reach(m=>add(m.ankle,[.028,.01,-.015]),[.42,-.83,-1]),open
])
export const figure=(h:number,tilt:number,arms:Arms=prayer)=>pose(
  crossLeg(plant(h,.149)),plant(h,.149),tilt,arms,{offset:[-.09,0,-.149]})
export const chair=(l=chairLeg,r=chairLeg,tilt:Axes|number=0,arms:Arms=brace)=>pose(l,r,tilt,arms)
export const sup=(l=stand,r=stand,arms:Arms=relax,extras:Pose={})=>orient(pose(l,r,0,arms,extras),-90)
export const prone=(l=stand,r=stand,arms:Arms=relax,extras:Pose={})=>orient(pose(l,r,0,arms,extras),90)
export const side=(l=stand,r=stand,arms:Arms=relax,extras:Pose={})=>orient(pose(l,r,0,arms,extras),0,90)
export const table=(l=kneelLeg,r=kneelLeg,tilt=78,arms:Arms=tableArm)=>pose(l,r,bend(tilt),arms,{neck:[0,.35,1]})

