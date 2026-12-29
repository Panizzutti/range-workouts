import { drawUpper } from './props-upper'
import { drawLower } from './props-lower'
import { drawGym } from './props-gym'
import * as T from 'three'
import {mix, step, norm, sub, plus, scale, length, RIGHT, UP, FRONT, type Joints, type Joint, solve, sample} from './pose'
import type {Exercise, V} from '../data/types'

export interface PropContext {
 e:Exercise; j:Joints; first:Joints; last:Joints; mirror:boolean; l:'L'|'R'; r:'L'|'R'
 a:V; b:V; mid:V; rest:V; standing:boolean
 metal:number; dark:number; rubber:number; teal:number
 cylinder:T.CylinderGeometry; ballGeometry:T.SphereGeometry; boxGeometry:T.BoxGeometry
 palm:(j:Joints,s:'L'|'R')=>V
 gear:(item:Exercise['gear'][number])=>boolean
 shape:(dim:V,p:V,color:number,geometry?:T.BufferGeometry,axis?:V,opacity?:number)=>T.Mesh
 rod:(a:V,b:V,r?:number,c?:number)=>T.Mesh
 furniture:(pos:V,w:number,d:number,back?:boolean)=>void
 weight:(p:V,axis:V,size:number)=>void
}
// Reuse a small pool of meshes. All dimensions below are in metres.
export function propsFor(scene:T.Object3D,e:Exercise,mirror:boolean){
 const pool:T.Mesh[]=[]
 const boxGeometry=new T.BoxGeometry(1,1,1),cylinder=new T.CylinderGeometry(1,1,1,24),ballGeometry=new T.SphereGeometry(1,20,16)
 const metal=0x94a9b5, dark=0x304350, rubber=0x22343e, teal=0x449d89
 const materials=new Map<string,T.MeshStandardMaterial>()
 let n=0
 function shape(dim:V,p:V,color:number,geometry:T.BufferGeometry=boxGeometry,axis?:V,opacity=1){
   const code=color+':'+opacity
   if(!materials.has(code))materials.set(code,new T.MeshStandardMaterial({color,transparent:opacity<1,opacity,roughness:.7,depthWrite:opacity===1}))
   const mat=materials.get(code)!
   let mesh=pool[n++]
   if(!mesh){mesh=new T.Mesh(geometry,mat);pool.push(mesh);scene.add(mesh)}
   mesh.visible=true;mesh.geometry=geometry;mesh.material=mat
   mesh.position.set(...p);mesh.scale.set(...dim);mesh.quaternion.identity()
   if(axis)mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...norm(axis)))
   return mesh
 }
 function rod(a:V,b:V,r=.017,c=metal){const d=sub(b,a);return shape([r,Math.max(.001,length(d)),r],mix(a,b),c,cylinder,d)}
 function weight(p:V,axis:V,size:number){
   const barLen=size>.11?.64:.18
   rod(step(p,axis,-barLen),step(p,axis,barLen),.016)
   for(const side of [-1,1]){
    const q=step(p,axis,(barLen-.046)*side)
    shape([size,size*.65,size],q,rubber,cylinder,axis)
    shape([size*.74,.012,size*.74],step(q,axis,side*.33*size),dark,cylinder,axis)
    shape([size*.22,.016,size*.22],step(q,axis,side*.4*size),teal,cylinder,axis)
   }
 }
 function furniture(pos:V,w:number,d:number,back=false){
  const [x,y,z]=pos
  const h=Math.max(.08,y)
  shape([w,.065,d],[x,h-.032,z],dark)
  for(const a of [-1,1]) for(const b of [-1,1]){
   const p:V=[x+a*(w*.5-.035),0,z+b*(d*.5-.035)]
   rod(p,[p[0],h-(back&&b===-1?-.39:.04),p[2]],.019)
  }
  if(back)shape([w,.19,.04],[x,h+.33,z-d/2+.03],dark)
 }
 const palm=(j:Joints,s:'L'|'R')=>mix(j[`wrist${s}`],j[`hand${s}`],.48)
 const first=solve(sample(e.poses,0,mirror)),last=solve(sample(e.poses,1,mirror))
 const l=mirror?'R':'L',r=mirror?'L':'R'
 const standing=e.position==='standing'
 const gear=(item:Exercise['gear'][number])=>e.gear.includes(item)
 function draw(j:Joints) {
  n=0
  const a=palm(j,l),b=palm(j,r),mid=mix(a,b),rest=mix(first.hip,last.hip)
  const delegate=e.id.startsWith('up-')?drawUpper:e.id.startsWith('lo-')?drawLower:e.id.startsWith('gym-')?drawGym:undefined
  if(delegate?.({e,j,first,last,mirror,l,r,a,b,mid,rest,standing,metal,dark,rubber,teal,cylinder,ballGeometry,boxGeometry,palm,gear,shape,rod,furniture,weight})){
    while(n<pool.length)pool[n++].visible=false
    return
  }
  if(gear('wall')||gear('doorway')){
   const across=e.support==='back'||e.id.includes('wall-sit')||e.name.toLowerCase().includes('back to wall')
   const contact=across?first.chest:e.support==='elbow'?first[`elbow${l}`]:palm(first,l)
   const z=across?contact[2]-.14:contact[2]+.025
   const x=gear('doorway')?contact[0]:rest[0]
   const w=gear('doorway')?.19:1.55
   shape([w,2.1,.025],[x,1.05,z],0x769392,boxGeometry,undefined,.17)
   for(const side of [-1,1])rod([x+side*w*.5,0,z],[x+side*w*.5,2.1,z],.005,0x597875)
  }
  if(gear('bench')||gear('chair')||gear('box')||gear('step')){
    const bench=gear('bench'),chair=gear('chair')
    if(e.position==='seated'||e.support==='seated')furniture(plus(rest,[0,-.106,.02]),bench?.39:.44,bench?.86:.40,chair)
    else if(e.position==='supine'||e.support==='supine'||e.support==='upper-back'){
      const at=e.support==='upper-back'?first.chest:mix(first.hip,first.chest,.68)
      furniture(plus(at,[0,-.116,0]),.34,1.07)
    }
    else if(e.position==='prone'||e.support==='chest')furniture(plus(rest,[0,-.119,0]),.34,1.06)
    else if(e.support==='chair-back'||(chair&&standing&&!e.support)){
      const hand=palm(first,l)
      furniture(plus(hand,[0,-.411,.18]),.43,.42,true)
    }else{
      const k:Joint=e.support==='knee'?`knee${l}`:gear('step')||gear('box')||(['heel','foot','toes','chair-seat','bench-seat'].includes(e.support??''))?`ankle${l}`:`hand${l}`
      const p=first[k]
      furniture(plus(p,[0,k.startsWith('hand')?-.037:-.088,k.startsWith('ankle')?.14:0]),.42,.37)
    }
  }
  if(gear('pull-up bar')||gear('rings')){
    const m=mix(palm(first,l),palm(first,r))
    if(gear('pull-up bar'))rod(plus(m,[-.68,0,0]),plus(m,[.68,0,0]),.022)
    else for(const pt of [a,b])rod(pt,plus(pt,[0,.7,0]),.011,rubber)
  }
  if(gear('parallel bars'))for(const pt of [a,b])rod(plus(pt,[0,0,-.33]),plus(pt,[0,0,.33]),.024)
  if(gear('barbell')||gear('trap bar')||gear('EZ bar')){
    const center=/back squat|good morning|back rack/i.test(e.name)?plus(j.chest,[0,.02,-.10]):mid
    weight(center,sub(a,b),.158)
  }
  if(gear('dumbbells')){
    const points=e.unilateral||/goblet|single dumbbell|two.hand|pullover/i.test(e.name)?[length(sub(a,b))<.2?mid:a]:[a,b]
    for(const p of points)weight(p,/curl|row|lunge|suitcase|squat|lateral|carry|raise/i.test(e.name)?FRONT:RIGHT,.078)
  }
  if(gear('kettlebell')){
   const h=e.unilateral?a:mid
   const ring=plus(h,[0,-.12,0])
   shape([.094,.10,.094],ring,rubber,ballGeometry)
   for (const sign of [-1,1])rod(plus(h,[.049*sign,0,0]),plus(ring,[.065*sign,.048,0]),.014,dark)
   rod(plus(h,[-.05,0,0]),plus(h,[.05,0,0]),.016,teal)
  }
  if(gear('plates'))shape([.14,.04,.14],mid,rubber,cylinder,FRONT)
  if(gear('dowel')||gear('towel'))rod(step(a,sub(a,b),.13),step(b,sub(b,a),.13),.016,gear('dowel')?0xd4ae79:teal)
  if(gear('cable')||gear('machine')||gear('band')||gear('strap')){
     const hi=/high|lat pull|pressdown|pulldown|triceps|chop/i.test(e.name)
     const low=/curl|low|raise|extension|deadlift/i.test(e.name)
     const anchor:V=[rest[0],hi?1.95:low?.08:rest[1]+.3,rest[2]+(/press|fly|push/i.test(e.name)?-.75:.95)]
     if(gear('band')||gear('strap')){
       if(e.primary.some(m=>['adductors','abductors','glutes'].includes(m)))rod(j.kneeL,j.kneeR,.025,teal)
       else if(gear('strap')&&e.primary.some(m=>['feet','hamstrings','quads','calves'].includes(m))){rod(a,j[`toe${l}`],.012,teal);rod(b,j[`toe${l}`],.012,teal)}
       else rod(a,b,.012,teal)
     }else{
       shape([.13,2,.14],[anchor[0],1,anchor[2]],dark,boxGeometry,undefined,.55)
       if(!/leg|calf|hip|abduct|adduct|squat/i.test(e.name)){rod(anchor,a,.006,metal);if(!e.unilateral)rod(anchor,b,.006,metal)}
     }
  }
  if(gear('ball')||gear('medicine ball')){
    const size=gear('medicine ball')?.132:.075
    const center=gear('medicine ball')?mid:e.support==='foot'?j[`toe${l}`]:j.hip
    shape([size,size,size],center,teal,ballGeometry)
  }
  if(gear('roller')||gear('block')){
    const p=e.support==='calf'?mix(j[`knee${l}`],j[`ankle${l}`]):e.support==='thigh'?mix(j.hip,j[`knee${l}`]):e.support==='spine'?j.chest:j.hip
    if(gear('roller'))shape([.085,.47,.085],[p[0],.085,p[2]],dark,cylinder,RIGHT)
    else shape([.185,.127,.225],[a[0],.064,a[2]],teal)
  }
  while(n<pool.length)pool[n++].visible=false
 }
 return draw
}
