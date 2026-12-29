import type {Exercise, V} from './types'
import {A,C,F,G,H,I,O,Q,S,X,catalog,flow,foot,mobile} from './lower-catalog'
import {bend, chair, chairLeg, cos, frames, front, hips, holdChair, leg, open, plant, pose, reach, sin, target, up, yaw} from './lower-rig'

export const rare:Exercise[]=[]
const grounded=catalog(rare,'standing',foot)
const sit=catalog(rare,'seated',foot,['chair'])

// Two feet stay planted. Hip translation is cancelled at each ankle to keep the feet anchored.
const cloud=(q:number)=>{
  const x=.128*q, arms=(side:number)=>reach([x*.78+side*.17,.32+side*q*.19,.39],
    [side,-1,-.28],side*q>0?up:front)
  return pose(plant(.809,0,.165-x,12),plant(.809,0,-.165-x,-12),bend(4,17*q),[arms(1),arms(-1)],{offset:[x,0,0]})
}
grounded('cloud-hands','Tai chi cloud hands in place',flow,[G,O,A],X,1,4,40,false,9,
  frames([-1,-.4,0,.4,1],cloud),
  'Stand a little wider than shoulder width. Soften your knees and hold your arms as if cradling a large ball.',
  'Float your weight to one side and turn your chest a little that way. Let that hand rise as the other falls. Reverse through center.',
  'Keep both soles down and kneecaps pointing along the feet. Only turn as far as the hips move comfortably.',
  'Rest your hands at waist height and make shorter weight transfers.',
  {aliases:['Yun shou','Wave hands like clouds'],breathe:'Inhale as you pass through center. Exhale slowly as you arrive over each foot.'})

grounded('bow-empty','Bow stance to empty stance',mobile,[I,H,G],C,1,5,30,true,47,
  frames([0,.33,.67,1],p=>{
    const z=.134+.205*p, h=.81+.005*p
    return pose(plant(h,-z,.023,15),plant(h,.464-z,-.025,-3,19*(1-p)),bend(5),
      reach(m=>[m.sign*.154,.325+.116*p,.271+.314*p],m=>[m.sign*.32,-1,-.44],up,.28),
      {offset:[0,0,z-.2]})
  }),
  'Take a short staggered stance with the rear foot turned out slightly. Set both heels down and hold your hands in front of your ribs.',
  'Move onto the front foot and send both palms forward. Rock back toward the rear hip, letting the front toes float while the heel stays down.',
  'Keep the feet on separate tracks. Stop before the rear heel lifts or the front knee tips inward.',
  'Shorten the step and leave the front toes touching throughout.',
  {aliases:['Tai chi bow and sit back','Gong bu to xu bu']})

grounded('hip-eight','Horizontal hip figure eight',mobile,[G,O,I],A,1,4,35,false,19,
  frames([-90,-45,0,45,90,135,180,225,270],a=>{
    const x=.096*sin(a), z=.05*sin(2*a), rot=8*cos(a)
    return pose(plant(.835,-z+.095*sin(rot),.111-x,8),plant(.835,-z-.095*sin(rot),-.111-x,-8),
      bend(2,0,-7*sin(a)),hips,{pelvis:yaw([1,0,0],rot),offset:[x,0,z]})
  }),
  'Place your feet just beyond hip width with knees soft. Set your hands at the sides of your pelvis.',
  'Guide one hip forward, out and around to the back. Pass through center and draw the other loop, like a small figure eight on the floor.',
  'Let the knees soften in turn. Keep both heels down and avoid a large twist through the lower back.',
  'Trace a small oval on each side and pause between them.',
  {aliases:['Dance hip eights','Horizontal figure 8 hips']})

grounded('kickstand-rotation','Kickstand hip rotation',mobile,[G,O],H,1,4,25,true,30,
  frames([-9,0,9],a=>{
    const q=.095*sin(a)
    return pose(plant(.845,.082+q,.026),plant(.787,-.258-q,-.069,-5,-21),
      bend(20,a),hips,{pelvis:yaw([1,0,0],a)})
  }),
  'Take a short step back with one foot. Keep its toes firmly planted. Rest both hands on your hips and make a shallow forward bow.',
  'Turn the pelvis and ribs together a few degrees toward the front thigh, then away. Keep weight on both feet throughout.',
  'Watch the front kneecap. If it wanders off the line of your toes, reduce the turn or stop.',
  'Stand taller and practice a tiny turn with the feet a little wider.',
  {aliases:['B stance hip airplane','Grounded hip airplane']})

grounded('plie-peel','Demi-plié with a heel peel',mobile,[C,F],Q,1,4,30,false,35,
  frames([-1,0,1],p=>{
    const footFor=(a:number)=>{
      const q=Math.max(0,p*a), dy=.078*q
      return plant(.771-dy,.04+.02*q,a*(.158+q*.008),a*23,-28*q)
    }
    return pose(footFor(1),footFor(-1),5,open)
  }),
  'Set your feet comfortably wide with a small turnout. Open your arms and bend both knees a little, following the direction of your toes.',
  'Keep the hips at one height. Roll one heel gently up onto the ball of the foot and down, then repeat on the other side.',
  'Keep the base of the big toe down. Avoid rising onto the toe tips, rolling the ankle out or deepening the squat.',
  'Stand a little taller and peel each heel just clear of the floor.',
  {aliases:['Barre heel peels','Plié prances']})

grounded('draw-bow','Qigong archer weight shifts',flow,[A,G],Q,1,5,35,false,7,
  frames([-1,-.5,0,.5,1],a=>{
    const x=.09*a
    const draw=(s:number)=>reach([s*(.154+.533*Math.max(0,s*a)),.465,.326-.178*Math.abs(a)],
      [s,-.53,-.42],s*a>0?up:front)
    return pose(plant(.779,0,.231-x,18),plant(.779,0,-.231-x,-18),bend(4,9*a),[draw(1),draw(-1)],
      {offset:[x,0,0],gaze:yaw(front,43*a)})
  }),
  'Start in a wide, shallow horse stance. Turn your feet out slightly and bring your hands near your chest.',
  'Shift gently toward one foot. Reach that arm sideways as the opposite elbow draws back, as if opening a bow. Return through center and change sides.',
  'Keep both thighs above horizontal. Let the head follow partway and avoid pulling the shoulders up.',
  'Use a narrower stance and let the hands travel only halfway.',
  {aliases:['Eight brocades bow','Baduanjin archer']})

grounded('hip-flexor-arc','Split-stance hip flexor arc',mobile,[I,A],G,1,4,30,true,33,
  frames([-45,-22,0,22,45],a=>{
    const x=.114*sin(a), z=.089*cos(a)
    return pose(plant(.785,-.303-z,.077-x,7,-14),plant(.822,.138-z,-.046-x,-5),bend(1,0,-8*sin(a)),
      hips,{offset:[x,0,z]})
  }),
  'Place the working foot a short step behind and a little out to the side. Keep the rear heel light and hands on your hips.',
  'Tuck the tailbone slightly. Sweep your hips in a small forward arc from one side to the other, feeling for a stretch at the front of the rear hip.',
  'Keep the front knee aligned with its toes. Back out if your waist arches or you feel a pinch in the front hip.',
  'Shorten the stance and reduce the sweep to an inch.',
  {aliases:['Hip flexor matrix','Standing half moon hip glide']})

grounded('ankle-scoop','Standing ankle semicircles',mobile,[C,F],S,1,4,25,true,22,
  frames([-65,-32,0,32,65],a=>{
    const x=.061*sin(a),z=.062*cos(a)
    const knee:V=[.026+sin(a)*.12,.1,1]
    return pose(target([.032-x,-.806,.062-z],knee),plant(.806,-.196-z,-.065-x,-19),
      bend(10,0,4*sin(a)),hips,{offset:[x,0,z]})
  }),
  'Set one foot slightly ahead of the other. Keep both heels heavy and hands at your hips.',
  'Soften the front knee. Float it in a small semicircle over the laces, moving from just inside center, forward and slightly outward. Reverse.',
  'Keep pressure under the heel and both sides of the forefoot. Stay well inside the edges of your shoe.',
  'Make a short glide straight over the second toe.',
  {aliases:['Standing dorsiflexion arc','Front ankle fan']})

sit('chair-hurdle','Seated low hurdle step',mobile,[I,O],A,1,4,30,true,27,
  frames([0,.25,.5,.75,1],p=>{
    const a=31*p, b=sin(180*p)
    return chair(plant(.44-.099*b,.45*cos(a),.45*sin(a),a,-6*b),chairLeg,0,holdChair)
  }),
  'Sit near the front of a firm chair. Hold its edges lightly. Imagine a low line beside one shoe.',
  'Lift the whole foot a little, carry it outward over the line and set it down. Lift it again to return over the same line.',
  'Let the thigh turn with the foot. Keep both sitting bones heavy and avoid swinging the leg.',
  'Bring the imaginary line closer to the shoe and make it almost flat.',
  {aliases:['Chair step overs','Seated hurdle mobility']})

sit('chair-stride','Seated runner’s stride',flow,[I,G],Q,1,5,30,true,64,
  frames([0,.5,1],p=>chair(plant(.282+.158*p,-.174+.62*p,.048,4,-72*(1-p)),chairLeg,bend(3,-11+22*p),
    [reach([.205,.164,.378-.367*p],[.57,-1,-1]),reach([-.204,.164,.011+.367*p],[-.57,-1,-1])])),
  'Sit securely at one side of an armless chair with the inside thigh supported. Place the outer foot slightly behind the knee, heel light.',
  'Move the outer leg forward to a flat foot as the opposite arm swings ahead. Guide the foot back onto the ball of the foot as the arms switch.',
  'Keep your weight on the seat. Stop before the moving knee nears the floor or the waist arches.',
  'Keep your hands on the seat and make a shorter step.',
  {aliases:['Seated gait swing','Chair hip extension march']})

grounded('wall-rear-sweep','Wall-supported back diagonal sweep',mobile,[I,O,G],A,1,4,25,true,54,
  frames([0,.5,1],p=>pose(leg(-12+7*p,22,0,-20,3+19*p),plant(.875,.032),6,
    reach(m=>[m.sign*.187,.389,.578],m=>[.5*m.sign,-1,-.28],up,.284))),
  'Face a wall with palms at chest height. Set one foot a few inches behind you, knee soft, and shift toward the front foot.',
  'Let the rear shoe clear the floor by a little. Trace a short arc from straight behind to a back diagonal and reverse slowly.',
  'Keep the pelvis facing the wall. Avoid rolling onto the outside of the supporting foot or arching your back.',
  'Rest the moving toes down at both ends of a shorter arc.',
  {gear:['wall'],support:'hands',aliases:['Standing hip extension fan','Supported rear arc']})

