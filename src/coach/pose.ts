import type {Exercise, Pose, V, Pair} from '../data/types'

export const UP:V=[0,1,0], DOWN:V=[0,-1,0], FRONT:V=[0,0,1], RIGHT:V=[1,0,0], ZERO:V=[0,0,0]
export const plus=(a:V,b:V):V=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
export const scale=(a:V,f:number):V=>[a[0]*f,a[1]*f,a[2]*f]
export const sub=(a:V,b:V)=>plus(a,scale(b,-1))
export const dot=(a:V,b:V)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
export const length=(a:V)=>Math.hypot(...a)
export const norm=(a:V,fallback:V=UP):V=>length(a)<1e-8?fallback:scale(a,1/length(a))
export const cross=(a:V,b:V):V=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
export const mix=(a:V,b:V,t=.5)=>plus(scale(a,1-t),scale(b,t))
export const step=(v:V,dir:V,d:number)=>plus(v,scale(norm(dir),d))
export const clamp=(a:number,min=0,max=1)=>Math.min(max,Math.max(min,a))
export const angleBetween=(a:V,b:V)=>Math.acos(clamp(dot(norm(a),norm(b)),-1,1))*180/Math.PI
export const perp=(a:V,hint:V)=>norm(sub(hint,scale(a,dot(hint,a))),norm(cross(a,Math.abs(a[0])<.9?RIGHT:UP)))
const reflect=(a:V):V=>[-a[0],a[1],a[2]]
const mirrorPair=([l,r]:Pair):Pair=>[reflect(r),reflect(l)]
const directions=['thigh','shin','foot','arm','elbow','hand'] as const
const axes=['spine','pelvis','shoulders','neck','gaze'] as const
export const pair=(a:V):Pair=>[a,reflect(a)]
function unitPair(p:Pair):Pair{return [norm(p[0]),norm(p[1])]}
export function resolve(p:Pose):Required<Pose>{
  const spine=norm(p.spine??UP), pelvis=norm(p.pelvis??RIGHT), shoulders=norm(p.shoulders??RIGHT)
  const arm=unitPair(p.arm??pair([.11,-1,0])),elbow=unitPair(p.elbow??(p.arm?arm:pair([.04,-1,.09])))
  const neck=norm(p.neck??spine),gaze=norm(p.gaze??cross(shoulders,neck),FRONT)
  return {curve:p.curve??0,scapula:p.scapula??ZERO,spine,neck,gaze,pelvis,shoulders,arm,elbow,hand:unitPair(p.hand??elbow),
    thigh:unitPair(p.thigh??pair([.04,-1,.035])),shin:unitPair(p.shin??pair([.03,-1,-.035])),
    foot:unitPair(p.foot??pair([.1,0,1])),lift:p.lift??0,offset:p.offset??ZERO}
}
export function mirrored(p:Pose){
 const d=resolve(p)
 for (const k of directions) d[k]=mirrorPair(d[k])
 for(const k of axes)d[k]=scale(reflect(d[k]),k==='shoulders'||k==='pelvis'?-1:1)
 d.offset=reflect(d.offset);d.scapula=reflect(d.scapula)
 return d
}
// Interpolate orientations on the sphere, keeping bone lengths fixed.
export function slerp(a:V,b:V,t:number):V{
 const c=clamp(dot(a,b),-1,1)
 if(c>.9999)return norm(mix(a,b,t))
 const angle=Math.acos(c)*t
 const side=c<-.999999?perp(a,Math.abs(a[2])<.9?FRONT:UP):norm(sub(b,scale(a,c)))
 return plus(scale(a,Math.cos(angle)),scale(side,Math.sin(angle)))
}
export function sample(poses:Pose[],t:number,mirror=false):Required<Pose>{
 const n=clamp(t)*(poses.length-1),i=Math.floor(n),f=n-i
 const a=resolve(poses[i]??{}),b=resolve(poses[i+1]??poses[i]??{})
 if(f>0){
   for(const k of axes)a[k]=slerp(a[k],b[k],f)
   for(const k of directions)for(const side of [0,1])a[k][side]=slerp(a[k][side],b[k][side],f)
   a.curve+=f*(b.curve-a.curve);a.lift+=f*(b.lift-a.lift); a.offset=mix(a.offset,b.offset,f); a.scapula=mix(a.scapula,b.scapula,f)
 }
 return mirror?mirrored(a):a
}

export const jointNames=['hip','waist','chest','head','nose','shoulderL','elbowL','wristL','handL','thighL','kneeL','ankleL','toeL','shoulderR','elbowR','wristR','handR','thighR','kneeR','ankleR','toeR'] as const
export type Joint=typeof jointNames[number]
export type Joints=Record<Joint,V>
export const sides=['L','R'] as const
export const skeleton: [Joint,Joint,number][]=[['hip','waist',.14],['waist','chest',.15],['chest','head',.054],['head','nose',.02]]
for(const s of sides)skeleton.push(
 ['hip','thigh'+s as Joint,.094],[('thigh'+s) as Joint,('knee'+s) as Joint,.084],
 [`knee${s}`,`ankle${s}`,.056],[`ankle${s}`,`toe${s}`,.055],
 ['chest',`shoulder${s}`,.089],[`shoulder${s}`,`elbow${s}`,.054],
 [`elbow${s}`,`wrist${s}`,.044],[`wrist${s}`,`hand${s}`,.033])
export function solve(pose:Pose):Joints {
 const p=resolve(pose), pts={} as Joints
 pts.hip=[0,0,0]
 pts.chest=scale(p.spine,.55)
 pts.waist=step(scale(p.spine,.26),norm(cross(p.shoulders,p.spine),FRONT),p.curve)
 pts.head=step(pts.chest,p.neck,.19)
 pts.nose=step(pts.head,p.gaze,.107)
 let min=Math.min(-.104,pts.head[1]-.116,pts.chest[1]-.11)
 for(const [i,s] of sides.entries()){
   const sign=i===0?1:-1
   const hip=pts[`thigh${s}`]=scale(p.pelvis,sign*.095)
   const knee=pts[`knee${s}`]=step(hip,p.thigh[i],.45)
   const ankle=pts[`ankle${s}`]=step(knee,p.shin[i],.44)
   const toe=pts[`toe${s}`]=step(ankle,p.foot[i],.172)
   const shoulder=pts[`shoulder${s}`]=step(plus(pts.chest,p.scapula),p.shoulders,sign*.20)
   const elbow=pts[`elbow${s}`]=step(shoulder,p.arm[i],.315)
   const wrist=pts[`wrist${s}`]=step(elbow,p.elbow[i],.27)
   const hand=pts[`hand${s}`]=step(wrist,p.hand[i],.17)
   min=Math.min(min,hip[1]-.089,knee[1]-.062,ankle[1]-.09,toe[1]-.086,shoulder[1]-.07,elbow[1]-.045,wrist[1]-.034,hand[1]-.021)
 }
 const offset=plus(p.offset,[0,p.lift-min,0])
 for(const key of jointNames)pts[key]=plus(pts[key],offset)
 return pts
}
export function project(v:V,yaw:number,tilt=6):V{
 const a=yaw*Math.PI/180,b=tilt*Math.PI/180
 const z=v[0]*Math.sin(a)+v[2]*Math.cos(a)
 return [v[0]*Math.cos(a)-v[2]*Math.sin(a),v[1]*Math.cos(b)-z*Math.sin(b),v[1]*Math.sin(b)+z*Math.cos(b)]
}
export function envelope(points:V[],margin=.13){
 const lo:V=[Infinity,Infinity,Infinity],hi:V=[-Infinity,-Infinity,-Infinity]
 for(const p of points)for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],p[i]-margin);hi[i]=Math.max(hi[i],p[i]+margin)}
 return {lo,hi,center:mix(lo,hi),size:sub(hi,lo)}
}
export function phase(kind:Exercise['kind'],secs:number){
 const isHold=kind==='static'
 const u=(secs/(isHold?7.2:kind==='strength'?4.8:5.4))%1
 const t=isHold ? u<.35?u/.35:u<.68?1:(1-u)/.32 : u<=.5?2*u:2-2*u
 return .5-.5*Math.cos(Math.PI*t)
}
