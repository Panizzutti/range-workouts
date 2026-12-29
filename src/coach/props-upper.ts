import type { PropContext } from './props'
import type { V } from '../data/types'
import { FRONT, RIGHT, UP, length, mix, plus, step, sub } from './pose'

// Panels are translucent so the user can see both elbows even when the
// camera faces a wall. Supply the two ends of the panel at floor level.
function panel(ctx:PropContext, from:V, to:V, h=2.24) {
 const d=sub(to,from), center=plus(mix(from,to),[0,h/2,0])
 const draw=(y:number,height:number,color:number,opacity:number)=>{
  const mesh=ctx.shape([length(d),height,.016],[center[0],y,center[2]],color,ctx.boxGeometry,undefined,opacity)
  mesh.rotation.y=-Math.atan2(d[2],d[0])
 }
 draw(h/2,h,0x88afad,.105)
 draw(.032,.064,0x819d9c,.26)
 for(const p of [from,to])ctx.shape([.006,h,.006],plus(p,[0,h/2,0]),0x65928e,ctx.cylinder,UP,.47)
}

function foamRoller(ctx:PropContext, p:V, axis:V, size:number, radius:number) {
 const {shape,cylinder,dark,rubber,teal}=ctx
 shape([radius,size,radius],p,dark,cylinder,axis)
 for(const sign of [-1,1]){
  const end=step(p,axis,sign*size/2)
  shape([radius+.001,.016,radius+.001],step(end,axis,-sign*.017),teal,cylinder,axis)
  shape([radius*.61,.003,radius*.61],end,rubber,cylinder,axis)
 }
}

function supportingWall(ctx:PropContext) {
 const {first,last,mirror,l,r,palm,e,shape,teal,ballGeometry}=ctx
 const sign=mirror?-1:1
 const a=mix(palm(first,l),palm(last,l))
 const b=mix(palm(first,r),palm(last,r))
 const elbow=mix(first[`elbow${l}`],last[`elbow${l}`])
 const ahead=(z:number,width=1.38)=>panel(ctx,[-width/2,0,z],[width/2,0,z])
 const beside=(x:number,z=0)=>panel(ctx,[x,0,z-.53],[x,0,z+.62])
 const ball=(p:V,size=.043)=>shape([size,size,size],p,0xe2bb85,ballGeometry)
 const chest=mix(first.chest,last.chest)
 switch(e.id){
  case 'up-chair-prayer': return ahead(elbow[2]+.404,1.08)
  case 'up-wall-elbow-draw':
  case 'up-wall-posture':
  case 'up-wall-angel':
  case 'up-wall-pelvis': return ahead(Math.min(first.chest[2],last.chest[2])-.119,1.61)
  case 'up-rear-delt-ball':
   ball(plus(chest,[.197*sign,-.033,-.124]))
   return ahead(chest[2]-.175)
  case 'up-wall-rhomboid':
   ball(plus(chest,[.091*sign,-.079,-.149]))
   return ahead(chest[2]-.20)
  case 'up-wall-pec-ball':
   ball(plus(chest,[.117*sign,-.057,.154]))
   return ahead(chest[2]+.205)
  case 'up-wall-lat-release':
   ball(plus(chest,[.165*sign,-.16,-.036]))
   return beside(chest[0]+.216*sign)
  case 'up-wall-neck-turn':
  case 'up-wall-biceps':
   return beside(first[`hand${l}`][0]+sign*.017,a[2])
  case 'up-wall-arc':
  case 'up-wall-chest':
  case 'up-wall-wrist-side':
   return beside(a[0]+sign*.034,a[2])
  case 'up-wall-rotation':
  case 'up-wall-waist':
   return beside(elbow[0]+sign*.046,a[2])
  case 'up-half-book': return beside(b[0]-sign*.034,.334)
  case 'up-corner-pec': {
   const z=Math.abs(elbow[0])+elbow[2]+.054
   for(const s of [-1,1])panel(ctx,[s*.88,0,z-.88],[0,0,z])
   return
  }
  case 'up-wall-towel-circles':
  case 'up-wall-towel-sweep':{
   const z=a[2]+.062
   ahead(z)
   shape([.19,.224,.022],[ctx.a[0],ctx.a[1],z-.02],teal)
   shape([.19,.011,.024],[ctx.a[0],ctx.a[1]-.082,z-.02],0x8dd3bc)
   return
  }
  default:
   if(e.support==='forearm'||e.support==='elbow')ahead(elbow[2]+.05)
   else ahead(a[2]+.034)
 }
}

function doorway(ctx:PropContext) {
 const {e,mirror,first,last,palm,l,shape,boxGeometry}=ctx
 const contact=mix(palm(first,l),palm(last,l))
 const elbow=mix(first[`elbow${l}`],last[`elbow${l}`])
 const forearm=e.support==='forearm'
 const side=e.id==='up-door-low-arm'||e.id==='up-door-lat'
 const center=forearm?mix(contact,elbow):contact
 const width=e.id==='up-door-back'?.219:forearm?.138:.078
 const sign=mirror?-1:1
 const x=e.id==='up-door-back'?0:center[0]+(side?sign*.058:0)
 const z=center[2]+(side?0:forearm?.085:.114)
 const depth=side?.137:.092
 for(const s of e.id==='up-door-both'?[1,-1]:[1]){
  shape([width,2.25,depth],[s*x,1.125,z],0x87a9ac,boxGeometry,undefined,.155)
  for(const end of [-1,1])shape([.008,2.25,depth+.003],[s*x+end*width*.5,1.125,z],0x688d93,boxGeometry,undefined,.33)
 }
}

function chairOrBench(ctx:PropContext) {
 const {e,j,l,r,rest,first,last,palm,furniture,a,teal,shape}=ctx
 if(e.position==='supine'){
  const shin=mix(first[`knee${l}`],first[`ankle${l}`],.62)
  furniture([0,shin[1]-.064,shin[2]],.48,.41)
 }else if(e.position==='seated'){
  const edge=e.id==='up-seated-edge-chest'
  furniture(plus(rest,[0,-.106,edge?-.062:.02]),edge?.512:.44,.4,true)
  if(e.id==='up-bench-side-slide'||e.id==='up-bench-fan'){
   const wide=e.id==='up-bench-side-slide'
   const sign=ctx.mirror?-1:1
   furniture([(wide?.669:.468)*sign,.736,wide?.135:.314],wide?.934:.592,wide?.54:.631)
   shape([.19,.021,.195],[a[0],.746,a[2]],teal)
   shape([.19,.023,.013],[a[0],.746,a[2]+.076],0x8dd3bc)
  }else if(e.id==='up-table-slide'){
   furniture([0,.598,.69],.742,.617)
   shape([.204,.023,.24],plus(a,[0,-.043,0]),teal)
   shape([.204,.025,.013],plus(a,[0,-.043,.093]),0x8dd3bc)
  }else if(e.id==='up-bench-roll'){
   furniture([0,.606,.687],.781,.761)
   const z=mix(j[`elbow${l}`],j[`wrist${l}`],.67)[2]
   foamRoller(ctx,[0,.675,z],RIGHT,.677,.069)
  }
 }else if(e.position==='kneeling'){
  const elbow=first[`elbow${l}`]
  const folded=e.support==='elbow'
  furniture([0,elbow[1]-.043,elbow[2]+(folded?.109:.179)],.736,folded?.355:.504)
 }else{
  const single=e.id==='up-pendulum'||e.id==='up-chair-reach-open'
  const elbow=e.id==='up-chair-prayer'
  const hand=single?r:l
  const p=elbow?mix(first[`elbow${l}`],last[`elbow${l}`]):mix(palm(first,hand),palm(last,hand))
  const x=single||e.unilateral?p[0]:0
  furniture([x,p[1]-(elbow?.467:.452),p[2]+.187],.509,.434,true)
 }
}

function band(ctx:PropContext) {
 const {j,l,r,a,b,e,rod,teal}=ctx
 if(e.id==='up-band-rotation'){
  rod(a,b,.012,teal)
  for(const p of [a,b])rod(p,plus(p,[0,-.09,.043]),.012,teal)
  return
 }
 const left=mix(j[`elbow${l}`],j[`wrist${l}`],.72)
 const right=mix(j[`elbow${r}`],j[`wrist${r}`],.72)
 for(const sign of [-1,1])rod(step(left,FRONT,sign*.044),step(right,FRONT,sign*.044),.012,teal)
 for(const p of [left,right]){
  let prev=step(p,FRONT,.044)
  for(let i=1;i<=5;i++){
   const t=Math.PI*i/5
   const next=plus(p,[Math.sign(p[0])*.045*Math.sin(t),0,.044*Math.cos(t)])
   rod(prev,next,.012,teal)
   prev=next
  }
 }
}

export function drawUpper(ctx:PropContext):boolean{
 const {gear,e,l,a,b,mid,first,last,palm,shape,rod,teal,dark,ballGeometry}=ctx
 if(!e.gear.length)return true
 if(gear('wall'))supportingWall(ctx)
 if(gear('doorway'))doorway(ctx)
 if(gear('chair')||gear('bench'))chairOrBench(ctx)
 if(gear('band'))band(ctx)
 if(e.id==='up-dowel-turn'){
  // Keep the stick centered over the grip. The hand turns a few millimetres
  // about the forearm axis as the two ends of the stick exchange sides.
  const roll=(ctx.j[`hand${l}`][0]-ctx.j[`wrist${l}`][0])*58
  const axis:V=[Math.sin(roll),Math.cos(roll),0]
  rod(step(a,axis,.19),step(a,axis,-.19),.012,0xe2bb85)
  rod(step(a,axis,.19),step(a,axis,.154),.014,teal)
  rod(step(a,axis,-.19),step(a,axis,-.154),.014,dark)
 }else if(gear('dowel')){
  const axis=sub(a,b)
  const p=e.id==='up-dowel-outward'||e.id==='up-dowel-rotation'?step(a,axis,-.393):mid
  const size=e.id==='up-overhead-dowel-arc'?.561:.461
  rod(step(p,axis,size),step(p,axis,-size),.016,0xe2bb85)
  for(const s of [-1,1])rod(step(p,axis,s*size),step(p,axis,s*(size-.033)),.018,dark)
 }
 if(gear('pull-up bar')){
  const p=mix(palm(first,l),palm(last,l))
  rod([-.659,p[1],p[2]],[.659,p[1],p[2]],.018)
  for(const s of [-1,1]){
   rod([s*.214,p[1],p[2]],[s*.423,p[1],p[2]],.022,dark)
   rod([s*.61,p[1],p[2]],[s*.61,p[1]+.31,p[2]],.027)
  }
 }
 if(gear('towel')){
  if(e.id==='up-towel-wheel'){
   const low=plus(mid,[0,-.016,0])
   rod(a,low,.023,teal)
   rod(b,low,.023,teal)
   for(const p of [a,b]){
    const edge=plus(p,[.023*Math.sign(p[0]),-.104,0])
    rod(p,edge,.024,teal)
    rod(edge,step(edge,UP,.015),.025,0x8dd3bc)
   }
  }else if(e.support==='head'){
   const side=e.position==='side-lying'
   const [x,y,z]=mix(first.head,last.head)
   const h=Math.max(.029,y-.097)
   // Set the short prone pad under the forehead, clear of the nose.
   const center=z+(side?-.027:.088)
   const depth=side?.244:.093
   shape([.234,h,depth],[x,h/2,center],teal)
   shape([.238,.006,depth+.003],[x,h*.53,center],0x87cfb9)
  }else if(e.support==='spine'){
   const h=Math.max(.034,first.hip[1]-.104)
   shape([.088,.972,h/2],[0,h/2,-.375],teal,ctx.cylinder,FRONT)
   for(const z of [.038,-.803])shape([.089,.014,h/2+.001],[0,h/2,z],0x88d2b7,ctx.cylinder,FRONT)
  }else if(e.id==='up-towel-triceps'){
   const between=plus(mid,[0,-.025,-.04])
   rod(a,between,.024,teal)
   rod(between,b,.024,teal)
   for(const p of [a,b])rod(p,plus(p,[0,-.132,-.029]),.024,teal)
  }
 }
 if(gear('roller')){
  if(e.support==='spine'){
   const r=(first.hip[1]-.101)*.5
   foamRoller(ctx,[0,r,-.363],FRONT,.997,r)
  }else if(e.support==='upper-back')foamRoller(ctx,[0,.057,-.445],RIGHT,.646,.057)
 }
 if(e.id==='up-palm-roll')shape([.03,.03,.03],mid,0xe2bb85,ballGeometry)
 if(e.id==='up-forearm-ball'){
  const center=plus(b,[0,-.041,-.015])
  shape([.038,.038,.038],center,0xe2bb85,ballGeometry)
 }
 return true
}
