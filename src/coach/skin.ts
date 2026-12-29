import {Matrix4,Vector3,Color,BufferGeometry,BufferAttribute,Mesh,MeshStandardMaterial,DoubleSide} from 'three'
import {plus,scale,sub,perp,cross,norm,length,mix,UP,RIGHT,FRONT,sides,resolve,solve,type Joints, type Joint} from './pose'
import type {Exercise,Muscle,Pose,V} from '../data/types'

type Bind=[V,V,V,number?,number?]
function transform([anchor,end,side,width=1,scaleLength]:Bind){
 const direction=sub(end,anchor),y=norm(direction),x=perp(y,side),z=cross(x,y)
 return new Matrix4().makeBasis(new Vector3(...scale(x,width)),new Vector3(...scale(y,scaleLength??length(direction))),new Vector3(...scale(z,width))).setPosition(...anchor)
}
function localAxes(p:Required<Pose>,j:Joints):Matrix4[]{
 const {pelvis,shoulders,spine,neck,gaze}=p
 const chestForward=norm(cross(shoulders,spine),FRONT)
 const headAcross=norm(cross(neck,gaze),shoulders)
 const delta=sub(j.waist,mix(j.hip,j.chest,.26/.55)),width=1.066
 // Bend at the waist while preserving upper-body length.
 const bones:Bind[]=[
   [j.hip,plus(j.hip,norm(sub(spine,scale(pelvis,pelvis[0]*spine[0]+pelvis[1]*spine[1]+pelvis[2]*spine[2])),spine)),pelvis,width,.54],
   [plus(j.hip,delta),plus(j.chest,delta),norm(mix(pelvis,shoulders,.36)),width],
   [plus(j.hip,scale(delta,1.4)),plus(j.chest,scale(p.scapula,.25)),shoulders,1.10,.55],
   [j.chest,j.head,norm(mix(shoulders,headAcross,.48)),1.08],
   [j.head,plus(j.head,norm(cross(gaze,headAcross),neck)),headAcross,1.033,1.015]
 ]
 for(const [i,s] of sides.entries()){
   const arm=p.arm[i],fore=p.elbow[i],thigh=p.thigh[i],shin=p.shin[i],foot=p.foot[i]
   // Bend planes locate the elbows and knees. Blend toward the trunk axis
   // as a joint straightens to avoid a flip at full extension.
   const byElbow=cross(fore,arm)
   const byKnee=cross(thigh,shin)
   const base=norm(plus(scale(shoulders,1-Math.abs(arm[0])*.65),scale(chestForward,-arm[0]*.85)),RIGHT)
   const armSide=norm(plus(byElbow,scale(base,.28)),base)
   const legSide=norm(plus(byKnee,scale(pelvis,.32)),pelvis)
   const toeSide=norm(cross(foot,shin),legSide)
   const handSide=norm(plus(armSide,scale(shoulders,.15)),armSide)
   bones.push([j[`shoulder${s}`],j[`elbow${s}`],armSide,1.16],
     [j[`elbow${s}`],j[`wrist${s}`],armSide,1.094],
     [j[`wrist${s}`],j[`hand${s}`],handSide,1.05],
     [j[`thigh${s}`],j[`knee${s}`],legSide,1.013],
     [j[`knee${s}`],j[`ankle${s}`],norm(plus(legSide,scale(toeSide,.5)),legSide),1.04],
     [j[`ankle${s}`],j[`toe${s}`],toeSide,1.095,.177])
 }
 return bones.map(transform)
}
function neutral(rest:V[]) {
 const [hip,chest,head,shoulder,elbow,wrist,hand,thigh,knee,ankle]=rest
 const base:Bind=[hip,chest,RIGHT]
 const bones:Bind[]=[base,base,base,[chest,head,RIGHT],[head,plus(head,UP),RIGHT]]
 for(const sign of [1,-1]){
   const f=(a:V):V=>[sign*a[0],a[1],a[2]]
   const armSide=norm(cross(sub(f(wrist),f(elbow)),sub(f(elbow),f(shoulder))))
   const legSide=norm(cross(sub(f(knee),f(thigh)),sub(f(ankle),f(knee))))
   bones.push([f(shoulder),f(elbow),armSide],[f(elbow),f(wrist),armSide],[f(wrist),f(hand),armSide],
    [f(thigh),f(knee),legSide],[f(knee),f(ankle),legSide],[f(ankle),plus(f(ankle),FRONT),RIGHT,1,.177])
 }
 return bones.map(b=>transform(b).invert())
}

// The mesh is a clothed figure. Regions are derived from neutral bone-local
// coordinates so highlights deform with the athlete through the whole clip.
function region(bone:number,x:number,y:number,z:number,part:number):Muscle|undefined{
 const a=Math.abs(x)
 if(part===2)return
 if(part===1)return y<.627?'neck':undefined
 if(part===3)return 'hands'
 switch(bone>10?bone-6:bone){
  case 5: return y>.46?'shoulders':z>.017?'biceps':'triceps'
  case 6: return 'forearms'
  case 7: return 'hands'
  case 8: {
    const center=.112+(.045-y)*.114
    if(z<-.013&&y>-.085)return 'glutes'
    if(a<center-.042&&y>-.28)return 'adductors'
    if(a>center+.045&&y>-.16)return 'abductors'
    if(y>-.065&&z>.025)return 'hip flexors'
    return z<.022?'hamstrings':'quads'
  }
  case 9:return z<.013?'calves':'shins'
  case 10:return 'feet'
  case 3:return 'neck'
  case 4:return
 }
 if(y>.555&&a<.063)return 'neck'
 if(y>.436&&a>.129)return 'shoulders'
 if(y>.485&&z<.053)return 'traps'
 if(y<.109){
   if(a>.136)return 'abductors'
   if(z<.009)return 'glutes'
   return a>.064?'hip flexors':'abs'
 }
 if(z<.014){
   if(a>.074&&y>.258)return 'lats'
   if(y>.387)return 'upper back'
   return 'lower back'
 }
 if(y>.348)return 'chest'
 if(a>.079)return 'obliques'
 return 'abs'
}
function shade(bone:number,x:number,y:number,z:number,part:number,e:Exercise){
 const m=region(bone,x,y,z,part)
 const active=m&&e.primary.includes(m)
 if(active)return 0x4bfab1
 if(m&&e.secondary.includes(m))return 0x379f8b
 if(part===1&&y>.753+z*.37 && z<.114)return 0x33404a
 if(part===1||part===3)return 0xb9c6cc
 if(part===2)return 0x53616b
 const i=bone>10?bone-6:bone
 if(i===10)return y<-.808?0x566570:0xc2d0d5
 if(i===9&&y<-.662&&y>-.687)return 0x95afb0
 if(i===5||i===6)return y>.422&&i===5?0x8497a4:0xaebcc3
 if(i===8||i===9||i===0||y<.149)return (y>.102&&y<.132)?0x384955:0x536270
 return 0x96a6b0
}
export function createCoach(buf:ArrayBuffer,e:Exercise) {
 const dv=new DataView(buf), n=dv.getUint32(0,true),faces=dv.getUint32(4,true)
 if(n>65000||n<1000||buf.byteLength!==128+n*16+faces*6) throw Error('Invalid coach file')
 const rest=Array.from({length:10},(_,i)=>Array.from(new Float32Array(buf,8+i*12,3)) as V)
 const bind=neutral(rest),raw=new Uint8Array(buf,128,n*16)
 const pos=new Float32Array(n*3),out=pos.slice(),colors=pos.slice(),color=new Color()
 for(let i=0;i<n;i++){
   const k=i*16,l=i*3
   const x=pos[l]=dv.getInt16(128+k,true)/10000
   const y=pos[l+1]=dv.getInt16(130+k,true)/10000
   const z=pos[l+2]=dv.getInt16(132+k,true)/10000
   color.setHex(shade(raw[k+6],x,y,z,raw[k+14],e)).toArray(colors,l)
 }
 const geometry=new BufferGeometry()
 const attribute=new BufferAttribute(out,3)
 geometry.setAttribute('position',attribute)
 geometry.setAttribute('color',new BufferAttribute(colors,3))
 geometry.setIndex(new BufferAttribute(new Uint16Array(buf,128+n*16,faces*3),1))
 const mesh=new Mesh(geometry,new MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:.1,side:DoubleSide}))
 mesh.frustumCulled=false
 function pose(p:Pose){
   const f=resolve(p), joints=solve(f)
   const ms=localAxes(f,joints).map((mat,i)=>mat.multiply(bind[i]).elements)
   for(let i=0;i<n;i++){
    const k=i*16+6,l=i*3,x=pos[l],y=pos[l+1],z=pos[l+2]
    let px=0,py=0,pz=0
    for(let b=0;b<4;b++){
     const w=raw[k+b+4]/255
     if(!w)break
     const m=ms[raw[k+b]]
     px+=w*(x*m[0]+y*m[4]+z*m[8]+m[12])
     py+=w*(x*m[1]+y*m[5]+z*m[9]+m[13])
     pz+=w*(x*m[2]+y*m[6]+z*m[10]+m[14])
    }
    out[l]=px;out[l+1]=py;out[l+2]=pz
   }
   attribute.needsUpdate=true
   geometry.computeVertexNormals()
   return joints
 }
 return {mesh,pose}
}
