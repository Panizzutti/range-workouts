import type {Exercise} from './types'
import {A, B, C, F, G, H, I, O, Q, S, W, X, catalog, flow, foot, mobile, release, still} from './lower-catalog'
import {add, arc, bend, both, brace, chair, chairLeg, cos, crossLeg, down, frames, front, heelOut, hips, holdChair, hug, leg, plant, pose, reach, sin, target, toes} from './lower-rig'
import type {Leg} from './lower-rig'

export const seatedChair:Exercise[]=[]
const addChair=catalog(seatedChair,'seated',foot,['chair'])
const wide=(t=36)=>plant(.44,.45*cos(t),.45*sin(t),t)
const cross=crossLeg()
const outer=reach(m=>add(m.knee,[.049,.011,-.051]))
const shoe=reach(m=>add(m.otherAnkle,[-.048,.042,.034]))
const straps=reach(m=>[m.sign*.132,.106,.347])
const toeHold=reach(m=>add(m.otherAnkle,[.005,.074,.089]))
const kneeSupport=reach(m=>add(m.sign===1?m.knee:m.otherKnee,[m.sign*.076,-.049,-.067]))
const turned=(q:number):Leg=>[arc(94),[sin(q),-cos(q),0],toes(-q)]
const bentLeg=(q:number):Leg=>leg(90+q,91+q,0,-7)
const roundFoot=(t:number):Leg=>[arc(94),arc(29),toes(sin(t)*22,23+cos(t)*22)]

addChair('seated-figure-four','Seated figure four',still,[G,O],A,1,1,30,true,30,
  frames([4,27],q=>chair(cross,chairLeg,q,[outer,shoe])),
  'Sit near the front of a firm chair. Set the outside of one ankle across the opposite thigh, just above the knee.',
  'Keep the raised foot gently flexed. Tip forward from the hips until you feel a light stretch in the buttock of the crossed leg.',
  'Avoid pressing the raised knee down. Uncross immediately if there is knee or ankle discomfort.',
  'Sit upright and rest the crossed ankle lower on the other shin.',
  {aliases:['Chair piriformis stretch','Chair figure 4','Seated glute stretch','Seated pigeon']})

addChair('seated-hamstring','Seated hamstring stretch',still,H,[C,G],1,1,30,true,61,
  frames([3,24],q=>chair(heelOut(),chairLeg,q,brace)),
  'Sit toward the edge of a firm chair with one foot flat. Extend the other leg, heel down and toes comfortably raised.',
  'Bow forward from the hips with a long back and shoulders relaxed. Pause at a gentle pull behind the extended thigh.',
  'Avoid locking the knee or reaching for the toes. Sit up if the pull becomes sharp or travels below the knee.',
  'Bend the forward knee a little and reduce the lean.',
  {aliases:['Seated leg stretch','Chair seated hamstring stretch']})

addChair('seated-dual-hinge','Double heel hinge',mobile,[H,G],B,1,3,30,false,59,
  frames([0,10,21],q=>both(plant(.44,.734,.04,5,39),q,brace)),
  'Sit in the middle of a sturdy chair and rest both heels on the floor ahead with knees partly straight.',
  'Hinge forward until both hamstrings feel lightly taut, then return to tall. Let your hands slide along your thighs.',
  'Keep the seat secure underneath you. Stop well before your pelvis starts sliding forward.',
  'Draw both heels closer to the seat.')

addChair('chair-hip-flexor','Chair hip flexor stretch',still,I,Q,1,3,25,true,67,
  frames([0,1],q=>chair(plant(.276,-.276-.099*q,.046,4,-82),chairLeg,6-7*q,hips)),
  'Sit sideways on a stable armless chair with your right thigh supported and the left leg free. Keep enough of both hips on the seat to stay steady.',
  'Let the outside knee drift down beside the seat and the foot slide back. Tuck your tailbone a little to lengthen the front of that hip.',
  'Stay securely seated. Avoid arching the waist or putting the free knee on the ground.',
  'Keep the outside knee higher and the toes closer to the chair.',
  {aliases:['Seated hip flexor stretch','Desk lunge']})

addChair('chair-quad','Seated quad stretch',still,Q,I,2,4,20,true,72,
  frames([0,1],q=>chair(leg(23-11*q,142+5*q,0,-118),plant(.484,.424),-3,
    [reach(m=>add(m.ankle,[.031,.003,.027]),[.36,-1,-1]),holdChair])),
  'Sit sideways on a stable armless chair, leaving one thigh free beside the seat. Hold the chair with the opposite hand.',
  'Bend the free knee. If the ankle is easy to reach, cradle it gently while keeping the knee near the front of the hip.',
  'Do not twist to grab the foot. Release it if you feel kneecap pressure or cramping.',
  'Let the toes rest behind you or use a strap to extend your reach.',
  {aliases:['Chair quadriceps stretch']})

addChair('chair-knee-hug','Seated knee hug',still,G,[B,H],1,2,25,true,44,
  frames([8,27],q=>chair(bentLeg(q),chairLeg,0,hug)),
  'Sit tall with both feet flat. Wrap the hands around one upper shin, leaving the kneecap free.',
  'Draw the thigh gently toward the chest while the other foot stays heavy. Pause at a comfortable pull behind the hip.',
  'Stay on both sitting bones. Stop before your lower back rounds or the front of the hip catches.',
  'Keep the foot down and simply shift the chest a little toward the thigh.',
  {aliases:['Seated knee to chest']})

addChair('chair-diagonal-hug','Seated cross-body glute stretch',still,[G,O],B,1,3,25,true,8,
  frames([0,.6,1],q=>chair(leg(99+15*q,116+12*q,-4-20*q,-17),chairLeg,bend(1,4*q),hug)),
  'Sit upright with one foot planted. Lift the other knee and support the outside of the thigh with both hands.',
  'Guide the lifted thigh in a shallow diagonal toward the opposite side of the chest. Let the foot travel with the knee.',
  'Avoid twisting the lower leg or rolling off the chair. Stop at any knee pressure.',
  'Move the thigh closer to the center line without drawing it upward.',
  {aliases:['Seated knee to opposite shoulder']})

addChair('chair-hip-abduction','Seated hip opening',mobile,[A,O],G,1,2,30,false,11,
  frames([3,20,37],t=>both(wide(t),2,brace)),
  'Sit upright, close to the front of a sturdy chair, with thighs parallel and feet comfortably apart.',
  'Lift each foot lightly and set it farther out as the knees open. Pause when the inner thighs lengthen, then come back in.',
  'Allow the whole foot to turn with the thigh. Avoid twisting the knees against a sticky surface.',
  'Move one leg at a time through a smaller arc.',
  {aliases:['Seated butterfly','Seated open book hips']})

addChair('chair-straddle','Seated straddle hinge',still,[A,G],B,1,3,30,false,14,
  frames([0,27],t=>both(wide(42),t,brace)),
  'Sit securely on a firm armless chair. Set both feet wide on the floor with toes pointing in the same direction as your thighs.',
  'Slide the hands along the thighs and hinge from your hip creases. Hold when both inner thighs feel gently taut.',
  'Keep your hips in contact with the seat. Avoid using the hands to pry the knees apart.',
  'Keep the knees closer together and sit upright.',
  {aliases:['Seated wide leg adductor stretch']})

addChair('chair-groin-side','Chair side lunge',still,A,H,2,4,25,true,20,
  frames([0,1],q=>chair(plant(.44,.233,.708,58,25),wide(-32),bend(5+11*q,0,-17*q),[hips,brace])),
  'Sit near the front of an armless chair. Extend one leg out to the side with a soft knee and turn the toes slightly up.',
  'Shift the torso toward the leg that stays bent. Let the opposite heel stay heavy and feel the inner thigh lengthen.',
  'Keep both sides of the pelvis on the seat. Do not straighten the long knee forcefully.',
  'Move the long heel closer and reduce the side shift.',
  {aliases:['Seated lateral lunge','Chair adductor stretch']})

addChair('chair-hip-rotation','Seated hip rotation',mobile,[G,O],A,1,3,30,true,6,
  frames([-18,0,26],q=>chair(turned(q),wide(-22),0,brace)),
  'Sit near the front of a chair with a small gap between the knees. Let the working foot hover just above the ground.',
  'Keep the thigh supported in one place. Arc the foot gently outward, then inward, letting the thigh rotate at the hip.',
  'Keep the thigh resting on the chair. Stop if the knee itself feels twisted.',
  'Rest the heel on a smooth surface and move only an inch.',
  {aliases:['Chair windshield wiper','Seated hip IR and ER']})

addChair('chair-internal-hinge','Seated internal rotation hinge',still,[O,G],A,2,5,20,true,19,
  frames([0,13],q=>chair(plant(.44,.436,.154,6),wide(-18),q,brace)),
  'Sit tall with feet a little farther apart than your knees. Place your working foot slightly outside the line of its knee.',
  'Let the thigh turn inward a little from the hip. Maintain the small angle while bowing forward until the outer hip lengthens.',
  'Do not push the knee inward. Stop if you sense knee strain, pinching or a hard stop.',
  'Move the foot closer to the knee line and stay upright.',
  {aliases:['Seated hip internal rotation stretch']})

addChair('chair-hip-cars','Seated hip circles',mobile,[I,G,O],A,2,4,30,true,30,
  [chair(bentLeg(3),chairLeg,0,holdChair),chair(bentLeg(19),chairLeg,0,holdChair),
   chair(leg(108,124,32,-14),chairLeg,0,holdChair),chair(leg(96,107,39,-13),chairLeg,0,holdChair),chair(wide(24),chairLeg,0,holdChair)] ,
  'Sit at the front of a secure seat and lightly grip its edges. Keep one foot planted as you lift the opposite knee.',
  'Trace a small oval up, outward, down and inward with the raised knee. Reverse the path at an easy pace.',
  'Keep your trunk quiet and pelvis grounded. Reduce the circle before your hip pinches.',
  'Trace a smaller oval or touch the foot down between arcs.',
  {aliases:['Chair hip CARs']})

addChair('chair-tailor','Chair heel-to-shin stretch',still,[A,G],O,1,4,20,true,22,
  frames([0,1],q=>chair(target([-.165,-.329,.454],[.36+.49*q,.47,1],toes(-23,3)),chairLeg,3,[outer,brace])),
  'Sit with one foot planted and the other ankle resting loosely against the opposite lower shin.',
  'Allow the bent knee to ease outward under its own weight. Stay tall and feel a gentle opening through the inner hip.',
  'Do not use the hand to press on the knee or let the ankle roll under the shin.',
  'Keep both feet touching the ground and turn one thigh outward slightly.',
  {aliases:['Low seated butterfly']})

const tapOpposite=reach(m=>add(m.otherKnee,[.01*m.sign,.068,-.084]),m=>[.57*m.sign,-1,-.28])
addChair('chair-march','Seated cross-crawl march',flow,[I,G],[W,X],1,3,30,false,24,
  [chair(bentLeg(18),chairLeg,bend(4,12),[holdChair,tapOpposite]),chair(chairLeg,chairLeg,0,brace),
   chair(chairLeg,bentLeg(18),bend(4,-12),[tapOpposite,holdChair])],
  'Sit tall on a firm chair with both feet flat. Rest your hands lightly on your thighs.',
  'Lift one thigh a few inches and touch it with the opposite palm. Return to center and repeat on the other side at a walking pace.',
  'Stay balanced on both sitting bones. Keep the turn small and stop short of any pinch in the hip crease.',
  'Lift one heel at a time as the opposite hand taps the thigh.',
  {aliases:['Seated cross crawl','Chair cross-body knee taps']})

addChair('chair-hamstring-glide','Seated active knee extension',mobile,[H,Q],C,1,2,25,true,66,
  frames([89,58,22],k=>chair(leg(90,k,0,85-k),chairLeg,2,brace)),
  'Sit tall with the thighs supported by the chair. Let your palms rest lightly over your legs.',
  'Unfold one knee until a light stretch appears behind the thigh. Pause, then lower the foot without dropping it.',
  'Keep the lifted thigh down and avoid snapping the knee straight. Stop at tingling or sharpness.',
  'Use half the range and relax the ankle.',
  {aliases:['Seated leg extension stretch','Long arc quad mobility']})

addChair('chair-active-90','Seated 90–90 hamstring glide',mobile,H,[I,Q],2,4,25,true,63,
  frames([115,84,54],k=>chair(leg(112,k,0,106-k),chairLeg,0,kneeSupport)),
  'Sit upright on the front half of a sturdy chair. Hold behind one thigh with the knee raised comfortably.',
  'Keep the thigh still and extend the knee until you feel a light hamstring pull. Bend the knee and repeat slowly.',
  'Keep your back relaxed. Stop if your foot tingles or the front of your hip feels blocked.',
  'Keep the working thigh on the seat.',
  {aliases:['Seated bent-knee hamstring floss']})

addChair('heel-slide','Seated heel slides',mobile,[Q,H],C,1,2,30,true,61,
  frames([.264,.47,.713],z=>chair(plant(.44,z,0,0,Math.max(0,49*(z-.45)/.27)),chairLeg,2,holdChair)),
  'Sit near the front of a stable chair. Plant one foot beneath the knee and place the moving heel on a smooth patch of floor.',
  'Slide the heel forward to open the knee, letting the toes rise. Draw it back beneath the chair without forcing the bend.',
  'Keep your hips on the seat. If the shoe catches, lift it slightly between positions.',
  'Use a short slide from directly under the knee to a little ahead.',
  {aliases:['Seated knee flexion and extension']})

addChair('seated-ankle-circles','Seated ankle circles',mobile,[F,S],C,1,1,25,true,40,
  frames([0,60,120,180,240,300,360],a=>chair(roundFoot(a),chairLeg,0,brace)),
  'Sit with one foot down. Extend the other leg partway so the foot can move freely.',
  'Trace a comfortable circle with your toes while keeping the shin steady. Change direction after each loop.',
  'Avoid bending the knee to enlarge the circle. Make each arc smooth and painless.',
  'Draw a small half circle from one side to the other.',
  {aliases:['Chair ankle circles','Foot circles']})

addChair('ankle-alphabet','Ankle alphabet',mobile,[F,S],C,1,3,35,true,29,
  [[-12,9],[0,41],[12,9],[8,22],[-8,22]].map(([x,y])=>chair([arc(91),arc(34),toes(x,y)],chairLeg,1,holdChair)),
  'Sit comfortably and let one shoe hover in front. Imagine the big toe is the tip of a pencil.',
  'Start with a small capital A, then trace a few more letters in the air with the ankle. Keep the leg still.',
  'Avoid writing from your whole hip or making large sharp corners. Relax if the arch cramps.',
  'Trace two short lines and a small circle instead.',
  {aliases:['Ankle ABCs','Air alphabet']})

addChair('ankle-pumps','Chair ankle pumps',mobile,[C,S],F,1,1,25,true,69,
  frames([-3,21,49],q=>chair([arc(90),arc(28),toes(0,q)],chairLeg,1,brace)),
  'Sit tall and unfold one knee partway. Keep the working foot clear of the ground.',
  'Point through the ankle and then draw the forefoot toward the shin. Keep the toes relaxed in both directions.',
  'Do not curl the toes down hard. Reduce the range at any calf or foot cramp.',
  'Rest the heel on the floor and lift the toes gently.',
  {aliases:['Seated foot pumps','Seated dorsiflexion and plantar flexion']})

addChair('chair-ankle-rock','Seated heel-toe rocking',mobile,[C,S],F,1,2,30,false,61,
  frames([-23,0,15],q=>both(plant(.44+Math.min(0,.172*sin(q)),.45-.06*Math.min(0,sin(q)),0,0,q),4,brace)),
  'Sit with both shoes flat beneath the knees and rest your hands lightly on your thighs.',
  'Roll onto the balls of the feet, set the heels down, then lift the toes together. Keep the knees aligned.',
  'Avoid rolling out toward the little toes. Stop if you feel pain at the base of the big toe.',
  'Use one foot at a time and keep the motion low.',
  {aliases:['Chair heel and toe raises','Ankle rocker']})

addChair('chair-soleus','Chair soleus stretch',still,C,F,1,3,25,true,67,
  frames([.412,.275],z=>chair(plant(.44,z),chairLeg,17,brace)),
  'Sit upright with your working foot flat. Start with that heel directly beneath the knee.',
  'Bring the shoe slightly back under the seat while keeping the heel down. Ease your weight forward until the low calf lengthens.',
  'Do not press the knee with your hands. Stop before a pinch in the front of the ankle.',
  'Move the heel forward until the ankle feels free.',
  {aliases:['Seated bent-knee calf stretch']})

addChair('chair-heel-pivots','Seated heel pivots',mobile,F,[S,C],1,4,25,true,14,
  frames([-16,0,19],q=>chair([front,down,toes(q,11)],chairLeg,2,brace)),
  'Sit with one heel under its knee. Lift the front of the working shoe slightly off the floor.',
  'Use the heel as a pivot and sweep the forefoot in, through center and out. Keep the movement smooth.',
  'Keep the knee quiet without locking it. Avoid forcing the outside edge of the foot into the ground.',
  'Travel a finger width to either side of center.',
  {aliases:['Toe windshield wipers','Seated foot inversion and eversion']})

addChair('chair-ankle-fan','Seated heel sweeps',mobile,[F,C],S,1,5,25,true,7,
  frames([-15,0,19],q=>chair(plant(.381,.461,-.151*sin(q),q,-21),wide(-16),1,brace)),
  'Rest the ball of one shoe on the floor with the heel slightly lifted. Keep the other foot comfortably planted.',
  'Use the ball of the foot as a light pivot. Sweep your heel a little to each side, allowing the knee to follow naturally.',
  'Use minimal pressure at the toe joints. Avoid twisting the knee against a stuck shoe.',
  'Float the whole foot just clear of the floor and make a smaller motion.',
  {aliases:['Forefoot pivots','Heel windshield wipers']})

addChair('seated-shin','Seated shin stretch',still,[S,F],Q,1,2,20,true,74,
  frames([0,1],q=>pose(plant(.324,.242-.082*q,.075,0,-87-10*q),chairLeg,1,holdChair,{offset:[0,-.05,0]})),
  'Sit at the front edge of a stable chair. Slide one foot gently back beneath you, resting the top of the shoe lightly down.',
  'Point your ankle a little more until the front of the lower leg feels long. Let the other foot carry the pressure.',
  'Keep weight off the toes and stop if your ankle feels compressed.',
  'Leave the foot in the air and point it without touching down.',
  {aliases:['Seated tibialis anterior stretch','Top of foot stretch']})

addChair('chair-arch-stretch','Seated plantar fascia stretch',still,F,C,1,3,20,true,35,
  frames([0,1],q=>chair([cross[0],cross[1],[-.12,.29+.57*q,1]],chairLeg,22,[outer,toeHold])),
  'Sit on a firm chair and rest the left ankle on the right thigh above the knee. With clean hands, cup the forefoot while supporting the leg.',
  'Ease the toes toward the shin until you notice a gentle lengthening through the sole. Hold the foot without squeezing.',
  'Keep the toe joints comfortable. Avoid pulling on a single toe or pressing on a tender heel.',
  'Keep the foot on the floor and lift the toes lightly.',
  {aliases:['Seated arch stretch','Big toe stretch']})

addChair('foot-rotation-assist','Hand-assisted foot circles',mobile,F,[C,S],1,4,25,true,38,
  frames([0,80,160,240,320,360],q=>chair([cross[0],cross[1],toes(-7+sin(q)*19,22+cos(q)*17)],chairLeg,21,
    [reach(m=>add(m.ankle,[.052,.051,.003])),toeHold])),
  'Sit on a firm chair and cross the left ankle loosely over the right thigh. Support the lower shin with one hand and cradle the forefoot with the other.',
  'Guide the ankle through small circles, keeping the leg relaxed. Trace the same path in reverse.',
  'Let the foot lead without levering on the ankle. Avoid compressing the fingers against a painful spot.',
  'Place the heel on the floor and make the circles actively without hand pressure.')

addChair('towel-calf','Seated towel calf stretch',still,C,[F,H],1,2,25,true,60,
  frames([33,57],q=>chair(plant(.44,.744,0,0,q),chairLeg,7,straps)),
  'Sit toward the front of the seat and loop a long towel around the ball of one foot. Extend the leg with the heel down.',
  'Hold one end in each hand. Gently bring the towel toward you until you feel a light calf stretch, keeping the knee soft.',
  'Keep the towel away from the tips of the toes. Ease off if your foot tingles or the heel hurts.',
  'Bend the knee more and leave some slack in the towel.',
  {gear:['chair','towel'],support:'foot',aliases:['Chair towel stretch','Seated gastrocnemius stretch']})

addChair('chair-towel-thigh','Towel-assisted seated thigh lift',mobile,[H,G],I,1,4,25,true,55,
  frames([0,1],q=>chair(leg(93+20*q,78+12*q,0,6),chairLeg,1,reach(m=>[.105+m.sign*.15,.204+.111*q,.254]))),
  'Drape a folded towel underneath one thigh near the knee. Sit tall and take the ends in both hands.',
  'Lift the thigh gently with the towel as you ease the knee partway open. Lower slowly and return the foot to the ground.',
  'Keep the towel off the knee crease and avoid pulling the leg toward your face.',
  'Use your hands behind the thigh and move only a little.',
  {gear:['chair','towel'],support:'thigh'})

addChair('chair-roll','Seated sole release',release,F,C,1,2,30,true,50,
  frames([.311,.41,.517],z=>chair(plant(.379,z),chairLeg,7,brace)),
  'While seated, guide a soft massage ball beneath one foot. Keep the opposite sole firmly planted.',
  'Roll slowly through the middle of the arch, from just ahead of the heel to just behind the toes. Use light pressure.',
  'Avoid the heel bone and any sore, swollen or numb area. Move the ball clear with your foot before standing up.',
  'Use a softer ball or let the shoe rest on the ball without rolling.',
  {gear:['chair','ball'],support:'foot',aliases:['Chair foot massage','Seated plantar roll']})

addChair('chair-hamstring-ball','Seated hamstring ball release',release,H,G,1,4,25,true,56,
  frames([88,57,38],q=>chair(leg(98,q,0,84-q),chairLeg,2,holdChair)),
  'Place a soft massage ball under the middle of the back of one thigh, on a sturdy seat. Keep the ball well above the knee.',
  'Reduce pressure with your hands on the chair. Slowly bend and extend the knee while the thigh rests lightly on the ball.',
  'Avoid the back of the knee and the sitting bone. Remove the ball immediately if the leg tingles.',
  'Substitute a rolled towel to spread the pressure.',
  {gear:['chair','ball'],support:'thigh',aliases:['Seated posterior thigh massage']})

addChair('chair-glute-ball','Seated glute release',release,G,O,1,4,25,true,72,
  frames([0,1],q=>chair(wide(12+16*q),chairLeg,bend(5,0,-7+4*q),holdChair)),
  'Sit on a firm chair with a soft massage ball under the fleshy outer part of one buttock. Keep weight mostly on the other side.',
  'Move the working knee outward a few inches and back. Keep the ball still and pressure gentle as the hip turns.',
  'Stay well clear of bone or the center of the buttock. Stop at any shooting, burning or numb sensation.',
  'Use a folded towel for less concentrated pressure.',
  {gear:['chair','ball'],support:'hip'})

addChair('chair-clams','Seated banded hip opening',mobile,[O,G],A,1,3,25,false,13,
  frames([0,.5,1],q=>both(target([.132,-.445,.439],toes(15+17*q),toes(16)),9,hips,{pelvis:[1,0,0]})),
  'Place a light loop around your thighs above the knees. Sit on a firm chair and rest the feet a little wider than hip-width.',
  'Open the knees gently against the band and let them return to the line of the feet. Pause with the pelvis level.',
  'Avoid leaning backward or rolling the feet onto their outer edges. Choose very light resistance.',
  'Remove the loop and use a smaller opening.',
  {gear:['chair','band'],support:'thigh',aliases:['Seated clamshells','Banded chair abduction']})
