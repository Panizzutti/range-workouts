import type { Pose, V } from './types'
import {
  DB, KB, air, arms, backRack, crossChest, cs, down, ex, forward, front, frontRack, goblet,
  hips, legs, one, pair, planted, prayer, rack, relax, seatSquat, sn, solve,
  squats, standing, stride, toes, torso
} from './gym-rig'

function squat(armsAt:Pose,width=.2,out=18,height=.47,back=.245,pitch=31):Pose[] {
  return [0,.5,1].map(t=>({
    ...(t ? seatSquat(.865-(.865-height)*t,back*t,pitch*t,width,out) : standing(width,out)),
    ...armsAt
  }))
}
const chairArms=arms([.12,-.3,1],[-.1,.4,1])
const splitArms=arms([.29,-1,.37],[-.7,.76,.44],[-.4,.84,.39])
const suitcase=arms([.29,-1,.02],[.13,-1,.05])
const rackArms=arms([.36,-1,.25],[.03,.96,.43])
const narrowStance=standing(.13,4)
function split(arm:Pose,gap:number,lean:number,depth:number,shift=0,step=0):Pose[] {
  const high=Math.sqrt(.88**2-(gap*.5)**2)
  return [0,.5,1].map(t=>{
    const lead=gap*.5-shift*t
    return {
      ...stride(high+(depth-high)*t,lead,lead-gap,32+35*t,.036,0,step),
      ...torso(7+lean*t), ...arm
    }
  })
}
function movingLunge(direction:'back'|'front',arm:Pose,load:boolean):Pose[] {
  const fwd=direction==='front', gap=load?.74:.8
  const spread=split(arm,gap,load?11:7,load?.52:.48,.125)
  const result:Pose[]=[{...narrowStance,...arm}]
  const knee:V=[0,-.8,.55],shin:V=[0,-.96,-.3]
  result.push({
    thigh:fwd ? [knee,down] : [down,[0,-1,-.25]],
    shin:fwd ? [shin,down] : [down,[0,-.67,-.75]],
    foot:fwd?[front,front]:[front,toes(0,39)],...arm
  })
  for(const p of spread) result.push({...p,offset:[0,p.offset?.[1]??0,(p.offset?.[2]??0)+(fwd?gap:0)]})
  return result
}
function lateralStance(arm:Pose,width:number,shift:number,height:number,back:number,pitch:number):Pose[] {
  return [0,.5,1].map(t=>{
    const x=t*shift, z=t*back
    const h=Math.min(Math.sqrt(.89**2-(width-.095+x)**2-z*z),.81+(height-.81)*t)
    const [l,s]=solve([width-.095-x,-h,z],[.32,0,1])
    const [r,u]=solve([-(width-.095)-x,-h,z],[-.32,0,1])
    return {thigh:[l,r],shin:[s,u],foot:pair(toes(19)),offset:[x,0,-z],...torso(pitch*t),...arm}
  })
}
function stepUp(lateral=false,rail=false):Pose[] {
  const gap=lateral?.27:.31, rise=.17
  return [0,.5,1].map(t=>{
    const x=(lateral?gap:.14)-.095
    const dx=lateral?x*t:0, z=lateral?0:gap*(1-t)
    const height=lateral?.704+.181*t:.68+.205*t
    const [l,s]=solve([x-dx,-height,z],[.13,0,1])
    const [r,u]=solve([-x*(1-t)-.02*t,-height-rise+.19*t, z-(lateral?0:gap)*(1-.82*t)],[.01,0,1])
    return {
      thigh:[l,r],shin:[s,u],foot:pair(toes(lateral?7:2)),offset:[dx,0,-z],lift:.19*t,
      ...torso((lateral?9:17)*(1-t)),
      ...(rail?{arm:pair([.66,-1,-.126],[-.75,-.66,.25]),elbow:pair([-.38,-1,.36],[-.81,.15,.54])}:hips)
    }
  })
}
const skater = (arm:Pose):Pose[] => [0,.5,1].map(t=>{
  const [l,s]=solve([.025,-.884+.28*t,.22*t],[.06,0,1])
  return {
    ...torso(6+t*32),thigh:[l,[-.14,-1,-.28-.28*t]],shin:[s,[0,-.64+.57*t,-1]],
    foot:[front,toes(0,56)], offset:[-.025,0,-.22*t], ...arm
  }
})
const wallSit: Pose[]=[0,.55,1].map(t=>({
  ...planted(.19,.8-.28*t,.38,8),...torso(0),...relax
}))
const squatCalf=squat(prayer,.17,12,.54,.2,25)
const narrowSquat=squat(goblet,.125,8,.534,.183,18)
const tallBox:Pose={...legs([.12,-.15,1],[0,-1,-.04],toes(7)),...torso(12),...chairArms,offset:[0,0,-.43]}
const wallReach=arms([.28,-.38,1],[.08,.67,1],[0,1,0])
const assistedSplit=split(hips,.76,9,.52,.12).map((p,t)=>({
  ...p,hand:pair([-.1,-1,.2],[-.9,.45,.16]),
  arm:pair([.5,-1,-.12],[-.82,-.55+t*.16,.16]),elbow:pair([-.55,-.89,.44],[-1,.1+t*.31,.53])
}))
const stepTap:Pose[]=[0,.55,1].map(t=>{
  const [l,s]=solve([.025,-.885+.125*t,.112*t],front)
  return {
    ...torso(15*t),thigh:[l,[-.35,-1,.08]],shin:[s,[-.03,-1,0]],
    foot:[front,toes(0,-12)],offset:[0,0,-.112*t],lift:.13-.125*t,...forward
  }
})

export const gymLegs=[
  ex('Bodyweight squat',squats,['hamstrings','abs'],[],[1,1,3,10],
    [{...standing(.2,18),...relax},{...seatSquat(.69,.16,18),...chairArms},{...seatSquat(.455,.255,32),...forward}],
    'Stand with feet about shoulder-width apart. Let the toes turn out slightly.',
    'Send hips down and back as the arms reach forward. Keep pressure under both heels and the balls of your feet. Stand tall.',
    air.squat,'Stop before your heels lift or your knees cave in.','Sit down to a sturdy chair and stand back up.',{aliases:['Air squat','Squat (Bodyweight)'],angle:43}),
  ex('Chair sit-to-stand',squats,['abs','calves'],['chair'],[1,1,2,8],
    [tallBox,{...seatSquat(.576,.25,34,.15,9),...forward},{...standing(.15),...chairArms}],
    'Use a firm, non-slip chair secured so it cannot tip or slide. Sit near the front with both feet flat just behind your knees.',
    'Reach forward, bring your chest over your feet and press through the whole foot to stand. Return to a soft landing on the seat.',
    'Breathe out as you stand and in as you sit.','Keep the chair still and avoid dropping into it.','Use a higher seat and push gently on your thighs.',{position:'seated',angle:65,aliases:['Sit to stand','Chair squat']}),
  ex('Barbell back squat',squats,['abs','lower back','hamstrings'],rack,[2,1,3,6],
    squat(backRack,.215,19,.47,.262,34),
    'Set the hooks just below shoulder height and safeties just below your squat depth. Test both with an empty bar. Rest it on the muscles of your upper back, clear of the neck.',
    'Step back, brace and sit between your heels. Keep the bar balanced over midfoot as hips and shoulders rise together.',
    air.brace,'Keep both heels down. Stop before your pelvis tucks under or the bar tilts. Walk forward to both uprights, then lower the bar into both hooks before letting go.','Learn the pattern with a light goblet squat.',{aliases:['Back squat','Squat (Barbell)','High bar squat'],angle:49}),
  ex('Barbell front squat',squats,['upper back','abs'],rack,[2,2,3,6],
    squat(frontRack,.19,16,.47,.182,17).map((p):Pose=>({...p,neck:[0,1,-.04],gaze:front})),
    'Set hooks just below the shoulders and check safety height with an empty bar. Rest it across the front of your shoulders, elbows high and fingers guiding the bar. Stand and take a short step back.',
    'Keep your head neutral and elbows lifted as you sit between the feet. Drive up through the whole foot without losing the front rack.',
    air.brace,'Keep the weight off your wrists. Stop if your elbows drop. Keep them lifted as you walk the bar to both uprights and settle it into both hooks.','Hold a single light kettlebell against the sternum.',{aliases:['Front squat','Front Squat (Barbell)'],angle:48}),
  ex('Goblet squat',squats,['abs','biceps'],KB,[1,1,3,8],
    squat(goblet,.21,20,.445,.195,22),
    'Hold the sides of a kettlebell handle close to your chest. Plant both heels under your shoulders.',
    'Bend hips and knees together. Lower until you can still keep your chest tall, then push the ground away.',
    air.squat,'Keep the bell close. Avoid using the elbows to force your knees out.','Practice with your hands together and no weight.',{aliases:['Kettlebell goblet squat','Goblet Squat (Kettlebell)']}),
  ex('Sumo squat', ['adductors','glutes'],['quads','abs'],[],[1,2,2,12],
    squat(prayer,.345,32,.456,.183,18),
    'Take a comfortably wide stance and turn your toes out from the hips. Bring palms together.',
    'Drop your hips between your thighs. Track each knee toward its middle toes, then press outward through both feet to stand.',
    air.squat,'Narrow your stance if the inner thigh or hip pinches.','Use a smaller stance and a shallow bend.',{angle:17,aliases:['Wide stance squat','Plié squat']}),
  ex('Narrow goblet squat',['quads'],['glutes','abs'],KB,[2,3,3,8],narrowSquat,
    'Start with a light kettlebell at your sternum. Set feet under the hips with a small toe turn.',
    'Let the knees travel forward over the feet as the hips lower. Drive through the floor and finish tall.',
    air.squat,'Keep the entire sole down. Do not chase depth by rounding your back.','Open the stance until both ankles move freely.',{angle:57}),
  ex('Dumbbell suitcase squat',squats,['forearms','abs'],DB,[1,2,3,10],
    squat(suitcase,.178,12,.506,.19,22),
    'Hold one dumbbell beside each thigh with palms in. Leave room between the weights and your knees.',
    'Squat while the weights descend beside the shins. Push the floor away to bring hips and shoulders up together.',
    air.squat,'Keep both arms long and weights outside the legs. Avoid leaning to one side.','Practice the same squat without weights.',{angle:31,aliases:['Squat (Dumbbell)','Dumbbell squat']}),
  ex('Double dumbbell front squat',['quads','glutes'],['abs','shoulders'],DB,[2,3,3,8],
    squat(rackArms,.196,13,.485,.17,19),
    'Start with two light dumbbells at your shoulders and elbows pointing slightly forward.',
    'Bend knees and hips while keeping both weights stacked above the feet. Stand by driving evenly through both legs.',
    air.brace,'Keep the ribs down rather than arching to support the weights.','Use one light weight held at your chest.',{angle:43}),
  ex('Landmine squat',squats,['abs','upper back'],['landmine','barbell'],[2,3,3,8],
    [0,.5,1].map(t=>({
      ...(t?seatSquat(.87-.4*t,.27*t,8+14*t,.206,17):standing(.206,17)),
      ...arms([.15,-.9,.65+.16*t],[-.83,.94-.15*t,.54+.16*t])
    })),
    'Lock the bar into a landmine pivot. Start unloaded and use a landmine stand or a partner to bring the free end to chest height. Face the anchor and cup the end with both hands.',
    'Bend the knees as you sit back slightly and let the bar arc forward. Press through both feet to stand.',
    air.squat,'Keep your elbows under the bar. Use a collar if adding plates. Return the bar to its stand or partner with both hands before relaxing your grip.','Start with a bodyweight squat holding the hands in front.',{angle:62}),
  ex('Box squat',['glutes','quads'],['hamstrings','abs'],['box'],[1,2,3,10],
    [{...standing(.22,16),...crossChest},{...seatSquat(.682,.24,27,.22,16),...crossChest},{...seatSquat(.51,.365,31,.22,16),...crossChest}],
    'Stand a short step in front of a stable box set around knee height. Fold your forearms over your chest.',
    'Reach your hips back until they touch the box. Pause with tension still in your feet, then stand without rocking.',
    air.squat,'Touch softly. Do not collapse onto the box or rock back for momentum.','Raise the target and use your arms for balance.',{angle:66,support:'hip'}),
  ex('Wall sit',['quads'],['glutes','calves'],['wall'],[1,1,3,1],wallSit,
    'Lean your back against a smooth, solid wall. Walk your feet forward until your heels are clear of the wall.',
    'Slide down to a comfortable knee bend and hold. Keep weight distributed across both feet. Slide back up before form slips.',
    air.hold,'Do not press your hands into your knees. Choose a height where the knees feel comfortable.','Slide only a few inches down the wall.',{timed:true,seconds:25,support:'back',angle:64}),
  ex('Squat to calf raise',['quads','calves'],['glutes','feet'],[],[1,3,2,10],
    [squatCalf[0],squatCalf[2],squatCalf[0],{...standing(.17,12),foot:pair(toes(12,33)),offset:[0,0,.065],...prayer}],
    'Stand hip-width with palms together and a steady point to look at.',
    'Lower into a small squat, stand completely, then roll onto the balls of both feet. Lower your heels gently before the next squat.',
    'Inhale into the squat and exhale through the rise.','Keep feet parallel to the floor while squatting. Lift heels only once you are upright.','Separate the squat and the heel raise with a short pause.',{angle:53}),
  ex('Split squat',squats,['calves','adductors'],[],[1,1,3,8],
    split(hips,.76,7,.49,.11),
    'Step your left foot forward and lift the right heel. Keep your feet on two separate tracks.',
    'Bend both knees and lower the rear knee toward the floor without touching. Press through your lead foot and return to the same stance.',
    air.squat,'Keep the front heel planted and the pelvis facing straight ahead.','Reduce the depth and hold a wall for support.',{...one,angle:62,aliases:['Stationary lunge']}),
  ex('Wall-supported split squat',['quads','glutes'],['calves'],['wall'],[1,2,2,8],assistedSplit,
    'Stand beside a wall with your right hand touching it lightly. Slide the left foot ahead and lift your right heel.',
    'Bend the front knee as the back knee lowers. Use the wall to stay steady, then push through your left foot to rise.',
    air.squat,'Avoid pulling or pushing yourself up with your hand. Keep the rear knee clear of the ground.','Make the knee bend smaller and widen the tracks slightly.',{...one,angle:48}),
  ex('Dumbbell split squat',squats,['hamstrings','forearms'],DB,[2,2,3,8],
    split(suitcase,.82,13,.505,.112),
    'Take a long split stance with left foot forward and a light dumbbell beside each hip.',
    'Lean forward a little from the hips. Bend both knees, keeping the weights still, then drive through your front foot to stand.',
    air.brace,'Avoid banging the bells into your knees or letting the rear knee hit the floor.','Remove the dumbbells and practice the stance.',{...one,angle:54}),
  ex('Rear-foot elevated split squat',['glutes','quads'],['adductors','hamstrings'],['step'],[2,2,3,7],
    [0,.5,1].map(t=>({
      ...stride(.82-.35*t,.31-.12*t,-.55-.12*t,47+41*t,.04,.175),...torso(10+14*t),...splitArms
    })),
    'Rest the ball of the right foot on a low, stable step. Keep the left foot far enough ahead to stay flat.',
    'Lower your back knee while the front leg carries most of your weight. Press through the left foot to rise. Step down carefully.',
    air.squat,'Keep your pelvis level. Avoid pushing off the rear leg or dropping the back knee onto the floor.','Leave the back foot on the floor for a regular split squat.',{...one,angle:58,support:'toes',aliases:['Bulgarian split squat','RFESS']}),
  ex('Front-foot elevated split squat',['glutes','quads'],['calves','adductors'],['step'],[2,3,3,8],
    split(crossChest,.83,17,.5,.093,.092),
    'Place the whole left foot on a low step, about a hand-width high. Set the right foot back on its toes.',
    'Drop vertically into the split stance. Keep the left heel heavy and the back knee above the floor as you press up.',
    air.squat,'Use a platform that cannot slide. Do not sink past a controlled hip range.','Use a flat-floor split squat.',{...one,angle:60,support:'foot',aliases:['FFESS']}),
  ex('Reverse lunge',squats,['calves','hamstrings'],[],[1,1,3,8],
    movingLunge('back',splitArms,false),
    'Start tall on both feet. Shift weight toward the left foot while keeping the torso quiet.',
    'Take the right foot back onto the toes, bend both knees and stop short of the floor. Press through the left foot to bring the feet together.',
    air.squat,'Avoid crossing the rear foot behind the front one. Keep your front heel flat.','Use a short toe tap backward without the dip.',{...one,angle:53,aliases:['Backward lunge','Step back lunge']}),
  ex('Forward lunge',squats,['hamstrings','calves'],[],[1,1,2,8],
    movingLunge('front',hips,false),
    'Stand with hands on your hips, feet under the pelvis and space ahead.',
    'Step the left foot forward. Let the whole foot settle before bending both knees. Press back to your starting stance.',
    air.squat,'Land quietly and control the stop. Keep the rear knee above the ground.','Practice a stationary split squat first.',{...one,angle:59,aliases:['Lunge','Lunge (Bodyweight)']}),
  ex('Dumbbell reverse lunge',['glutes','quads'],['hamstrings','forearms'],DB,[2,1,3,8],
    movingLunge('back',suitcase,true),
    'Hold two light dumbbells at your sides with shoulders level. Begin with the left foot firmly planted.',
    'Step back on the right, letting the weights track the front leg. Bend both knees and push the ground away with the left foot to stand.',
    air.brace,'Do not swing the weights or bounce the back knee on the ground.','Use the same stepping pattern with empty hands.',{...one,angle:49,aliases:['Reverse lunge (Dumbbell)']}),
  ex('Goblet forward lunge',squats,['abs','upper back'],KB,[2,3,2,8],
    movingLunge('front',goblet,true),
    'Cup a small kettlebell at the sternum. Face an open strip of level floor.',
    'Step the left foot ahead and lower under control with the bell close. Push back from the entire left foot to stand.',
    air.squat,'Keep the load against your chest. Avoid a long stride that pulls the back hip.','Practice a weightless forward step and return.',{...one,angle:44}),
  ex('Lateral lunge',['adductors','glutes'],['quads','abductors'],[],[1,2,3,8],
    [{...standing(),...prayer},...lateralStance(prayer,.43,.24,.55,.207,29).map(p=>({...p,offset:[(p.offset?.[0]??0)+.27,0,p.offset?.[2]??0] as V}))],
    'Stand with feet under the hips. Leave a full side step of space to your left.',
    'Step out to the left, sit that hip back and bend the left knee. Keep your right leg long. Press back to centre.',
    'Inhale as you widen your stance and exhale to push back.','Keep both soles planted in the wide position. Do not roll onto the inner edges of your feet.','Start wide and transfer only a little weight to the side.',{...one,angle:18,aliases:['Side lunge']}),
  ex('Wide-stance side squat',['quads','adductors'],['glutes','abductors'],[],[1,3,2,10],
    lateralStance(forward,.425,.26,.54,.195,27),
    'Plant both feet wider than your shoulders with a slight toe turn. Hold the arms in front of your chest.',
    'Transfer your weight toward the left heel and sit the hips back. Push through the bent leg to return to the middle without moving the feet.',
    air.squat,'Keep the straight-leg knee soft. Stop short of any groin strain.','Use a narrower stance and less side shift.',{...one,angle:8,aliases:['Static lateral lunge']}),
  ex('Goblet lateral squat',['glutes','adductors'],['quads','abs'],KB,[2,4,2,8],
    lateralStance(goblet,.412,.197,.582,.209,26),
    'Take a comfortable wide stance with the bell at your chest and toes angled slightly outward.',
    'Send your left hip back and bend that knee, keeping the right leg long. Press the floor away and recenter the weight.',
    air.brace,'Keep the bell over your base of support. Avoid twisting toward the straight leg.','Start with unloaded weight shifts.',{...one,angle:22}),
  ex('Single-leg skater squat',['glutes','quads'],['abductors','calves'],[],[2,4,2,6],
    skater(forward),
    'Stand on the left foot. Bend your right knee with the foot behind you and reach your arms forward.',
    'Sit the hips back, lowering the free knee a short distance behind your standing heel. Keep that knee off the floor and press up smoothly.',
    air.squat,'Stop while you can still keep the pelvis level and knee centred over your foot.','Keep the right toes touching the ground as a kickstand.',{...one,angle:64}),
  ex('Forward step-up',squats,['calves','abductors'],['step'],[1,1,3,8],
    stepUp(),
    'Set a non-slip step below knee height. Place the whole left foot on it and leave the right foot on the floor.',
    'Move your chest over the left foot and push that foot down. Bring the right foot up to meet it, then lower the right foot slowly.',
    'Exhale up the step and inhale as you lower.','Avoid springing off the bottom foot or letting the working heel hang over the step.','Use a lower step.',{...one,angle:66,support:'foot',aliases:['Step up','Step-up (Bodyweight)']}),
  ex('Lateral step-up',['glutes','abductors'],['quads','calves'],['step'],[1,2,2,8],
    stepUp(true),
    'Stand side-on to a low step with the left foot fully supported on top. Let both feet face forward.',
    'Press the left foot down to lift your body sideways. Let the right foot reach step height, then descend with control.',
    'Exhale as you stand. Breathe in as you step down.','Avoid tilting your trunk or rolling the left ankle inward.','Use a shallow step and a stable handhold.',{...one,angle:12,support:'foot',aliases:['Side step-up']}),
  ex('Lateral heel tap',['quads','abductors'],['glutes','feet'],['step'],[2,3,2,8],
    stepTap,
    'Stand tall on the left foot near the right edge of a low step. Let the right leg hang clear.',
    'Bend your left knee to lower the right heel to a soft tap on the floor. Press through your left foot to rise without pushing off the tap.',
    'Breathe in on the way down and out as you stand.','Keep your hips level and your working knee tracking over its toes.','Use a thinner step or shorten the reach.',{...one,angle:15,support:'foot',aliases:['Lateral step-down']}),
  ex('Supported step-up',['quads','glutes'],['calves'],['wall','step'],[1,3,2,8],
    stepUp(false,true),
    'Stand beside a wall with fingertips of the right hand on it. Put your entire left foot on a stable low step.',
    'Push up with the left leg, sliding your fingers along the wall for balance. Lower the right foot slowly to start.',
    'Exhale as you stand, inhale as you lower.','Keep the supporting hand light and do not lock the standing knee.','Use a smaller rise or practice shifting weight onto the step.',{...one,angle:51}),
  ex('Supported knee drive',['hip flexors'],['abs','glutes','calves'],['wall'],[1,3,2,10],
    [0,37,77].map(a=>({
      ...torso(11),...wallReach,thigh:[ [0,-cs(a-8),sn(a-8)],[0,-1,-.18] ],
      shin:[[0,-1,-.1],[0,-1,-.18]],foot:[front,toes(0,8)],offset:[0,0,.158]
    })),
    'Face a wall with both palms at chest height. Lean forward as a straight line and shift onto the right foot.',
    'Bring the left knee forward toward waist height. Hold briefly without turning the pelvis and lower to a light tap.',
    'Exhale on each knee drive. Breathe in as the foot returns.','Keep the lower back long and the supporting foot steady.','Lift the knee to a lower target.',{...one,angle:72})
]
