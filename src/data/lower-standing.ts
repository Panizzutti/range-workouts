import type {Exercise} from './types'
import {A, B, C, F, G, H, I, O, Q, S, X, catalog, flow, foot, mobile, still} from './lower-catalog'
import {add, arc, bend, bentArm, both, brace, cos, figure, forward, frames, high, hips, hug, leg, open, plant, pose, prayer, reach, relax, sin, stand, standingQuad, target, toes, yaw} from './lower-rig'
import type {Arms,Leg} from './lower-rig'

export const standing:Exercise[]=[]
const addMove=catalog(standing,'standing',foot)

const frontBrace=reach(m=>add(m.sign===1?m.knee:m.otherKnee,[.054*m.sign,.084,-.082]))
const ham=(tilt:number,arms:Arms=[relax,brace])=>pose(plant(.801,.38,0,0,30),plant(.801,.04),tilt,arms)
function hipFlexor(t:number,arms:Arms=hips,side=0) {
  const z=.365+t*.097, h=Math.sqrt(.876**2-z**2)+.065
  return pose(plant(h-.065,-z,0,0,-24),plant(h,.565-z),bend(0,0,side),arms,{offset:[0,0,z-.365]})
}
function calf(t:number,arms:Arms=hips,bent=false) {
  const z=.15+(bent?.097:.16)*t
  const h=Math.sqrt(.887**2-z**2)-(bent?.014+.021*t:0)
  return pose(plant(h,-z),plant(h,.33-z),6+12*t,arms,{offset:[0,0,z-.15]})
}
// Left leg lengthens while right leg carries the weight.
const sideShift=(t:number,arms:Arms=prayer,turn=15)=>{
  const width=.31, shift=t*.198
  const h=Math.sqrt(.883**2-(width+shift)**2)
  return pose(plant(h,0,width+shift,turn),plant(h,0,-width+shift,-turn),bend(12+15*t,0,-9*t),arms,{offset:[-shift,0,0]})
}
const hugLeg=(f:number):Leg=>leg(f,f+24,0,-24)
const seat=(h:number,turn=18,span=.14,arms:Arms=prayer,lean=18)=>both(plant(h,.126,span,turn),lean,arms)
const outLeg=(f:number,a:number,k=9)=>leg(f,k,0,f-k-8,a)
const stagger=(f:number,arms:Arms=hips)=>pose(leg(7,12),leg(-9,25,0,-29),f,arms)
const sweepArm=(z:number)=>reach(m=>[m.sign*.18,-.21+.53*z,.75],m=>[.5*m.sign,-1,-.2])
const tall=both(stand,0,hips)
const wing:Arms=m=>[[m.sign*.81,-.33,.72],[m.sign*.64,-.17,.77]]

addMove('standing-quad','Standing quad stretch',still,Q,I,2,1,25,true,64,
  [standingQuad(143),standingQuad(149,6)],
  'Balance on the right foot with that knee soft. Bend the left knee and cradle the ankle with your left hand if it comes within easy reach.',
  'Bring the thighs nearly parallel. Gently tuck the tailbone until you feel the front of the bent thigh lengthen.',
  'Keep the heel free of pressure. Release your grip if the kneecap feels compressed or you lose balance.',
  'Use a wall for support or do a small heel curl without holding the foot.',
  {aliases:['Standing quadriceps stretch','Quad pull','Heel to buttock stretch']})

addMove('standing-hamstring','Standing hamstring stretch',still,H,[C,G],1,1,30,true,57,
  [ham(5),ham(33)],
  'Put one heel a short step ahead, with the toes raised. Bend the supporting knee and rest a hand on that thigh.',
  'Move your hips back and tip the whole trunk forward. Pause at a gentle pull behind the front thigh.',
  'Keep the front knee soft. Ease out immediately if you feel tingling in the foot.',
  'Place the front heel closer and reduce the forward tilt.',
  {aliases:['Heel dig stretch','Heel prop hamstring stretch']})

addMove('standing-hip-flexor','Standing hip flexor stretch',still,I,[Q,G],1,1,30,true,57,
  frames([0,1],t=>hipFlexor(t)),
  'Take a comfortable split stance with the stretching leg behind you, rear heel light and hands on hips.',
  'Tuck the pelvis slightly and squeeze the rear glute. Shift forward just far enough to lengthen the front of the rear hip.',
  'Keep your ribs over your hips. Stop before your lower back bows or your front hip pinches.',
  'Use a shorter split and work on the pelvic tuck without shifting.',
  {aliases:['Split stance hip flexor stretch','Standing psoas stretch']})

addMove('standing-figure-four','Standing figure four',still,[G,O],A,3,2,25,true,26,
  [figure(.799,8,wing),figure(.656,34,wing)],
  'Stand steadily on the right foot before resting the left ankle on the right thigh above the knee. Flex the raised foot and open your arms for balance.',
  'Sit back as if reaching for a high stool. Hold when the outer hip of the crossed leg feels a mild stretch.',
  'Never press on the lifted knee. If the knee twists or you wobble, rise a little and put the left foot back down.',
  'Sit in a stable chair before crossing the leg.',
  {aliases:['Standing pigeon','Standing figure 4','Standing piriformis stretch']})

addMove('standing-calf','Standing calf stretch',still,C,F,1,1,25,true,72,
  frames([0,1],t=>calf(t)),
  'Step one foot slightly back. Face both sets of toes forward and put your hands on your hips.',
  'Keep the rear heel heavy and the back knee long. Bend the front knee until you feel the upper calf of the back leg.',
  'Avoid rotating the rear toes out or pressing through pain in the Achilles tendon.',
  'Bring the rear foot forward until the heel rests comfortably.',
  {aliases:['Gastrocnemius stretch','Split stance calf stretch']})

addMove('standing-adductor-lunge','Standing adductor lunge',still,A,[G,H],1,1,25,true,8,
  frames([0,1],t=>sideShift(t)),
  'Take a wide stance with the feet slightly turned out. Bring your hands together in front of your chest.',
  'Bend the right knee and sit toward that heel. Keep the left leg long to stretch its inner thigh.',
  'Track the bending knee over the middle toes. Avoid sinking into a sharp groin pull.',
  'Narrow your stance and move only a few inches sideways.',
  {aliases:['Side lunge stretch','Lateral lunge stretch','Standing groin stretch']})

addMove('soleus-split','Bent-knee soleus stretch',still,C,[F,S],1,2,25,true,83,
  frames([0,1],t=>calf(t,prayer,true)),
  'Stagger your feet a little and bend both knees. Keep equal pressure across the heel and forefoot of the rear leg.',
  'Let the rear knee glide toward the toes as you lower slightly. Look for a gentle pull low in the calf.',
  'Stay short of pinching at the front of the ankle or pulling in the tendon.',
  'Reduce the knee bend and hold a shallower stance.',
  {aliases:['Bent knee calf stretch','Soleus stretch']})

addMove('standing-shin','Standing shin stretch',still,[S,F],Q,1,2,20,true,72,
  frames([-.246,-.291],z=>pose(plant(.789,z,0,0,-102),stand,0,hips,{offset:[0,-.064,0]})),
  'Rest the top of one shoe just behind you while the other leg carries nearly all your weight.',
  'Let the trailing knee soften and drift back slightly, pointing the foot until the front of the shin lengthens.',
  'Keep pressure off the tips of the toes. Stop if your ankle feels jammed.',
  'Sit in a chair, lift the foot and point it without touching the ground.',
  {aliases:['Tibialis anterior stretch','Toe drag stretch']})

addMove('knee-hug','Standing knee hug',still,G,[H,B],2,1,20,true,53,
  [pose(hugLeg(90),stand,0,hug),pose(hugLeg(114),stand,0,hug)],
  'Find a point to look at and balance on a soft supporting leg. Cup the raised leg just below the knee.',
  'Ease the thigh toward your ribs while the standing hip stays tall. Feel the back of the raised hip soften.',
  'Keep pressure off the kneecap. Back away from any pinch at the front of the hip.',
  'Hold behind the thigh from a seated position.',
  {aliases:['Standing knee to chest','High knee pull']})

addMove('diagonal-knee-hug','Cross-body knee hug',still,[G,O],B,2,3,20,true,12,
  [pose(hugLeg(86),stand,0,hug),pose(target([-.23,-.27,.42],[-.44,.4,1],toes(-22,-29)),stand,0,hug)],
  'Stand on one leg with the other knee lifted. Support the upper shin with both hands.',
  'Move the whole thigh gently toward the opposite shoulder. Stop at a light pull across the back pocket.',
  'Keep the pelvis facing ahead. Do not swivel the lower leg or push into a blocked hip.',
  'Sit on a firm chair and guide the thigh just a little across your body.',
  {aliases:['Knee to opposite shoulder']})

addMove('wide-hinge','Wide-leg forward hinge',still,[A,H],G,1,2,30,false,27,
  [both(plant(.772,0,.43,19),6,hips),both(plant(.772,0,.43,19),54,hips)],
  'Stand with your feet comfortably wide. Place both hands at the hip creases and soften your knees.',
  'Fold from the hip creases, keeping the breastbone long. Pause when both inner thighs begin to lengthen.',
  'Keep the weight over the middle of both feet. Avoid locking out the knees.',
  'Move your feet closer together and tip forward less.',
  {aliases:['Standing straddle stretch','Wide-legged forward bend']})

addMove('pyramid','Pyramid stretch',still,H,[G,C],2,2,30,true,78,
  frames([8,45],t=>pose(plant(.844,.27),plant(.844,-.23,-.01,-20),t,hips)),
  'Step the stretching leg forward. Angle the rear foot out a little and face your chest toward the front toes.',
  'With both heels heavy, draw the front hip back and bow toward the front thigh. Keep the front knee unlocked.',
  'Do not force the hips square or compress the spine to fold lower.',
  'Shorten the step and soften the front knee.',
  {aliases:['Parsvottanasana','Triangle hamstring stretch']})

addMove('ragdoll','Soft-knee ragdoll',still,[H,B],G,1,2,25,false,67,
  frames([42,73],t=>both(plant(.801,.11),t,reach(m=>[-.11*m.sign,.55*cos(t)-.36,.55*sin(t)+.055],m=>[m.sign,-.4,.28]),{neck:[0,-.44,1]})),
  'Stand hip-width apart with a gentle bend in both knees. Hinge forward and take the opposite forearms loosely.',
  'Let your head and arms hang comfortably while your hips drift back. Leave a gap between your hands and the floor.',
  'Keep the knees soft and come up slowly. If you feel dizzy, stop and sit down safely.',
  'Keep your hands on your thighs for a shallower supported hinge.',
  {aliases:['Rag doll','Standing forward fold']})

addMove('outer-hip-lean','Cross-step outer hip stretch',still,O,[G,X],2,2,25,true,4,
  frames([0,1],t=>pose(plant(.827,-.16,-.223-.046*t,-3),plant(.827,.155,.05-.046*t),bend(0,0,-13*t),[high,hips],{offset:[.046*t,0,0]})),
  'Cross the stretching leg a small step behind the other leg. Raise the arm on the rear-leg side.',
  'Shift the back hip gently outward while leaning your upper body away. Breathe into the outside of that hip.',
  'Keep both knees soft and turn back if the outside of either knee is uncomfortable.',
  'Uncross your feet and keep a small side shift.',
  {aliases:['Standing TFL stretch','Standing IT band stretch']})

addMove('sumo-hold','Horse stance groin stretch',still,A,[G,O],2,3,25,false,2,
  [seat(.725,48,.36,brace,18),seat(.55,48,.36,brace,22)],
  'Stand wide with a small, natural turnout from the hips. Rest your palms lightly on your thighs.',
  'Lower the pelvis between the heels and let the knees track apart. Settle into a light inner-thigh stretch.',
  'Avoid pushing the knees wider with your hands. Stop before the arches collapse.',
  'Turn the toes out less and stay higher in the stance.',
  {aliases:['Sumo squat stretch','Horse stance hold']})

addMove('squat-rock','Squat ankle rocks',mobile,[C,G],A,2,3,35,false,67,
  frames([.234,.137],z=>both(plant(.565,z,.104,25),25+z*38,forward,{offset:[0,0,-z]})),
  'Take a comfortable squat stance with arms out ahead. Sit into a partial squat with heels down.',
  'Rock the knees forward over the middle toes, then ease the hips back. Let the heels stay planted throughout.',
  'Use a small rock. Stop before the fronts of the ankles pinch or the heels rise.',
  'Stand higher and keep the range close to the middle.',
  {aliases:['Ankle squat mobilization']})

addMove('hamstring-sweep','Hamstring scoops',flow,H,[C,G],1,2,25,true,63,
  [ham(6),ham(44,sweepArm(-.28)),ham(32,sweepArm(.29)),ham(9,sweepArm(1))],
  'Place one heel in front with the toes up. Let the back knee soften and your arms hang loose.',
  'Hinge toward the front shin. Sweep both hands past the shin and forward as you stand tall, then repeat slowly.',
  'Keep the hands well above the ground. Avoid a sudden tug behind the front knee.',
  'Make a smaller scoop level with the knee.',
  {aliases:['Heel sweep','Hamstring sweeps','Frankenstein scoops']})

addMove('long-leg-reach','Straight-leg kick and reach',flow,H,[G,I],2,2,25,true,48,
  frames([5,36,67],t=>pose(leg(t,6,0,t-6),stand,0,[open,reach([.07,.2,1.19])])),
  'Stand tall with one arm reaching forward and the other out to the side. Shift onto one foot.',
  'Lift the opposite leg toward the forward hand with a soft knee. Lower under control before repeating.',
  'Keep the torso upright. Leave space between the hand and foot instead of rounding to meet them.',
  'Raise the foot only to shin height.',
  {aliases:['Toy soldiers','Straight leg march','Frankenstein walk']})

addMove('overhead-split-reach','Split-stance side reach',flow,[I,X],Q,2,3,25,true,26,
  frames([0,.6,1],t=>hipFlexor(t,[high,hips],-16*t)),
  'Step one leg back and raise the arm on that side. Keep the rear heel light and the front heel grounded.',
  'Squeeze the back glute. Glide slightly forward and reach up and away from the back hip before returning.',
  'Keep the ribs down so the stretch follows the front of the hip, without a lower-back bend.',
  'Keep your hand at the waist and make a short side bend.',
  {aliases:['Overhead hip flexor reach']})

const gate=(angle:number,f=77)=>leg(f,f+13,angle,-25)
addMove('open-gate','Open the gate',mobile,[A,O],I,2,2,25,true,26,
  [pose(leg(9,28,0,-9),stand,0,hips),pose(gate(0),stand,0,hips),pose(gate(39),stand,0,hips),pose(gate(58,48),stand,0,hips)],
  'Balance on one foot, facing straight ahead with your hands on the hip bones.',
  'Lift the free knee in front, sweep it outward in a small arc, then lower to the side. Trace the arc back.',
  'Keep the standing foot and pelvis still. End the arc before any front-hip pinch.',
  'Trace a semicircle on the floor with the tip of your shoe.',
  {aliases:['Hip openers','Gate swings']})

addMove('hip-cars','Standing hip circles',mobile,[I,O,G],A,3,4,30,true,34,
  [pose(gate(0,43),stand,0,open),pose(gate(7,81),stand,0,open),
    pose(gate(56,74),stand,0,open),pose([[.77,-.72,.23],[.25,-.53,-1],toes(17,-47)],stand,0,open),
    pose(leg(-10,62,0,-67),stand,0,open)],
  'Choose a clear space. Balance on a slightly bent leg and stretch your arms out for stability.',
  'Bring one knee forward, arc it outward, then let the heel drift back as the thigh turns inward. Reverse the path.',
  'Stay in a pinch-free arc with both hip bones level. Put the foot down if you wobble.',
  'Trace a much smaller loop with your knee low.',
  {aliases:['Hip CARs','Controlled articular rotations of the hip']})

addMove('pelvic-rock','Standing pelvic tilts',mobile,[I,G],B,1,3,30,false,83,
  frames([5,0,-3],t=>both(plant(.849,.05+t*.006),t,hips,{offset:[0,0,-.006*t]})),
  'Stand hip-width apart with soft knees and fingers resting on the front of your pelvis.',
  'Roll your belt line slightly upward by tightening your lower abdomen. Release toward neutral in a slow rhythm.',
  'Make this a small pelvic motion. Do not push your belly forward or clench your jaw.',
  'Try a tiny tilt while sitting upright on a firm chair.',
  {breathe:'Exhale gently through the tuck. Inhale as you release toward neutral.',aliases:['Anterior posterior pelvic tilt']})

addMove('hip-airplane','Hip airplane',mobile,[G,O],H,3,4,25,true,21,
  frames([0,13,-13],q=>pose(leg(20,30),leg(-34,4,0,-29,-q),{...bend(44,0,q),pelvis:[cos(q),sin(q),0]},open)),
  'Balance on the left leg with a soft knee. Hinge forward and reach the right leg behind as your arms open.',
  'Turn the free side of the pelvis slightly toward the ground, then away. Let your chest follow the pelvis as one unit.',
  'Keep the planted knee over the foot. Touch the free foot down if you feel unstable.',
  'Keep the rear toes grounded as a kickstand.',
  {aliases:['Single-leg hip rotation']})

addMove('leg-swing','Front-to-back leg swings',flow,[H,I],G,2,1,25,true,83,
  frames([-16,3,36,58],t=>pose(leg(t,t<14?22:8,0,t<14?-7:t-14),stand,0,open)),
  'Stand upright with both arms out and transfer weight onto one foot. Keep space ahead and behind.',
  'Swing the free leg forward and slightly behind you in a low, controlled arc. Keep your ribs over the pelvis.',
  'Avoid kicking up for height. Limit the backswing before your waist arches.',
  'Let the toes brush the floor on each pass.',
  {aliases:['Sagittal leg swings','Forward leg swings']})

addMove('lateral-swing','Lateral leg swings',flow,[A,O],G,2,2,25,true,12,
  frames([-16,0,24,39],t=>pose(outLeg(14,t),stand,0,open)),
  'Stand on one soft knee with your free foot a little ahead of you. Reach both arms out.',
  'Swing the free leg sideways and back across the front of the body in a low arc. Keep the toes mostly forward.',
  'Do not wind up through your back to swing higher. Leave clearance around the supporting knee.',
  'Reduce the swing to a slow tap out and back.',
  {aliases:['Side to side leg swings','Frontal plane leg swing']})

addMove('toe-clock','Clock taps',mobile,[G,O],C,2,4,30,true,35,
  frames([0,45,90,112,135,157,180],a=>{
    const tap=a===0||a===90||a===135||a===180
    return pose(plant(tap?.832:.792,.297*cos(a),.297*sin(a),0,-16),leg(13,22),a/15,hips)
  }),
  'Balance over a soft supporting knee. Imagine a small clock dial under the free foot.',
  'Tap the free toes ahead, out to the side, diagonally back and then directly behind. Return the same way.',
  'Keep most of your weight on the standing heel and forefoot. Avoid twisting the standing knee.',
  'Bring the imaginary clock closer and pause between taps.',
  {aliases:['Star excursion','Hip clock']})

addMove('march-knee-extension','March to knee extension',mobile,[H,I],Q,2,4,25,true,62,
  [pose(leg(26,41,0,-14),stand,0,open),pose(leg(68,81,0,-13),stand,0,open),pose(leg(68,27,0,48),stand,0,open)],
  'Stand on one foot with arms out for balance. Lift your free knee to a comfortable height.',
  'Hold the thigh steady while unfolding the knee until you feel mild tension behind the thigh. Bend and lower it.',
  'Do not snap the knee straight. Lower your thigh if the back of the leg tingles.',
  'Sit on a chair for the knee extension.',
  {aliases:['Dynamic high kick','Standing active hamstring stretch']})

addMove('heel-curl','Standing heel curls',flow,Q,H,1,1,25,true,74,
  frames([14,34,62,108],k=>pose(leg(0,k,0,-k+Math.min(k,17)),stand,0,bentArm)),
  'Stand with the knees side by side and the elbows bent as if marching.',
  'Fold one knee to let the heel travel toward your seat, then guide it down. Repeat at a steady tempo.',
  'Avoid flicking the foot up or letting the knee swing behind the other.',
  'Keep the heel below knee height.',
  {aliases:['Butt kicks','Butt kickers','Active quadriceps stretch']})

addMove('hip-swivels','Standing shin windshield wipers',mobile,[O,G],A,2,4,25,true,17,
  frames([-22,0,18],q=>pose([arc(34),yaw([0,-.58,-.8],q),toes(q,-46)],stand,0,open)),
  'Balance on a soft knee. Lift the other knee slightly ahead and bend it so the foot hangs behind.',
  'Keep the thigh in place. Rotate from the hip to arc the hanging foot inward and outward by a few inches.',
  'Use a small smooth movement. Stop if the knee twists or aches.',
  'Sit with your thigh supported by a chair and make smaller arcs.',
  {aliases:['Bent knee hip rotation']})

addMove('rond-de-jambe','Rond de jambe à terre',mobile,[A,I,O],G,2,5,30,true,30,
  frames([0,42,85,128,168],q=>pose(leg(21,5,q,-15),leg(9,15),0,open)),
  'Stand with both arms open, knees relaxed and your weight on one foot. Point the free toe a short distance ahead.',
  'Brush the free toe through a low semicircle from front to side to back, then reverse. Allow gentle outward rotation at the hip.',
  'Keep the tracing leg light. Avoid forcing ballet turnout or rotating your supporting foot.',
  'Draw only the front quarter of the circle.')

addMove('lateral-shift','Lateral squat shifts',flow,[A,G],C,2,3,30,false,4,
  frames([-.156,0,.156],x=>pose(plant(.655,.105,.32-x,24),plant(.655,.105,-.32-x,-24),22,forward,{offset:[x,0,0]})),
  'Set a wide stance, toes slightly out and arms in front. Sit into a comfortable high squat.',
  'Shift from one hip toward the other while keeping both knees soft and both heels down. Move through center each time.',
  'Keep both kneecaps aligned over the feet. Stop if the groin catches or either knee caves in.',
  'Stand taller and slide the weight over a shorter distance.',
  {aliases:['Dynamic side lunges','Adductor shifts']})

addMove('toe-lifts','Standing toe lifts',mobile,[C,S],F,1,2,25,false,62,
  frames([0,8,18],q=>both(plant(.866,.065,0,3,q),3,hips)),
  'Stand with your feet parallel beneath the hips and a slight bend in your knees.',
  'Keep both heels grounded. Lift the front of each shoe toward the shins, pause, then ease the soles down.',
  'Keep the hips over the heels. Avoid rocking backward or slapping the feet down.',
  'Lift only one forefoot at a time from a seated position.',
  {aliases:['Toe raises','Tibialis raises']})

addMove('standing-ankle-circles','Standing ankle circles',mobile,[F,C],S,2,2,25,true,54,
  frames([0,72,144,216,288,360],a=>pose([arc(33),arc(-33),toes(sin(a)*19,-32+cos(a)*22)],stand,0,open)),
  'Lift one foot just clear of the ground, bending the knee slightly as you balance on the other leg.',
  'Draw a slow circle with your big toe while the shin stays still. Reverse direction after each loop.',
  'Stay within a quiet range that feels smooth. Avoid turning the whole knee to draw a bigger circle.',
  'Sit on a chair and lift the foot just off the floor.',
  {aliases:['Ankle CARs','Ankle rotations']})

addMove('foot-rockers','Heel-to-toe rocks',mobile,[C,F],S,1,1,30,false,74,
  [both(plant(.873,.05,0,0,13),5,hips,{offset:[0,0,-.05]}),tall,
    both(leg(4,8,0,-28),0,hips,{offset:[0,0,.02]})],
  'Stand tall with feet hip-width apart. Find even pressure through both sides of each forefoot.',
  'Rock forward to lift the heels slightly, settle onto flat feet, then lift the toes. Repeat smoothly.',
  'Keep the knees soft and the movement small. Avoid rolling onto the outside edges of the feet.',
  'Perform the same rocking action while seated.',
  {aliases:['Heel toe rock','Ankle rockers']})

addMove('kickstand','Kickstand hip hinge',flow,[H,G],I,1,3,25,true,53,
  frames([5,27,53],q=>stagger(q,reach(m=>[m.sign*.1,-.32,.26]))),
  'Put most of your weight over the front leg. Rest the ball of the other foot half a step behind you.',
  'Send your hips back as you bow over the front leg. Let both hands trace the front thigh, then return to tall.',
  'Avoid twisting your hips or locking the front knee. Finish each hinge before your back rounds.',
  'Use both feet side by side and hinge through a shorter range.',
  {aliases:['B stance hinge','Staggered good morning']})

addMove('hinge-balance','Single-leg hinge reach',flow,[H,G],O,3,3,25,true,57,
  frames([8,25,47],t=>pose(leg(12,21),leg(-t-4,26-.45*t,0,-t-8),t,reach(m=>[m.sign*.24,.08,1.2]))),
  'Stand on the left leg with its knee unlocked. Float your right foot a little behind you.',
  'Hinge from the standing hip as your arms reach ahead and the free leg reaches back. Return in one piece.',
  'Keep both hip bones facing the floor during the hinge. Touch the free foot down if you wobble.',
  'Keep the free toes on the ground like a kickstand.',
  {aliases:['Single leg good morning','Warrior 3 prep','Single-leg balance reach']})

addMove('calf-step-back','Step-back heel presses',flow,C,[I,F],1,3,25,true,76,
  [pose(stand,stand,0,bentArm),pose(leg(5,40,0,-13),stand,0,bentArm),
   pose(plant(.781,-.32,0,0,-25),plant(.85,.16),8,bentArm,{offset:[0,0,-.16]}),
   pose(plant(.828,-.32),plant(.828,.16),13,bentArm,{offset:[0,0,-.16]})],
  'Stand tall and soften your knees. Leave room behind you for a short step.',
  'Step one foot back onto the ball of the foot and lower the heel until the calf lengthens. Step in and repeat.',
  'Land softly. Avoid dropping the heel fast or bouncing at the bottom.',
  'Shorten the backward step and let the heel hover if needed.',
  {aliases:['Dynamic calf stretch','Gastrocnemius pump']})

addMove('lunge-rollback','Lunge to heel dig',flow,[H,I],C,2,3,30,true,68,
  frames([0,.5,1],q=>{
    const f=.23+.183*q,h=.714+.06*q
    return pose(plant(h,f,0,0,29*q),plant(h-.069,-.66+f,0,0,-25),5+34*q,hips,{offset:[0,0,.23-f]})
  }),
  'Place one foot a stride in front. Bend both knees slightly and keep the back heel lifted.',
  'Shift your hips back, letting the front leg lengthen and the toes rise. Hinge toward the front thigh, then return to the lunge.',
  'Avoid a deep dip or snapping the front knee straight. Move through a comfortable range.',
  'Use a shorter stance and alternate between a soft bend and a small hinge.',
  {aliases:['Dynamic runners lunge','Standing lunge hamstring flow']})

addMove('curtsy-mobility','Curtsy hip glide',mobile,[G,O],A,2,4,25,true,19,
  frames([0,.5,1],q=>pose(plant(.851-.101*q,.023-.048*q,.04*q,1),plant(.777-.101*q,-.229-.048*q,.206+.04*q,-4,-27),bend(8+16*q,-12*q),prayer,{offset:[-.04*q,0,.048*q]})),
  'Set the working foot flat. Place the other toes behind it, crossing the midline just a little.',
  'Keep the front knee aligned over its toes. Sit back a few inches until the outside of the front hip feels a gentle pull.',
  'Keep the crossover small. Stop if the front knee turns in or the ankle feels unstable.',
  'Step straight back with no crossover.',
  {aliases:['Curtsy stretch','Crossover hip stretch']})

addMove('one-leg-cradle','Standing hip cradle',still,[G,O],A,3,3,20,true,22,
  frames([0,1],q=>pose([[.66,.08+.27*q,.73],[-.78,-.52+.2*q,.1],[0,.1,1]],stand,0,
   [reach(m=>add(m.knee,[0,-.047,.042])),reach(m=>add(m.otherAnkle,[0,-.028,.04]))])),
  'Balance on the soft right leg. Let the left hip turn out and cradle the shin with both hands, one below the knee and one near the ankle.',
  'Guide the whole shin gently upward as a unit. Keep your spine tall and hold at a mild outer-hip pull.',
  'Avoid pulling the ankle higher than the knee or forcing the shin level. Stop at any knee strain.',
  'Set the ankle across the opposite thigh while seated instead.',
  {aliases:['Leg cradle','Standing shin hug']})

addMove('cossack-prep','Cossack squat preparation',mobile,[A,H],G,3,4,25,true,23,
  frames([0,.55,1],q=>{
    const x=.44+.191*q,h=Math.sqrt(.883**2-x*x)
    return pose(plant(h,.028,x,36,34*q),plant(h,.11,x-.88,-39),bend(21+10*q,0,-8*q),forward,{offset:[.44-x,0,0]})
  }),
  'Step into a wide stance with toes angled out and arms forward. Shift toward your right heel to lengthen the left leg.',
  'As the other leg lengthens, gently turn that whole thigh outward and let its toes lift. Return to center slowly.',
  'Stay well above your deepest squat. Avoid twisting the knee against a planted foot.',
  'Keep both feet flat and reduce the sideways shift.',
  {aliases:['Cossack mobility','Lateral heel pivot']})

addMove('standing-butterfly','Standing butterfly rotations',mobile,[A,O],G,2,4,25,true,7,
  frames([0,21,43],q=>pose(target([-.04,-.527,.037],toes(q),toes(q,-55)),stand,0,hips)),
  'Lift one foot beside the opposite calf, clear of the knee. Stand tall through the supporting leg.',
  'Keep the lifted foot near the calf and let the raised knee swing outward from the hip. Bring it back toward center.',
  'Keep the supporting toes facing ahead. Avoid pressing the foot against the standing knee.',
  'Keep the ball of the moving foot on the floor and use a much smaller opening.',
  {aliases:['Tree pose preparation','Hip turnout drill']})

addMove('hurdle-step','Low hurdle step-over',mobile,[I,G],A,2,4,30,true,38,
  [pose(leg(0,5),stand,0,bentArm),pose(leg(63,89,0,-8),stand,0,bentArm),
    pose(leg(69,83,27,-11),stand,0,bentArm),pose(plant(.812,.05,.334,4,-4),plant(.812),0,bentArm)],
  'Imagine a low hurdle beside your foot. Stand upright with your elbows relaxed and your weight on the opposite leg.',
  'Lift the knee, carry the foot over the imaginary hurdle and touch down softly to the side. Step back over.',
  'Lift the whole thigh without leaning away. Do not try to clear a real obstacle while balancing.',
  'Step over an imaginary line with just a small knee lift.',
  {aliases:['Hurdle mobility','Lateral step over']})

addMove('hip-hike','Standing hip hikes',mobile,[O,G],X,2,4,25,true,2,
  frames([-6,0,8],u=>pose(leg(3,6),leg(8,50,0,-12),{...bend(),pelvis:[cos(u),sin(u),0]},hips)),
  'Stand on the left foot with your hands on your hips. Bend the right knee so that foot clears the floor.',
  'Keep the standing knee quiet. Allow the free hip to drop slightly and bring it back level using the side of your standing hip.',
  'Keep your shoulders level. Avoid hiking through the waist or letting the standing knee roll inward.',
  'Rest the free toes lightly down between movements.',
  {aliases:['Pelvic drops','Standing pelvic clock']})

addMove('knee-over-toes','Split-stance ankle glide',mobile,[C,F],S,1,2,25,true,82,
  frames([0,.65,1],q=>pose(plant(.807-.067*q,.129-.115*q),plant(.738-.067*q,-.322-.115*q,0,0,-25),17,frontBrace,{offset:[0,0,.115*q]})),
  'Plant the working foot ahead of the other foot and rest both hands lightly on the front thigh. Lift the rear heel.',
  'Guide the front knee forward in line with the second toe. Stop just before the front heel lifts, then return.',
  'Avoid forcing through a hard stop or letting the front arch collapse.',
  'Move only until the knee reaches the middle of the foot.',
  {aliases:['Ankle dorsiflexion rocks']})

addMove('wide-diagonal-hinge','Diagonal straddle hinge',still,[H,A],G,2,4,25,true,22,
  frames([0,1],q=>both(plant(.783,0,.4,22),bend(10+28*q,16*q,17*q),[brace,hips])),
  'Separate your feet wider than your shoulders. Angle your chest slightly toward the stretching leg.',
  'Bend from that hip with one hand resting high on its thigh. Send your hips back until the inner hamstring lengthens.',
  'Keep the heel grounded. Let your pelvis turn gently without twisting the planted knee.',
  'Stay almost upright and rotate only a few degrees.',
  {aliases:['Side pyramid stretch','Standing straddle side fold']})

addMove('arabesque-reach','Standing arabesque reach',mobile,[I,G],O,2,4,25,true,76,
  frames([0,8,17],q=>pose(leg(-q,13,0,-5-q*.6),stand,q*.5,[forward,open])),
  'Balance tall with one foot a little behind you. Reach the arm on that side ahead and the other arm sideways.',
  'Lengthen the back leg and lift it a few inches by squeezing the glute. Lower with control and repeat.',
  'Keep your ribs stacked and the pelvis level. Stop before you feel pressure in the lower back.',
  'Keep the trailing toes touching the floor.',
  {aliases:['Active standing hip extension']})

addMove('front-leg-lift','Standing active pike lift',mobile,[H,I],Q,2,4,25,true,57,
  frames([14,33,51],q=>pose(leg(q,8,0,q),stand,0,hips)),
  'Stand with hands at your waist. Shift your weight to one foot and flex the other ankle.',
  'Raise the long free leg in front. Pause for a slow count of two at a comfortable height, then lower smoothly.',
  'Keep the supporting leg soft and the chest tall. Avoid leaning backward or locking the raised knee.',
  'Soften the lifted knee further and work below knee height.',
  {aliases:['Standing active straight leg raise']})

addMove('adductor-pendulum','Bent-leg adductor sweep',mobile,[A,O],I,2,5,25,true,12,
  frames([-10,12,30,47],q=>pose(target([.48*sin(q),-.45,.47*cos(q)],[sin(q),.48,cos(q)],toes(q,-28)),stand,2,bentArm)),
  'Stand over one foot and bend the other knee in front of you, keeping the lifted foot below that knee.',
  'Guide the bent thigh in an arc from just inside center to the side. Let the shin travel with it at a constant height.',
  'Avoid swiveling the supporting foot or yanking sideways at the groin.',
  'Keep the raised knee low and sweep from center only a few inches outward.')

addMove('elephant-walk','Hands-on-thighs elephant walk',mobile,[H,C],G,1,4,30,false,63,
  frames([-1,0,1],p=>{
    const height=.853, tilt=p*.025
    return pose(plant(height+tilt,.087,.07,6),plant(height-tilt,.087,-.07,-6),bend(42,0,-p*3),brace,
      {pelvis:[.095,tilt,0],offset:[0,0,-.087]})
  }),
  'Place your feet just outside hip width. Bend both knees and hinge forward, resting your palms lightly above your knees.',
  'Straighten one leg partway while letting the other knee soften. Slowly trade sides, keeping both hands high and both heels down.',
  'Stop short of locking either knee. Stand up if you feel tingling or become lightheaded.',
  'Keep your torso nearer upright and make the changes in knee angle smaller.',
  {aliases:['Standing elephant walks','Alternating hamstring hinge']})
