import {memo, useId} from 'react'
import {envelope, project, sample, solve, type Joint} from './pose'
import type {Exercise, Muscle, V} from '../data/types'

const segs:[Joint,Joint,number,number,Muscle[]][]=[
 ['hip','chest',.135,.19,['chest','lats','upper back','lower back','obliques','abs','traps']],
 ['chest','head',.069,.048,['neck']]
]
for(const s of ['L','R'] as const) {
 segs.push(['hip',`thigh${s}`,.105,.096,['glutes','hip flexors','abductors','adductors']],
 [`thigh${s}`,`knee${s}`,.092,.071,['quads','hamstrings','adductors']],
 [`knee${s}`,`ankle${s}`,.062,.039,['calves','shins']],
 [`ankle${s}`,`toe${s}`,.072,.053,['feet']],
 ['chest',`shoulder${s}`,.105,.074,['traps','shoulders']],
 [`shoulder${s}`,`elbow${s}`,.066,.044,['shoulders','biceps','triceps']],
 [`elbow${s}`,`wrist${s}`,.052,.031,['forearms']],
 [`wrist${s}`,`hand${s}`,.039,.028,['hands']])
}
export const Figure=memo(function Figure({e,t=.94,yaw,mirror=false,fixed=false}:{e:Exercise,t?:number,yaw?:number,mirror?:boolean,fixed?:boolean}){
 const uid='m'+useId().replace(/\W/g,'')
 const view=(p:V)=>project(p,yaw??e.angle??27,10)
 const pts=solve(sample(e.poses,t,mirror))
 const box=envelope(fixed?e.poses.flatMap((_,i)=>Object.values(solve(sample(e.poses,i/(e.poses.length-1),mirror))).map(view)):Object.values(pts).map(view),.16)
 const at=(k:Joint)=>{const [x,y,z]=view(pts[k]);return [x,-y,z] as V}
 const [x,y]=box.lo
 const gradient=(id:string,a:string,b:string)=><linearGradient id={uid+id} key={id} x1="0%" x2="95%" y1="0%" y2="100%"><stop stopColor={a}/><stop offset="100%" stopColor={b}/></linearGradient>
 const ordered=segs.map(([a,b,r,s,ms],k)=>{
  const [x0,y0,z0]=at(a),[x1,y1,z1]=at(b)
  const dx=x1-x0,dy=y1-y0
  const d=Math.hypot(dx,dy)
  const target=ms.some(m=>e.primary.includes(m))
  const color=target?'hi':(b.endsWith('R')?'far':'light')
  return {z:(z0+z1)/2,el:<g key={k} transform={`translate(${x0} ${y0}) rotate(${Math.atan2(dy,dx)*180/Math.PI})`}>
   <path d={`M0 ${-r} Q${d*.6} ${-r*1.1} ${d} ${-s} A${s} ${s} 0 1 1 ${d} ${s} Q${d*.46} ${r*.9} 0 ${r} A${r} ${r} 0 0 1 0 ${-r}`} fill={'url(#'+uid+color+')'} stroke="#17272c" strokeOpacity={.27} strokeWidth=".007" />
  </g>}
 })
 const [hx,hy,hz]=at('head'),[nx,ny]=at('nose')
 ordered.push({z:hz+.03,el:<g key="h"><ellipse cx={hx} cy={hy} rx=".106" ry=".128" fill={'url(#'+uid+'light)'} /><circle cx={nx} cy={ny} r=".024" fill="#abc2c4"/></g>})
 return <svg className="figure" viewBox={[x,-box.hi[1],box.size[0],box.size[1]].join(' ')} aria-hidden="true">
   <defs>{gradient('hi','#a3ffd5','#2acb91')}{gradient('light','#f0f7f8','#718b96')}{gradient('far','#a7b9c3','#485863')}</defs>
   {ordered.sort((a,b)=>a.z-b.z).map(x=>x.el)}
 </svg>
})
