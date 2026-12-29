import type { Pose, V } from './types'
import {
  add, air, anchor, arc, arms, band, bentSupine, cable, chairLegs, cs, down, ex,
  flat, floor, floorArms, forearms, front, hands, hang, highPlank,
  kneel, legs, one, pair, plank, planted, prone, reverse, scale, seated, side, sn, solve,
  standing, toes, torso, trunk, twist, up
} from './gym-rig'

export function forearm(t:number,knees=false):Pose{
  const angle=knees?17.38:4.48, d=sn(angle),c=cs(angle)
  return {
    ...torso(90-angle),...legs([.04,-d,-c],knees?[.04,.181,-1]:[.04,-d,-c],knees?[.06,-.32,-1]:[.06,-.964,-.26]),
    ...arms([.022,-1,t],[-.045,-.034,1],[0,-.045,1]),
    offset:[0,0,-.315*t]
  }
}
function lowPlankStart():Pose{
  const p=forearm(.02,true)
  return {
    ...p, ...torso(88),...legs([.06,-.775,-1],[.05,.08,-1],[.02,-.09,-1])
  }
}
const plankHold=[lowPlankStart(),forearm(.03,true),forearm(.014)]
const bodySaw=[forearm(.22),forearm(.022),forearm(-.184)]
const highHold=[highPlank(.603,.229,.077,.47,{knees:true}),highPlank(.604,.229,.077,.47)]
const frontBase=highPlank(.596,.231,.1,.61,{feetWidth:.17})
function shoulderTap(base:Pose):Pose[] {
  return [base,...[.5,1].map((t):Pose=>{
    const [a,e]=solve([.026-.335*t,-.564+.457*t,-.082+.07*t],[.14,-1,-.54],.315,.27)
    return {...base,arm:[a,base.arm![1]],elbow:[e,base.elbow![1]],
      hand:[[-.12-.74*t,-.06+.54*t,1-.94*t],base.hand![1]]}
  })]
}
const tap=shoulderTap(frontBase)
const plankReach=[frontBase,...[.5,1].map((t):Pose=>({
  ...frontBase,arm:[arc(-11+117*t),frontBase.arm![1]],
  elbow:[arc(-3+99*t),frontBase.elbow![1]],hand:[arc(86+4*t),frontBase.hand![1]]
}))]
const toeTap=[0,.5,1].map((t):Pose=>({
  ...frontBase,thigh:[[.17+.54*t,-.246-.045*t,-1],frontBase.thigh![1]],
  shin:[[.17+.49*t,-.246-.045*t,-1],frontBase.shin![1]],foot:[[.067,-.96,-.24],frontBase.foot![1]]
}))
const bear:Pose={...torso(81),...arms([.049,-1,.026],[.033,-1,.04],[0,-.09,1]),
  ...legs([.086,-1,.136],[0,.406,-1],[0,-.95,-.22])}
const quad:Pose={...torso(79),...arms([.03,-1,0],[.05,-1,.07],[0,-.08,1]),
  ...legs([0,-1,0],[0,.09,-1],[0,-.05,-1])}
const bearHover=[quad,bear]
const bearShoulder=shoulderTap(bear)
const birdDog=[0,.5,1].map((t):Pose=>({
  ...quad, arm:[arc(2+t*94),quad.arm![1]],elbow:[arc(6+t*88),quad.elbow![1]],
  hand:[[.033,-.07,1],quad.hand![1]],
  thigh:[down,arc(-94*t)],shin:[[0,.09,-1],arc(-96-5*t)],
  foot:[[0,-.05,-1],[0,-.09-.55*t,-1]]
}))
const elbowKnee=[0,.5,1].map((t):Pose=>({
  ...quad,arm:[[-.48*t,-1,.55-1.07*t],quad.arm![1]],elbow:[arc(70+16*t),quad.elbow![1]],
  hand:[arc(75+21*t),quad.hand![1]],thigh:[down,[-.06+.19*t,-1,.174+1.65*t]],
  shin:[[0,.09,-1],arc(-102+26*t)],foot:[[0,-.05,-1],[0,-.44,-1]]
}))
function flank(knees:boolean,dip=0,raise=0):Pose{
  const a=knees?22.5:15.05
  const p=a+dip,s=sn(p),c=cs(p)
  // The lower elbow and foot (or padded knee) remain grounded as the hips rise.
  const y=.36-.55*s+.2*c
  const d=(y-.095*cs(a)-(knees?.062:.09))/(knees?.45:.89)
  const l=Math.sqrt(1-d*d)
  const upper:V=[0,-d*cs(raise)+l*sn(raise),l*cs(raise)+d*sn(raise)]
  return {
    spine:[0,s,-c],shoulders:[0,-c,-s],pelvis:[0,-cs(a),-sn(a)],gaze:[1,0,0],
    arm:[down,up],elbow:[[1,-.034,0],up],hand:[[1,-.07,0],up],
    thigh:[[0,-d,l],upper],
    shin:knees?[[-1,.054,0],[-1,.054,0]]:[[0,-d,l],upper],
    foot:knees?[[.03,.04,1],[.03,.04,1]]:pair([1,0,0],[1,0,0])
  }
}
const flankBase=flank(false)
const sideStart:Pose={...flank(false,21.36),arm:[down,[.92,.1,0]],elbow:[[1,-.035,0],[.36,.1,-.93]]}
const sideKnee:Pose={...flank(true,13.91),arm:[down,[.72,.1,1]],elbow:[[1,-.035,0],[-.52,-.1,1]]}
const sideCfg={...one,position:'side-lying' as const,contacts:[...side,'shoulders' as const,'head' as const],angle:56}
const supineTable:Pose={...torso(-90),...legs(up,front,up),...arms(up)}
const deadBug=[0,.5,1].map((t):Pose=>({
  ...supineTable,arm:[arc(180+64*t),up],elbow:[arc(180+67*t),up],
  thigh:[up,arc(180-67*t)],shin:[front,arc(90+17*t)],foot:[up,up]
}))
const heelDrops=[0,.5,1].map((t):Pose=>({
  ...supineTable,...floorArms,thigh:[arc(180-49*t),up],
  shin:[arc(90-45*t),front],foot:[arc(180-45*t),up]
}))
const deadPress:Pose[]=[0,.5,1].map((t):Pose=>({
  ...supineTable,
  arm:[[-.43,.35,1],[0,.48,-1]],elbow:[[-.49,.72,1],[0,.36,-1]],hand:[[-.18,.98,.17],[0,.26,-1]],
  thigh:[arc(165-49*t),[0,1,-.176]],shin:[arc(92+5*t),[0,.13,1]]
}))
const curlUp=[0,.5,1].map(t=>({
  ...bentSupine,...torso(-90+17*t),neck:[0,.19+.42*t,-1] as V,
  ...arms([.13,.14,1],[-.09,.21,1])
}))
const twistCrunch=[0,.5,1].map(t=>({
  ...bentSupine,...twist(-88+13*t,-27*t),neck:[-.066*t,.22+.38*t,-1] as V,
  ...arms([.14,.28,1],[-.04,.36,1])
}))
const reverseCrunch=[0,.5,1].map((t):Pose=>({
  ...supineTable,...floorArms,...torso(-90-8*t),neck:[0,0,-1],gaze:up,
  ...legs([.045,1,-.369*t],[.026,.317*t,1],up)
}))
const footReach=[0,.5,1].map(t=>({
  ...supineTable,...torso(-90+15*t),neck:[0,.25+.35*t,-1] as V,
  ...legs([.048,1,.037],[.012,1,.163],front),...arms([.02,1,.41],[-.12,1,.76])
}))
const heelTouch=[0,.5,1].map((t):Pose=>({
  ...bentSupine,...torso(-83,0,16*t),neck:[.19*t,.34,-1],
  arm:[[.3,.027,1],[-.63,.1,1]],elbow:[[.08,-.29,1],[-.28,-.04,1]]
}))
const longHover:Pose={...flat,...torso(-76),neck:[0,.57,-1],
  ...legs([.044,.57,1],[.01,.432,1],up),...arms([.3,.01,1],[.15,-.08,1])}
const tuck:Pose={...supineTable,...torso(-79),neck:[0,.46,-1],...arms([.44,.14,1],[.08,.114,1])}
const straightLift=[62,47,29].map(a=>({
  ...flat,...legs([.028,sn(a),cs(a)],[.028,sn(a-9),cs(a-9)],toes(0,-a-64))
}))
const bicycleHalf:Pose={...twist(-78,-21),neck:[-.2,.48,-1],
  ...legs(up,front,up),thigh:[[0,.5,1],[0,1,-.45]],shin:[[0,.33,1],[0,.22,1]],
  ...arms([.68,.64,.65],[-.42,.84,-.32])}
const flutter:Pose={...longHover,thigh:[arc(123),arc(107)],shin:[arc(119),arc(99)],foot:[arc(128),arc(111)]}
const hipTuck=[0,.5,1].map((t):Pose=>({
  ...torso(-28+13*t),...arms([.43,-1,-.079],[.26,-1,-.06],[.24,-.1,1]),
  ...legs([.08,.22+.7*t,1-.34*t],[.043,-.19-.69*t,1-.44*t],toes(6,-32+20*t)),
  lift:.038
}))
const seatedMarch=[0,.5,1].map((t):Pose=>({
  ...chairLegs,...arms([.35,-1,0],[-.29,-1,.21],[0,-.33,1]),
  thigh:[[.083,-.03+.525*t,1],chairLegs.thigh![1]],
  shin:[arc(5*t),chairLegs.shin![1]]
}))
const hanging:Pose={...torso(-4),...arms([.133,1,.145],[.095,1,.25],[0,1,.11])}
const hangFromBar=(pose:Pose)=>anchor(pose,'wristL',[.267,2.185,.104])
const hangingKnee=[0,.25,.5,.75,1].map(t=>hangFromBar({...hanging,...legs([.067,-cs(88*t),sn(88*t)],[.036,-1,-.112],toes(3,17))}))
const hangingTuck=[0,.25,.5,.75,1].map(t=>hangFromBar({...hanging,...legs([.057,-cs(73*t),sn(73*t)],[.036,-cs(49*t),sn(49*t)],toes(3,15-46*t))}))
function pressOut(t:number):Pose{
  const [a,e]=solve([-.151,-.123+.118*t,.187+.368*t],[.2,-1,-.19],.315,.27)
  return arms(a,e,[0,.07,1])
}
const pallof=[0,.5,1].map(t=>({...standing(.239,11),...pressOut(t)}))
const pallofHalf=[0,.5,1].map((t):Pose=>({
  thigh:[down,front],shin:[[0,.075,-1],[0,-1,.04]],foot:[[0,-.02,-1],front],
  ...pressOut(t)
}))
function chopPath(rising:boolean):Pose[] {
  return [0,.25,.5,.75,1].map((t):Pose=>{
    const v=rising?1-t:t, yaw=34-68*t
    const base=torso(5+11*v,yaw)
    const forward:V=[sn(yaw),0,cs(yaw)]
    const target=add(scale(forward,.495-.179*v*v),[0,.126-.489*v,0])
    const [a,e]=solve(add(target,scale(base.shoulders!,-.15)),add([0,-1,0],scale(base.shoulders!,.47)),.315,.27)
    const [b,f]=solve(add(target,scale(base.shoulders!,.15)),add([0,-1,0],scale(base.shoulders!,-.47)),.315,.27)
    const h=add(forward,[0,.32-.95*v,0])
    return {...planted(.207,.864-.115*v,.023+.135*v,12),...base,
      arm:[a,b],elbow:[e,f],hand:[h,h]}
  })
}
const inclineChop=chopPath(false)
const liftChop=chopPath(true)
const pikeRoll=[0,.5,1].map((t):Pose=>({
  ...torso(18+24*t),...legs([.05,-1,-.12*t],[.06,.087,-1],[0,-.06,-1]),
  ...arms([.25,-1,.55+.81*t],[-.13,-.39+.29*t,1])
}))
const ballPlank=[0,.5,1].map(t=>({
  ...torso(64-5*t),...legs([.081,-.46,-1],[.078,-.46,-1],[0,-1,-.19]),
  ...arms([.04,-1,.168+.36*t],[-.24,.037,1])
}))
const oppositeReach=[0,.5,1].map((t):Pose=>({
  ...torso(89-5*t), neck:[0,.062,1],
  arm:[[.31,-.035+.16*t,1],[-.34,-.063,1]],elbow:[[.139,-.04+.17*t,1],[-.15,-.08,1]],
  thigh:[[.075,.01,-1],[-.075,.02+.167*t,-1]],shin:[[0,.044,-1],[0,.035+.164*t,-1]],
  foot:[[0,-.12,-1],[0,-.1,-1]]
}))
const floorTuck={...seated,contacts:['feet','hands','hips','knees','shins','thighs'] as NonNullable<typeof seated.contacts>}
export const gymCore=[
  ex('Forearm plank',trunk,['glutes','shoulders'],[],[1,1,3,1],plankHold,
    'Kneel and set your elbows below your shoulders. Keep forearms parallel and hands relaxed. Step back onto the balls of your feet.',
    'Press down through your forearms. Make a long line from your head through your heels, gently tightening your glutes. Hold and lower the knees to finish.',
    air.hold,'Keep your gaze on the floor. Stop before your lower back sags or shoulders hurt.','Leave your knees on the floor and hold for less time.',{position:'plank',contacts:forearms,angle:64,timed:true,seconds:25,aliases:['Plank','Elbow plank']}),
  ex('Kneeling forearm plank',['abs'],['obliques','shoulders'],[],[1,2,2,1],[lowPlankStart(),forearm(.03,true)],
    'Start on padded knees and forearms. Place elbows under your shoulders and keep both forearms parallel.',
    'Move your knees back until they line up with your hips and shoulders. Press your forearms down gently and hold the line.',
    air.hold,'Avoid arching at the waist or tucking the head. Cushion the knees and elbows.','Shorten the lever by bringing the knees forward.',{position:'plank',contacts:forearms,timed:true,seconds:18,angle:68,aliases:['Knee plank']}),
  ex('High plank',['abs','shoulders'],['obliques','triceps'],[],[1,1,3,1],highHold,
    'Set your hands beneath the shoulders with fingers spread. Step both feet back one at a time.',
    'Push the floor away and keep the front ribs drawn in. Hold a straight line from head to heels, then lower your knees gently.',
    air.hold,'Do not lock the elbows or let the head drop. Stop if your wrists become uncomfortable.','Hold a high plank with hands on a stable bench.',{...hands,timed:true,seconds:22,aliases:['Straight arm plank']}),
  ex('Plank body saw',['abs'],['shoulders','obliques','glutes'],[],[2,4,2,8],bodySaw,
    'Set up in a forearm plank with elbows below the shoulders and toes pressing into the floor.',
    'Rock your body a few centimetres forward over the elbows. Ease back the same distance using the ankles as a pivot. Keep a long spine.',
    'Exhale through the small shift and inhale as you return.','Keep the pelvis in line. Shorten the movement before the low back starts to arch.','Hold a stationary forearm plank.',{position:'plank',contacts:forearms,angle:75,aliases:['Body saw']}),
  ex('Plank shoulder tap',['obliques','abs'],['shoulders','triceps'],[],[2,2,2,8],tap,
    'Find a high plank with your feet a little wider than hip-width. Press the right palm into the floor.',
    'Lift your left hand and touch your right shoulder. Set it back directly below the left shoulder. Keep both hip bones facing down.',
    'Exhale on each touch. Breathe in as the hand lands.','Widen the feet if you start to twist. Do not shrug into the support shoulder.','Put your hands on a high, fixed surface.',{...hands,...one,angle:27,aliases:['Shoulder taps']}),
  ex('Plank forward reach',trunk,['shoulders','glutes'],[],[2,3,2,6],plankReach,
    'Begin in a high plank with palms below the shoulders and feet spaced for balance. Brace gently.',
    'Reach the left arm forward while pressing the right hand into the floor. Stop at shoulder height and set the hand back down.',
    air.core,'Avoid turning the hips or raising your chin. Keep a small range if the back starts to dip.','Keep both knees on the floor for a supported reach.',{...hands,...one,angle:47,aliases:['Plank reach']}),
  ex('Plank side toe tap',['abs','abductors'],['obliques','shoulders'],[],[2,3,2,8],toeTap,
    'Start in a high plank with hands planted beneath the shoulders. Keep both feet at a comfortable width.',
    'Tap the left foot a short step out to the side and bring it back. Keep your belt line steady and the toe close to the floor.',
    'Breathe out as your foot travels sideways. Breathe in as it comes back.','Take a short controlled step. Avoid bouncing, swinging the trunk or lifting the hips.','Place your hands on a solid incline.',{...hands,...one,angle:147,aliases:['Step-out plank jack']}),
  ex('Bear plank',trunk,['quads','shoulders'],[],[2,2,2,1],bearHover,
    'Place hands below shoulders and knees below hips. Tuck both toes under and spread the load across your palms.',
    'Press the ground away until both knees hover just off the floor. Keep the back parallel to the ground. Hold and then lower gently.',
    air.hold,'Avoid raising the hips into a peak. Keep soft elbows and stop if your wrists feel strained.','Unload one knee at a time while the other stays down.',{...hands,position:'quadruped',angle:59,timed:true,seconds:15,aliases:['Bear hover','Beast hold']}),
  ex('Bear shoulder tap',['abs','obliques'],['quads','shoulders','triceps'],[],[3,4,2,5],bearShoulder,
    'Start in a stable bear hover, knees barely above the ground. Widen your feet a little and keep the arms under the shoulders.',
    'Shift gently to the right palm, tap your right shoulder with the left hand and replace it. Keep both knees at the same height.',
    'Exhale at the tap, inhale as the palm returns.','Keep the chest facing down. Put your knees down if your weight shifts suddenly or the wrist feels uncomfortable.','Do the taps with the knees down.',{...hands,position:'quadruped',...one,angle:34}),
  ex('Bird dog',['abs','glutes'],['lower back','obliques','shoulders'],[],[1,1,2,7],birdDog,
    'Start on all fours, with knees under hips and hands below shoulders. Brace gently and look at the floor.',
    'Reach the left arm forward and the right heel back. Pause at torso height. Return hand and knee softly without shifting your weight.',
    air.core,'Keep the hip bones facing down. Reach farther rather than lifting high or arching your back.','Reach with just one limb at a time.',{...hands,position:'quadruped',...one,angle:64,aliases:['Quadruped opposite arm and leg raise']}),
  ex('Quadruped cross crunch',['abs','obliques'],['hip flexors','shoulders'],[],[2,3,2,8],elbowKnee,
    'Kneel with hands below shoulders. Float your left hand forward and lift your right knee a little.',
    'Draw your left elbow and right knee toward the space beneath your ribs. Bring them only as close as you can without collapsing. Return slowly.',
    'Breathe out as the knee and elbow approach. Inhale as they separate.','Keep the support shoulder active. Do not force elbow and knee to touch.','Slide the toes forward with your other hand still on the floor.',{...hands,position:'quadruped',...one,angle:57,aliases:['Bird dog crunch']}),
  ex('Side plank',['obliques','abductors'],['abs','shoulders'],[],[2,1,2,1],[sideStart,flankBase],
    'Lie on your left side with the left elbow under your shoulder and forearm pointing forward. Stack your feet or place them slightly apart.',
    'Press into the forearm and outside of the lower foot to lift your hips. Reach the other arm upward. Hold with both hips stacked, then lower slowly.',
    air.hold,'Do not sink into the lower shoulder. Stop if your waist sags or your neck feels strained.','Use the lower knee for support.',{...sideCfg,timed:true,seconds:18}),
  ex('Knee side plank',['obliques'],['abductors','shoulders'],[],[1,2,2,1],[sideKnee,flank(true)],
    'Lie on your left side with knees bent and stacked. Rest your left forearm in front of you and line up the elbow under the shoulder.',
    'Lift your hips until knees, hips and shoulders are aligned. Keep the top hip directly above the lower hip. Hold briefly and release.',
    air.hold,'Keep your head in line with the spine. Avoid rolling onto your front shoulder.','Use a shorter hold and rest longer between lifts.',{...sideCfg,timed:true,seconds:15,aliases:['Modified side plank']}),
  ex('Side plank hip dip',['obliques'],['abductors','shoulders','abs'],[],[2,3,2,7],
    [flankBase,flank(false,4),flank(false,8)],
    'Start in a left forearm side plank with the support elbow below the shoulder. Keep both feet steady.',
    'Lower the left hip a few centimetres without touching down. Press through the forearm and outer foot to return to a straight side line.',
    'Inhale on the dip. Exhale to lift through your waist.','Avoid leaning forward or pulling into the support shoulder. Keep each dip small.','Hold a stationary side plank with the knees bent.',sideCfg),
  ex('Side plank leg lift',['abductors','obliques'],['glutes','shoulders'],[],[3,4,2,5],
    [flankBase,flank(false,0,12),flank(false,0,24)],
    'Start in a left forearm side plank with your left shoulder supported and hips stacked. Only progress if the hold feels steady.',
    'Raise the top leg a short distance with toes facing forward. Pause, then lower it to meet the supporting foot.',
    air.lift,'Avoid turning the top toes up or losing height at the waist. End the rep before you wobble.','Do a side-lying leg raise with hips on the floor.',sideCfg),
  ex('Dead bug',['abs'],['hip flexors','obliques'],[],[1,1,2,7],deadBug,
    'Lie on your back. Bring the knees above the hips and the shins parallel to the floor. Reach both hands toward the ceiling.',
    'Extend the right leg while the left arm reaches overhead. Stop where the ribs and pelvis stay quiet, then return to the start.',
    air.core,'Keep your neck relaxed and stop before your lower back arches. Do not force the heel to the floor.','Move only one arm or one leg at a time.',{...floor,...one,angle:65,aliases:['Deadbug']}),
  ex('Supine heel tap',['abs','hip flexors'],['obliques'],[],[1,2,2,8],heelDrops,
    'Lie face up with arms beside the hips. Stack the knees over the hips with a right angle at each knee.',
    'Maintain the bend as you lower your left heel toward the floor. Tap gently or stop short, then return the knee over the hip.',
    air.core,'Keep the pelvis still. Stay in a shorter range if your lower back starts to lift.','Plant the other foot on the floor.',{...floor,...one,angle:59,aliases:['Dead bug heel tap']}),
  ex('Cross-press dead bug',['abs','obliques'],['hip flexors'],[],[2,4,2,6],deadPress,
    'Lie on your back with knees over the hips. Bring your left palm toward the right thigh and press them lightly together. Reach the right arm overhead.',
    'Maintain the cross-body pressure as you slowly lengthen the left leg. Draw that knee back in and repeat before switching sides.',
    air.core,'Keep the shoulder blades heavy and use gentle hand pressure. Avoid a gap opening beneath the waist.','Leave the right arm on the floor and just tap the left heel.',{...floor,...one,angle:42}),
  ex('Crunch',['abs'],['obliques'],[],[1,1,2,12],curlUp,
    'Lie on your back with knees bent and feet planted. Reach your hands toward the knees and look diagonally toward the ceiling.',
    'Draw the front ribs toward your pelvis until the shoulder blades lift a little. Pause and lower them gently.',
    'Exhale through the curl. Inhale as your shoulders settle back down.','Keep your lower back supported. Avoid pulling the head forward or swinging the arms.','Use a smaller curl or practice the exhale with your head resting.',{...floor,aliases:['Abdominal crunch','Crunch (Bodyweight)']}),
  ex('Diagonal crunch',['obliques','abs'],['hip flexors'],[],[1,3,2,8],twistCrunch,
    'Lie face up with feet flat and knees bent. Reach both arms toward your thighs.',
    'Lift the left shoulder toward the right thigh, turning the upper rib cage just a little. Return the shoulders softly to the floor.',
    'Exhale through the diagonal curl and inhale on the return.','Keep both feet and the pelvis heavy. Do not pull your chin toward your chest.','Use a small straight crunch first.',{...floor,...one,angle:36,aliases:['Oblique crunch']}),
  ex('Reverse crunch',['abs'],['hip flexors','obliques'],[],[1,2,2,10],reverseCrunch,
    'Lie on your back with your head resting, knees above hips and shins horizontal. Press the arms lightly into the floor.',
    'Use a small pelvic roll to bring the knees toward the chest. Let the tailbone lift a few centimetres, then lower it slowly.',
    'Exhale as the tailbone rolls up. Breathe in as it settles.','Keep the shoulders down. Avoid throwing the legs overhead or rocking onto the neck.','Tilt the pelvis gently without lifting the hips.',{...floor,angle:69}),
  ex('Vertical toe reach',['abs'],['hip flexors'],[],[2,3,2,9],footReach,
    'Lie on your back with your legs raised and knees slightly bent. Extend both hands toward the ceiling.',
    'Curl your shoulders just off the ground, reaching toward your shins. Hold for a count before easing your upper back down.',
    'Exhale to reach. Inhale as you lower.','Keep your head comfortably supported by your neck. There is no need to touch the toes.','Bend the knees and reach toward your thighs.',{...floor,angle:58,aliases:['Toe touch crunch']}),
  ex('Side heel reach',['obliques','abs'],['hip flexors'],[],[1,3,2,9],heelTouch,
    'Lie with knees bent, heels within easy reach and arms long at your sides. Lift the shoulders a little while keeping the neck relaxed.',
    'Reach your left fingertips toward the left heel by shortening that side of your waist. Return to the centre without swinging.',
    'Exhale during the reach and inhale back to centre.','Avoid twisting the knees or lifting the head high. Stop if your neck tires.','Keep the shoulders resting and make a smaller side reach.',{...floor,...one,angle:29,aliases:['Heel touches']}),
  ex('Hollow body hold',['abs'],['hip flexors','quads'],[],[2,2,2,1],[tuck,longHover],
    'Lie face up with knees bent above the hips and arms reaching alongside your legs. Lift the shoulder blades a little.',
    'Brace and extend your legs diagonally until you feel your abdomen working. Keep the arms reaching forward. Hold only as long as your back stays comfortable.',
    air.hold,'Keep the legs high enough to hold your lower back steady against the floor. Bend your knees and rest your head before your back arches or neck tires.','Keep the knees tucked and shorten the hold.',{...floor,timed:true,seconds:15,angle:74,aliases:['Hollow hold']}),
  ex('Lying leg raise',['hip flexors','abs'],['quads'],[],[2,1,2,8],straightLift.reverse(),
    'Lie face up, arms at your sides, with the legs extended diagonally and knees soft. Choose a starting height that keeps your waist supported.',
    'Lift both legs toward vertical without swinging. Slowly return to the height at which your pelvis stays still.',
    'Exhale as the legs rise. Take a slow breath in as you lower.','Stop the descent before your low back lifts away from the floor. Keep a soft knee bend.','Use bent knees or alternate legs.',{...floor,angle:68,aliases:['Leg raise','Leg raises (Floor)']}),
  ex('Bicycle crunch',['abs','obliques'],['hip flexors'],[],[2,1,2,8],
    [bicycleHalf,tuck,reverse(bicycleHalf)],
    'Lie on your back with the knees lifted. Float the shoulder blades off the floor. Keep hands beside your head without pulling on it.',
    'Turn your left shoulder toward your right knee while lengthening the left leg. Switch through the centre. Count a full left and right sequence as one rep.',
    'Breathe out on each turn and inhale through centre.','Keep the turns small and slow. Stop if you pull on your neck or lose control of your lower back.','Plant both feet for diagonal crunches.',{...floor,angle:43,seconds:39}),
  ex('Flutter kicks',['hip flexors','abs'],['quads'],[],[2,2,2,1],[flutter,reverse(flutter)],
    'Lie on your back with both legs raised to a comfortable diagonal and arms reaching beside your hips. Brace gently.',
    'Make small alternating up-and-down kicks with soft knees. Keep both feet high enough to maintain steady contact under your waist.',
    air.hold,'Avoid wide swings or arching the back. Keep the head down if the neck feels tense.','Bend both knees and alternate heel taps.',{...floor,timed:true,seconds:15,angle:56}),
  ex('Seated knee tuck',['abs','hip flexors'],['quads'],[],[2,3,2,8],hipTuck,
    'Sit on the floor with knees bent and palms beside or just behind your hips. Keep your chest lifted and raise the feet a little.',
    'Bring the knees toward your chest as you sit taller. Extend your legs partway and lean back slightly without collapsing the spine.',
    'Exhale to tuck in. Inhale while extending the legs.','Keep your hands comfortable and avoid a long reach that pulls at your back.','Rest one foot down and alternate knees.',{...floorTuck,angle:63}),
  ex('Seated knee lift',['hip flexors','abs'],['quads'],['chair'],[1,2,2,10],seatedMarch,
    'Sit tall on a sturdy chair with your feet flat, hands resting on your thighs and shoulders relaxed.',
    'Raise your left knee a few inches while the other foot stays planted. Pause with a long spine and return the foot quietly.',
    air.lift,'Keep your weight even across both sitting bones. Avoid leaning backward or rounding the shoulders.','Lift only the heel or use a shorter hold.',{...seated,...one,angle:51,aliases:['Chair march']}),
  ex('Hanging knee raise',['abs','hip flexors'],['forearms','lats'],['pull-up bar'],[2,1,2,6],hangingKnee,
    'Use a fixed pull-up bar within safe reach. Wrap the thumbs around the grip and hang with the shoulders gently active and legs still.',
    'Bend your knees toward waist height without swinging. Pause briefly, then lower with control. Step down well before your grip fatigues.',
    'Exhale as the knees rise. Breathe in during the descent.','Keep the shoulders stable. Avoid building momentum or jumping off a high bar.','Practice seated knee lifts or reverse crunches.',{...hang,angle:56,aliases:['Hanging knee tuck']}),
  ex('Hanging leg raise',['abs','hip flexors'],['quads','forearms','lats'],['pull-up bar'],[3,2,2,5],hangingTuck,
    'Use a secure bar you can reach without jumping. Grip at shoulder width with thumbs wrapped, shoulders active and knees softly bent. Wait until your body is still.',
    'Raise both legs forward with a soft knee bend. Pause below horizontal, then lower slowly until the shoes are beneath you.',
    'Exhale to lift. Inhale as you bring the feet back.','Avoid swinging or forcing the legs high. Finish while your grip is strong and put both feet on a stable surface before letting go.','Use a bent-knee raise or a lying leg raise.',{...hang,angle:63}),
  ex('Pallof press',['obliques','abs'],['shoulders','glutes'],cable,[1,2,2,9],pallof,
    'Stand with your left side toward a pulley set at chest height. Hold one handle with both hands against the front of your chest.',
    'Press the handle straight ahead. Resist the cable pulling you sideways, pause for a count and return to your sternum.',
    'Exhale through the press and breathe in as the hands return.','Use less load if you turn or lean. Finish with the handle close to your chest. Step toward the pulley until the stack rests before turning around.','Press the handle only halfway out.',{...one,angle:32,aliases:['Pallof press (Cable)','Cable anti-rotation press']}),
  ex('Half-kneeling band press-out',['obliques','abs'],['glutes','shoulders'],band,[2,4,2,8],pallofHalf,
    'Check the band for damage and secure it on your left at kneeling chest height. Use light tension. Pad the left knee and plant the right foot ahead. Hold the band at your chest.',
    'Press both hands forward and keep the chest facing straight ahead. Pause and bring both hands slowly back to your chest.',
    air.push,'Keep your hips level and front knee steady. Move closer to the anchor to take tension off the band before releasing it or turning around.','Stand in a wider stance or reduce band tension.',{...one,position:'kneeling',contacts:[...kneel,'hands'],angle:33,aliases:['Half kneeling Pallof press']}),
  ex('High-to-low cable chop',['obliques','abs'],['shoulders','glutes'],cable,[2,3,2,9],inclineChop,
    'Stand beside a high pulley on your left. Grip the handle with both hands just above your left shoulder, clear of the face.',
    'Guide both hands diagonally toward the opposite hip while bending the knees a little. Turn through the ribs and hips together. Return slowly.',
    'Exhale on the diagonal pull. Inhale as you return.','Use light resistance. Allow the trailing heel to pivot naturally and avoid wrenching the lower back.','Use a short arc at chest height.',{...one,angle:17,aliases:['Cable woodchop','Woodchopper']}),
  ex('Low-to-high cable lift',['obliques','abs'],['shoulders','glutes'],cable,[2,3,2,9],liftChop,
    'Stand with the low cable on your left. Bend your knees slightly and take a two-handed grip near the left hip.',
    'Stand taller and sweep your hands toward the opposite shoulder in a controlled diagonal. Return to your hip at the same slow pace.',
    'Exhale as the hands rise. Inhale as they descend.','Keep the finish below eye height. Let your hips follow your shoulders instead of twisting the waist hard.','Lighten the cable and lift only to mid-chest.',{...one,angle:24,aliases:['Reverse cable chop']}),
  ex('Kneeling ball rollout',['abs'],['lats','shoulders','glutes'],['stability ball'],[2,3,2,7],pikeRoll,
    'Kneel on a padded surface with your forearms supported on a large stability ball. Start tall with ribs and hips aligned.',
    'Roll the ball a small distance away as your torso inclines. Keep a firm midsection and draw the elbows back underneath you.',
    air.core,'Use a stable ball on a non-slip floor. Avoid letting the lower back sag or rolling out beyond control.','Start with a small shift of weight onto the ball.',{position:'kneeling',contacts:[...kneel,'hands'],support:'forearm',angle:64,aliases:['Swiss ball rollout']}),
  ex('Stability ball plank',['abs','obliques'],['shoulders','glutes'],['stability ball'],[2,3,2,1],ballPlank,
    'Rest your forearms on a large stability ball on a non-slip floor. Step one foot back at a time, keeping your feet a little wider than the hips.',
    'Brace and keep your hips between the shoulders and heels. Hold the ball as steady as possible. Set your knees down first to finish.',
    air.hold,'Keep a clear area around the ball. Do not let your hips sag or your feet slide.','Stay on your knees or rest forearms on a fixed bench.',{position:'plank',contacts:plank,support:'forearm',timed:true,seconds:15,angle:64}),
  ex('Prone opposite reach',['glutes','lower back'],['shoulders','upper back'],[],[1,3,2,8],oppositeReach,
    'Lie face down with arms reaching comfortably ahead and legs long. Keep your forehead close to the ground and gaze down.',
    'Reach the left arm and right leg away from each other. Lift just clear of the floor, then return softly. Let both settle before the next reach.',
    'Breathe out as you lengthen and lift. Breathe in as you lower.','Keep the pelvis heavy and avoid throwing your head up or arching the lower back.','Lift one arm or one leg alone.',{...one,position:'prone',contacts:[...prone,'head','shoulders'],angle:59,aliases:['Alternating Superman','Swimmer']})
]
