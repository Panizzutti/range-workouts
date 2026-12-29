import type { Exercise, Muscle, Pair, Pose, V } from './types'

// World-space direction poses for the mobility library. A limb consists of an
// upper arm, forearm and hand. A missing distal direction continues the last one.
export type Limb = [V, V?, V?]
export const up: V = [0,1,0], down: V = [0,-1,0], front: V = [0,0,1], rear: V = [0,0,-1], left: V = [1,0,0], right: V = [-1,0,0]
export const mirror = ([x,y,z]:V): V => [-x,y,z]
export const pair = (l:V, r:V=mirror(l)):Pair => [l,r]
const mag = ([x,y,z]:V) => Math.hypot(x,y,z)
const norm = ([x,y,z]:V): V => { const d = mag([x,y,z]); if(d<1e-6)throw Error('Degenerate pose direction'); return [x/d,y/d,z/d] }
const sub = ([x,y,z]:V,[a,b,c]:V):V => [x-a,y-b,z-c]
const mul = ([x,y,z]:V,k:number):V => [x*k,y*k,z*k]
const dot = ([x,y,z]:V,[a,b,c]:V) => x*a+y*b+z*c

// Wrist target relative to the midpoint of the shoulders, with a guide
// direction for the elbow. Positive side is the demonstrator's left.
export function reach(wrist: V, pole: V, hand: V, side: -1|1=1): Limb {
  const d = sub(wrist,[side*.20,0,0])
  const dir = norm(d)
  const reach = Math.min(.584,Math.max(.16,mag(d)))
  const along = (reach*reach+.315**2-.27**2)/(2*reach)
  const out = Math.sqrt(Math.max(0,.315**2-along**2))
  const elbow = sub(mul(dir,along),mul(norm(sub(pole,mul(dir,dot(pole,dir)))), -out))
  return [norm(elbow),norm(sub(mul(dir,reach),elbow)),hand]
}
// Target a point specified relative to the pelvis after a torso turn or hinge.
export function aim(p:Pose,wrist:V,pole:V,hand:V,side:1|-1=1): Limb {
  const relative = sub(sub(sub(wrist,mul(norm(p.spine??up),.55)),mul(norm(p.shoulders??left),.2*side)),p.scapula??[0,0,0])
  relative[0] += .2 * side
  return reach(relative,pole,hand,side)
}

// Let a standing hip hinge travel away from a fixed support. Keeping both
// ankles in place avoids sliding the feet along with the torso.
export function plant(z=0,x=0,knee=.3):Pose{
  const side=.045, forward=knee-z/.89
  const rear=(-z-.45*forward)/.44
  const segment=(sign:number,a:number):V=>{
    const dx=sign*side-x/.89
    return [dx,-Math.sqrt(1-a*a-dx*dx),a]
  }
  return {thigh:pair(segment(1,forward),segment(-1,forward)),
    shin:pair(segment(1,rear),segment(-1,rear)),offset:[x,0,z]}
}
// Convert an absolute wrist target into an arm pose for parallel planted
// feet. Both seated and standing legs use a 9 cm ankle-to-floor distance.
export function plantedReach(p:Pose,wrist:V,pole:V,hand:V,side:1|-1=1):Limb{
  const {thigh,shin,offset=[0,0,0]}=p
  if(!thigh||!shin)throw Error('Missing leg pose')
  const hipHeight=.09-Math.min(...[0,1].map(i=>.45*norm(thigh[i])[1]+.44*norm(shin[i])[1]))
  return aim(p,sub(wrist,[offset[0],hipHeight,offset[2]]),pole,hand,side)
}

// A soft elbow fold with the fingertips near the matching shoulder.
// Keep ~36° of room in the elbow for the whole circumduction path.
export function folded(v: V): Limb {
  const d=norm(v)
  const q=norm(sub(up, mul(d,dot(up,d))))
  return [d,sub(mul(d,-.81),mul(q,-.586)),sub(mul(d,-.82),mul(q,.57))]
}
export const restL:Limb = [[.13,-1,0],[.02,-1,.18]]
export const restR:Limb = [mirror(restL[0]),mirror(restL[1]!)]
export const hipL:Limb = [ [1,-1.45,-.22], [-.72,-1,.45],[-.25,-1,.25] ]
export const hipR:Limb = [mirror(hipL[0]),mirror(hipL[1]!),mirror(hipL[2]!)]
export function arms(l:Limb=restL,r:Limb=[mirror(l[0]),mirror(l[1]??l[0]),mirror(l[2]??l[1]??l[0])]): Pose {
  return { arm:pair(l[0],r[0]), elbow:pair(l[1]??l[0],r[1]??r[0]),hand:pair(l[2]??l[1]??l[0],r[2]??r[1]??r[0]) }
}
export const relaxed: Pose = arms()
export const akimbo: Pose = arms(hipL)
export const goalpost: Pose = arms([[1,0,.15],up])
export const T: Pose = arms([left])
export const overhead: Pose = arms([[.08,1,.08]])
export const forward: Pose = arms([front])
export const fingersUp: Pose = arms([front,front,up])
export const foldArms: Pose = arms([[.05,-.6,1],[-1,.35,-.3],[-1,.15,-.3]], [[-.07,-.4,1],[1,.55,-.24],[1,.3,-.25]])
export const ears: Pose = arms([[1,.15,.25],[-1,.55,-.3],[-1,.17,-.16]])
export const tableRest: Pose = arms([[.09,-1,.25],[-.44,-.77,1],[0,0,1]])

const deg = Math.PI/180
export const pitch = (a:number) => ([x,y,z]:V): V => [x,y*Math.cos(a*deg)-z*Math.sin(a*deg),y*Math.sin(a*deg)+z*Math.cos(a*deg)]
export const yaw = (a:number) => ([x,y,z]:V): V => [x*Math.cos(a*deg)+z*Math.sin(a*deg),y,-x*Math.sin(a*deg)+z*Math.cos(a*deg)]
export const lean = (a:number) => ([x,y,z]:V):V => [x*Math.cos(a*deg)-y*Math.sin(a*deg),x*Math.sin(a*deg)+y*Math.cos(a*deg),z]
// Rotate from the waist up. Hinge forward, then bend toward subject's right,
// then turn left about the torso's new axis.
export function body(p:Pose={},hinge=0,bend=0,turn=0):Pose {
  const f = (v:V) => pitch(hinge)(lean(bend)(yaw(turn)(v)))
  const both = ([l,r]:Pair):Pair => [f(l),f(r)]
  const {arm,elbow,hand}=p
  return {...p,spine:f(p.spine??up),shoulders:f(p.shoulders??left),neck:f(p.neck??p.spine??up),gaze:f(p.gaze??front),
    ...(arm&&{arm:both(arm)}),...(elbow&&{elbow:both(elbow)}),...(hand&&{hand:both(hand)})}
}
export const seated: Pose = {thigh:pair([.1,-.03,1]),shin:pair([0,-1,.08]),foot:pair([.06,0,1])}
export const lotus: Pose = {thigh:pair([.8,-.08,.68]),shin:pair([-1,-.02,.16], [1,-.02,-.17]),foot:pair([-1,0,.1],[1,0,.1])}
export const stride: Pose = {thigh:pair([.36,-1,0]),shin:pair([.35,-1,0]),foot:pair([.35,0,1])}
export const knees: Pose = { thigh:pair(down),shin:pair(rear),foot:pair([0,-.08,-1]) }
export const heels: Pose = { thigh:pair([.2,-.25,1]),shin:pair(rear),foot:pair([0,-.05,-1]) }
export const lowLunge: Pose = {thigh:pair([.07,-.05,1],[0,-1,-.12]),shin:pair([0,-1,.1],rear),foot:pair(front,[0,-.08,-1])}
export const supine: Pose = {thigh:pair([.04,.93,.92]),shin:pair([.03,-.97,.94]),foot:pair([.08,0,1]),pelvis:left}
export const longLegs: Pose = {thigh:pair([.05,-.025,1]),shin:pair([.04,-.03,1]),foot:pair([.23,1,.12]),pelvis:left}
export const prone: Pose = {thigh:pair([.04,-.07,-1]),shin:pair([.05,-.02,-1]),foot:pair([.06,-.07,-1]),pelvis:left}
export const sideLegs: Pose = {thigh:pair([.32,-.051,.95]),shin:pair([1,.024,-.3]),foot:pair([.15,0,1]),pelvis:up}
export const matArms: Pose = arms([[.36,-1,-.169],[.27,-1,-.104],[.22,-1,-.046]])
export const chair = (armsPose:Pose=tableRest,h=0,b=0,t=0): Pose => ({...seated,...body(armsPose,h,b,t)})
export const sit = (p:Pose=relaxed,h=0,b=0,t=0): Pose => ({...lotus,...body(p,h,b,t)})
export const kneel = (p:Pose=relaxed,h=0,b=0,t=0):Pose => ({...knees,...body(p,h,b,t)})
export const back = (p:Pose=matArms,legs:Pose=supine):Pose => ({...legs,...body(p,-90)})
export const belly = (p:Pose=matArms,h=90):Pose => ({...prone,...body(p,h)})
export const quad = (p:Pose={}):Pose => ({...knees,...body({},80),arm:pair(down),elbow:pair(down),hand:pair(front),...p})
export const onSide = (p:Pose=forward,turn=0):Pose => ({...sideLegs,...body(p,0,81.5,turn),neck:right})

// Align the knees and palms on the ground through a rock back or a rib
// shift. The elbow poles keep the forearms behind the wrists and out of
// the torso during shoulder rotation.
export function groundedHands(p:Pose,width=.214,z=.56,hand:V=front):Pose {
 const k=norm(p.thigh?.[0]??down)
 const hip=.10-k[1]*.45
 const dz=-.45*k[2]
 const wrist:V=[width,.035-hip,z-dz]
 return {...p,offset:[0,0,dz],...arms(aim(p,wrist,[.26,0,-1],hand),
   aim(p,mirror(wrist),[-.26,0,-1],mirror(hand),-1))}
}
export const chin = (amount:number):Pose => ({neck:pitch(amount*.45)(up),gaze:pitch(amount)(front)})
export const look = (amount:number):Pose => ({neck:up,gaze:yaw(amount)(front)})
export const tip = (amount:number):Pose => ({neck:lean(amount)(up),gaze:front})
export const stationary = (p:Pose={}):Pose => ({...relaxed,...p})
export const chairOpts: Opts = { position:'seated',gear:['chair'],support:'seated' }
export const seatedOpts: Opts = {position:'seated',contacts:['feet','hands','shins','hips','thighs']}
export const wallOpts: Opts = {gear:['wall']}
export const doorOpts: Opts = {gear:['doorway']}
export const kneelOpts: Opts = {position:'kneeling',contacts:['feet','knees','shins']}
export const quadOpts: Opts = {position:'quadruped',contacts:['feet','knees','shins','hands']}
export const supineOpts: Opts = {position:'supine',contacts:['feet','hips','back','shoulders','head','hands','elbows','forearms']}
export const bellyOpts: Opts = {position:'prone',contacts:['feet','shins','knees','thighs','hips','abdomen','chest','forearms','hands','elbows','head']}
export const sideOpts: Opts = {position:'side-lying',contacts:['feet','shins','knees','thighs','hips','back','shoulders','forearms','elbows','hands','head']}
type Opts = Partial<Pick<Exercise,'kind'|'unilateral'|'position'|'gear'|'contacts'|'rarity'|'level'|'seconds'|'angle'|'aliases'|'breathe'|'support'>>
export const one:Opts={unilateral:true}, flow:Opts={kind:'mobility',seconds:30}, bothFlow:Opts={kind:'dynamic',seconds:30}
const arr = (m:Muscle|Muscle[]) => Array.isArray(m)?m:[m]
export function exercise(id:string,name:string,primary:Muscle|Muscle[],secondary:Muscle|Muscle[],poses:Pose[],
  setup:string,move:string,avoid:string,easier:string,options:Opts={}):Exercise {
  const kind=options.kind??'static'
  const breath = kind==='release'?'Breathe slowly. Use less pressure if your breath catches.':
    kind==='static'?'Inhale gently through the nose. Soften into the hold as you exhale.':
      kind==='dynamic'?'Keep breathing in rhythm with the movement. Leave your jaw relaxed.':
        'Exhale through the movement. Inhale as you return to the start.'
  return {id:'up-'+id,name,primary:arr(primary),secondary:arr(secondary),kind,gear:[],position:'standing',
    contacts:['feet'],level:1,rarity:2,unilateral:false,seconds:25,setup,move,breathe:breath,avoid,easier,...options,
    poses:poses.map(p=>{
      // Normalize each segment before interpolation so the scale of a source
      // direction does not alter the apparent speed of the joint.
      const out:Pose={...p}
      for(const key of ['arm','elbow','hand','thigh','shin','foot'] as const) {
        const dirs = p[key]; if(dirs) out[key]=[norm(dirs[0]),norm(dirs[1])]
      }
      for(const key of ['spine','shoulders','pelvis','neck','gaze'] as const){
        const d=p[key]; if(d)out[key]=norm(d)
      }
      return out
    })}
}
