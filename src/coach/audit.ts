import {surfaces, kinds, positions, equipment, muscles, type Exercise, type Contact, type V} from '../data/types'
import {jointNames, solve, angleBetween, sample, resolve, cross, length, sub, sides, type Joint} from './pose'

const jointContact=(name:Joint):Contact=>{
 if(name.startsWith('hand')||name.startsWith('wrist'))return 'hands'
 if(name.startsWith('shoulder'))return 'shoulders'
 if(name.startsWith('elbow'))return 'elbows'
 if(name.startsWith('thigh')||name==='hip')return 'hips'
 if(name.startsWith('knee'))return 'knees'
 if(name.startsWith('ankle')||name.startsWith('toe'))return 'feet'
 if(name==='chest')return 'chest'
 return 'head'
}
const floorDistances:Record<string,number>={hip:.14,thigh:.108,chest:.135,shoulder:.09,elbow:.065,wrist:.055,hand:.04,knee:.085,ankle:.108,toe:.11,head:.145,nose:.025}
export function audit(e: Exercise) {
 const errors=new Set<string>(), warnings=new Set<string>(), touches=new Set<Contact>()
 if(!/^[a-z0-9-]+$/.test(e.id))errors.add('Invalid id')
 for (const k of ['name','setup','move','avoid','breathe','easier'] as const) {
   if(!e[k]?.trim()) errors.add('Missing '+k)
   else if(k!=='name'&&e[k].length<10) warnings.add('Check short '+k)
 }
 if(!e.primary.length || ![...e.primary,...e.secondary].every(m=>muscles.includes(m)))errors.add('Check muscles')
 if(!e.contacts.every(c=>surfaces.includes(c)))errors.add('Check contacts')
 if(!e.gear.every(g=>equipment.includes(g)))errors.add('Check equipment')
 if(!positions.includes(e.position)||!kinds.includes(e.kind))errors.add('Check categorization')
 if(!(e.seconds>0&&e.seconds<=600&&e.level>=1&&e.level<=3&&e.rarity>=1&&e.rarity<=5))errors.add('Check dose, skill or rarity')
 if(e.poses.length<2)errors.add('At least two poses required')
 let displacement=0, previous=solve(e.poses[0]??{})
 for(const p of e.poses){
   const parts=Object.entries(p)
   for(const [key,value] of parts){
     if(value==null||key==='lift'||key==='curve'||key==='offset'||key==='scapula') continue
     const vectors=(typeof value[0]==='number'?[value]:value) as V[]
     for(const v of vectors)if(!v||v.length!==3||!Number.isFinite(length(v))||length(v)<1e-5)errors.add('Invalid direction '+key)
   }
 }
 if(!errors.size) for(let n=0;n<=(e.poses.length-1)*4;n++){
    const pose=resolve(sample(e.poses,n/((e.poses.length-1)*4))),j=solve(pose)
    if(length(cross(pose.shoulders,pose.spine))<.45)warnings.add('Check shoulder axis')
    for(const i of [0,1]){
      if(angleBetween(pose.thigh[i],pose.shin[i])>163)warnings.add('Check deep knee bend')
      if(angleBetween(pose.arm[i],pose.elbow[i])>165)warnings.add('Check elbow angle')
      if(angleBetween(pose.hand[i],pose.elbow[i])>110)warnings.add('Check wrist bend')
    }
    for (const k of jointNames) {
      if(!j[k].every(Number.isFinite))errors.add('Invalid position '+k)
      displacement=Math.max(displacement,length(sub(previous[k],j[k])))
      if(j[k][1]<=floorDistances[k.replace(/[LR]$/,'')])touches.add(jointContact(k))
    }
    if(n===0||n%4===0) previous=j
 }
 if(displacement<.0005 && !errors.size) errors.add('Poses show no visible change')
 for(const t of touches){
   if(t==='feet'||e.contacts.includes(t))continue
   if((e.contacts.includes('back')&&t==='chest')||(e.contacts.includes('elbows')&&t==='hands'))continue
   warnings.add('Review floor near '+t)
 }
 if(e.contacts.every(k=>k==='feet')&&[...touches].some(k=>k!=='feet') && e.position!=='hanging')warnings.add('Review shoes-only classification')
 return {errors:[...errors],warnings:[...warnings],touches:[...touches]}
}
export function motionSignature(e:Exercise){
 return e.poses.map(p=>{const j=solve(p);return jointNames.map(n=>j[n].map(v=>Math.round(1000*v)).join(',')).join('|')}).join(';')
}
export function auditCollection(items:Exercise[]){
 const ids=new Set<string>(),names=new Set<string>(),clips=new Map<string,string>()
 return items.map(e=>{
   const r=audit(e)
   if(ids.has(e.id))r.errors.push('Duplicate ID')
   const n=e.name.toLowerCase().trim()
   if(names.has(n))r.errors.push('Duplicate name')
   const sig=motionSignature(e)
   if(clips.has(sig))r.warnings.push('Same joint path as '+clips.get(sig))
   clips.set(sig,e.id);ids.add(e.id);names.add(n)
   return {id:e.id,...r}
 })
}
