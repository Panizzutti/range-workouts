/** Offline reference renderer for artist QA. Uses the same 3D mesh, poses,
 * equipment models and colors as the WebGL scene. No browser required. */
import * as T from 'three'
import {readFileSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import sharp from 'sharp'
import {createCoach} from '../src/coach/skin'
import {propsFor} from '../src/coach/props'
import {solve,sample,project,norm,envelope,dot,clamp} from '../src/coach/pose'
import type {Exercise,V} from '../src/data/types'
const dat=readFileSync('public/coach.mesh')
const buf=dat.buffer.slice(dat.byteOffset,dat.byteOffset+dat.byteLength) as ArrayBuffer
const opts=process.argv.slice(2)
const ids=opts.filter(x=>x.startsWith('lo-')||x.startsWith('gym-')||x.startsWith('up-'))
const moduleNames=opts.filter(x=>!ids.includes(x))
const library:Exercise[]=[]
for(const name of moduleNames.length?moduleNames:['demo','upper','lower','gym']){
 try {
  if(!/^[a-z-]+$/.test(name))throw Error('invalid module')
  const mod=await import(pathToFileURL(resolve('src/data/'+name+'.ts')).href)
  for(const a of Object.values(mod))if(Array.isArray(a)&&a[0]?.poses)library.push(...a)
 }catch(err){if(moduleNames.length)throw err}
}
const target=ids.length?ids.map(id=>library.find(e=>e.id===id)).filter(Boolean) as Exercise[]:library
const W=Number(process.env.WIDTH??300),H=Math.round(1.12*W)
const cols=Number(process.env.COLS??4)
const targetDir='.cache/studio/'+(process.env.GROUP??'review')
mkdirSync(targetDir,{recursive:true})
const tilt=Number(process.env.TILT??8), mirror=!!process.env.MIRROR
const light=norm([.48,.78,.70])
function draw(scene:T.Scene,e:Exercise,yaw:number) {
 const zbuf=new Float32Array(W*H).fill(-10000),pixels=Buffer.alloc(W*H*3)
 const {size,center}=envelope(Object.values(solve(sample(e.poses,+ (process.env.POSE??1),mirror))).map(p=>project(p,yaw,tilt)),.153)
 const k=Math.min(W/size[0],H/size[1])
 for(let i=0;i<zbuf.length;i++){pixels[3*i]=24;pixels[3*i+1]=35;pixels[3*i+2]=39}
 scene.updateMatrixWorld(true)
 scene.traverse(obj=>{
   if(!(obj instanceof T.Mesh)||!obj.visible)return
   const g=obj.geometry as T.BufferGeometry
   const pos=g.getAttribute('position'),no=g.getAttribute('normal'),cc=g.getAttribute('color')
   const normalMatrix=new T.Matrix3().getNormalMatrix(obj.matrixWorld)
   const fallback=obj.material.color.toArray()
   const vs=Array.from({length:pos.count},(_,i)=>{
      const [x,y,z]=project(new T.Vector3().fromBufferAttribute(pos,i).applyMatrix4(obj.matrixWorld).toArray(),yaw,tilt)
      const normal=project(new T.Vector3().fromBufferAttribute(no,i).applyMatrix3(normalMatrix).normalize().toArray(),yaw,tilt)
      const brightness=.42+.65*Math.max(0,dot(normal,light))+.26*(1-Math.abs(normal[2]))**4
      const color=cc?[cc.getX(i),cc.getY(i),cc.getZ(i)]:fallback
      return [(x-center[0])*k+W/2,(center[1]-y)*k+H/2,z,...color.map((f:number)=>Math.min(255,255*Math.pow(f*brightness,.4545)))]
   })
   const idx=g.index?.array||vs.map((v,i)=>i)
   for(let i=0;i<idx.length;i+=3) {
     const a=vs[idx[i]],b=vs[idx[i+1]],c=vs[idx[i+2]]
     const minX=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),maxX=Math.min(W-1,Math.ceil(Math.max(a[0],b[0],c[0])))
     const minY=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),maxY=Math.min(H-1,Math.ceil(Math.max(a[1],b[1],c[1])))
     const bx=b[0]-a[0],by=b[1]-a[1],cx=c[0]-a[0],cy=c[1]-a[1],area=bx*cy-cx*by
     if(!area)continue
     for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
       const px=x-a[0],py=y-a[1],u=(px*cy-py*cx)/area,v=(py*bx-px*by)/area
       if(u<0||v<0||u+v>1)continue
       const w=1-u-v,z=w*a[2]+u*b[2]+v*c[2],p=y*W+x
       if(z<zbuf[p])continue
       const op=obj.material.opacity
       if(op>.95)zbuf[p]=z
       for(let ch=0;ch<3;ch++)pixels[3*p+ch]=Math.round((1-op)*pixels[3*p+ch]+op*(w*a[ch+3]+u*b[ch+3]+v*c[ch+3]))
     }
   }
 })
 return pixels
}
const groupSize=Number(process.env.ROWS??4)*cols
for(let base=0;base<target.length;base+=groupSize){
 const sub=target.slice(base,base+groupSize), rows=Math.ceil(sub.length/cols)
 const files:sharp.OverlayOptions[]=[]
 for(const [i,e] of sub.entries()){
   const scene=new T.Scene(), coach=createCoach(buf,e)
   scene.add(coach.mesh)
   const j=coach.pose(sample(e.poses,Number(process.env.POSE??1),mirror),mirror)
   propsFor(scene,e,mirror)(j)
   const pix=draw(scene,e,Number(process.env.ANGLE??e.angle??27))
   const top=Math.floor(i/cols)*(H+28),left=i%cols*W
   files.push({input:pix,raw:{width:W,height:H,channels:3},left,top})
   files.push({input:Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="28"><text fill="#88ecc3" x="10" y="18" font-family="DejaVu Sans" font-size="12">'+e.id+'</text></svg>'),left,top:top+H})
   scene.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();o.material.dispose()}})
 }
 const name=targetDir+'/render-'+String(1+base/groupSize).padStart(2,'0')+'.png'
 await sharp({create:{width:W*cols,height:(H+28)*rows,channels:3,background:'#0f171b'}}).composite(files).png().toFile(name)
 console.log(name)
}
