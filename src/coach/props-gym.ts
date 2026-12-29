import type { V } from '../data/types'
import { FRONT, RIGHT, UP, cross, length, mix, norm, perp, plus, scale, step, sub } from './pose'
import type { PropContext } from './props'

const directions = [-1,1] as const
const raised = (p:V,y:number):V=>[p[0],p[1]+y,p[2]]
const floor = (p:V,y=0):V=>[p[0],y,p[2]]
const at = (p:V,x=0,y=0,z=0):V=>[p[0]+x,p[1]+y,p[2]+z]
const steel=0x718997, face=0x425862, stripe=0x67cbb3, cord=0xb3c7c9

/**
 * Gym fittings are specified in the same world coordinates as the coach.
 * Fixed surfaces come from the reference frames. Handles, pads and footplates
 * follow the solved joints. Draw only with the scene's reusable mesh pool.
 */
class Gym {
  readonly id:string
  readonly sign:number
  constructor(readonly c:PropContext) {
    this.id=c.e.id.slice(4)
    this.sign=c.mirror?-1:1
  }
  draw(){
    const {gear,e}=this.c
    if(!e.gear.length)return
    if(gear('wall'))this.wall()
    if(gear('step')||gear('box'))this.platform()
    if(gear('chair'))this.chair()
    if(gear('bench'))this.bench()
    if(gear('pull-up bar')||gear('rings'))this.hanging()
    if(gear('plates'))this.plates()
    if(gear('dumbbells'))this.dumbbells()
    if(gear('kettlebell'))this.kettlebell()
    if(gear('barbell')||gear('trap bar')||gear('EZ bar'))this.barbell()
    if(gear('stability ball')||gear('ball')||gear('medicine ball')||gear('towel'))this.soft()
    if(gear('cable'))this.cable()
    if(gear('band'))this.band()
    if(gear('machine')){
      if(this.id==='ski-ergometer'||this.id==='elliptical-trainer')this.aerobic()
      else this.machine()
    }
    if(gear('dowel')){
      const {a,l,j,rod}=this.c
      const axis=norm(cross(sub(j[`hand${l}`],j[`wrist${l}`]),RIGHT))
      rod(step(a,axis,-.088),step(a,axis,.283),.015,0xc79969)
    }
    if(gear('bike')||gear('rower')||gear('sled')||gear('treadmill')||gear('rope'))this.cardio()
  }
  disk(p:V,axis:V,r:number,thickness:number,color:number) {
    const {shape,cylinder}=this.c
    shape([r,thickness,r],p,color,cylinder,axis)
  }
  ball(p:V,r:number,color:number) {
    const {shape,ballGeometry}=this.c
    shape([r,r,r],p,color,ballGeometry)
  }
  /** A horizontal grip centred at p, with a metal axle and rubber sleeve. */
  grip(p:V,axis:V=RIGHT,length=.162){
    const {rod,rubber}=this.c
    rod(step(p,axis,-length*.5),step(p,axis,length*.5),.022,rubber)
    for(const k of directions)this.disk(step(p,axis,k*(length*.5-.006)),axis,.023,.009,stripe)
  }
  stand(p:V,w=.43){
    const {shape,rod,dark,rubber}=this.c
    const base=floor(p,.029)
    rod(base,p,.033,steel)
    shape([w,.046,.054],base,dark)
    for(const k of directions)shape([.069,.058,.068],at(base,k*w*.464),rubber)
  }
  /** Pad length follows the spine, including on an incline or a prone bench. */
  inclined(hip:V,chest:V,start:number,end:number,width=.35,prone=false,posts=true){
    const {shape,dark,teal}=this.c
    const spine=norm(sub(chest,hip))
    const out=scale(norm(cross(RIGHT,spine)),prone?-1:1)
    const p=(u:number,d=.139)=>step(step(hip,spine,u),out,-d)
    const len=end-start
    shape([width,len,.07],p((start+end)*.5),dark,undefined,spine)
    shape([width+.002,.017,.071],p(end-.055),teal,undefined,spine)
    shape([.069,len*.94,.048],p((start+end)*.5,.19),steel,undefined,spine)
    if(posts){
      this.stand(p(start+len*.145,.198))
      this.stand(p(end-len*.21,.198))
    }
  }
  /** A flat pad with two feet. The long direction may be across or along Z. */
  seat(p:V,w:number,d:number,posts=true) {
    const {shape,teal,dark}=this.c
    const center=raised(p,-.033)
    shape([w,.066,d],center,dark)
    const across=w>d
    shape([across?w*.94:w+.001,.009,across?d+.001:d*.94],raised(center,-.015),teal)
    if(!posts)return
    if(Math.max(w,d)<.56)this.stand(raised(center,-.024),Math.max(.4,w))
    else for(const s of directions){
      const base=at(center,across?s*w*.33:0,-.013,across?0:d*.33*s)
      if(!across)this.stand(base)
      else {
        this.c.rod(base,floor(base,.027),.033,steel)
        shape([.079,.054,d+.072],floor(base,.027),this.c.rubber)
      }
    }
  }
  wall(){
    const {e,first,last,palm,l,r,shape,rod,boxGeometry}=this.c
    const side=this.sign
    let x=0,z=0,lateral=false
    const [a,b]=[palm(first,l),palm(last,l)]
    if(e.support==='back')z=first.chest[2]-.122
    else if(e.support==='hip')z=last.hip[2]-.116
    else if(e.support==='elbow'||e.support==='knee'){
      const joint=e.support==='elbow'?last[`elbow${l}`]:last[`knee${l}`]
      x=joint[0]+side*(e.support==='elbow'?.063:.08)
      z=joint[2];lateral=true
    } else if(this.id==='step-hip-hike'||this.id==='supported-step-up'||this.id==='wall-supported-split-squat'){
      const support=this.id==='step-hip-hike'?l:r
      const pt=first[`hand${support}`]
      x=pt[0]+(support==='L'?.009:-.009)
      z=pt[2];lateral=true
    } else z=(a[2]+b[2])*.5+.032
    const w=1.12,h=1.98
    shape(lateral?[.023,h,w]:[w,h,.023],[x,h*.5,z],0x769392,boxGeometry,undefined,.145)
    for(const k of directions){
      const p:V=[x+(lateral?0:k*w*.5),0,z+(lateral?k*w*.5:0)]
      rod(p,raised(p,h),.005,0x597875)
    }
    shape(lateral?[.033,.051,w]:[w,.051,.033],[x,.026,z],steel)
  }
  platform(){
    const {e,shape,first,last,l,r,dark,teal,rubber}=this.c
    const side=this.sign
    const id=this.id
    const from=id==='alternating-step-taps'?last:first
    const ankle=from[`ankle${l}`]
    let x=0,z=ankle[2]+.081,h=ankle[1]-.09,w=.667,d=.364
    if(id==='box-squat') {
      z=last.hip[2]-.107;h=last.hip[1]-.106;w=.532;d=.48
    } else if(e.support==='toes'){
      const toe=from[`toe${r}`]
      h=id==='rear-foot-elevated-split-squat'?.175:toe[1]-.042;z=toe[2];d=.327
    } else if(/lateral|hike/.test(id)){
      x=.265*side;w=.48
    } else if(id==='knee-supported-shoulder-rotation'){x=ankle[0];w=.275;d=.347}
    else if(id==='front-foot-elevated-split-squat')x=.095*side
    h=Math.max(.035,h)
    shape([w-.035,h-.031,d-.03],[x,(h-.031)*.5,z],dark)
    shape([w,.033,d],[x,h-.016,z],rubber)
    shape([w-.012,.011,d-.015],[x,h-.036,z],teal)
    for(const k of directions)shape([.021,.003,d*.93],[x+w*.439*k,h,z],face)
  }
  chair(){
    const {shape,first,rod,dark}=this.c
    const p=at(first.hip,0,-.104,-.055)
    this.seat(p,.465,.434,false)
    for(const s of directions)for(const d of directions){
      const pos=at(p,s*.201,0,d*.184)
      rod(floor(pos),raised(pos,d<0?.423:-.021),.019,steel)
    }
    shape([.455,.182,.047],at(p,0,.355,-.182),dark)
  }
  bench(){
    const {e,first,last,r,palm}=this.c
    const {hip,chest}=first
    switch(e.support){
      case 'hands': {
        const p=palm(last,r)
        this.seat([0,p[1]-.029,p[2]],1.061,.355);return
      }
      case 'upper-back':
        this.seat(at(chest,0,-.108,-.106),1.04,.36);return
      case 'knee': {
        const k=first[`knee${r}`],p=palm(first,r)
        this.seat([.5*(k[0]+p[0]),k[1]-.062,.18],.324,1.279);return
      }
      case 'chest':
        this.inclined(hip,chest,-.078,.612,.322,true);return
    }
    const supine=e.position==='supine'||e.support==='supine'
    const backed=this.id==='incline-dumbbell-curl'||this.id.includes('shoulder-press')
    if(supine&&Math.abs(chest[1]-hip[1])<.034){
      this.inclined(hip,chest,-.227,.889)
    }else if(supine||backed){
      this.seat(at(hip,0,-.104,.126),.373,.395)
      this.inclined(hip,chest,supine?.013:.047,supine?.864:.695,.329,false,false)
      const upper=step(mix(hip,chest,.88),cross(RIGHT,sub(chest,hip)),-.188)
      const foot=at(hip,0,-hip[1]+.027,-.316)
      this.c.rod(upper,foot,.031,steel)
      this.c.shape([.438,.054,.072],foot,this.c.dark)
    }else this.seat(at(hip,0,-.105,-.077),.342,.774)
    if(e.support==='elbow')this.preacher()
  }
  preacher(){
    const {j,shape,dark}=this.c
    const center=mix(j.elbowL,j.elbowR)
    const p=at(center,0,.049,.016)
    shape([.59,.252,.073],p,dark,undefined,[0,.86,-.52])
    this.stand(at(p,0,-.054,.049),.53)
  }
  hanging(){
    const {first,l,r,palm,gear,rod,rubber}=this.c
    const a=palm(first,l),b=palm(first,r),mid=mix(a,b)
    if(gear('rings')){
      for(const grip of [a,b]){
        const count=16,radius=.088
        const ring=(i:number)=>at(grip,0,radius*(1-Math.cos(2*Math.PI*i/count)),radius*Math.sin(2*Math.PI*i/count))
        for(let i=0;i<count;i++)rod(ring(i),ring(i+1),.015,0xc79969)
        const top=ring(count*.5)
        rod(top,raised(top,1.16),.012,steel)
        this.disk(raised(top,.068),UP,.018,.062,rubber)
      }
      return
    }
    if(this.id==='neutral-grip-pull-up'){
      rod(at(mid,-.434,0,.158),at(mid,.434,0,.158),.026,steel)
      for(const p of [a,b]){
        rod(at(p,0,0,-.121),at(p,0,0,.158),.019,steel)
        this.grip(p,FRONT,.205)
      }
    }else{
      rod(at(mid,-.624),at(mid,.624),.019,steel)
      for(const p of [a,b])this.grip(p,RIGHT,.19)
    }
  }
  plates(){
    const {a,b,mid}=this.c
    if(this.id==='plate-front-raise')this.plate(mid,FRONT,.135,.039)
    else for(const p of [a,b])this.plate(raised(p,-.081),RIGHT,.111,.031)
  }
  plate(p:V,axis:V,r:number,d:number) {
    this.disk(p,axis,r,d,this.c.rubber)
    this.disk(p,axis,r*.787,d+.008,this.c.dark)
    this.disk(p,axis,r*.255,d+.014,steel)
    this.disk(p,axis,r*.168,d+.019,this.c.rubber)
  }
  dumbbell(p:V,axis:V,size=.076,span=.107) {
    const {rod,rubber,dark,teal}=this.c
    rod(step(p,axis,-span),step(p,axis,span),.015,cord)
    for(const s of directions){
      const at=(d:number)=>step(p,axis,s*(span+d*size))
      this.disk(at(0),axis,size,size*.787,rubber)
      this.disk(at(.312),axis,size*1.006,.008,teal)
      this.disk(at(.415),axis,size*.779,.011,dark)
      this.disk(at(.502),axis,size*.275,.011,steel)
    }
  }
  dumbbells(){
    const {e,j,a,b,l,r,mid}=this.c
    const id=this.id
    if(id==='dumbbell-hip-thrust')this.dumbbell(at(mid,0,-.019,.008),RIGHT,.079,.132)
    else if(id==='dumbbell-plank-pull-through')this.dumbbell(floor(a,.079),RIGHT,.078,.099)
    else if(id==='knee-supported-shoulder-rotation')this.dumbbell(a,perp(norm(sub(a,j[`elbow${l}`])),sub(j[`elbow${l}`],j[`shoulder${l}`])),.052,.085)
    else if(id==='dumbbell-pullover')this.dumbbell(raised(mid,-.077),UP,.087,.094)
    else if(id==='single-leg-dumbbell-deadlift')this.dumbbell(b,FRONT,.069)
    else {
      const both=!e.unilateral||/(offset-dumbbell|kickstand|split-squat|reverse-lunge|uneven-rack)/.test(id)
      const wide=/(curl|dumbbell-bench-press|incline-dumbbell-press|offset-dumbbell-press|floor-press|standing-dumbbell-press|dumbbell-shoulder-press|front-raise|romanian-deadlift|bent-arm-lateral)/.test(id)
      const light=/(wrist|lateral-raise|scaption|side-lying|reverse-fly|kickback)/.test(id)
      for(const s of both?[l,r]:[l]){
        const p=s===l?a:b
        const along=norm(sub(j[`hand${s}`],j[`wrist${s}`]))
        let axis=wide?RIGHT:FRONT
        if(id.includes('hammer'))axis=norm(cross(along,RIGHT))
        else if(id.includes('kickback'))axis=norm(cross(along,RIGHT))
        else if(id.includes('reverse-fly'))axis=perp(along,FRONT)
        else if(id==='dumbbell-scaption')axis=perp(along,[s==='L'?-1:1,0,1])
        else if(id==='bent-over-dumbbell-row'||id==='dumbbell-row'||id==='split-stance-dumbbell-row')axis=perp(along,FRONT)
        if(id==='seated-dumbbell-calf-raise')this.dumbbell(raised(p,-.036),RIGHT,.07,.092)
        else this.dumbbell(p,axis,light?.055:.076,light?.091:.105)
      }
    }
  }
  kettlebell(){
    const {j,l,a,mid,rubber,rod}=this.c
    const rack=this.id==='single-arm-kettlebell-press'||this.id==='single-rack-carry'
    const suitcase=this.id==='kettlebell-suitcase-deadlift'
    const p=rack||suitcase?a:mid
    const axis=rack?norm([this.sign,0,.67]):suitcase?FRONT:RIGHT
    const forearm=norm(sub(j[`wrist${l}`],j[`elbow${l}`]))
    const outside=perp(forearm,[this.sign,.02,-.58])
    const q=rack?step(step(p,forearm,-.105),outside,.131):raised(p,-.145)
    const down=norm(sub(q,p))
    this.ball(q,.104,rubber)
    this.disk(step(q,down,.092),down,.065,.016,this.c.dark)
    this.disk(step(q,FRONT,.099),FRONT,.035,.01,this.c.teal)
    rod(step(p,axis,-.079),step(p,axis,.079),.016,steel)
    for(const s of directions){
      const corner=step(step(p,axis,s*.096),down,.047)
      rod(step(p,axis,s*.071),corner,.016,steel)
      rod(corner,step(step(q,axis,s*.058),down,-.051),.015,steel)
    }
  }
  barbell(){
    const {j,e,a,b,mid,gear,rod}=this.c
    const id=this.id
    if(gear('landmine')){
      const row=id==='landmine-t-bar-row'
      const p=row?raised(mid,-.133):e.unilateral?a:mid
      const pivot:V=[p[0],.065,row?-1.637:1.523]
      const along=norm(sub(pivot,p))
      rod(step(p,along,row?-.307:-.069),pivot,.02)
      rod(step(p,along,-.087),step(p,along,.164),.03,steel)
      this.plate(step(p,along,row?-.243:.221),along,.126,.041)
      if(row){
        rod(at(mid,-.143),at(mid,.143),.018,steel)
        rod(mid,p,.019,steel)
      }
      this.disk(pivot,UP,.117,.095,this.c.dark)
      return
    }
    if(id==='inverted-row'){
      rod(at(mid,-.616),at(mid,.616),.021,steel)
      for(const k of directions)this.stand(at(mid,.538*k),.198)
      return
    }
    const back=id==='barbell-back-squat'
    const deadlift=id==='deadlift'||id==='sumo-deadlift'
    const ez=gear('EZ bar'),hex=gear('trap bar')
    const short=ez||id==='barbell-curl'
    const rise=Math.min(1,Math.max(0,(.494-j.hip[1])/.316))
    const p=back?step(step(j.chest,norm(sub(j.chest,j.hip)),.05),norm(cross(RIGHT,sub(j.chest,j.hip))),-.117)
      :hex?raised(mid,-.173):id==='barbell-front-squat'?at(j.chest,0,.043,.144):id==='barbell-hip-thrust'?at(j.hip,0,.17+.043*rise,.04-.014*rise):mid
    const span=short?.449:.569
    const rad=short?.117:deadlift||hex||id==='barbell-hip-thrust'?.219:.157
    if(id==='barbell-hip-thrust')this.disk(p,RIGHT,.044,.408,this.c.dark)
    if(!ez&&!hex)rod(at(p,-span-.134),at(p,span+.134),.016)
    for(const k of directions){
      const x=(d:number,y=0,z=0)=>at(p,k*d,y,z)
      if(ez){
        const q=[p,x(.093,0,.032),x(.157,0,.032),x(.307,0,-.028),x(.369),x(span+.105)]
        for(let n=1;n<q.length;n++)rod(q[n-1],q[n],.014)
      } else if(hex){
        rod(x(.294),x(span+.15),.023)
        const handle=k*a[0]>0?a:b
        rod(at(handle,0,0,-.133),at(handle,0,0,.133),.017)
        for(const z of directions){
          rod(at(handle,0,0,.129*z),x(.31,0,.129*z),.015,steel)
          rod(x(.31),x(.31,0,.201*z),.021,steel)
          rod(x(.31,0,.201*z),x(.135,0,.323*z),.021,steel)
          rod(x(.135,0,.323*z),x(0,0,.323*z),.021,steel)
        }
      }
      this.disk(x(span+.038),RIGHT,.028,.208,steel)
      this.plate(x(span),RIGHT,rad,short?.049:.072)
      this.disk(x(span+.056),RIGHT,.047,.02,this.c.teal)
    }
    if(id==='rack-pull'){
      const height=this.c.palm(this.c.first,this.c.l)[1]
      for(const k of directions){
        const base:V=[.439*k,height-.036,p[2]-.238]
        this.stand(raised(base,.61),.155)
        rod(base,at(base,0,0,.494),.021,steel)
      }
    }
  }
  soft(){
    const {j,e,gear,shape,teal,dark,mid}=this.c
    if(this.id==='seated-ball-squeeze'){
      const a=mix(j.thighL,j.kneeL,.832),b=mix(j.thighR,j.kneeR,.832)
      shape([Math.max(.07,length(sub(a,b))*.5-.064),.132,.132],raised(mix(a,b),.016),teal,this.c.ballGeometry)
    }else if(this.id==='ball-press-dead-bug'){
      this.ball(at(j.hip,0,.369,-.137),.153,teal)
    }else if(gear('medicine ball')){
      this.ball(mid,.124,teal)
      this.disk(mid,RIGHT,.125,.014,dark)
      this.disk(mid,UP,.125,.012,dark)
    }else if(gear('towel')){
      const p=floor(mix(j.ankleL,j.ankleR),.009)
      shape([.436,.016,.259],p,0x829eaa)
      for(const k of directions)shape([.021,.001,.259],at(p,.175*k,.009),teal)
    }else{
      const heels=e.support==='heel'
      const point=heels?mix(j.ankleL,j.ankleR):mix(mix(j.elbowL,j.wristL,.58),mix(j.elbowR,j.wristR,.58))
      const size=heels?.241:this.id==='kneeling-stir-the-pot'?.31:e.position==='kneeling'?.363:.304
      const center=floor(point,size)
      this.ball(center,size,teal)
      for(const k of [-.4,-.23,-.06,.11,.28]){
        this.disk(raised(center,k*size),UP,size*Math.sqrt(1-k*k)+.002,.007,0x377c72)
      }
    }
  }
  /** Short pulley track with a guide at the height of the live cable. */
  pulley(p:V,side=false){
    const {shape,rod,dark,boxGeometry}=this.c
    const base=floor(p)
    const axis=side?FRONT:RIGHT
    const h=Math.max(1.69,p[1]+.063)
    shape([.059,h,.078],raised(base,h*.5),steel,boxGeometry,undefined,.60)
    shape(side?[.068,.046,.33]:[.33,.046,.068],raised(base,.023),dark)
    rod(step(p,axis,-.04),step(p,axis,.04),.054,dark)
    this.disk(p,axis,.026,.097,stripe)
  }
  /** A cable with a single grip, a straight bar, twin rope ends or a close row handle. */
  attachment(origin:V,end:V,style:'grip'|'bar'|'rope'|'pair'|'cuff',side=false){
    const {a,b,rod,rubber,teal}=this.c
    const toward=norm(sub(origin,end))
    let join=end
    if(style==='bar'){
      const d=norm(sub(a,b))
      rod(step(a,d,.099),step(b,d,-.099),.016,steel)
      this.grip(a,d,.136)
      this.grip(b,d,.136)
    }else if(style==='rope'){
      join=step(end,toward,.241)
      for(const pt of [a,b]){
        const v=norm(sub(pt,join))
        const cap=step(pt,v,.063)
        rod(join,cap,.017,steel)
        this.disk(cap,v,.034,.033,rubber)
      }
    }else if(style==='grip'||style==='pair'){
      join=step(end,toward,.139)
      const axis=side?UP:perp(toward,RIGHT)
      for(const pt of style==='pair'?[a,b]:[end]){
        const local=style==='pair'?UP:axis
        this.grip(pt,local,.136)
        for(const k of directions)rod(join,step(pt,local,k*.068),.008,steel)
      }
    }
    const hook=step(join,toward,.053)
    rod(join,hook,.014,teal)
    rod(hook,origin,.0065,cord)
  }
  cable(){
    const {j,a,b,mid,e,l,r,rest,first,palm,rod,shape,dark}=this.c
    const sign=this.sign
    const id=this.id
    if(/^cable-hip|^cable-glute/.test(id)){
      const ankle=j[`ankle${l}`],knee=j[`knee${l}`]
      const cuff=step(ankle,sub(knee,ankle),.063)
      this.disk(cuff,sub(knee,ankle),.065,.077,dark)
      this.disk(cuff,sub(knee,ankle),.066,.022,this.c.teal)
      const anchor:V=id==='cable-glute-kickback'?[0,.13,.69]:id==='cable-hip-flexion'?[.141*sign,.14,-.66]:
        [(id==='cable-hip-adduction'?.787:-.787)*sign,.127,.148]
      this.pulley(anchor,true)
      this.attachment(anchor,step(cuff,sub(anchor,cuff),.061),'cuff')
      if(id==='cable-glute-kickback'){
        const p=palm(first,l)
        rod([-.37,p[1],p[2]],[.37,p[1],p[2]],.025,steel)
        rod([0,p[1],p[2]],[0,p[1],anchor[2]],.021,steel)
      } else {
        const h=palm(first,r)
        if(id!=='cable-hip-abduction')this.stand(h,.237)
        rod(raised(h,-.124),raised(h,.077),.024,dark)
        if(id==='cable-hip-abduction')rod(h,floor(anchor,h[1]),.022,steel)
      }
      return
    }
    if(id==='standing-cable-chest-press'||id==='single-arm-cable-chest-press'||id==='cable-serratus-punch'||id.includes('cable-fly')||id==='cable-reverse-fly'){
      const reverse=id==='cable-reverse-fly'
      const y=id.startsWith('high')?1.935:id.startsWith('low')?.126:first.chest[1]
      for(const pt of e.unilateral?[a]:[a,b]){
        const side=sign*(pt===a?1:-1)
        const anchor:V=[side*(reverse?-.731:id.includes('fly')?.972:.949),y,rest[2]+(reverse?.931:-.665)]
        this.pulley(anchor)
        if(id.includes('fly'))this.attachment(anchor,pt,'grip',true)
        else{
          const join=at(pt,side*.125,0,-.027)
          this.grip(pt,UP,.14)
          for(const d of directions)rod(raised(pt,d*.067),join,.009,steel)
          rod(join,anchor,.0065,cord)
        }
      }
      return
    }
    if(e.position==='seated'){
      this.seat(at(first.hip,0,-.106,-.025),.339,.895)
      for(const k of directions){
        const toe=first[k===1?'toeL':'toeR']
        const p=at(toe,0,-.113,.038)
        shape([.206,.352,.057],p,dark,undefined,[0,.86,.48])
        this.stand(raised(p,-.066),.209)
      }
    }
    const [x,,z]=rest
    let origin:V=[x,1.935,z+.668]
    let mode:'grip'|'bar'|'rope'|'pair'=e.unilateral?'grip':'bar'
    let side=false
    switch(id){
      case 'cable-pull-through':origin=[x,.13,z-.883];mode='rope';break
      case 'cable-lateral-raise':origin=[-.778*sign,.095,z+.176];side=true;break
      case 'cable-external-rotation':origin=[-.737*sign,a[1],z+.34];side=true;break
      case 'cable-internal-rotation':origin=[.737*sign,a[1],z+.34];side=true;break
      case 'half-kneeling-cable-pulldown':origin=[.25*sign,1.907,z+.899];break
      case 'straight-arm-cable-pulldown':origin=[x,2.025,z+1.123];break
      case 'seated-cable-row':origin=[x,.73,z+1.131];mode='pair';break
      case 'wide-grip-cable-row':origin=[x,.87,z+1.131];break
      case 'single-arm-seated-row':origin=[.135*sign,.752,z+1.131];side=true;break
      case 'standing-cable-row':origin=[.211*sign,1.176,z+1.043];side=true;break
      case 'face-pull':origin=[x,1.634,z+1.093];mode='rope';break
      case 'cable-curl':origin=[x,.096,z+.613];break
      case 'behind-body-cable-curl':origin=[.234*sign,.092,z-.72];break
      case 'rope-triceps-pushdown':mode='rope';break
      case 'single-arm-pressdown':origin=[.198*sign,1.907,z+.79];break
      case 'cross-body-cable-extension':origin=[-.353*sign,1.894,z+.726];break
      case 'cable-kickback':origin=[.24*sign,.11,z+.899];break
      case 'pallof-side-step':case 'pallof-press':origin=[.844*sign,first.chest[1]-.055,z+.324];side=true;break
      case 'high-to-low-cable-chop':origin=[.838*sign,1.908,z+.287];side=true;break
      case 'low-to-high-cable-lift':origin=[.838*sign,.127,z+.287];side=true;break
    }
    this.pulley(origin,side)
    this.attachment(origin,/pallof|chop|cable-lift/.test(id)||!e.unilateral?mid:a,mode,side)
  }
  /** Wrap a flat mini band around the limbs instead of drawing a bar through them. */
  loop(a:V,b:V,around:V,radius:number){
    const {shape}=this.c
    const along=norm(sub(a,b))
    const across=norm(cross(along,around))
    const span=(p:V,q:V)=>{
      const dir=norm(sub(q,p))
      // Small rectangular spans avoid a heavy torus dependency.
      shape([.018,length(sub(p,q))+.006,.021],mix(p,q),stripe,undefined,dir)
    }
    for(const sign of directions){
      span(step(a,across,sign*radius),step(b,across,sign*radius))
      const p=sign===1?a:b
      const atAngle=(u:number)=>plus(step(p,across,radius*Math.cos(u)),scale(along,sign*radius*Math.sin(u)))
      for(let n=0;n<6;n++)span(atAngle(n*Math.PI/6),atAngle((n+1)*Math.PI/6))
    }
  }
  band(){
    const {j,a,b,mid,first,l,rod,dark,shape}=this.c
    const id=this.id
    const sign=this.sign
    const band=(p:V,q:V)=>rod(p,q,.012,stripe)
    if(id==='banded-bridge-press-out'||id==='lateral-band-walk'||id==='diagonal-monster-walk'){
      this.loop(mix(j.thighL,j.kneeL,.832),mix(j.thighR,j.kneeR,.832),sub(j.kneeL,j.thighL),.089)
    }else if(id==='banded-seated-hip-rotation'){
      this.loop(mix(j.kneeL,j.ankleL,.859),mix(j.kneeR,j.ankleR,.859),sub(j.kneeL,j.ankleL),.06)
    }else if(id.startsWith('band-ankle-')||id==='seated-band-calf-press'){
      const shoe=mix(j[`ankle${l}`],j[`toe${l}`],.827)
      const dir=norm(sub(j[`toe${l}`],j[`ankle${l}`]))
      this.disk(shoe,dir,.062,.047,stripe)
      if(id==='seated-band-calf-press'){
        band(at(shoe,.06*sign),a);band(at(shoe,-.06*sign),b)
      }else{
        const tie:V=id==='band-ankle-dorsiflexion'?[shoe[0],.061,1.249]:
          [(id==='band-ankle-inversion'?.725:-.49)*sign,.119,.844]
        this.stand(raised(tie,.146),.194)
        band(shoe,tie)
      }
    }else if(id==='band-pull-apart'||id==='band-external-rotation'){
      band(a,b)
    }else if(id==='band-lateral-raise'||id==='resistance-band-curl'){
      const left=floor(at(j.ankleL,.088,0,.068),-.006)
      const right=floor(at(j.ankleR,-.088,0,.068),-.006)
      band(left,right)
      band(left,sign>0?a:b)
      band(right,sign>0?b:a)
    }else if(id==='band-chest-press'){
      const p=at(j.chest,0,-.129,-.122)
      for(const k of directions){
        const elbow=j[k>0?'elbowL':'elbowR']
        const side=at(elbow,k*.079,-.013)
        const corner=at(p,k*.18)
        const outside:V=[side[0],p[1],p[2]+.025]
        const wrist=at(j[k>0?'wristL':'wristR'],.054*k,0,.009)
        const grip=at(sign===k?a:b,.039*k)
        band(p,corner);band(corner,outside);band(outside,side);band(side,wrist);band(wrist,grip)
      }
    }else{
      let tie:V=[0,1.346,1.07]
      switch(id){
        case 'band-terminal-knee-extension':tie=[.136*sign,.53,.894];break
        case 'half-kneeling-band-press-out':tie=[.907*sign,first.chest[1]-.054,.311];break
        case 'band-high-row':tie=[0,1.482,1.106];break
        case 'band-triceps-extension':tie=[0,1.98,.494];break
        case 'band-pulldown':tie=[0,2.277,.633];break
      }
      const top=floor(tie,Math.max(1.72,tie[1]+.063))
      rod(floor(tie),top,.024,steel)
      shape([.078,.086,.084],tie,dark)
      if(id==='band-terminal-knee-extension'){
        const k=j[`knee${l}`]
        for(const dir of directions){
          const pt=(a:number)=>at(k,.098*dir*Math.cos(a),0,-.103*Math.sin(a))
          band(at(tie,dir*.037),pt(0))
          for(let n=0;n<4;n++)band(pt(n*Math.PI/8),pt((n+1)*Math.PI/8))
        }
      } else if(id==='half-kneeling-band-press-out')band(mid,tie)
      else {band(a,tie);band(b,tie)}
    }
  }
  /** Thigh pads, rollers and handles are linked to pivots. The moving parts
   * follow the limb while the seat, hinge and rails stay fixed. */
  machine(){
    const {j,first,last,e,a,b,mid,dark,teal,rod,shape,l,r}=this.c
    const id=this.id
    const pivot=(p:V,axis:V=RIGHT)=>{
      this.disk(p,axis,.058,.053,dark)
      this.disk(p,axis,.025,.061,teal)
    }
    const roller=(p:V,width:number,size=.067,axis:V=RIGHT)=>{
      this.disk(p,axis,size,width,dark)
      for(const k of directions)this.disk(step(p,axis,k*width*.475),axis,size+.001,.011,teal)
    }
    const seat=at(first.hip,0,-.106,.084)
    const seated=e.position==='seated'
    if(seated){
      this.seat(seat,.427,.483)
      if(!['lat-pulldown','underhand-pulldown','triceps-extension-machine'].includes(id)){
        if(e.support==='chest'){
          const p=at(mix(j.hip,j.chest,.735),0,0,.146)
          shape([.235,.302,.083],p,dark)
          rod(at(p,0,-.131),at(seat,0,0,.192),.028,steel)
        }else this.inclined(first.hip,first.chest,.027,.686,.334,false,false)
      }
    }
    if(id==='hack-squat'){
      const axis=norm(sub(first.chest,first.hip)), normal=norm(cross(RIGHT,axis))
      this.inclined(j.hip,j.chest,-.078,.626,.35,false,false)
      const foot=mix(first.ankleL,first.ankleR)
      shape([.693,.072,.401],at(foot,0,-.088,.056),dark,undefined,[0,1,-.169])
      for(const k of directions){
        const lower=at(step(last.hip,normal,-.234),k*.272)
        const base=step(lower,axis,-lower[1]/axis[1])
        const pad=at(step(j.chest,axis,.111),k*.236)
        rod(base,step(lower,axis,1.278),.03,steel)
        rod(base,at(foot,k*.269,-.081),.031,steel)
        shape([.126,.077,.231],pad,dark,undefined,axis)
        const handle=k===this.sign?a:b
        const p=at(pad,k*.132,.017,.101)
        rod(p,pad,.024,steel)
        rod(p,handle,.018,steel)
      }
      return
    }
    if(id==='45-degree-back-extension'){
      const contact=mix(j.thighL,j.thighR)
      const pad=at(contact,0,-.186,-.014)
      shape([.49,.315,.11],pad,dark,undefined,[0,1,1])
      const rollerAt=at(mix(j.ankleL,j.ankleR),0,.126,-.051)
      roller(rollerAt,.566)
      const toe=mix(j.toeL,j.toeR)
      shape([.619,.313,.063],at(toe,0,.026,-.156),dark,undefined,[0,1,-1])
      this.stand(at(pad,0,-.027),.584)
      this.stand(at(toe,0,.026,-.126),.584)
      rod(at(toe,0,0,-.091),pad,.035,steel)
      rod(rollerAt,at(toe,0,0,-.148),.024,steel)
      return
    }
    const lower=['leg-press','single-leg-press','calf-press-on-leg-press','leg-extension','seated-leg-curl','lying-leg-curl','hip-abduction-machine','hip-adduction-machine']
    if(lower.includes(id)){
      const prone=id==='lying-leg-curl'
      if(prone)this.inclined(j.hip,j.chest,-.414,.677,.493,true)
      for(const p of [a,b]){
        const base=prone?at(first.chest,0,-.189,0):seat
        const elbow=at(p,0,prone?-.109:0,prone?0:-.105)
        if(prone){
          rod(p,elbow,.018,steel)
          this.grip(p,RIGHT,.149)
        }else this.grip(p,FRONT,.225)
        rod(elbow,at(base,Math.sign(p[0])*.168),.022,steel)
      }
      if(id.includes('leg-press')){
        const calf=id.includes('calf'),single=id==='single-leg-press'
        const ankle=j[`ankle${l}`], toe=j[`toe${l}`]
        const tilt=calf?[0,1,0] as V:sub(toe,ankle)
        const center=calf?at(toe,-toe[0],.076,.079):at(mix(ankle,toe),-mix(ankle,toe)[0],0,.092)
        const h=calf?.225:.39
        shape([.606,h,.052],center,dark,undefined,tilt)
        for(const k of directions){
          const brace=step(at(center,k*.279),tilt,-h*.43)
          const axis=floor(brace,.187)
          const base=at(axis,0,0,.135-axis[2]), end=at(axis,0,0,1.157-axis[2])
          rod(base,end,.025,steel)
          rod(axis,brace,.031,steel)
          this.disk(axis,FRONT,.046,.138,dark)
          for(const pt of [base,end])rod(pt,floor(pt,.017),.029,steel)
          shape([.167,h*.77,.011],at(center,k*.162,0,-.026),face,undefined,tilt)
        }
        if(single){
          const p=j[`ankle${r}`]
          shape([.212,.031,.277],at(p,0,-.097,.073),dark)
        }
      } else if(id.includes('hip-')){
        const squeeze=id==='hip-adduction-machine'
        for(const k of directions){
          const s=k>0?'L':'R',knee=j[`knee${s}`],heel=j[`ankle${s}`]
          const foot=at(heel,0,-.084,.072)
          const side=(squeeze?-1:1)*k
          const pad=at(knee,.105*side,.019,-.037)
          const axis=at(foot,.119*side,-.027,-.035)
          const root=at(seat,k*.094,-.284)
          shape([.183,.042,.289],foot,dark,undefined,[0,1,-.19])
          shape([.049,.183,.217],pad,dark)
          rod(at(root,0,-.078),raised(axis,-.046),.022,steel)
          rod(raised(axis,-.046),axis,.022,steel)
          rod(axis,pad,.022,steel)
          pivot(root,UP)
        }
      }else{
        const extend=id==='leg-extension'
        const knee=mix(j.kneeL,j.kneeR)
        const ankle=mix(j.ankleL,j.ankleR)
        const shin=norm(sub(ankle,knee))
        const normal=norm(cross(shin,RIGHT))
        const pad=step(mix(knee,ankle,.793),normal,extend?.109:-.109)
        roller(pad,.455,.063)
        const axis=at(knee,-.286)
        const end=at(pad,-.286)
        rod(axis,end,.025,steel);rod(end,pad,.016,steel)
        rod(axis,prone?at(first.hip,-.197,-.107,-.333):at(seat,-.197,0,.205),.021,steel)
        pivot(axis)
        if(id==='seated-leg-curl')roller(at(knee,0,.103,-.136),.51,.062)
      }
      return
    }
    if(id.includes('pulldown')){
      const top:V=[0,1.91,.191]
      const post:V=[0,1.91,.775]
      this.stand(post,.622)
      rod(top,post,.035,steel)
      pivot(top)
      this.attachment(top,mid,'bar')
      const support=at(mix(j.kneeL,j.kneeR),0,.13,-.163)
      roller(support,.506,.063)
      rod(support,at(seat,0,0,.197),.022,steel)
      return
    }
    if(id==='triceps-extension-machine')this.preacher()
    const pair:[V,V]=[a,b]
    for(const [idx,p] of pair.entries()){
      const s=idx===0?l:r, k=s==='L'?1:-1
      const elbow=j[`elbow${s}`]
      if(id==='pec-deck-fly'||id==='reverse-pec-deck'){
        const point=at(first.chest,k*.214,.467,.043)
        const support=at(first.chest,k*.214,.467,.37*(id==='reverse-pec-deck'?1:-1))
        const post=at(support,0,0,id==='reverse-pec-deck'?.315:0)
        this.stand(post,.168)
        rod(point,post,.022,steel)
        rod(point,floor(p,point[1]),.022,steel)
        rod(p,floor(p,point[1]),.018,steel)
        pivot(point,UP)
        this.grip(p,UP,.244)
      }else if(id==='lateral-raise-machine'){
        const axis=at(first.chest,k*.244,0,-.261)
        const pad=at(elbow,k*.047,-.053,-.028)
        const join=at(pad,0,0,axis[2]-pad[2])
        roller(pad,.223,.053,FRONT)
        rod(join,pad,.022,steel);rod(join,axis,.022,steel)
        rod(axis,at(seat,k*.186,0,-.19),.022,steel)
        pivot(axis,FRONT)
        const side=at(pad,k*.054)
        const grip=at(p,k*.091)
        rod(side,grip,.018,steel)
        rod(pad,side,.019,steel)
        this.grip(p,RIGHT,.193)
      }else if(id==='triceps-extension-machine'){
        const axis=at(elbow,k*.091)
        rod(axis,p,.019,steel)
        pivot(axis)
        this.grip(p)
      }else if(id==='chest-supported-machine-row'){
        const axis=at(seat,k*.236,-.138,.356)
        const arm=at(p,0,-.131,.061)
        this.stand(axis,.191)
        rod(axis,arm,.024,steel)
        pivot(axis)
        rod(arm,p,.018,steel)
        this.grip(p,UP,.193)
      }else if(id==='seated-dip-machine'){
        const axis=at(seat,k*.394,.311,-.191)
        const end=at(p,k*.103,0,-.075)
        this.stand(axis,.148)
        rod(axis,end,.021,steel)
        pivot(axis)
        rod(end,at(p,0,0,-.075),.019,steel)
        this.grip(p,FRONT,.169)
      }else {
        const shoulder=id==='shoulder-press-machine'
        const axis=at(first.chest,k*(shoulder?.437:.551),shoulder?.03:-.19,-.273)
        const lateral=shoulder?at(p,k*.126):[k*.511,p[1],p[2]] as V
        const bend=raised(lateral,shoulder?-.097:-.137)
        rod(at(seat,k*.174,0,-.143),axis,.027,steel)
        rod(axis,bend,.024,steel)
        rod(bend,lateral,.021,steel)
        rod(lateral,p,.017,steel)
        pivot(axis)
        this.grip(p,RIGHT,.177)
      }
    }
  }
  aerobic(){
    const {j,rod,shape,palm,dark,teal}=this.c
    if(this.id==='ski-ergometer'){
      const fan:V=[0,.393,.969]
      this.disk(fan,FRONT,.221,.144,dark)
      this.disk(fan,FRONT,.19,.15,steel)
      this.disk(fan,FRONT,.151,.156,face)
      this.disk(fan,FRONT,.047,.162,teal)
      this.stand([0,2.073,.961],.656)
      for(const k of directions){
        const id=k>0?'L':'R',pt=palm(j,id)
        const guide:V=[k*.386,2.171,.856]
        rod([0,2.066,.963],guide,.029,steel)
        this.disk(guide,RIGHT,.046,.054,dark)
        rod(guide,pt,.008,cord)
        this.grip(pt,RIGHT,.155)
      }
    }else{
      const hub:V=[0,.217,.724]
      this.disk(hub,RIGHT,.213,.186,dark)
      this.disk(hub,RIGHT,.183,.192,teal)
      this.disk(hub,RIGHT,.144,.204,face)
      this.disk(hub,RIGHT,.054,.21,steel)
      rod(hub,[0,1.072,.779],.039,steel)
      shape([.235,.153,.062],[0,1.136,.776],dark,undefined,[0,1,.415])
      shape([.161,.085,.043],[0,1.147,.756],face,undefined,[0,1,.415])
      for(const k of directions){
        const s=k>0?'L':'R',foot=j[`ankle${s}`],grip=palm(j,s)
        const plate=at(foot,0,-.102,.087)
        const pin:V=[.156*k,foot[1]-.15,.735+foot[2]*.331]
        const back:V=[.137*k,.061,-.402+foot[2]]
        const joint=raised(grip,-.367)
        shape([.177,.038,.314],plate,dark,undefined,[0,1,.125])
        shape([.064,.051,1.418],[k*.165,.026,.153],steel)
        rod(back,plate,.025,steel)
        rod(raised(plate,-.034),pin,.026,steel)
        rod(hub,pin,.018,dark)
        rod(pin,raised(grip,.145),.024,steel)
        rod(joint,[0,joint[1],.772],.019,steel)
        this.grip(grip,UP,.277)
      }
    }
  }
  cardio(){
    const {gear,j,first,a,b,mid,palm,shape,rod,dark,rubber,teal}=this.c
    if(gear('bike')){
      const hub:V=[0,.254,.361]
      const rear:V=[0,.045,-.221],front:V=[0,.045,.681]
      const fly:V=[0,.254,.624]
      const seat=at(first.hip,0,-.106)
      this.seat(seat,.193,.267,false)
      rod(rear,front,.042,steel)
      rod(rear,hub,.055,dark)
      rod(hub,seat,.042,steel)
      rod(at(seat,0,-.225,.112),fly,.047,dark)
      this.disk(fly,RIGHT,.209,.118,dark)
      this.disk(fly,RIGHT,.177,.127,teal)
      this.disk(fly,RIGHT,.142,.135,face)
      this.disk(hub,RIGHT,.116,.147,rubber)
      const bracket=raised(mid,-.095)
      rod(fly,bracket,.044,steel)
      rod(bracket,mid,.029,dark)
      rod(a,b,.021,steel)
      shape([.19,.097,.046],raised(mid,.081),dark,undefined,[0,1,.43])
      for(const end of [front,rear])shape([.554,.073,.116],end,dark)
      for(const k of directions){
        const s=k>0?'L':'R'
        this.grip(palm(first,s),RIGHT,.14)
        const pedal=at(j[`ankle${s}`],0,-.103,.118)
        const axle=at(hub,.084*k)
        const pin:V=[axle[0],pedal[1],pedal[2]]
        rod(axle,pin,.016,steel)
        rod(pin,pedal,.012,steel)
        shape([.116,.021,.112],pedal,dark,undefined,[0,1,.21])
      }
    } else if(gear('rower')){
      const rotor:V=[0,.568,1.467]
      const rail:V=[0,.223,.504]
      const seat=at(j.hip,0,-.106)
      shape([.108,.079,1.637],rail,steel)
      for(const z of [-.244,1.242])this.stand([0,.222,z],.508)
      shape([.312,.067,.261],raised(seat,-.033),dark)
      shape([.142,.077,.139],raised(seat,-.088),rubber)
      for(const k of directions){
        const s=k>0?'L':'R'
        const ankle=first[`ankle${s}`]
        const toe=first[`toe${s}`]
        const along=norm(sub(toe,ankle))
        const foot=at(mix(ankle,toe),0,-.076,.054)
        rod(floor([0,0,.958],.225),foot,.022,steel)
        shape([.154,.304,.047],foot,dark,undefined,along)
        shape([.14,.039,.037],at(foot,0,.132,-.095),teal,undefined,along)
      }
      rod([0,.221,1.249],rotor,.052,steel)
      this.disk(rotor,RIGHT,.245,.22,dark)
      this.disk(rotor,RIGHT,.204,.228,steel)
      this.disk(rotor,RIGHT,.163,.234,face)
      this.disk(rotor,RIGHT,.046,.241,teal)
      rod(mid,at(rotor,0,.222,-.081),.007,cord)
      rod(at(a,this.sign*.068),at(b,-this.sign*.068),.017,steel)
      this.grip(a,RIGHT,.135)
      this.grip(b,RIGHT,.135)
    }else if(gear('treadmill')){
      shape([.757,.091,1.744],[0,-.061,.012],dark)
      shape([.619,.038,1.681],[0,-.019,.012],rubber)
      const post:V=[0,1.147,.761]
      for(const k of directions){
        const top=at(post,k*.365)
        rod(at(top,0,-1.167,.089),top,.029,steel)
        rod(top,at(top,0,-.078,-.374),.023,dark)
        shape([.048,.022,1.71],[k*.343,-.006,.012],steel)
      }
      rod(at(post,-.354),at(post,.354),.022,steel)
      shape([.526,.226,.069],raised(post,.079),dark,undefined,[0,1,.372])
      shape([.361,.115,.011],at(post,0,.096,-.033),face,undefined,[0,1,.372])
      this.disk(at(post,0,-.003,-.047),FRONT,.027,.014,teal)
    }else if(gear('sled')){
      const push=this.id==='sled-push'
      const handles=push?mid:[0,0,.946] as V
      const center:V=[handles[0],.115,handles[2]+.253]
      for(const k of directions){
        const runner=at(center,k*.24,-.071)
        shape([.091,.066,.738],runner,dark)
        rod(at(runner,0,0,.341),at(runner,0,.075,.43),.029,dark)
        if(push){
          const p=k===this.sign?a:b
          rod(at(runner,0,0,-.253),floor(p,1.237),.026,steel)
          this.grip(p,UP,.198)
        }else{
          const pt=k===this.sign?a:b
          const end=step(pt,sub(center,pt),.127)
          this.grip(pt,RIGHT,.134)
          for(const d of directions)rod(end,at(pt,d*.065),.011,teal)
          rod(end,at(runner,0,.083,-.288),.013,cord)
        }
      }
      shape([.533,.061,.581],center,steel)
      rod(center,raised(center,.404),.024,steel)
      this.plate(raised(center,.077),UP,.185,.073)
    }else if(gear('rope')){
      const double=this.id==='double-rope-waves'
      for(const pt of [a,b]){
        const frequency=double?5.39:6.16
        const base=double?.987:.933
        const strength=(pt[1]-base)*.473
        let prev=pt
        // Piecewise rope curves descend from each hand into the same low anchor.
        for(let i=1;i<=21;i++){
          const v=i/21,d=v*2.56
          const wave=strength*Math.sin(frequency*d)+.118*Math.sin(frequency*d+.75)
          const next:V=[
            pt[0]*(1-v*.932),
            Math.max(.028,(1-v)*(.167+wave+Math.exp(-2.87*d)*(pt[1]-.167))+.064*v),
            pt[2]+d
          ]
          rod(prev,next,.022,i<3?teal:steel)
          prev=next
        }
      }
    }
  }
}

export function drawGym(ctx:PropContext):boolean{
  new Gym(ctx).draw()
  return true
}
