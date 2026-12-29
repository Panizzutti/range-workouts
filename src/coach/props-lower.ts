import {Matrix4, Vector3} from 'three'
import type {V} from '../data/types'
import {FRONT, RIGHT, UP, cross, length, mix, norm, plus, scale, step, sub} from './pose'
import type {PropContext} from './props'

const trim=0x638d95
const webbing=0x5dc4b0
const enamel=0x607786
const bracket=0x425968
const grip=0x293d49

// Static supports are placed from the end poses, then left fixed while the body moves.
const sideBrace = new Set(['lo-step-calf','lo-step-soleus','lo-step-hip-dip','lo-arch-ball','lo-standing-strap-quad'])
function wall(c:PropContext) {
  const {e,shape,boxGeometry,palm,l,r,first,last}=c
  const brace=sideBrace.has(e.id)
  const side=brace||e.id==='lo-wall-ballet-brush'||e.id==='lo-wall-abductor'
  const hand=brace||e.id==='lo-wall-quad'||e.id==='lo-wall-ballet-brush'?r:l
  const p=mix(palm(first,hand),palm(last,hand))
  const height=e.position==='supine'?1.31:1.97
  const width=e.id==='lo-wall-straddle'?1.54:side?.92:1.13
  const sign=hand==='L'?1:-1
  let plane=side?p[0]+sign*.049:p[2]+.056
  if(!brace&&e.support==='hip') plane=e.id==='lo-glute-wall-ball'?-.191:last.hip[2]-.126
  if(!brace&&e.support==='toes') plane=first[`toe${l}`][2]+.059
  if(!brace&&e.support==='heel') plane=first[`ankle${l}`][2]+.089
  if(e.id==='lo-wall-four') plane=first[`ankle${r}`][2]+.082
  function panel(x:number,y:number,w:number,h:number,opacity:number){
    const center:V=side?[plane,y,.126+x]:[x,y,plane]
    shape(side?[.018,h,w]:[w,h,.018],center,0x88b6b9,boxGeometry,undefined,opacity)
  }
  panel(0,height/2,width,height,.11)
  for(const s of [-1,1]) panel(s*width*.5,height*.5,.009,height,.21)
  panel(0,height-.005,width,.01,.31)
  panel(0,.026,width,.052,.25)
}

// The backrest faces away for a foot support and toward the hands for a standing brace.
function chair(c:PropContext) {
  const {e,first,last,l,r,rest,shape,rod,palm,dark,rubber}=c
  const sign=l==='L'?1:-1
  const seated=e.position==='seated'
  const supported=e.support==='chair-back'
  const edge=['lo-chair-hip-flexor','lo-chair-quad','lo-chair-stride'].includes(e.id)
  const front=e.id==='lo-high-lunge'?r:l
  const shoe=first[`ankle${front}`]
  let x=rest[0], y=rest[1]-.091, z=rest[2]+.039, width=.464, depth=.396
  let back=seated?-1:1, rail=y+.383
  if(seated) {
    if(edge) {x-=sign*.179; y-=.017}
    if(e.support==='hip') y-=.004
    if(e.support==='thigh') z+=.032
    if(e.id==='lo-chair-towel-thigh') z-=.023
  }else if(e.support==='calf'){
    x=rest[0]
    z=shoe[2]-.064
    y=shoe[1]-.061
    width=.594
    depth=.385
    rail=y+.383
  }else if(supported){
    const a=mix(palm(first,l),palm(first,r)), b=mix(palm(last,l),palm(last,r))
    const pt=mix(a,b)
    width=.502
    x=pt[0]
    z=pt[2]+depth*.5+.011
    rail=pt[1]+.027
    y=Math.min(.491,rail-.375)
    back=-1
  }else{
    y=shoe[1]-.085
    x=shoe[0]
    z=shoe[2]+.089
    if(e.support==='knee'){
      const knee=first[`knee${l}`]
      width=Math.abs(knee[0]-shoe[0])+.212
      depth=.468
      x=(knee[0]+shoe[0])*.5
      z=(knee[2]+shoe[2])*.5+.047
      y=shoe[1]-.057
    }else if(e.id==='lo-chair-abduction'){
      x+=sign*.083
      z+=.009
    }else if(e.id==='lo-high-lunge') z+=.054
    rail=y+.381
  }
  const halfWidth=width*.5, halfDepth=depth*.5
  const backZ=z+back*(halfDepth-.021)
  shape([width,.046,depth],[x,y-.023,z],dark)
  shape([width-.009,.012,depth-.009],[x,y-.05,z],trim)
  for(const s of [-1,1]) {
    const xx=x+s*(halfWidth-.027)
    for(const t of [-1,1]){
      const zz=z+t*(halfDepth-.021)
      const top=t===back?rail-.018:y-.05
      rod([xx,.014,zz],[xx,top,zz],.0155,enamel)
      rod([xx,0,zz],[xx,.031,zz],.019,rubber)
    }
  }
  shape([width-.022,.106,.039],[x,rail-.078,backZ],bracket)
  rod([x-halfWidth,rail-.011,backZ],[x+halfWidth,rail-.011,backZ],.023,grip)
}

function platform(c:PropContext) {
  const {e,rod,shape,first,l,r,dark,rubber}=c
  const sign=l==='L'?1:-1
  const support=e.id==='lo-step-adductor'?r:l
  const shoe=first[`ankle${support}`]
  const toe=first[`toe${support}`]
  const stand=mix(shoe,toe,.5)
  let x=stand[0], y=shoe[1]-.085, z=stand[2], width=.46,depth=.385
  if(c.gear('bench')&&e.support==='supine'){
    const [hx,hy,hz]=first.hip
    width=.574
    depth=1.124
    y=hy-.113
    z=hz+.079-depth*.5
    shape([width,.066,depth],[hx,y-.033,z],grip)
    shape([width-.012,.014,depth-.012],[hx,y-.071,z],trim)
    for(const s of [-1,1]){
      const zz=z+s*(depth*.5-.098)
      shape([.094,y-.071,.062],[hx,(y-.071)*.5,zz],enamel)
      rod([hx-width*.45,.023,zz],[hx+width*.45,.023,zz],.024,dark)
    }
    return
  }
  if(c.gear('bench')){
    y=c.standing?shoe[1]-.044:Math.min(shoe[1],toe[1])-.034
    width=.74
    depth=.346
    z-=.042
    shape([width,.07,depth],[x,y-.035,z],grip)
    shape([width-.016,.014,depth-.014],[x,y-.071,z],trim)
    for(const s of [-1,1]){
      const xx=x+s*(width*.5-.077)
      shape([.045,y-.069,.054],[xx,(y-.069)*.5,z],enamel)
      rod([xx,.023,z-depth*.48],[xx,.023,z+depth*.48],.024,dark)
    }
    return
  }
  if(e.support==='toes'){
    x=0
    z=toe[2]-.065+depth*.5
    width=.526
  }else if(e.id==='lo-step-hip-dip'){
    x+=.128*sign
    width=.408
  }
  shape([width-.028,y-.028,depth-.028],[x,(y-.028)*.5,z],dark)
  shape([width,.027,depth],[x,y-.013,z],rubber)
  shape([width-.006,.008,depth-.006],[x,y-.031,z],trim)
  for(const s of [-1,1]) shape([width-.083,.004,.014],[x,y,z+s*(depth*.5-.037)],enamel)
}

function blocks(c:PropContext){
  const {first,last,palm,shape,teal}=c
  for(const s of ['L','R'] as const){
    const [x,y,z]=mix(palm(first,s),palm(last,s))
    const h=y-.032
    shape([.136,h,.215],[x,h*.5,z],0x367b70)
    shape([.137,.023,.216],[x,h-.012,z],teal)
    shape([.137,.009,.216],[x,.028,z],webbing)
  }
}

// Orient a flat fabric strip along its path, with width transverse to the path.
const basis=new Matrix4()
const vx=new Vector3(), vy=new Vector3(), vz=new Vector3()
function strip(c:PropContext,p:V,q:V,width:number,across:V,color:number,thickness=.009){
  const axis=sub(q,p), y=norm(axis),z=norm(cross(across,y),FRONT),x=norm(cross(y,z),RIGHT)
  const mesh=c.shape([width,length(axis)+.003,thickness],mix(p,q),color)
  basis.makeBasis(vx.set(...x),vy.set(...y),vz.set(...z))
  mesh.quaternion.setFromRotationMatrix(basis)
}
function miniBand(c:PropContext){
  const {j}=c
  const p=mix(j.thighL,j.kneeL,.765), q=mix(j.thighR,j.kneeR,.765)
  const axis=norm(sub(p,q))
  const thigh=norm(sub(mix(j.kneeL,j.kneeR),mix(j.thighL,j.thighR)))
  const n=norm(cross(thigh,axis),FRONT)
  const across=norm(cross(n,axis),UP)
  const radius=.079
  for(const s of [-1,1]){
    strip(c,step(p,n,radius*s),step(q,n,radius*s),.052,across,webbing)
    const center=s===1?p:q
    let prev=step(center,n,radius)
    for(let i=1;i<=5;i++){
      const a=i*Math.PI/5
      const next=plus(center,plus(scale(axis,Math.sin(a)*s*radius),scale(n,Math.cos(a)*radius)))
      strip(c,prev,next,.052,across,webbing)
      prev=next
    }
  }
}

function strap(c:PropContext) {
  const {e,j,l,a,b,gear}=c
  const thigh=e.support==='thigh'
  const ankle=j[`ankle${l}`], toe=j[`toe${l}`], knee=j[`knee${l}`]
  const foot=norm(sub(toe,ankle)), leg=norm(sub(ankle,knee))
  const sole=norm(cross(foot,cross(leg,foot)),leg)
  const left=l==='L'?1:-1
  const towel=gear('towel')
  const width=towel?.057:.028
  const color=towel?0x96c8c0:webbing
  const quad=e.id.includes('quad')
  const rightOnly=e.id==='lo-strap-outer'||e.id==='lo-pretzel-quad'
  const leftOnly=!rightOnly&&(quad||e.id==='lo-strap-adductor')
  const gripA=rightOnly?b:a, gripB=leftOnly?a:b
  const center=thigh?mix(j[`thigh${l}`],knee,.729):quad?mix(ankle,toe,.143):mix(ankle,toe,.753)
  const normal=thigh?scale(UP,-1):quad?norm(sub(center,gripA)):sole
  const widthDir=thigh?norm(sub(knee,j[`thigh${l}`])):quad?leg:foot
  const sideDir=norm(cross(widthDir,normal),RIGHT)
  if(sideDir[0]*left<0) for(const i of [0,1,2])sideDir[i]*=-1
  const radius=thigh?.088:quad?.058:.053
  const underside=step(center,normal,radius)
  const start=step(underside,sideDir,radius*.67), end=step(underside,sideDir,-radius*.67)
  const aroundA=step(center,sideDir,radius), aroundB=step(center,sideDir,-radius)
  strip(c,gripA,aroundA,width,widthDir,color)
  strip(c,gripB,aroundB,width,widthDir,color)
  strip(c,aroundA,start,width,widthDir,color)
  strip(c,start,end,width,widthDir,color)
  strip(c,end,aroundB,width,widthDir,color)
}

function massageBall(c:PropContext) {
  const {shape,ballGeometry,e,j,l,rest,first}=c
  const sign=l==='L'?1:-1
  let center:V,size=.037
  if(e.support==='foot'){
    const sole=mix(j[`ankle${l}`],j[`toe${l}`],.54)
    const start=mix(first[`ankle${l}`],first[`toe${l}`],.54)
    size=e.position==='seated'?.034:.038
    center=[sole[0],size,sole[2]+.057-.535*(sole[2]-start[2])]
  }else if(c.gear('wall')){
    center=[.109*sign,rest[1]+(j.hip[1]-rest[1])*.5+.031,-.142]
    size=.043
  }else if(e.support==='thigh'){
    center=[.109*sign,first.hip[1]-.069,.212]
  }else{
    center=[.134*sign,first.hip[1]-.068,.008]
  }
  shape([size,size,size],center,webbing,ballGeometry)
}

function roller(c:PropContext){
  const {e,j,first,last,l,shape,cylinder}=c
  const sign=l==='L'?1:-1
  const adductor=e.id==='lo-roller-adductor'
  const glutes=e.id==='lo-roller-glutes'
  const axis=adductor?FRONT:RIGHT
  const width=glutes?.48:adductor?.345:.246
  const radius=e.support==='calf'?.066:glutes?.072:.068
  const section=(j:PropContext['j'])=>glutes?j.hip:
    e.support==='calf'?mix(j[`knee${l}`],j[`ankle${l}`],.472):
      mix(j[`thigh${l}`],j[`knee${l}`],adductor?.72:.592)
  const p=mix(mix(section(first),section(last)),section(j),.5)
  const center:V=[p[0]+(glutes||adductor?0:.044*sign),radius,p[2]]
  shape([radius,width,radius],center,0x315e61,cylinder,axis)
  for(const s of [-1,1]){
    const cap=step(center,axis,s*(width*.5+.001))
    shape([radius*.82,.004,radius*.82],cap,grip,cylinder,axis)
    shape([radius*.49,.005,radius*.49],step(cap,axis,.001*s),trim,cylinder,axis)
    shape([radius+.001,.011,radius+.001],step(center,axis,s*(width*.5-.023)),webbing,cylinder,axis)
  }
}

function dowel(c:PropContext){
  const {a,b,e,rod,palm,first,last,l}=c
  let start:V,end:V
  if(e.support==='palm'){
    const [x,,z]=mix(palm(first,l),palm(last,l))
    start=[x,.012,z]
    end=[x,1.48,z]
  }else{
    start=step(a,sub(a,b),.206)
    end=step(b,sub(b,a),.206)
  }
  rod(start,end,.016,0xe3bd8e)
  rod(start,step(start,sub(end,start),.032),.017,grip)
  rod(end,step(end,sub(start,end),.032),.017,grip)
}

const customGear=new Set(['chair','wall','bench','step','block','strap','band','towel','ball','roller','dowel'])
export function drawLower(ctx:PropContext):boolean{
  const {gear,e}=ctx
  if(!e.gear.length)return true
  if(e.gear.some(item=>!customGear.has(item)))return false
  if(gear('wall'))wall(ctx)
  if(gear('chair'))chair(ctx)
  if(gear('bench')||gear('step'))platform(ctx)
  if(gear('block'))blocks(ctx)
  if(gear('band'))miniBand(ctx)
  if(gear('strap')||gear('towel'))strap(ctx)
  if(gear('dowel'))dowel(ctx)
  if(gear('ball'))massageBall(ctx)
  if(gear('roller'))roller(ctx)
  return true
}
