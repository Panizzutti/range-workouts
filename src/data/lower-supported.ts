import type {Exercise} from './types'
import {A,B,C,F,G,H,I,O,Q,S,W,X,catalog,flow,foot,mobile,release,still} from './lower-catalog'
import {bentArm, add, bend, both, brace, cos, crossLeg, down, forward, frames, hips, leg, open, plant, pose, prayer, reach, sin, stand, target, toes, up} from './lower-rig'

export const supported:Exercise[]=[]
const wall=catalog(supported,'standing',foot,['wall'])
const chair=catalog(supported,'standing',foot,['chair'])
const step=catalog(supported,'standing',foot,['step'])
const more=catalog(supported,'standing',foot)
const backrest={support:'chair-back'} as const
// A light palm at the right-side wall. Cancel the change in hip height so
// the hand stays planted while a heel or the opposite hip rises and falls.
const sideWall=(rise=0)=>reach([-.666,.454+rise,.171],[-.084,-1,.225],up,.27)
const top={support:'foot'} as const
const palms=(z=.55,h=.455)=>reach(m=>[m.sign*.23,h,z],m=>[m.sign*.59,-1,0],up,.27)
const grip=(z=.343,h=.068)=>reach(m=>[m.sign*.183,h,z],m=>[m.sign*.64,-.7,-.6],[0,-1,.45],.29)
const hold=(k:number,t:number)=>pose(leg(-t,k,0,-124),stand,bend(5),[
  reach(m=>add(m.ankle,[.028,.01,-.015]),[.42,-.83,-1]),palms()
])
const heelStand=plant(.44,.759,0,0,50)
const narrow=(h:number,z:number,angle=11)=>plant(h,z,.048,angle)

wall('wall-calf','Wall calf stretch',still,C,F,1,1,30,true,65,
  frames([0,1],t=>{
    const z=.224+.128*t,h=Math.sqrt(.885**2-z*z)
    return pose(plant(h,-z),plant(h,.457-z),9+13*t,palms(.612-.128*t,1.3-h),{offset:[0,0,z-.224]})
  }),
  'Place both palms on a sturdy wall at shoulder height. Step the stretching leg back with the heel flat and toes forward.',
  'Bend the forward knee to let the body incline toward the wall. Keep the rear leg long until the upper calf lengthens.',
  'Keep even pressure across the back foot. Avoid bouncing or lifting the back heel.',
  'Step closer to the wall with the back foot.',
  {aliases:['Wall gastrocnemius stretch','Runners calf stretch']})

wall('knee-to-wall','Knee to wall',mobile,[C,F],S,1,2,30,true,79,
  frames([0,.6,1],t=>{
    const z=.225-.181*t,h=.798-.076*t
    return pose(plant(h,z),plant(h-.073,z-.536,0,0,-27),13,palms(z+.237,1.214-h),{offset:[0,0,.225-z]})
  }),
  'Face a wall with one foot a few finger widths from it. Rest your hands on the wall and place the other foot behind.',
  'Ease your front knee toward the wall in line with the second toe. Return once you reach the wall or the limit of your ankle.',
  'Keep the front heel down and arch steady. Stop before any hard pinch at the front of the ankle.',
  'Move the working foot closer to the wall and shorten the glide.',
  {aliases:['Ankle dorsiflexion test','Knee-to-wall ankle mobilization','Wall ankle rocks']})

wall('wall-toes','Toes-up wall stretch',still,[C,F],H,1,3,25,true,71,
  frames([0,1],t=>{
    const z=.365-.079*t,h=Math.sqrt(.886**2-z*z)
    return pose(plant(h,z,0,0,28),plant(h,z-.466),8,palms(z+.143,1.282-h),{offset:[0,0,.365-z]})
  }),
  'Set the heel of one shoe on the floor and the forefoot partway up a wall. Stay supported by both hands.',
  'Move your hips a little toward the wall. Keep the working knee softly straight and feel the sole and calf lengthen.',
  'Avoid driving the toes into the wall or forcing the arch flat. Step away if the heel feels sore.',
  'Use the front of a low step or keep the toes lower.',
  {support:'toes',aliases:['Wall plantar fascia stretch','Wall toe calf stretch']})

wall('wall-pedal','Wall calf pedals',flow,C,[F,S],1,3,30,false,48,
  frames([-1,0,1],t=>{
    const one=(a:number)=>plant(.849-.073*Math.max(0,a),-.137,0,0,-27*Math.max(0,a))
    return pose(one(t),one(-t),14,palms(.654))
  }),
  'Lean lightly onto both palms against a wall. Step both feet back until the heels feel just a little heavy.',
  'Lift one heel and soften that knee as the other heel settles. Exchange sides in a slow walking rhythm.',
  'Avoid swaying through your back or pressing hard into the wall. Keep the motion soft.',
  'Move both feet closer to the wall.',
  {aliases:['Wall calf pumps','Wall walking stretch']})

wall('wall-squat-glide','Wall-assisted ankle squat',mobile,[C,G],A,2,4,30,false,53,
  frames([0,.62,1],t=>{
    const h=.822-.199*t
    return both(narrow(h,.091+.061*t,19),6+4*t,palms(.457+.061*t,1.254-h),{offset:[0,0,-.061*t]})
  }),
  'Face the wall with both palms resting against it. Place the feet a little wider than the hips and turn the toes out slightly.',
  'Sink into a high squat, keeping the chest lifted. Allow the knees to approach the wall while both heels stay down, then rise.',
  'Keep your feet far enough from the wall for your knees to move freely. Stop before any ankle pinching.',
  'Try a quarter squat from a little farther away.')

wall('wall-dog','Wall downward dog',still,[H,G],['lats','shoulders'],1,2,30,false,71,
  frames([39,65],f=>both(plant(.865,.101),f,palms(.903,.28),{neck:[0,.38,1]})),
  'Set both palms on a wall just above hip height. Walk your feet back with the knees slightly bent.',
  'Send your hips back until your chest moves between your arms. Lengthen from the hands to the tailbone and pause.',
  'Keep the neck aligned with your upper back. Do not sink into a pinching shoulder or arch the waist.',
  'Place the hands higher up the wall and fold less.',
  {aliases:['Standing downward facing dog','Wall half dog','Wall L stretch']})

wall('wall-hinge','Wall hip hinge taps',mobile,[H,G],B,1,3,30,false,74,
  frames([0,.5,1],t=>both(plant(.881-.035*t,.032+.128*t),6+40*t,forward,{offset:[0,0,-.128*t]})),
  'Stand facing away from a wall with about a handspan between the hips and the wall. Reach both arms in front of you.',
  'Send the hips backward to touch the wall gently. Keep the shins nearly upright as the trunk tips forward, then stand.',
  'Do not drop into a squat to reach the wall. Keep even pressure on heels and forefeet.',
  'Stand a few inches closer and hinge less.',
  {support:'hip',aliases:['Wall tap hinge','Dowel-free hip hinge drill']})

wall('wall-quad','Wall-supported quad stretch',still,Q,[I,G],1,1,25,true,58,
  [hold(139,0),hold(145,9)],
  'Place one hand on a wall and bend the knee on the other side. Hold the ankle lightly if it is within easy reach.',
  'Stay tall, draw the bent thigh into line with the supporting thigh and gently squeeze that glute. Hold a mild stretch in front.',
  'Do not pull the foot toward your seat to increase the stretch. Release at any knee pressure.',
  'Support your balance at the wall and bend the knee without grabbing the foot.',
  {aliases:['Wall quad pull','Wall quadriceps stretch']})

wall('wall-hip-drive','Wall-supported sprinter cycle',flow,[I,G],[H,C],2,4,30,true,64,
  [pose(plant(.837,-.274),plant(.837,.04),16,palms(.688)),
   pose(leg(-3,61,0,-64),plant(.844,-.008),16,palms(.64),{offset:[0,0,.048]}),
   pose(leg(42,104,0,-56),plant(.848,-.058),16,palms(.59),{offset:[0,0,.098]}),
   pose(leg(84,101,0,-18),plant(.859,-.114),16,palms(.534),{offset:[0,0,.154]})],
  'Brace gently against the wall with both hands. Set one foot a half step behind and lean forward as a unit.',
  'Fold the back heel toward the seat, carry the bent knee forward and let the toes rise toward the shin. Trace this curved path back slowly.',
  'Keep the supporting sole grounded. Give the moving knee and foot plenty of clearance from the wall.',
  'Start with the feet together and lift the knee only a few inches.',
  {aliases:['Wall leg cycling','Wall drill heel recovery']})

wall('wall-abductor','Wall glute stretch',still,[O,G],X,1,3,25,true,-24,
  frames([0,1],t=>pose(plant(.846-.012*t,-.102,-.043-.116*t,1),plant(.846-.012*t,.117,-.131-.116*t),bend(0,0,-13*t),
    [reach([.381-.115*t,.602,.192],[.81,-.77,0],up,.27),hips],{offset:[.116*t,0,0]})),
  'Stand side-on to a wall with your near hand resting on it. Put the near leg just behind the other leg.',
  'Allow the hip nearest the wall to glide toward it. Keep your chest facing ahead and pause when the side of the hip lengthens.',
  'Keep both knees soft and avoid pressing into the outside of the knee or ankle.',
  'Stay in a parallel stance with a smaller hip shift.',
  {support:'palm',aliases:['Wall TFL stretch','Standing abductor stretch']})

wall('wall-bent-turnout','Wall-assisted hip rotation',mobile,[O,G],A,1,4,25,true,-33,
  frames([-22,0,28],t=>pose([down,[sin(t),0,-cos(t)],toes(-t,-81)],stand,3,palms(.574))),
  'Rest your hands on the wall at chest level. Bend one knee so its shin points back behind you.',
  'Keep the thighs parallel and swing the free heel slowly in and out by turning the thigh in its socket.',
  'Keep the supporting knee relaxed. Reduce the arc if the bent knee feels twisted.',
  'Make a smaller arc with the bent foot lower to the ground.',
  {aliases:['Standing femur rotations','Standing hip internal and external rotation']})

wall('wall-ballet-brush','Tendu brush',flow,[F,S],I,2,5,25,true,48,
  [pose(stand,stand,0,[open,reach([-.42,.39,.39],[-.8,-1,0],up,.27)]),
   ...frames([.18,.342],z=>pose(plant(.893-z*.228,z,.027,16,-z*81),stand,0,[open,reach([-.42,.39,.39],[-.8,-1,0],up,.27)]))],
  'Stand beside a wall with the far foot free to move. Keep one hand on the wall and the other arm out.',
  'Brush the free shoe forward, rolling through the ball of the foot until the ankle points gently. Draw it back along the same line.',
  'Keep the foot light. Do not force the toes against the floor or rotate the standing foot.',
  'Slide a shorter distance and leave the heel almost down.',
  {support:'palm',aliases:['Ballet foot brush','Battement tendu']})

chair('chair-squat-pry','Chair-supported squat shifts',mobile,[A,G],C,2,3,30,false,27,
  frames([-.107,0,.107],x=>pose(plant(.595,.168,.233-x,29),plant(.595,.168,-.233-x,-29),23,
    reach(m=>[m.sign*.183-x,.257,.665],m=>[m.sign,-.8,0],down,.29),{offset:[x,0,0]})),
  'Use a sturdy chair fixed securely on a nonslip surface. A wall behind the seat is optional. Stand a little wider than hip width and rest both hands on the backrest.',
  'Sit into a comfortable partial squat. Move the pelvis slightly from side to side to explore each hip, keeping the heels heavy.',
  'Use the chair for light balance only. Avoid pulling it toward you or dropping into a deep squat.',
  'Stay higher and shift barely past center.',
  backrest)

chair('chair-figure','Supported figure-four squat',mobile,[G,O],A,2,3,25,true,54,
  frames([0,.6,1],q=>{
    const h=.804-.183*q,z=.083+.069*q,stance=plant(h,z)
    return pose(crossLeg(stance),stance,13+20*q,grip(.463+z,.925-h),{offset:[0,0,-z]})
  }),
  'Stand behind a steady chair and hold its backrest lightly. Rest one ankle above the opposite knee with the foot flexed.',
  'Sit back into a small squat, hold for a breath, then rise partway. Explore a comfortable range in the crossed hip.',
  'Keep the standing knee over the foot. Release the crossed leg if you feel knee pressure.',
  'Use a seated figure four with both hips supported.',
  backrest)

chair('chair-hip-pendulum','Supported hip pendulum',mobile,[A,O],I,1,3,25,true,-35,
  frames([-13,0,26],t=>pose(leg(0,28,0,-7,t),stand,19,grip(.588))),
  'Stand behind a sturdy chair with both hands on its back. Hinge slightly and bend one knee so the foot clears the floor.',
  'Let the bent leg hang loosely. Guide the knee through a small sideways swing behind the standing leg and out again.',
  'Limit momentum. Keep your weight over the support foot and your shoulders quiet.',
  'Let the toe skim the floor and use a smaller swing.',
  backrest)

chair('chair-slides','Supported lateral toe slides',flow,[A,O],G,1,4,25,true,-24,
  frames([0,.6,1],t=>{
    const h=.858-.109*t,x=.05+.334*t
    return pose(plant(h-.018,0,x,8,-9),plant(h,.082,-.042),11+9*t,grip(.48,.915-h))
  }),
  'Place both hands on the back of a stable chair. Keep one foot planted and let the other foot feel light.',
  'Bend the supporting knee as the free foot reaches out sideways, then return to tall. Tap the shoe if the floor grips.',
  'Keep the weight on the standing leg. Do not allow the moving foot to skid out beyond your control.',
  'Shorten the toe reach and bend the supporting knee less.',
  backrest)

chair('supported-hip-circles','Supported straight-leg circles',mobile,[O,I],G,2,4,25,true,22,
  frames([0,60,120,180,240,300,360],a=>pose(leg(5+13*cos(a),8,0,-8,24+13*sin(a)),stand,9,grip(.428))),
  'Place both hands lightly on a sturdy chair back. Reach one leg slightly out to the side with the knee almost straight.',
  'Trace a small, slow circle with your heel, letting the motion come from the hip. Reverse after each circle.',
  'Keep your waist still and hips facing the chair. Avoid leaning onto the chair to make bigger circles.',
  'Trace part of the circle with the toe on the ground.',
  backrest)

chair('chair-heel','Heel-on-chair hamstring stretch',still,H,[C,G],2,2,25,true,67,
  frames([2,22],t=>pose(heelStand,stand,t,hips)),
  'Rest the left heel well inside the edge of a low, firm chair that cannot shift. Face the raised leg and soften both knees.',
  'Push the hips back as you tip forward a little. Pause as soon as the raised hamstring feels gently taut.',
  'Use a low seat and a secure stance. Stop if your back rounds or the toes start tingling.',
  'Put the heel on a lower step or keep it on the ground.',
  {support:'heel',aliases:['Elevated hamstring stretch','Chair hamstring stretch']})

chair('high-lunge','Foot-elevated hip flexor stretch',still,I,[G,Q],2,3,25,true,73,
  frames([0,1],t=>{
    const z=.217+.148*t, h=Math.sqrt(.881**2-z*z)+.011
    return pose(plant(h-.013,-z,0,0,-6),plant(h-.433,.738-z),6,[hips,brace],{offset:[0,0,z-.217]})
  }),
  'Face a low, firm chair secured against slipping or tipping. Keep your left foot on the floor and rest the whole right foot on the seat.',
  'Squeeze the back glute and shift the pelvis toward the raised foot. Hold at the first mild pull in front of the back hip.',
  'Keep most weight on the floor. Never step up onto the chair. Ease back over the left foot before lowering the right foot.',
  'Use a low step in place of the chair.',
  {support:'foot',aliases:['Chair lunge','Standing elevated hip flexor stretch']})

chair('chair-abduction','Elevated inner-thigh stretch',still,A,[H,G],2,4,25,true,13,
  frames([0,1],t=>{
    const h=.861-.06*t
    return pose(plant(h-.408,.153,.713,61,24),plant(h,.09),bend(7+7*t,0,13*t),hips)
  }),
  'Stand beside a stable low chair. Place one heel on the seat with the foot turned up and the knee slightly bent.',
  'Allow the standing knee to soften. Tilt toward the raised thigh just until the inside of that leg lengthens.',
  'Avoid letting the raised foot slide or forcing the legs into a split. Keep the motion small.',
  'Do the stretch with the heel on the floor instead.',
  {support:'heel',aliases:['Side hamstring stretch on chair','Elevated adductor stretch']})

chair('chair-pigeon','Standing pigeon on a chair',still,[G,O],A,2,4,25,true,61,
  frames([0,1],t=>pose([[.34,-.77,.54],[-.883,.013,.37],[-.08,.43,1]],plant(.823,.065),14+20*t,hips)),
  'Use a low, wide seat that cannot slide or tip. Stand on the right foot. Rest the left shin diagonally across the seat only if the ankle and knee both fit comfortably.',
  'Keep the ankle gently flexed. Lengthen the chest forward over the thigh and soften the raised hip.',
  'Keep weight over the standing foot. Stop if the knee twists or the shin slips. Stand tall and support the shin as you lift it off.',
  'Try a seated figure four with the ankle supported by the other thigh.',
  {support:'knee',aliases:['Chair pigeon stretch']})

chair('chair-hamstring-floss','Elevated hamstring ankle pumps',mobile,[H,C],S,2,4,25,true,61,
  frames([1,20,46],q=>pose(plant(.451,.726,0,0,q),stand,9,hips)),
  'Place a heel on a stable low seat and leave a small bend in the knee. Keep your torso tall.',
  'Point the lifted ankle away a little, then bring the toes toward the shin. Keep the knee and hip still.',
  'Stay below any nerve-like pulling or tingling. Do not combine a deep forward bend with a hard ankle flex.',
  'Put the heel on a lower surface and use a smaller ankle motion.',
  {support:'heel',aliases:['Heel prop ankle pumps']})

chair('chair-leg-extension','Supported leg-extension sweep',flow,[H,G],I,2,4,25,true,71,
  frames([0,.5,1],q=>pose(leg(-5-33*q,22-8*q,0,-7-37*q),plant(.863,.052),23+25*q,grip(.664,.096))),
  'Face the back of a stable chair with both hands lightly on it. Place one foot a little behind.',
  'Reach that leg back as you hinge forward over the supporting hip. Let the body lengthen from crown to lifted heel, then return.',
  'Do not press your weight onto the chair. Hold the hips level and stop before the lower back arches.',
  'Keep the moving toes in contact with the ground.',
  backrest)

step('step-calf','Step calf stretch',still,C,F,2,2,20,true,73,
  frames([0,1],t=>pose(plant(.878,-.071,0,0,12*t),plant(.878-.036*t,.11),5,[hips,sideWall(.036*t)],{lift:.12-.036*t})),
  'Stand on a low nonslip step with your right palm against a wall. Keep your right foot fully supported and the ball of the left foot securely on the step, heel free.',
  'Keep your weight over the right foot. Ease the left heel just below level to stretch the calf. Return both feet fully onto the step before stepping down.',
  'Avoid dropping your weight or bouncing. Skip the step if your Achilles tendon is painful.',
  'Place both feet on the floor and try a split-stance calf stretch.',
  {gear:['step','wall'],support:'toes',aliases:['Calf stretch on step','Heel drop stretch']})

step('step-soleus','Bent-knee step stretch',still,C,F,2,3,20,true,68,
  frames([0,1],t=>pose(plant(.819,.012,0,0,10*t),plant(.816-.03*t,.175),12,[hips,sideWall(.03*t)],{lift:.12-.03*t})),
  'Stand on a low nonslip step with the right palm against a wall. Keep weight on the fully supported right foot. Set the left forefoot securely on the step with the heel free.',
  'Bend the left knee slightly and ease the heel just below level. Pause at a gentle low calf stretch. Lift the heel back to level before moving either foot.',
  'Avoid tendon pain, forcing the heel down or letting the knee turn in.',
  'Use a bent-knee calf stretch on flat ground.',
  {gear:['step','wall'],support:'toes',aliases:['Soleus step stretch']})

step('step-glide','Step ankle mobilization',mobile,[C,F],G,1,3,25,true,67,
  frames([0,.5,1],t=>{
    const h=.867-.052*t, z=.388-.181*t
    return pose(plant(h-.196,z),plant(h,z-.504,0,0,-4),17+5*t,[brace,hips],{offset:[0,0,.388-z]})
  }),
  'Stand with one whole foot on a low step, the other on the floor. Align the front knee with the second toe.',
  'Bring weight forward and glide your knee over your shoe. Pause just short of lifting the heel before returning.',
  'Keep the front arch active. Stop at a smooth limit, before any front-ankle pressure.',
  'Use a lower step or rock a shorter distance.',
  {...top,aliases:['Elevated ankle dorsiflexion']})

step('step-knee-fan','Elevated ankle clock',mobile,[C,F],A,2,5,30,true,43,
  frames([-4,7,18],q=>pose(target([.036,-.647,.267],toes(q),toes(7)),plant(.843,-.218),17,[brace,hips])),
  'Place a foot on a low step and shift forward slightly. Keep the entire front shoe on the step.',
  'Trace a small fan above the foot with your front knee. Move from just inside the middle toes to just outside them, then back.',
  'Use only a few degrees of movement. Keep the heel and both edges of the forefoot in contact.',
  'Guide the knee straight forward and back over the second toe.',
  {...top,aliases:['Three dimensional ankle mobilization']})

step('step-adductor','Low lateral step lunge',mobile,[A,G],C,2,4,25,true,10,
  frames([0,.6,1],q=>{
    const x=.308+.192*q,h=Math.sqrt(.883**2-x*x)
    return pose(plant(h,0,x,12),plant(h-.157,.145,x-.657,-41),bend(14+9*q,0,-9*q),prayer,{offset:[.308-x,0,0]})
  }),
  'Stand alongside a wide low step. Set the whole right foot on top, toes angled slightly outward. Keep the left foot on the floor.',
  'Move your pelvis toward the elevated foot as its knee bends. Keep the other leg long and return from a light inner-thigh pull.',
  'Keep the elevated foot fully supported. Avoid tipping the knee inward or leaning sharply to the side.',
  'Place both feet on the floor and use a short lateral lunge.',
  top)

step('step-hip-dip','Pelvic drops on a step',mobile,[O,G],X,2,4,25,true,-23,
  frames([-8,0,7],q=>pose(leg(4,8),leg(1,6),{...bend(),pelvis:[cos(q),sin(q),0]},[hips,sideWall(.095*sin(q))],{lift:.144-.19*Math.max(0,sin(q))})),
  'Use a low, fixed step beside a wall on your right. Rest your right palm on it. Plant the whole left foot on the step and let the right leg hang clear of the side.',
  'Keep the stance knee slightly soft and still. Lower the free side of the pelvis a little, then bring it back level.',
  'Keep your left knee aligned over the foot. Return the hips to level and place the right foot down before letting go of the wall.',
  'Use a lower step and tap the free toes down between movements.',
  {...top,gear:['step','wall']})

step('step-wide-flexion','Elevated hip opener',mobile,[G,A],I,2,4,25,true,32,
  frames([0,1],q=>pose(plant(.652-.059*q,.365-.113*q,.266,27),plant(.848-.093*q,-.164-.113*q,0,0,-13*q),bend(12+13*q,20*q),[brace,hips],{offset:[0,0,.113*q]})),
  'Place one foot on the outside half of a wide, low step, toes slightly out. Stand tall through the back leg.',
  'Incline the chest toward the raised thigh and glide the hip toward its heel. Ease back when the outer hip starts to lengthen.',
  'Move your knee in the same direction as your toes. Stop if the front of the hip feels crowded.',
  'Reduce the height and keep your feet closer to hip-width.',
  top)

more('standing-strap-quad','Standing quad stretch with strap',still,Q,I,2,3,25,true,71,
  frames([0,1],q=>pose(leg(-7*q,83+32*q,0,-90-19*q),stand,3,[reach([.13,-.033,-.18]),sideWall()])),
  'Rest the right palm on a wall. Slip the left shoe into a loose strap loop, holding both ends in the left hand. Keep the strap clear of your standing foot.',
  'Allow the knee to fold as you take the slack out of the strap. Keep your thighs in line and settle into a gentle stretch.',
  'Never pull the heel in. Release tension for knee pressure or a wobble. Unloop the shoe with both feet down before you move away.',
  'Leave the strap loose and bend the knee only partway.',
  {gear:['strap','wall'],support:'foot',aliases:['Standing towel quad stretch']})

more('dowel-ankle','Dowel ankle target drill',mobile,C,[F,S],1,4,25,true,43,
  frames([0,.5,1],t=>pose(plant(.811-.091*t,.213-.17*t),plant(.739-.091*t,-.268-.17*t,0,0,-30),
    8,[reach([.212,.213,.44-.17*t],[.63,-1,0]),hips],{offset:[0,0,.17*t]})),
  'Hold a dowel upright beside the outer edge of the front shoe, a little ahead of the toes. Set the other foot back.',
  'Glide the front knee toward the space just inside the dowel, keeping the heel grounded. Return without pushing from the stick.',
  'Use the dowel as a visual target. Do not hang your weight on it or force the ankle farther.',
  'Move the dowel closer and decrease the forward glide.',
  {gear:['dowel'],support:'palm'})

more('dowel-overhead-squat','Overhead squat mobility',mobile,[G,C,A],['shoulders','lats'],2,3,30,false,37,
  frames([0,.5,1],t=>both(plant(.827-.262*t,.087+.078*t,.104,25),7+14*t,
    m=>[[m.sign*.48,1,.085],[m.sign*.46,1,.065],[0,.3,1]],{offset:[0,0,-.078*t]})),
  'Hold a light dowel overhead in a wide, comfortable grip. Stand a little wider than hip-width with your toes angled outward.',
  'Lower into a smooth half squat with heels heavy and dowel above the center of the feet. Pause briefly, then stand.',
  'Stay below shoulder discomfort and keep the ribs over the pelvis. Shorten the squat before your heels rise.',
  'Bring the dowel to shoulder height in front of you.',
  {gear:['dowel'],support:'hands',aliases:['PVC overhead squat']})

more('band-knee-drive','Loop-band marching stretch',flow,[I,G],W,2,4,25,true,45,
  frames([0,.5,1],t=>pose(leg(9+51*t,17+53*t,0,-7),stand,1,bentArm)),
  'Fit a light loop around both thighs just above the knees. Stand securely with the band flat and untwisted.',
  'Raise one thigh forward slowly, keeping the standing hip tall. Pause against gentle resistance and control the return.',
  'Use a light loop and keep the knee in line with the foot. Avoid rocking backward.',
  'Remove the band or reduce the lift.',
  {gear:['band'],support:'thigh',aliases:['Banded hip flexor march']})

more('band-squat-turnout','Banded squat hip opener',mobile,[O,A],G,2,4,30,false,6,
  frames([0,.6,1],q=>both(target([.158,-.639,.172],toes(11+14*q),toes(17)),21,prayer)),
  'Put a light loop above both knees. Stand, angle your feet out slightly, then settle into a comfortable partial squat.',
  'Keep both soles planted. Let the knees ease slightly apart against the band and return over the center of the shoes.',
  'Use a narrow range. Avoid rolling onto the outside edges of your feet or letting the knees cave inward.',
  'Skip the band and make the same movement in a higher squat.',
  {gear:['band'],support:'thigh'})

more('arch-ball','Standing foot roll',release,F,C,2,2,30,true,49,
  frames([0,.5,1],q=>pose(plant(.803,.04+.18*q),plant(.87,.014),5,[hips,sideWall()])),
  'Rest your right palm on a wall and keep your weight over the right foot. On a clean nonslip floor, guide a small soft massage ball under your left arch with your foot.',
  'Roll the sole slowly from just behind the ball of the foot toward the front of the heel and back. Keep the pressure mild.',
  'Skip swollen or numb areas and avoid bone. If the ball escapes, plant both feet. Move the ball clear of your path before stepping away.',
  'Sit in a chair to reduce the load on the ball.',
  {gear:['ball','wall'],support:'foot',aliases:['Plantar fascia ball roll','Foot massage ball']})

more('glute-wall-ball','Glute ball release at wall',release,G,O,1,3,30,true,126,
  frames([0,.5,1],t=>pose(plant(.804-.084*t,.184,.023,6),plant(.804-.084*t,.21,-.073,-8),4,hips)),
  'Place a soft massage ball between the fleshy upper outer buttock and a sturdy wall. Step both feet slightly forward.',
  'Bend and straighten the knees a few inches, letting the ball travel slowly through the muscle. Keep most weight on your feet.',
  'Stay off the pelvis, tailbone and spine. Stop if you feel an electric sensation or symptoms down the leg.',
  'Stand closer to reduce pressure or use a softer ball.',
  {gear:['ball','wall'],support:'hip',aliases:['Glute medius ball massage']})
