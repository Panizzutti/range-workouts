import type {Exercise, V} from './types'
import {A, C, F, G, H, I, O, Q, S, X, catalog, flow, foot, lying, mobile, release, sideways, still} from './lower-catalog'
import {add, ankle, bend, bentArm, both, brace, chair, chairLeg, cos, crossLeg, flip, frames, front, high, hips, holdChair, hug, instepOnFloor, leg, open, orient, out, plant, pose, reach, restingFoot, restingShin, sin, stand, sup, target, toes, up, yaw} from './lower-rig'
import type {Arms,Leg} from './lower-rig'

export const mobility:Exercise[]=[]
const free=catalog(mobility,'standing',foot)
const sit=catalog(mobility,'seated',foot,['chair'])
const chairSupport=catalog(mobility,'standing',foot,['chair'])
const lyingDown=catalog(mobility,'supine',lying)

free('warrior-two','Warrior II',still,[A,G,Q],I,1,2,25,true,22,
  frames([0,.6,1],p=>{
    const x=.141*p, h=Math.sqrt(.88**2-(.414+x)**2)
    return pose(plant(h,.047,.397-x,76),plant(h,-.032,-.414-x,-9),
      bend(0,8),open,{gaze:yaw(front,53),offset:[x,0,0]})
  }),
  'Stand comfortably wide. Turn the front foot toward the short end of your space and the back toes slightly out. Spread your arms.',
  'Soften the front knee toward its second toe as you ease the hips down a little. Reach through both hands and keep your shoulders over the pelvis.',
  'Keep the outer edge of the rear foot grounded. Shorten the stance if your knee turns in or the inner thigh feels strained.',
  'Bend the front knee only slightly and leave your hands on your hips.',
  {aliases:['Virabhadrasana II','Warrior 2']})

free('triangle','Triangle pose',still,[A,H],X,2,2,25,true,13,
  frames([0,.5,1],p=>{
    const x=.043*p, h=Math.sqrt(.883**2-(.364+x)**2)
    return pose(plant(h,.035,.364+x,73),plant(h,-.034,-.373+x,-8),bend(5,-6*p,12+29*p),
      [reach(m=>add(m.knee,[-.041,.19-.122*p,.058])),high],{offset:[-x,0,0],gaze:front})
  }),
  'Step comfortably wide, front toes pointing to the side and back foot at a smaller angle. Soften both knees and lift the rear arm.',
  'Slide the hips toward the rear foot. Lengthen your torso sideways over the front leg, letting the lower hand skim the thigh above the knee.',
  'Keep your gaze forward and your chest open. Avoid locking the knees or using the hand to press down on the joint.',
  'Narrow your stance and rest the upper hand at the waist.',
  {aliases:['Triangle stretch','Trikonasana','Utthita Trikonasana']})

free('golf-pivot','Golf weight transfer',mobile,[G,O],A,1,4,30,true,139,
  frames([0,.5,1],p=>{
    const a=15*p, x=.081*p, h=.847-.017*p
    const frontFoot=plant(h,.044+.095*sin(a),.128-x,12)
    const trail=plant(h-.056*p,.044-.095*sin(a)+.025*p,-.128-x-.054*p,-7+22*p,-20*p)
    return pose(frontFoot,trail,bend(9,27*p),
      reach(m=>[.232*p+.052*m.sign,.236,.368-.071*p]),{pelvis:yaw(out,a),offset:[x,0,0]})
  }),
  'Stand a little wider than your hips, knees soft, hands loosely together in front of your waist. Imagine finishing a short golf swing.',
  'Transfer weight toward the lead foot. Let your hips and ribs turn that way together as the trailing heel lifts. Slowly return to square.',
  'Let the light trailing foot move freely. If the sole catches, pick it up slightly. Never twist against a planted knee.',
  'Keep the hands at your hips and try a tiny weight shift with a heel lift.',
  {aliases:['Golf hip turn','Golf pivot drill']})

const heelMarch=(p:number)=>{
  const footUp=(q:number)=>q<=0?plant(.863,.033,0,0,13):leg(23+13*q,36+18*q,0,2)
  return pose(footUp(p),footUp(-p),2,bentArm)
}
free('heel-walk','Heel walking in place',flow,[S,F],C,2,3,20,false,58,
  frames([-1,0,1],heelMarch),
  'Stand tall with feet beneath your hips. Keep your knees soft and lift the fronts of both shoes just a little.',
  'Take small steps in place, gently landing on each heel while the toes stay lifted. Lower the feet quietly to finish.',
  'Avoid stomping or letting the ankles tip outward. Put the whole foot down immediately if you wobble.',
  'Keep both heels down and lift the toes one foot at a time.',
  {aliases:['Heel walks','Tibialis march']})

const ankleMeet:Leg=target([-.105,-.206,.38],[.84,.62,.44],[-.37,.11,.93])
free('inside-tap','Inside ankle taps',flow,[A,O,I],G,2,3,25,true,8,
  [pose(stand,stand,0,bentArm),pose(leg(39,66,34,-23),stand,8,[open,bentArm]),
   pose(ankleMeet,plant(.862,.041),bend(27,8),[open,reach(m=>add(m.otherAnkle,[-.041,.053,.015]))],{offset:[0,0,-.041]})],
  'Stand tall with your arms loose. Transfer your weight to one foot and allow the other knee to turn outward from the hip.',
  'Lift the inside of that ankle toward your opposite palm. Meet it wherever the hand can reach easily, then lower the shoe with control.',
  'A tap is optional. Avoid pulling on the leg, rounding down to meet the foot or twisting the standing knee.',
  'Touch the inner thigh above the knee instead and keep the foot low.',
  {aliases:['Hacky sack warmup','Inside foot touch']})

free('curl-to-dig','Heel curl to hamstring dig',flow,[Q,H],C,2,4,30,true,69,
  [pose(leg(3,68,0,-65),plant(.863,.04),2,hips),
   pose(leg(18,42,0,-8),plant(.861,.04),6,hips),
   pose(leg(29,21,0,23),plant(.843,.043),9,hips),
   pose(plant(.796,.382,0,0,29),plant(.796,.084),30,[hips,brace],{offset:[0,0,-.044]})],
  'Stand with hands at your hips and knees soft. Shift onto one foot and gently fold the other heel behind you.',
  'Swing that same shoe forward to a heel tap. Sit the hips back into a small bow over the long thigh. Stand before returning the heel behind.',
  'Keep the heel curl easy and avoid snapping the knee straight. Pause with both feet down whenever balance feels uncertain.',
  'Use a smaller heel curl and place the working foot beside the support foot between each phase.',
  {aliases:['Runner’s quad to hamstring sweep']})

free('knee-to-stride','Knee hug to split stance',flow,[G,I],Q,2,3,30,true,61,
  [pose(leg(96,116,0,-23),stand,1,hug),pose(leg(45,76,0,-24),stand,3,bentArm),
   pose(leg(12,52,0,-24),plant(.867,.046),4,hips,{offset:[0,0,-.046]}),
   pose(plant(.75,-.409,0,0,-24),plant(.816,.183),4,hips,{offset:[0,0,-.183]})],
  'Balance on a soft leg. Bring the other thigh toward you, guiding it gently with both hands below the knee.',
  'Release your hands. Place the raised foot a short step behind you and gently tuck the pelvis. Feel the front of that hip lengthen before stepping in.',
  'Allow a pause between the two stretches. Avoid a hard pull on the knee or a long backward step.',
  'Touch the moving shoe to the ground between phases and leave your hands at your hips.',
  {aliases:['Walking knee hug to hip flexor stretch']})

free('squat-bow','Squat to forward bow',mobile,[H,Q,G],C,1,4,30,false,72,
  frames([0,.5,1],q=>{
    const z=.172-.054*q
    return both(plant(.653+.196*q,z,.076,11),23+24*q,brace,{offset:[0,0,-z]})
  }),
  'Place your feet just beyond hip width. Soften into a high squat, resting your hands lightly on your thighs above the knees.',
  'Let your hips rise as you tip the chest forward and lengthen the backs of both legs. Stop with the knees still soft. Bend again under control.',
  'Keep the hands on the thighs throughout. Rise slowly if you feel lightheaded. Keep a comfortable curve in the back.',
  'Start with less knee bend and keep the chest higher through the bow.',
  {aliases:['Standing squat to hamstring stretch','Hands on thighs squat to stand']})


const assistedKnee=(k:number)=>{
  const support=leg(90,k,7,90-k)
  const [x,y,z]=ankle(support,false)
  const free=target([x-.056,y+.103,z+.014],[.26,1,.69],toes(6,89-k))
  return pose(free,support,1,holdChair,{lift:.44+y})
}
sit('chair-assisted-knee','Seated assisted knee extension',mobile,[Q,H],I,1,4,25,true,-64,
  frames([90,72,49],assistedKnee),
  'Sit on a firm chair. Slip the instep of the supporting shoe under the opposite ankle. Lightly hold the seat edges.',
  'Use the lower foot as a small shelf. Let it carry the working lower leg forward and upward until the knee begins to straighten. Lower together.',
  'Leave a little bend in the knee. Avoid pressure on the ankle bones or lifting either thigh off the seat.',
  'Uncross the feet and lift the working heel only an inch before lowering.',
  {aliases:['Self-assisted seated knee straightening','Assisted long arc knee extension']})

sit('heel-rotation','Seated hamstring heel rolls',mobile,[H,O],C,1,4,25,true,42,
  frames([-12,0,17],q=>chair(target([.04,-.44,.751],[sin(q),1,.41],[sin(q),cos(q),.42]),
    chairLeg,15,brace)),
  'Sit securely on a firm chair. Set the left heel on the floor ahead of you with toes up and knee soft. Tilt forward until the back of the thigh gently lengthens.',
  'Turn the entire long leg a few degrees in and out from the hip. Let the heel act as a gentle pivot while the toes and kneecap turn together.',
  'Keep the heel light. If the shoe catches, lift it slightly before changing angle. Avoid twisting at the ankle or knee.',
  'Stay upright with more knee bend and move through a smaller arc.',
  {aliases:['Seated hamstring rotation','Heel prop hip rotation']})

sit('chair-leg-circles','Seated long-leg circles',mobile,[I,O],Q,2,4,25,true,34,
  frames([0,60,120,180,240,300,360],a=>chair(leg(93+6*sin(a),43,0,43,13+8*cos(a)),chairLeg,0,holdChair)),
  'Sit near the front of a stable seat and hold both sides. Extend one knee partway until the heel is clear of the floor.',
  'Keep the bend in the knee steady as you draw a small circle with the heel. Move from the hip and change direction after a few loops.',
  'Avoid leaning away from the raised leg or gripping the seat hard. Stop before your hip crease pinches.',
  'Bend the knee more and draw a smaller circle just above the ground.',
  {aliases:['Chair straight leg circles','Seated hip circumduction']})

const walkout=(z:number,h=0):Leg=>plant(.44-h,z,0,0,(z-.45)*126)
sit('chair-walkouts','Seated heel walkouts',flow,[H,S,Q],C,1,4,35,false,43,
  [chair(chairLeg,chairLeg,0,holdChair),
   chair(walkout(.525,.046),chairLeg,0,holdChair),
   chair(walkout(.602),chairLeg,0,holdChair),
   chair(walkout(.602),walkout(.537,.046),0,holdChair),
   chair(walkout(.602),walkout(.602),0,holdChair),
   chair(walkout(.686,.044),walkout(.602),0,holdChair),
   chair(walkout(.738),walkout(.602),0,holdChair),
   chair(walkout(.738),walkout(.674,.044),0,holdChair),
   chair(walkout(.738),walkout(.738),0,holdChair)],
  'Sit tall with both feet underneath your knees. Rest your hands at the edges of a nonslip chair.',
  'Walk the heels forward in tiny alternating steps, letting the toes rise as the legs lengthen. Reverse the steps until both feet are flat.',
  'Keep both thighs supported. Stop before the knees straighten fully or your hips start sliding forward.',
  'Take one short step per heel and return immediately.',
  {aliases:['Seated hamstring walkout','Chair heel steps']})

const stackedKnees:Leg=[[-.345,.279,.893],[-.293,-.93,-.271],toes(-19,-14)]
sit('chair-crossed-knees','Crossed-knee glute stretch',still,[G,O],H,2,3,20,true,25,
  frames([1,23],q=>chair(stackedKnees,chairLeg,q,holdChair)),
  'Sit upright on a firm chair. Cross one thigh loosely over the other only if this feels natural. Keep the lower foot flat.',
  'Leave both hands on the seat edges. Tip forward a few degrees from the hips until the outer buttock of the upper leg lengthens.',
  'Avoid pulling the knees together. Uncross promptly for any knee discomfort, pressure, numbness or tingling.',
  'Uncross your knees. Let the moving foot rest just outside the other shoe and lean forward slightly.',
  {aliases:['Chair cow face legs','Thigh over thigh glute stretch']})

const crossed=crossLeg()
const between=(a:V,b:V,q:number):V=>[a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q,a[2]+(b[2]-a[2])*q]
sit('arch-palm','Seated arch massage',release,F,C,1,3,25,true,18,
  frames([.07,.42,.8],p=>chair(crossed,chairLeg,25,
    [reach(m=>add(m.ankle,[.041,.057,-.018])),reach(m=>add(m.otherAnkle,[-.061,.012+.063*p,.012+.139*p]))])),
  'Sit securely and cross one ankle over the other thigh. With clean hands, cradle the lower shin and rest the other hand at the inside of the heel.',
  'Use the soft pad of the thumb to glide slowly along the arch toward the ball of the foot. Release the pressure as you return.',
  'Use very light pressure. Skip sore spots or broken skin. Stop if your foot feels numb, hot or sharply painful.',
  'Leave the shoe on and use a broad palm to trace the same path with no pressure.',
  {aliases:['Plantar fascia self massage','Arch sweep']})

sit('calf-palm','Seated calf massage',release,C,F,1,3,25,true,44,
  frames([.27,.45,.65],p=>chair(crossed,chairLeg,23,[
    reach(m=>add(between(m.ankle,m.knee,p),[.019,.044,-.035])),
    reach(m=>add(m.otherAnkle,[-.048,.032,.014]))])),
  'Only work on a comfortable calf. Sit tall with one ankle across the other thigh and support the ankle with the opposite hand.',
  'Use your free palm to smooth the fleshy middle of the calf toward the knee, stopping well before the knee crease. Keep the pressure feather-light.',
  'Skip massage for unexplained calf pain, swelling, warmth or redness. Seek medical care promptly for those symptoms.',
  'Rest the leg on a cushion and try slow ankle pumps without any hand pressure.',
  {aliases:['Manual calf release','Calf self massage']})

sit('quad-palm','Seated front-thigh sweep',release,Q,I,1,3,25,true,34,
  frames([0,.5,1],p=>chair(plant(.44,.558),chairLeg,13-9*p,
    reach(m=>[.097+m.sign*.048,.076,.378-.155*p],m=>[m.sign,-.22,.19]))),
  'Sit on a stable chair with one foot a little farther forward. Rest both palms on the relaxed thigh, a handspan above the knee.',
  'Glide the hands slowly toward the middle and upper thigh. Let the hands become lighter on the return so the muscle stays relaxed.',
  'Stay on the broad front muscle, away from the kneecap and groin. Skip any swollen or bruised area and stop for pain.',
  'Use one hand and stroke a shorter section through your clothing.',
  {aliases:['Quadriceps self massage','Manual quadriceps release']})


const benchHug=(q:number)=>{
  const legDown=leg(q,78,0,-78+q)
  const held=leg(103-q,116,0,-22)
  const heel=ankle(legDown)[2]
  return sup(legDown,held,reach(m=>add(m.sign===1?m.otherKnee:m.knee,[.056*m.sign,-.049,-.077])),
    {lift:.629+heel-.09})
}
const benchSupine=catalog(mobility,'supine',foot,['bench'])
benchSupine('thomas','Bench hip flexor stretch',still,[I,Q],G,2,4,25,true,71,
  frames([6,0,-5],benchHug),
  'Use a wide, fixed, flat bench long enough to support your head. Sit near the end with both hips fully supported. Cradle the right thigh and recline slowly, leaving the left leg free.',
  'Cradle the raised thigh with both hands. Let the free thigh settle toward the bench line while its lower leg hangs. Keep your back relaxed against the pad.',
  'Skip this if getting on or off is unsteady. Never press the knee down. To finish, bring both legs back up and use your arms to sit up before lowering your feet.',
  'Use a standing split stance with a small pelvic tuck instead.',
  {support:'supine',aliases:['Modified Thomas stretch','Thomas position stretch']})

free('bench-quad','Supported rear-foot quad stretch',still,[Q,I],G,2,4,20,true,73,
  frames([0,1],p=>{
    const h=.866-.052*p, z=.064*p
    const rear=target([0,.412-h,-.423-z],front,restingFoot)
    return pose(rear,plant(h,.068-z),4,
      reach(m=>[m.sign*.187,.391,.563-z],m=>[.5*m.sign,-1,-.28],up,.284),{offset:[0,0,z]})
  }),
  'Set a fixed low bench behind you within reach of a wall. Brace both palms on the wall before resting the top of your left shoe on the padded bench.',
  'Bring the thighs close to parallel. Gently tuck the pelvis and soften the front knee until the back thigh stretches along its front.',
  'Skip this if you need to hop or if the foot or knee feels compressed. Keep both palms on the wall until both feet are back on the floor.',
  'Leave the rear toes on the floor and use a shorter stance.',
  {gear:['bench','wall'],support:'foot',aliases:['Back foot elevated standing stretch','Standing bench hip flexor stretch']})

const rail=(y:number,z:number)=>reach(m=>[m.sign*.177,y,z],m=>[m.sign*.56,-.63,-.72],[0,-1,.44],.29)
chairSupport('retire','Supported retiré slide',mobile,[I,A,O],F,1,5,25,true,122,
  frames([0,.55,1],p=>pose(target([-.092,-.682+.242*p,.065],[1,.13,.69],toes(45,-51)),
    stand,2,rail(.045,.417))),
  'Rest both hands on the back of a secure chair. Let one knee turn out a little and hover the pointed shoe beside the opposite ankle.',
  'Trace a slow path up the inside of the standing calf, leading with the bent knee. Stop below the knee joint and return along the same line.',
  'Keep space between your shoe and the supporting leg. Avoid forcing turnout, lifting the hip or leaning on the chair.',
  'Slide only a couple of inches and set the toes down after each pass.',
  {support:'chair-back',aliases:['Coupé to retiré','Ballet knee draw']})

chairSupport('tandem-roll','Chair-supported heel-to-toe transfer',mobile,[C,F,S],G,1,4,30,true,64,
  frames([0,.5,1],p=>{
    const z=.106*p,h=.842-.017*p
    return pose(plant(h,.244-z,-.025,0,13*(1-p)),plant(h-.07*p,-.133-z,.022,-4,-25*p),
      4,rail(.945-h,.442-z),{offset:[0,0,z]})
  }),
  'Hold the back of a sturdy chair with both hands. Place one foot a short step ahead of the other, leaving plenty of room between the feet for balance.',
  'Start with the front toes lifted. Roll onto the whole front foot and let the rear heel peel up. Reverse slowly, placing the back heel down first.',
  'Keep the feet on separate tracks and both knees soft. Limit the shift before the ankles roll sideways.',
  'Make a smaller forward and backward transfer with the feet set wider apart.',
  {support:'chair-back',aliases:['Supported gait roll','Staggered heel toe rocking']})

const lowArms:Arms=m=>[[m.sign*.46,-1,-.079],[m.sign*.16,-1,-.088],[m.sign*.07,-1,-.07]]
lyingDown('chair-fallout','Chair-supported hip openings',mobile,[A,O],G,1,4,30,false,69,
  frames([0,.5,1],p=>{
    const l=target([.026,-.473,.403],[.52*p,.06,1],toes(19*p,5))
    return sup(l,flip(l),lowArms)
  }),
  'Lie on your back facing a sturdy seat. Rest both calves on the seat, knees bent close to a right angle, with hips and shoulders comfortably grounded.',
  'Let both knees drift apart a small distance and return to center. Allow the lower legs to roll gently on the seat as the knees open.',
  'Use a seat that will not slide. Keep both calves supported and stop if either knee feels twisted.',
  'Place the feet on the floor and let just one knee drift outward at a time.',
  {gear:['chair'],support:'calf',aliases:['Feet elevated bent knee fallouts']})

const armPillow:ReturnType<typeof reach>=()=>[[-.04,1,.04],[.018,1,.07],[0,1,.05]]
const frontBent:Leg=[[.522,-.167,.836],[-.013,-1,.03],[0,.05,1]]
const sideStretch=catalog(mobility,'side-lying',sideways,['strap'])
sideStretch('pretzel-quad','Supported pretzel quad stretch',still,[Q,I],G,2,5,20,true,-16,
  frames([0,1],p=>orient(pose(leg(3-6*p,102+15*p,0,-112),frontBent,bend(0,0,-6),[
    armPillow,reach([-.245,.023,-.219],[0,-1,-.57])],{neck:[.314,1,.01],gaze:front}),0,-90)),
  'Fit a loose strap around the left ankle while sitting on the floor. Lie on your left side with your head supported by your left arm. Rest the right knee on the ground in front.',
  'Hold both strap ends in the right hand behind the hip. Bend the lower left knee gently and let that thigh lengthen away from your waist.',
  'Keep the top knee supported. Release the strap for pressure in the kneecap or low back. Let the lower foot settle before turning or sitting up.',
  'Leave the strap off and move through a small active bend of the lower knee.',
  {aliases:['Side lying bottom leg quad stretch','Modified Brettzel with strap']})

lyingDown('cow-face','Reclining cow face legs',still,[G,O],A,2,4,20,true,41,
  frames([0,1],p=>sup([[-.423,.099+.176*p,.899],[-.488,-.853,-.199],toes(-24,-14)],
    [[.219,-.374+.206*p,.919],[.561,-.781,-.239],toes(26,-15)],
    reach(m=>add(m.otherKnee,[m.sign*.06,-.032,-.066])))),
  'Lie on your back with knees bent. Cross one thigh over the other loosely, leaving the feet apart. Cup the backs of the thighs with your hands.',
  'Lift the crossed legs together and draw them slightly closer. Keep the pelvis heavy and pause at a gentle stretch around the upper buttock.',
  'Keep the ankles free. Avoid tugging the feet apart or forcing the knees to stack. Uncross immediately if either knee feels uncomfortable.',
  'Uncross and bring just one knee toward the opposite shoulder.',
  {aliases:['Supta Gomukhasana','Supine shoelace stretch']})

const lowPigeon=catalog(mobility,'kneeling',['hands','knees','shins','feet','thighs','hips'])
lowPigeon('half-pigeon','Supported half pigeon',still,[G,O],I,3,2,20,true,28,
  frames([0,1],p=>instepOnFloor(pose([[.492,-.514,.712],[-.979,.038,-.20],[-.35,.61,.72]],
    [[0,-.574,-.819],restingShin,restingFoot],65+9*p,
    reach(m=>[m.sign*.354,-.264,.526],m=>[m.sign,-.18,-.56],front,.27),{neck:[0,.416,1]}))),
  'From all fours, bring one knee behind the same-side wrist and angle the front shin inward. Keep the heel close to your body and the rear knee padded.',
  'Walk your hands forward slightly and lengthen the back leg behind you. Keep weight in the palms as you ease the chest over the bent thigh.',
  'Avoid forcing the shin square. Stop for knee or hip pain. Press into your palms and draw the rear knee forward before releasing the front leg.',
  'Use a reclining figure four with both hips supported instead.',
  {aliases:['Pigeon prep','One-legged pigeon preparation','Pigeon pose']})

const openFoot:Leg=target([0,-.472,-.024],front,toes(0,-90))
lyingDown('heel-fan','Supine heel fan',mobile,[A,O],G,1,3,25,true,29,
  frames([0,14,29],a=>sup([[sin(a),-cos(a),.04],[sin(a),-cos(a),-.096],front],openFoot,lowArms)),
  'Lie on your back with one knee bent and that foot planted. Lengthen the other leg comfortably with its heel resting on a smooth surface.',
  'Slide the long heel out to the side in a shallow arc. Keep the kneecap facing up as the heel glides back toward center.',
  'Keep the pelvis still. Avoid forcing a heel across a sticky floor or stretching into groin pain.',
  'Bend the moving knee slightly and shorten the arc.',
  {contacts:[...lying,'shins'],aliases:['Supine hip abduction slide','Lying side heel slide']})
