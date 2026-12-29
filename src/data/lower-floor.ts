import type {Exercise, Contact} from './types'
import {A, B, C, F, G, H, I, O, Q, S, W, X, catalog, flow, mobile, seated, still} from './lower-catalog'
import {back, add, bend, both, brace, cos, crossLeg, flip, forward, frames, front, high, hips, leg, pose, reach, sin, target, toes, up} from './lower-rig'
import type {Arms,Leg} from './lower-rig'

export const floor:Exercise[]=[]
const sit=catalog(floor,'seated',seated)
const knees:Contact[]=[...seated,'knees']
const low=catalog(floor,'seated',knees)
const long=(t=0,a=73):Leg=>leg(92,6,t,a)
const folded=(x:number,z:number,turn=0):Leg=>target([x,-.013,z],up,toes(turn))
const bent=folded(.036,.637)
const straight=long()
const shinReach=reach(m=>add(m.knee,[.011*m.sign,.086,.164]))
const floorBack=reach(m=>[.241*m.sign,-.038,-.246],m=>[m.sign*.41,-.47,-1],back,.27)
const rug=reach(m=>[.203*m.sign,-.067,.318],m=>[m.sign,-.2,-1],front,.27)
const grasp=reach(m=>[.057*m.sign,.047,.448])
const breast=reach(m=>add(m.sign===1?m.knee:m.otherKnee,[.055*m.sign,.021,.051]))
const butterfly=(angle:number,z=.449):Leg=>target([-.043,-.014,z],[1,angle,.06],[0,.49,1])
const halfFold:Leg=[[.78,.27,.54],[-.96,-.3,.19],[0,.6,.77]]
const crossFront:Leg=[[.66,.35,.76],[-.934,-.19,.28],[-.2,.89,.34]]
const crossRear:Leg=[[-.69,.2,.79],[.929,-.225,-.16],[.09,.92,.4]]
const lead=(tilt=0):Leg=>[[.41,.03,1],[-1,.023+tilt,.45],[.08,.72,1]]
const trail=(tilt=0):Leg=>[[-1,.08,.23],[-.30,-.084+tilt,-1],[-1,.23,.1]]
const shinBox=(q:number,arms:Arms,cam=0)=>pose(lead(),trail(),bend(q,cam),arms)
const unfold=(a:number,s:number):Leg=>target([s*.246,-.016,.498],[sin(a),cos(a),.067],[sin(a)*.13,Math.abs(sin(a))*.65,1])
const switches=(a:number)=>pose(unfold(a,1),unfold(a,-1),-19,floorBack)
const ankleBind=reach(m=>add(m.otherAnkle,[.039,.044,.024]))

sit('butterfly','Butterfly stretch',still,A,[G,O],1,1,30,false,13,
  [both(butterfly(.89),2,grasp),both(butterfly(.41),8,grasp)],
  'Sit tall with the soles of the feet touching. Rest your hands loosely around the ankles and allow both knees to open.',
  'Let the thighs relax outward under their own weight. Stay long through the spine as you settle into a mild inner-thigh stretch.',
  'Avoid pressing or bouncing the knees down. Come out of the stretch if either knee feels strained.',
  'Move the feet farther from the hips or support the thighs on cushions.',
  {aliases:['Bound angle pose','Cobbler pose','Baddha konasana','Seated groin stretch']})

sit('butterfly-rocks','Active butterfly openings',mobile,A,[O,G],1,3,30,false,24,
  [both(butterfly(2.4),-12,floorBack),both(butterfly(.88),-12,floorBack),both(butterfly(.31),-12,floorBack)],
  'Sit with your soles together in front of you. Place both hands just behind the hips and lean back slightly.',
  'Guide the knees a little closer together, then let them open slowly. Use the hip muscles to control both directions.',
  'Move at a steady tempo without bouncing. Keep the pressure on your hands light.',
  'Make smaller openings and move your feet farther forward.',
  {aliases:['Dynamic butterfly','Butterfly hip mobilization']})

sit('diamond-fold','Diamond forward fold',still,[G,A],B,1,3,30,false,44,
  frames([9,32],q=>both(butterfly(.42,.645),q,reach(m=>[m.sign*.14,.067,.546]))),
  'Bring the soles of the feet together farther away from the hips than in a close butterfly. Your legs form a long diamond.',
  'Tip forward from the hips with a relaxed neck, reaching toward the ankles. Feel for a gentle pull around the inner and back hips.',
  'Stop before the tailbone rolls under. Leave the knees free to find their own height.',
  'Remain more upright or support the thighs with folded towels.',
  {aliases:['Yin butterfly stretch','Extended butterfly']})

low('head-to-knee','Head-to-knee preparation',still,H,[A,G],1,2,30,true,47,
  frames([4,29],q=>pose(long(6),flip(halfFold),bend(q,9,3),[shinReach,brace])),
  'Sit with the stretching leg in front. Bend the opposite knee out and rest the sole inside the straight thigh.',
  'Face the extended leg and tilt forward with a long chest. Rest your hands near the knee or shin and hold.',
  'Keep a small bend in the long knee. Leave space between the head and leg and avoid pulling on the foot.',
  'Prop up the bent thigh and place a rolled towel beneath the long knee.',
  {aliases:['Half butterfly','Janu sirsasana','Single-leg seated hamstring stretch']})

sit('straddle','Seated straddle stretch',still,[A,H],G,2,2,30,false,13,
  frames([3,27],q=>both(long(41),q,rug)),
  'Sit upright and separate the legs into a comfortable V. Keep the knees softly bent and toes facing generally upward.',
  'Walk your palms a little forward, leading with the chest. Stop where the inner thighs lengthen without pulling at the knees.',
  'Do not force a wider angle or round down to the floor. Reduce the tilt if your back resists.',
  'Sit on a folded towel and bring the legs closer.',
  {aliases:['Pancake stretch','Wide-angle seated forward bend','Upavistha konasana']})

sit('straddle-side','Seated straddle side reach',still,[A,H],X,2,3,25,true,22,
  frames([0,1],q=>both(long(43),bend(5+11*q,9*q,22*q),[shinReach,high])),
  'Sit with your legs open comfortably and both sit bones heavy. Reach the opposite arm overhead.',
  'Move your ribs toward the working thigh while the other arm arcs above. Stop when the inner thigh and side waist begin to lengthen.',
  'Avoid reaching so far that the opposite hip lifts. Keep both knees pointing upward.',
  'Place the higher hand on your waist and make a short side bend.',
  {aliases:['Revolved head to knee prep','Side pancake']})

sit('straddle-sweeps','Seated straddle sweeps',flow,[H,A],G,2,4,30,false,3,
  frames([-1,0,1],q=>both(long(37),bend(22+5*Math.abs(q),26*q,15*q),reach(m=>[.38*q+m.sign*.092,.092,.592]))),
  'Sit in a relaxed V with your arms reaching forward. Keep your knees softly bent and your spine long.',
  'Guide the chest toward one leg, through the middle and toward the other leg in a shallow arc. Then reverse.',
  'Use a small sweep close to your hips. Avoid stretching into a sharp groin sensation or low-back pain.',
  'Stay upright and turn the chest gently over each thigh.',
  {aliases:['Pancake circles','Straddle good mornings']})

sit('pike','Seated forward fold',still,H,[G,C],1,1,30,false,65,
  frames([4,31],q=>both(straight,q,shinReach)),
  'Sit tall with both legs extended ahead and a little give in both knees. Rest your hands on the thighs.',
  'Lead with the breastbone and slide your hands toward the shins. Hold when the backs of both thighs feel gently taut.',
  'Avoid yanking on the feet or rounding the spine to go lower. Back off if your feet tingle.',
  'Bend your knees more and draw your chest toward the thighs.',
  {aliases:['Pike stretch','Paschimottanasana','Long sitting hamstring stretch']})

sit('long-sit-raises','Long-sit heel lifts',mobile,[I,H],Q,2,4,25,true,50,
  frames([0,5,11],q=>pose(leg(93+q,8,0,76+q),straight,-7,floorBack)),
  'Sit with both legs long and your hands alongside the hips for a little support. Set the torso tall.',
  'Lift one heel just off the floor by drawing the thigh toward your ribs. Pause and lower it softly before repeating.',
  'Keep the spine long. Relax if the front hip cramps and avoid throwing your weight backward.',
  'Bend the moving knee and lift the thigh only slightly.',
  {aliases:['Pike compression lifts','Seated straight-leg raise mobility']})

sit('straddle-lift','Straddle leg lift over a line',mobile,[I,A],O,2,5,25,true,21,
  [pose(long(24),long(-30),-8,floorBack),pose(leg(101,6,36,81),long(-30),-8,floorBack),pose(long(48),long(-30),-8,floorBack)],
  'Sit with your legs open in a narrow V. Put the hands just behind your hips. Imagine a line beside one heel.',
  'Lift the heel over that line to the outside, touch lightly, then return over the same line. Let the thigh lead the motion.',
  'Keep both sit bones grounded. Make the imaginary obstacle very low to avoid hip cramping.',
  'Bend the working knee slightly and slide the heel sideways.',
  {aliases:['Seated hurdle step','Straddle compression step-overs']})

sit('long-sit-ankle','Long-sit ankle pumps',mobile,[F,C],S,1,2,25,false,66,
  frames([34,68,95],q=>both(long(0,q),-13,floorBack)),
  'Sit with the legs extending forward and both hands behind the hips. Leave a slight bend in each knee.',
  'Move both feet together, pointing the ankles away and then drawing the toes back toward your shins.',
  'Keep the toes softly lengthened. Ease out immediately if you notice tingling or burning behind the knees.',
  'Rest the knees over a rolled towel and make smaller ankle movements.',
  {aliases:['Staff pose foot pumps','Long sitting dorsiflexion']})

sit('seated-calf-strap','Long-sit strap calf stretch',still,C,[H,F],1,2,25,true,60,
  frames([68,97],q=>pose(long(0,q),bent,-4,reach(m=>[.126*m.sign,.137,.455]))),
  'Sit with one leg comfortably long and the opposite knee bent. Loop a strap around the ball of the extended foot.',
  'Hold an end in each hand and take up the slack until the ankle flexes gently. Pause at a mild calf stretch.',
  'Do not lock the knee or pull on the toes. Stop if the foot becomes numb or the heel hurts.',
  'Soften the long knee and move the hands closer to the foot.',
  {gear:['strap'],support:'foot',aliases:['Strap calf stretch','Seated Achilles stretch']})

low('shin-box','90/90 hip stretch',still,[G,O],A,2,2,30,true,29,
  [shinBox(1,hips,13),shinBox(25,hips,17)],
  'Sit with the left leg folded in front and the right leg to the side. Bend the knees only as far as feels easy. Exact angles are unnecessary.',
  'Turn the chest toward the front thigh. Hinge until the outer part of the front hip begins to stretch and hold.',
  'Let the knees and ankles settle where they feel easy. Avoid forcing both hips flush with the ground.',
  'Sit higher on a folded towel or bring the front heel closer.',
  {aliases:['90 90 hip stretch','90-90','Shin box stretch','Shinbox','90/90 external rotation stretch']})

low('shin-box-rear','90/90 rear hip rotation stretch',still,[O,G],I,2,4,25,true,41,
  frames([0,1],q=>pose(flip(trail()),flip(lead()),bend(-6,4+19*q,-9+7*q),[hips,floorBack])),
  'Sit with the bent left leg to the side and slightly behind you. Fold the right leg in front and support yourself with a hand.',
  'Stay tall as you turn your chest a little toward the rear thigh. Allow a light pull deep in the rear hip, then pause.',
  'Keep the rear knee free of pressure. Move out if you feel groin pinching or twisting at the knee.',
  'Lean farther toward the front hip and make a smaller turn.',
  {aliases:['Shin box internal rotation','90/90 internal rotation stretch']})

low('shin-box-switch','90/90 switches',mobile,[G,A,O],I,2,2,35,false,12,
  frames([-77,-40,0,40,77],switches),
  'Sit with your knees bent, feet a little wider than your hips and palms behind you. Let the hands take some weight.',
  'Roll both knees comfortably to one side. Bring them through the middle and let them turn to the other side, pivoting on the feet.',
  'Let the feet follow the thighs. Never force either knee to the ground or push through joint pain.',
  'Move the feet farther forward and work in a small arc around center.',
  {aliases:['Shin box switches','Seated windshield wipers','90 90 transitions','Hip switches']})

low('shin-box-no-hands','Hands-free shin box transitions',mobile,[O,G,A],W,3,4,30,false,19,
  frames([-62,-30,0,30,62],a=>pose(unfold(a,1),unfold(a,-1),bend(-9,-a*.17),forward)),
  'Begin seated with knees bent and feet wide. Raise your arms in front once you can sit tall without bracing on your hands.',
  'Guide both knees from one side through the center to the other. Control the shift with the hips, keeping your chest lifted.',
  'Keep the movement shallow enough to balance. Use your hands again before you tip back.',
  'Perform supported 90/90 switches with both hands behind you.',
  {aliases:['Unsupported 90/90 transitions']})

low('shin-box-lift','90/90 rear foot lift',mobile,[O,G],A,3,5,20,true,49,
  frames([0,.09,.18],t=>pose(flip(trail(t)),flip(lead()),bend(-8,-11,-7),[hips,floorBack])),
  'Sit with the right shin across the front and the bent left leg to the side. Support yourself with one hand and leave the left knee free of pressure.',
  'Keep the rear knee softly down. Rotate from the rear hip until the rear ankle feels light or lifts just a little, then lower it.',
  'Do not force a lift or lean sideways. Stop at any knee discomfort or hip cramping.',
  'Practice unweighting the ankle without lifting it.',
  {aliases:['Shinbox rear leg lift-off','90/90 internal rotation lift offs']})

low('shin-box-front','90/90 front foot lift',mobile,[G,O],I,3,5,20,true,29,
  frames([0,.094,.171],t=>pose(lead(t),trail(),bend(4,16),hips)),
  'Sit with the left shin in front and the right knee out to the side. Begin only if both knees are comfortable.',
  'Without moving the front knee, gently turn at the front hip to lighten the front ankle. Lift it an inch if easy, then lower.',
  'Keep the knee quiet without pressing it down. Stop if the movement feels sharp or catches at the groin.',
  'Touch the floor with a hand and simply make the front foot light.',
  {aliases:['Shinbox front leg lift-off','90/90 external rotation lift offs']})

low('shin-box-knee','90/90 rear knee opening',mobile,[O,G],I,2,4,25,true,37,
  frames([0,.5,1],t=>pose(target([.54,-.01,-.244],[1,.09+.59*t,.95],toes(72,10)),flip(lead()),bend(-9,-12,-6),[hips,floorBack])),
  'Sit with the working leg folded behind and one hand supporting you near the front hip. Let both feet rest loosely.',
  'Open the rear knee toward the ceiling a small way while letting the foot pivot. Lower the thigh gently and repeat.',
  'Avoid bracing the foot against the floor or trying to open through a stiff knee.',
  'Move the rear foot farther forward and raise the knee just a little.',
  {aliases:['Shinbox knee lift','90/90 hip abduction']})

low('seated-cradle','Seated leg cradle',still,[G,O],A,2,3,25,true,26,
  frames([0,1],q=>pose([[.727,.49+.27*q,.67],[-1,-.214,.111],[-.017,.53,.98]],straight,0,
    [reach(m=>add(m.knee,[.029,-.05,.026])),ankleBind])),
  'Sit with one leg long. Bend the opposite knee and support the outside of that knee and ankle with your hands.',
  'Bring the supported shin a little closer to the body, letting the hip turn out freely. Pause at the first mild pull behind the hip.',
  'Keep the heel below the knee. Release the leg if the knee feels compressed or you need to lean back.',
  'Set the ankle across the other thigh while sitting in a chair.',
  {aliases:['Rock the baby','Baby cradle stretch']})

sit('floor-figure-four','Seated floor figure four',still,[G,O],A,1,2,25,true,34,
  frames([0,1],q=>{
    const support=folded(0,.778-.098*q)
    return pose(crossLeg(support),support,-23+10*q,floorBack)
  }),
  'Sit with your legs bent and hands behind you. Place one ankle above the opposite knee, keeping the crossed foot flexed.',
  'Walk the planted foot a little toward you while keeping your chest lifted. Pause when the crossed hip lengthens.',
  'Do not push the knee down. Ease the supporting foot away if your knee, wrist or hip is uncomfortable.',
  'Use a seated figure four on a firm chair.',
  {aliases:['Seated glute stretch on floor','Floor pigeon preparation']})

sit('seated-glute-hug','Seated crossover glute stretch',still,G,[O,B],1,2,25,true,22,
  frames([0,1],q=>pose(target([-.241,-.012,.618-.067*q],[-.13-.29*q,1,.12],toes(-6)),straight,-4,breast)),
  'Sit with one leg extended. Set the other foot beyond the opposite thigh near the knee and wrap both hands around the raised shin.',
  'Gently gather the bent thigh toward the opposite side of the chest while keeping your torso tall.',
  'Keep the working foot light and avoid a forced spinal twist. Ease out at any knee pressure.',
  'Leave the foot on the same side of the straight leg and hug the knee gently.',
  {aliases:['Seated single-leg glute stretch','Seated piriformis knee hug']})

low('easy-fold','Cross-legged forward fold',still,[G,O],B,1,2,25,true,32,
  frames([0,1],q=>pose(crossFront,crossRear,6+25*q,reach(m=>[.214*m.sign,.024,.432+.142*q]))),
  'Sit cross-legged with the working shin slightly in front. Keep the legs loose and rest the hands in front of your knees.',
  'Lengthen the spine and walk your fingers forward a short distance. Hold at a comfortable pull across the back hips.',
  'Allow both knees to sit naturally. Do not force them to match heights.',
  'Sit on a cushion and stay closer to upright.',
  {aliases:['Easy pose forward bend','Sukhasana fold']})

low('half-straddle','Half-straddle inner-thigh stretch',still,A,[H,G],2,4,25,true,22,
  frames([0,1],q=>pose(long(57,61),flip(halfFold),bend(6+22*q,8*q),[shinReach,brace])),
  'Sit with one leg opening diagonally out to the side. Bend the opposite knee and place that sole near the inner thigh.',
  'Keep your chest aimed into the space between the legs. Fold slightly forward so the inner thigh of the long leg lengthens.',
  'Keep a small bend in the extended knee. Avoid pushing the opposite knee closer to the floor.',
  'Bring the long leg closer to center and tip forward less.',
  {aliases:['Side half butterfly','Half pancake']})

sit('seated-one-wiper','Single-knee hip roll-in',mobile,[O,G],A,1,4,25,true,10,
  frames([0,-29,-59],a=>pose(unfold(a,1),long(-23),-14,floorBack)),
  'Sit with one leg long and slightly out to the side. Bend the working knee, placing its foot outside that hip. Put the hands behind you.',
  'Turn the bent thigh inward and let the knee drop gently toward the middle. Pivot on the foot and come back up slowly.',
  'Avoid pressing the knee inward with your hand. Keep the opposite leg relaxed and stop before a pinch.',
  'Move the working foot forward and reduce the roll.',
  {aliases:['Seated hip internal rotation roll']})

sit('seated-one-fallout','Seated bent-knee fallout',mobile,A,[G,O],1,3,25,true,29,
  frames([0,33,66],a=>pose(target([.038,-.014,.476],[sin(a),cos(a),.053],toes(a*.22,Math.abs(a)*.46)),straight,-18,floorBack)),
  'Sit with one leg extended and the other knee bent, foot beside the opposite knee. Lean lightly into the palms behind you.',
  'Let the bent thigh rotate open from the hip. Allow the foot to turn with it, then draw the knee back up without momentum.',
  'Keep your pelvis quiet and the knee comfortable. Avoid pulling the thigh farther with your hand.',
  'Keep the knee close to vertical and use a shorter range.',
  {aliases:['Seated hip external rotation roll']})

sit('long-sit-slide','Long-sit knee slide',mobile,[Q,H],G,1,3,25,true,62,
  frames([.859,.723,.497],z=>pose(target([.025,-.014,z],up,toes(0,Math.max(0,173*(z-.499)))),straight,-14,floorBack)),
  'Sit tall with the legs long and the hands supporting you from behind. Keep one heel in light contact with the ground.',
  'Bend one knee and slide its heel toward you, then lengthen the leg again. Let the toes lift as the heel glides away.',
  'Use an easy range at both ends. Avoid jamming the heel close to your body or straightening the knee sharply.',
  'Start with both knees slightly bent and move just a few inches.',
  {aliases:['Seated heel drag','Long sitting knee flexion']})

sit('bent-pike','Bent-knee pike rocks',mobile,[H,G],B,1,3,30,false,76,
  frames([.672,.739,.807],z=>both(target([.023,-.012,z],up,toes(0,(z-.672)*265)),2+49*(z-.672),
    reach(m=>add(m.knee,[.049*m.sign,-.041,-.028])))),
  'Sit with both knees bent and feet on the floor. Rest your hands behind your thighs and lean slightly forward.',
  'Slide the heels away while keeping your chest directed toward your thighs. Return as soon as the hamstrings become taut.',
  'Avoid forcing the knees straight or letting your spine round heavily. Stop if the pull becomes sharp.',
  'Bend and straighten the legs over a much shorter distance.',
  {aliases:['Seated elephant walk preparation','Dynamic pike']})
