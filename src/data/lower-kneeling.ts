import type {Exercise} from './types'
import {A, C, F, G, H, I, O, Q, S, W, X, catalog, flow, kneeling, mobile, still} from './lower-catalog'
import {arc, bend, both, brace, cos, forward, frames, front, high, hips, instepOnFloor, plant, pose, restingFoot, restingShin, prayer, reach, sin, target, toes} from './lower-rig'
import type {Arms,Leg} from './lower-rig'

export const kneelingMoves:Exercise[]=[]
const low=catalog(kneelingMoves,'kneeling',kneeling)
const allFours=catalog(kneelingMoves,'quadruped',kneeling)
const trail=(f=0):Leg=>[arc(f),restingShin,restingFoot]
const tucked=(f=0):Leg=>[arc(f),[0,.331,-1],[0,-1,-.068]]
const sink=(f:number)=>.45*cos(f)+.062
const lunge=(angle:number,arms:Arms=hips,side=0,turn=0,tilt=1)=>{
  const slide=.45*sin(angle)
  return pose(trail(-angle),plant(sink(angle)-.09,.472-slide),bend(tilt,turn,side),arms,{offset:[0,0,slide]})
}
const runners=(f:number,tilt:number,arms:Arms=[brace,hips])=>{
  const z=.625+.45*sin(f),rise=Math.max(0,148*(z-.467))
  return pose(plant(sink(f)-.09,z,0,0,rise),trail(f),tilt,arms,{offset:[0,0,-.45*sin(f)]})
}
const toeLunge=(angle:number,arms:Arms=hips)=>{
  const slide=.45*sin(angle)
  return pose(plant(sink(angle)-.09,.44-slide),tucked(-angle),6+angle*.8,arms,{offset:[0,0,slide]})
}
const handTarget=(x:number,y:number,z:number)=>reach(m=>[x*m.sign,y,z],m=>[.66*m.sign,-.33,-.74],front,.27)
const matHands=handTarget(.212,-.454,.542)
const rock=(q:number,leg?:Leg,arms?:Arms,tilt=81,side=0)=>{
  const d=.45*sin(q),h=sink(q)
  return pose(leg??trail(q),trail(q),bend(tilt,0,side),arms??handTarget(.205,.056-h,.54+d),{neck:[0,.315,1],offset:[0,0,-d]})
}
const sideLeg=(q:number,rise=0,turn=45)=>plant(sink(q)-.09,.103+.45*sin(q),.706,turn,rise)
const lateralKnee=(t:number):Leg=>[[sin(t),-cos(t),0],restingShin,[sin(t),-.247,-cos(t)]]
const hover=(leg:Leg)=>pose(leg,trail(),79,matHands,{neck:[0,.35,1]})
const glider=(angle:number,arms:Arms=hips)=>both(trail(angle),7+.12*angle,arms,{offset:[0,0,-.45*sin(angle)]})
const runnerLizard=(q:number)=>{
  const d=.45*sin(q)
  return pose(plant(sink(q)-.09,.61-d,.34,41),trail(-q),75,
    handTarget(.146,-sink(q)+.038,.548-d),{neck:[0,.38,1],offset:[0,0,d]})
}
low('kneeling-flexor','Half-kneeling hip flexor stretch',still,I,[G,Q],1,1,30,true,69,
  [lunge(2),lunge(17)],
  'Kneel on a padded surface with the working knee down and the other foot planted ahead. Place both hands on your hips.',
  'Gently tuck your tailbone and squeeze the rear glute. Shift your pelvis forward until you feel the front of the kneeling hip lengthen.',
  'Keep your ribs stacked and avoid leaning back. Stop at any knee pressure or pinching in the front hip.',
  'Use a thicker pad under your knee or switch to a standing split stance.',
  {aliases:['Kneeling hip flexor stretch','Psoas lunge stretch','Half kneeling lunge','Low hip flexor lunge']})

low('low-lunge','Low lunge reach',still,[I,Q],A,2,2,25,true,50,
  [lunge(5,prayer),lunge(22,high)],
  'Rest the left knee on padding and set the right foot flat ahead, with the feet hip-width apart. Bring your hands in front of the chest.',
  'Reach both arms upward as you let the hips drift forward a little. Lift through the crown and relax the front of the kneeling hip.',
  'Keep the pelvis slightly tucked. Avoid hanging into the lower back or forcing a deeper lunge.',
  'Keep the hands at your waist and make a shorter forward shift.',
  {aliases:['Anjaneyasana','Low crescent lunge','Low lunge pose']})

low('kneeling-lateral','Half-kneeling side bend',still,[I,X],Q,2,3,25,true,19,
  frames([0,1],q=>lunge(13,[high,brace],-17*q)),
  'Kneel with the working leg behind you and the other foot planted ahead. Rest a hand on the front thigh and lift the opposite arm.',
  'Gently tighten the glute of the kneeling leg. Reach that arm up and over toward the front-leg side to lengthen the side of the rear hip.',
  'Keep the chest facing forward. Do not bend far enough to compress the waist or lose your balance.',
  'Use a smaller arc or leave the lifted hand on your hip.',
  {aliases:['Half kneeling TFL stretch','Kneeling hip flexor side reach']})

low('kneeling-twist','Half-kneeling lunge rotations',mobile,[I,G],X,2,3,30,true,32,
  frames([0,.6,1],q=>lunge(5+11*q,prayer,0,-29*q)),
  'Settle into a padded half kneel with the stretching knee on the ground. Hold your palms together near your chest.',
  'Draw your pelvis slightly forward and turn the ribs toward the front thigh. Pause gently and return through center.',
  'Avoid rotating the front knee or pushing the hip past the point of a mild stretch.',
  'Keep the hips still and use a much smaller rib turn.',
  {aliases:['Hip flexor lunge with rotation']})

low('half-split','Half split hamstring stretch',still,H,[C,G],2,2,25,true,62,
  [runners(-3,6),runners(15,27)],
  'Kneel on a padded surface. Place the working heel forward with a soft knee and rest a hand on the front thigh.',
  'Move the hips toward the rear heel, keeping the front heel down as the toes rise. Hinge a little over the long thigh.',
  'Stop well before a full split. Avoid locking the knee or pulling on the raised toes.',
  'Keep more bend in the front knee and sit less far back.',
  {aliases:['Ardha hanumanasana','Half monkey pose','Kneeling hamstring stretch']})

low('lunge-to-split','Lunge to half split',flow,[H,I],C,2,3,30,true,75,
  frames([-23,-8,5,16],t=>runners(t,5+(t+23)*.49,hips)),
  'Set up in a padded half kneel. Step the working foot well forward and rest your hands on the pelvis.',
  'Rock toward the front foot to lengthen the opposite hip. Shift back, raising the toes and lengthening the front leg. Repeat slowly.',
  'Track your front knee over the foot. Avoid bouncing forward or snapping the front knee straight on the return.',
  'Shorten the shift in both directions.',
  {aliases:['Dynamic half split','Runner lunge to hamstring stretch']})

low('kneeling-calf','Half-kneeling ankle rocks',mobile,[C,F],S,1,2,25,true,76,
  frames([0,9,18],q=>toeLunge(q,[brace,hips])),
  'Set your front foot flat ahead of your padded rear knee. Place the hand on the same side lightly over the front thigh.',
  'Glide the knee forward over the middle toes until just before the heel would lift. Pause and move gently back.',
  'Hold the arch without gripping the toes. Ease back from any pinch or pain in the ankle.',
  'Use a shorter rock or try the seated version.',
  {aliases:['Kneeling ankle dorsiflexion','Half kneeling knee over toe glide']})

low('kneeling-ankle-clock','Half-kneeling ankle clock',mobile,[C,F],A,2,4,25,true,29,
  frames([-5,5,14],q=>pose(target([.032,-.408,.312],toes(q),toes(6)),trail(-14),23,[brace,hips])),
  'Place the front foot flat and settle into a supported half kneel. Begin with the knee near the middle of the foot.',
  'Guide the knee through a shallow arc over the laces. Explore slightly inside and outside the center without lifting the heel.',
  'Keep the heel and both edges of the forefoot planted. Avoid tipping your weight onto a collapsing arch.',
  'Stick to a short straight glide over the second toe.',
  {aliases:['Three-way ankle mobilization']})

low('kneeling-adductor','Half-kneeling adductor stretch',still,A,[H,G],2,2,25,true,12,
  frames([0,1],q=>pose(sideLeg(6,0,56),trail(6),bend(6+17*q,0,11*q),[brace,hips])),
  'Start tall on both knees with padding underneath. Reach the working leg out to the side and plant the foot at an easy angle.',
  'Hinge slightly forward and toward the extended leg. Pause with a gentle lengthening through the inner thigh.',
  'Keep the outward knee soft. Stop if your groin pulls sharply or the supporting knee feels unstable.',
  'Bring the extended foot closer and bend that knee a little.',
  {aliases:['Gate pose preparation','Kneeling side adductor stretch']})

low('gate-pose','Gate pose',still,[A,X],H,2,3,25,true,7,
  frames([0,1],q=>pose(sideLeg(2,34,72),trail(2),bend(2,0,19*q),[brace,high])),
  'Kneel with one leg extended out to the side, heel grounded. Reach the opposite arm gently overhead.',
  'Lengthen up and then lean slightly toward the extended thigh. Let the lower hand rest loosely above the knee.',
  'Keep your hips from rolling backward. Avoid pushing down on the knee or scrunching your neck.',
  'Keep the high hand at your waist and use a smaller side bend.',
  {aliases:['Parighasana']})

low('side-lunge-kneel','Half-kneeling lateral rocks',mobile,[A,G],C,2,4,25,true,12,
  frames([0,.5,1],t=>{
    const d=.45*sin(5+16*t),h=sink(5+16*t)
    return pose([[sin(5+16*t),-cos(5+16*t),0],restingShin,restingFoot],plant(h-.09,.21,d-.621,-63),8,prayer,
      {offset:[-d,0,0]})
  }),
  'Pad the working knee and put the opposite foot out to the side, toes angled outward. Keep the torso tall.',
  'Glide your pelvis gently toward the planted foot. Let the inner thigh of the kneeling leg lengthen, then return to center.',
  'Keep the bent knee pointing the same way as the toes. Avoid sliding the grounded knee across the mat.',
  'Bring the foot slightly forward and shorten the side shift.',
  {aliases:['Lateral kneeling adductor mobilization']})

low('kneeling-quad-strap','Half-kneeling strap quad stretch',still,[Q,I],G,2,4,20,true,66,
  frames([0,1],q=>pose([arc(-8),[0,.636+.56*q,-1],[0,-.5,-1]],plant(.417,.398),6,
    [reach([.171,.028,-.173]),brace])),
  'While seated on the floor, fit a loose strap around the left foot. Use your hands to come to a padded half kneel, left knee down and right foot ahead. Keep the strap clear of both knees.',
  'Hold the strap on the kneeling side. Bend the rear knee to lift the heel and take up only the slack, keeping the hips gently tucked.',
  'Avoid pulling the heel toward your seat. Stop at knee strain. Lower the foot and remove the strap while still on the floor.',
  'Rest the foot on the mat and do a plain kneeling hip flexor stretch.',
  {gear:['strap'],support:'foot',contacts:[...kneeling,'hips','thighs'],aliases:['Strap couch stretch preparation']})

low('couch-stretch','Low couch stretch',still,[Q,I],G,2,3,20,true,71,
  frames([0,1],q=>pose([arc(-4-6*q),[0,.791,-.588],[0,-.071,-1]],plant(.414,.463-.048*q),
    19-14*q,[hips,brace],{offset:[0,0,.048*q]})),
  'Begin on hands and knees with padding under the left knee and a low, fixed bench behind you. Rest the top of the left shoe on the bench, then plant the right foot ahead.',
  'Squeeze the glute on the kneeling side and bring the chest a little taller. Stop as soon as the front thigh lengthens.',
  'Leave plenty of space between knee and bench. Stop before your back arches. Brace on your hands and lower the rear foot before standing.',
  'Start with the rear foot on the floor and a thicker knee pad.',
  {gear:['bench'],support:'foot',aliases:['Couch stretch','Rear-foot-elevated quad stretch']})

low('tall-rock','Tall-kneeling heel rocks',mobile,[Q,G],I,1,3,30,false,65,
  frames([2,26,45],q=>glider(q,forward)),
  'Kneel on a padded surface with knees under the hips and the tops of the shoes resting behind you. Reach your hands forward.',
  'Send the hips partway toward the heels. Pause before the knees feel compressed, then rise tall with a gentle glute squeeze.',
  'Keep your weight comfortable on the shins. Stop before a pinch in the ankles or knees.',
  'Use a smaller knee bend and move more slowly.',
  {aliases:['Kneeling rock back','Tall kneeling hip hinge']})

low('tucked-toes','Kneeling toe stretch',still,[F,C],S,2,3,20,false,73,
  frames([0,1],t=>both(tucked(6+16*t),7,hips,{offset:[0,0,-.45*sin(6+16*t)]})),
  'On a padded surface, kneel upright and tuck the toes under so the balls of the feet rest against the ground.',
  'Shift the hips back slightly until you feel gentle tension under the forefoot and arch. Keep most weight on the knees.',
  'Stay well above the heels and avoid pressing the toes flat. Skip this if the toe joints feel irritated.',
  'Stand in a short split stance and lightly raise the rear heel instead.',
  {aliases:['Toe squat preparation','Plantar toe extension stretch']})

low('kneeling-shins','Kneeling instep stretch',still,[S,F],Q,1,3,20,false,62,
  frames([10,37],t=>glider(t,hips)),
  'Kneel on a cushioned surface with the tops of the feet resting flat behind you and the ankles parallel.',
  'Move the hips back a small way until the front ankles and shins lengthen. Hold while keeping the thighs active.',
  'Avoid sitting heavily on the heels or letting the ankles roll to the sides. Stop at any joint discomfort.',
  'Use a folded towel under the ankles or try pointing the feet while seated.',
  {aliases:['Shin stretch on knees','Kneeling tibialis stretch']})

low('lizard','Low lizard stretch',still,[I,A,G],Q,2,3,25,true,49,
  frames([5,17],q=>runnerLizard(q)),
  'From all fours, bring the working foot beside the outside of the same-side hand. Rest the other knee on padding.',
  'Keep the front heel flat as you let the pelvis move gently forward. Pause at a comfortable pull near the inner hip or across the back hip.',
  'Stay on straight, soft arms. Avoid pressing the front knee out or forcing the pelvis close to the floor.',
  'Place your hands on stable blocks or move into an upright half kneel.',
  {aliases:['Lizard pose','Utthan pristhasana','Low spider lunge']})

low('block-hamstring','Block-supported half split',mobile,H,[C,G],2,4,25,true,65,
  frames([0,.5,1],t=>{
    const f=-2+19*t, z=.649+.45*sin(f)
    return pose(plant(sink(f)-.09,z,0,0,7+41*t),trail(f),50+3*t,
      handTarget(.239,-sink(f)+.26,.437+.45*sin(f)),{offset:[0,0,-.45*sin(f)]})
  }),
  'Place two stable blocks at a comfortable height, one on each side of the front leg. Start in a padded half kneel with hands supported.',
  'Move the hips backward as the front knee unfolds. Lift the toes slightly, then shift the pelvis forward and set the foot down.',
  'Keep a long back and soft elbows. Stop if the blocks tip or the front knee locks out.',
  'Hold your front thigh instead and stay more upright.',
  {gear:['block'],support:'hands',aliases:['Kneeling hamstring rock with blocks']})

allFours('quadruped-rock','Quadruped rock backs',mobile,[G,H],A,1,1,30,false,57,
  frames([0,18,37],q=>rock(q)),
  'Begin on hands and knees with palms under shoulders and knees beneath the hips. Pad your knees if needed.',
  'Push the hips gently back toward your heels, keeping the back long. Return as soon as the hips begin to fold the pelvis under.',
  'Keep the elbows soft and avoid sinking into the wrists. Shorten the motion before knee pressure starts.',
  'Use a smaller rock, stopping well before the heels.',
  {aliases:['All fours hip rocks','Hip rock back']})

allFours('adductor-rock','Adductor rock backs',mobile,[A,G],H,1,2,30,true,31,
  frames([0,14,29],q=>rock(q,sideLeg(q))),
  'Start on all fours and extend the working leg out to the side. Rest the foot flat or lightly on its inside edge.',
  'Keep both hands steady as you guide the hips back toward the bent leg. Return when you feel the long inner thigh lengthen.',
  'Maintain a soft knee in the extended leg. Avoid bouncing into a sharp groin pull.',
  'Bend the long knee and move the foot closer.',
  {aliases:['Quadruped adductor rockback','Groin rock back','Half frog mobility']})

allFours('heel-rock','Heel-up adductor rock backs',mobile,[A,H],C,2,4,25,true,33,
  frames([0,1],t=>rock(t*22,sideLeg(t*22,36,64))),
  'Begin on hands and knees. Reach one heel diagonally out, with the working knee soft and toes angled up comfortably.',
  'Glide backward while the raised toes stay relaxed. Pause where you feel the back and inside of the long thigh lengthen, then return.',
  'Let the whole leg turn. Keep the knee free of twisting pressure. Stop at tingling or pulling behind the knee.',
  'Leave the foot flat on the floor and reduce the shift.',
  {aliases:['Adductor hamstring rockback','Toe-up adductor rock']})

allFours('frog','Supported frog stretch',still,A,[G,O],2,3,25,false,21,
  frames([21,34],q=>both(lateralKnee(q),77,handTarget(.241,-sink(q)+.055,.535),{neck:[0,.26,1]})),
  'Begin on a cushioned surface on all fours. Move the knees a little wider than the hips, keeping hands supported in front.',
  'Point the shins comfortably behind you. Let the pelvis settle slightly between the thighs until the inner hips feel a mild stretch.',
  'Never push the pelvis down or slide loaded knees apart. Use your hands to take some weight and bring one knee in at a time to finish.',
  'Bring the knees closer together and remain high on your hands.',
  {aliases:['Frog pose','Mandukasana','Quadruped frog']})

allFours('frog-rock','Wide-knee frog rocks',mobile,A,G,2,4,30,false,33,
  frames([0,1],t=>{
    const h=.425-.047*t,d=.161*t
    const l:Leg=[[.68,-1,.59*t],restingShin,[.48,-.274,-1]]
    return both(l,79,handTarget(.231,-h+.052,.49+d),{neck:[0,.35,1],offset:[0,0,-d]})
  }),
  'Set your knees moderately wide on padding, with the shins behind you. Support your shoulders with your palms.',
  'Move the hips a few inches back and forward without changing knee width. Look for an easy stretch in the inner thighs.',
  'Keep the motion smooth and stop if your knees or lower back feel compressed. Avoid using momentum.',
  'Work with the knees just outside hip-width and halve the rocking distance.',
  {aliases:['Frog rock backs','Wide-knee adductor glide']})

allFours('fire-hydrant','Fire hydrant heel fan',mobile,[O,G],A,2,5,20,true,127,
  frames([0,11,23],q=>{
    const shin:Leg[1]=[cos(28)*sin(q),sin(28)*sin(q),-cos(q)]
    return hover([[sin(28),-cos(28),0],shin,[shin[0]+.163,shin[1]-.31,shin[2]]])
  }),
  'Start on all fours. Raise the working knee a few inches out to the side with a comfortable right angle at the knee.',
  'Keep that knee hovering in place. Turn from the hip so that the heel moves a short distance outward, then return it slowly.',
  'Keep both hip bones facing down. Lower the leg if your pelvis begins to roll or the knee feels twisted.',
  'Leave both knees down and practice a small heel arc with the toes just off the floor.',
  {aliases:['Quadruped hip rotation fan','Fire hydrant with internal rotation']})

allFours('quadruped-cars','Quadruped hip circles',mobile,[O,I,G],A,2,4,30,true,40,
  [hover([arc(28),[0,-.11,-1],[0,-.308,-1]]),hover([[.63,-.74,.22],[.2,-.12,-1],[.29,-.524,-1]]),
   hover([[.79,-.56,-.44],[.28,.6,-1],[.16,.128,-1]]),hover([arc(-58),[0,.9,-.47],[0,.65,-1]]),rock(0)],
  'Set the palms firmly beneath the shoulders and keep both knees bent. Shift just enough to free one knee.',
  'Guide the knee toward the chest, out to the side and back behind the hip. Return to the start and trace the path in reverse.',
  'Keep your lower back quiet. Make the circle smaller if the front of the hip pinches or the pelvis follows.',
  'Practice a small knee lift to the side before adding the circle.',
  {aliases:['Quadruped hip CARs','Fire hydrant circles']})

allFours('hip-extension-glide','All-fours leg slide',flow,[I,G],H,1,3,25,true,67,
  frames([0,.25,.5,.75,1],q=>rock(0,target([0,-.457+.059*q,-.426-.336*q],front,[0,-.279-.595*q,-1]))),
  'Begin on hands and knees with a clear path behind you. Let the top of one shoe skim the mat.',
  'Slide the working foot back as the knee unfolds and the front hip lengthens. Draw the knee back underneath the hip.',
  'Keep the hands planted and the ribs lifted. Avoid arching the waist or dragging the toes painfully.',
  'Slide the foot a shorter distance or let it hover just above the mat.',
  {aliases:['Quadruped leg extension mobility']})

allFours('quadruped-knee-tuck','All-fours knee tuck to reach',flow,[G,I],W,2,3,25,true,61,
  [hover([[0,-.72,.69],[0,-.21,-1],[0,-.61,-1]]),rock(0),hover([arc(-44),[0,.38,-1],[0,-.028,-1]]),
   hover([arc(-71),[0,-.102,-1],[0,-.524,-1]])],
  'Set up on all fours and press evenly through your hands. Keep the supporting knee directly below your hip.',
  'Draw one knee toward the ribs, then reach that heel behind you at a low angle. Return through the same smooth path.',
  'Stop the backward reach before your waist sags. Keep the pelvis level and shoulders away from the ears.',
  'Use a small tuck and leave the foot close to the floor.',
  {aliases:['Bird dog leg mobility','Knee to chest leg extension']})

// The same shins support the whole clip. Keep the pelvis, hands and knees
// registered to the floor while the working leg moves independently.
for(const exercise of kneelingMoves) {
  if(exercise.id==='lo-kneeling-quad-strap'||exercise.id==='lo-couch-stretch')continue
  const tuckedUnder=exercise.id==='lo-tucked-toes'||exercise.id==='lo-kneeling-calf'
  const frog=exercise.id==='lo-frog'||exercise.id==='lo-frog-rock'
  exercise.poses=exercise.poses.map(p=>instepOnFloor(p,tuckedUnder?.057:frog?.067:.078))
}
