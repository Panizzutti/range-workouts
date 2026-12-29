import type { Pose, V } from './types'
import {
  DB, KB, air, anchor, arc, arms, cable, chairLegs, cs, ex,
  floor, floorArms, forearms, front, hands, highPlank, kneel,
  legs, machine, one, pair, planted, prone, reach, relax, reverse,
  seated, side, sn, solve, stride, toes, torso, up
} from './gym-rig'
import { hipThrust, sideBase } from './gym-hinge'
import { forearm } from './gym-core'

const ballSqueeze=[0,.5,1].map(t=>({
  ...legs([.285-.104*t,-.04,1],[.073+.102*t,-1,.014],toes(6)),...arms([.34,-1,.28],[-.35,-1,.394])
}))
// A fixed heel pivot makes the resistance direction visible on the ankle drills.
function anklePath(yaw:number,angle:number,press=false):Pose{
  const [a,e]=solve([.067,-.452,press?.74:.64],[.1,0,1])
  return {
    ...chairLegs, ...torso(press?7:2),thigh:[a,chairLegs.thigh![1]],shin:[e,chairLegs.shin![1]],
    foot:[toes(yaw,-angle),toes(-5)],...(press?arms([.097,-1,.013],[-.21,-.249,1]):relax)
  }
}
const dorsiflex=[0,12,24].map(t=>anklePath(1,t))
const calfPress=[47,32,18].map(t=>anklePath(1,t,true))
const eversion=[-4,9,21].map(yaw=>anklePath(yaw,12))
const inversion=[6,-8,-19].map(yaw=>anklePath(yaw,14))
function loop(n:number,frame:(degrees:number)=>Pose):Pose[] {
  const poses=Array.from({length:n},(_,i)=>frame(i*360/n))
  return [...poses,poses[0]]
}
const heelSteps=loop(12,a=>{
  const c=cs(a), s=sn(a)
  const [l,h]=solve([.043,-.875+.036*Math.max(0,-s),.122*c],front)
  const [r,k]=solve([-.043,-.875+.036*Math.max(0,s),-.122*c],front)
  return {
    thigh:[l,r],shin:[h,k],foot:pair(toes(6,-11)),
    arm:[arc(-11*c),arc(11*c)],elbow:[arc(21-13*c),arc(21+13*c)]
  }
})
const reverseClam=[0,14,28].map((a):Pose=>({
  ...sideBase,thigh:[[-.522,-.053,.85],[-.522,0,.85]],
  shin:[[.723*cs(a),sn(a)-.107,.694*cs(a)],[.723,0,.694]],
  foot:[[-.72,-.28*sn(a),.694],[-.72,0,.694]]
}))
const frog=[0,.5,1].map(t=>{
  const angle=19*t, h=.116+.55*sn(angle), z=-.55*(1-cs(angle))
  const [l,q]=solve([-.014,.09-h,.436-z],[.88,.647,0])
  return {...torso(-90-angle),neck:[0,0,-1] as V,gaze:up,...floorArms,
    ...legs(l,q,toes(-7,-23)),offset:[0,0,z] as V}
})
const walkouts:Pose[]=[[0,0,0],[.5,0,.044],[1,0,0],[1,.5,-.044],[1,1,0]].map(([l,r,dy])=>{
  const [a,b]=solve([.031,-.195+Math.max(0,dy),.454+.204*l],[.027,1,0])
  const [p,q]=solve([-.031,-.195+Math.max(0,-dy),.454+.204*r],[-.027,1,0])
  return {
    ...torso(-108),neck:[0,0,-1],gaze:up,...floorArms,thigh:[a,p],shin:[b,q],
    foot:[toes(3,-23-19*l),toes(-3,-23-19*r)]
  }
})
const suitcaseDeadlift=[1,.72,.44,.17,0].map((t):Pose=>{
  const arm:V=[.156,-.623,.061+.306*t-.55*sn(t*51)]
  return {
    ...planted(.154,.879-.426*t,.306*t,9),...torso(51*t),
    arm:[arm,[-.62,-1,.21]],elbow:[arm,[-.63,-.75,.368]]
  }
})
const barThrust=[0,.5,1].map(t=>({
  ...hipThrust(t),
  ...reach([.094,.191+.045*(1-t)-.55*cs(55+35*t),.55*sn(55+35*t)-.039-.012*(1-t)],[1,.23,0]),
  hand:pair([.013,-.27,1])
}))
const serratus=[0,.5,1].map((t):Pose=>({
  ...stride(.819,.212,-.352,22),...torso(5),
  arm:[[.03,-.174+.072*t,1],[-.33,-1,-.041]],elbow:[[-.076,.125-.088*t,1],[.29,-1,.339]],
  scapula:[0,-.007,.054*t-.013]
}))
const proneSweep=[12,51,89,123,147].map((a):Pose=>({
  ...torso(89),neck:[0,.043,1], ...legs([.068,.011,-1],[.024,.039,-1],[.015,-.115,-1]),
  ...arms([sn(a),.051,-cs(a)],[sn(a-7),.015,-cs(a-7)])
}))
const supportedRotation=[0,31,66].map((a):Pose=>({
  ...torso(17),thigh:[[.31,.619,1],chairLegs.thigh![1]],
  shin:[[0,-1,.107],chairLegs.shin![1]],foot:pair(toes(5)),
  arm:[[.027,-.783,.723],[-.333,-1,-.07]],elbow:[[-cs(a),sn(a)*.729,.082+sn(a)*.661],[.237,-1,.29]]
}))
const wristLever=[-14,-3,11].map((a):Pose=>({
  ...legs([.289,-.145,1],[0,-1,.054],toes(11)),...torso(51),
  arm:[[.109,-1,-.411],[-.286,-1,-.235]],elbow:[front,[.28,-1,.527]],
  hand:[[0,sn(a),cs(a)],[.21,-1,.62]]
}))
const pallofStep:Pose[]=[[0,0,0],[0,.5,-.073],[0,1,0],[.5,1,.073],[1,1,0]].map(([l,r,dy])=>{
  const mid=(l+r)*.5
  const [a,b]=solve([.078+.288*(mid-l),-.819+Math.max(0,dy),.045],toes(7))
  const [p,q]=solve([-.078+.288*(mid-r),-.819+Math.max(0,-dy),.045],toes(-7))
  return {
    thigh:[a,p],shin:[b,q],foot:pair(toes(7)),offset:[-.288*mid,0,0],...torso(3),
    ...reach([-.143,-.059,.517],[.157,-1,.019]),hand:pair([0,.021,1])
  }
})
const dragBase=highPlank(.581,.262,.074,.638,{feetWidth:.238})
const pullThrough=[0,.33,.67,1].map((t):Pose=>{
  const [a,b]=solve([-.286+.353*t,-.452,-.216],[.053,-.149,-1],.315,.27)
  return {...dragBase,arm:[a,dragBase.arm![1]],elbow:[b,dragBase.elbow![1]],
    hand:[[.033,-.68,.916],dragBase.hand![1]]}
})
const low=forearm(.024,true)
const high=highPlank(.58,.235,.079,.55,{knees:true,feetWidth:.106})
const plantPalm=highPlank(.364,.235,.079,.55,{knees:true,feetWidth:.106})
const firstPalm:Pose={...low,
  arm:[plantPalm.arm![0],low.arm![1]],elbow:[plantPalm.elbow![0],low.elbow![1]],
  hand:[plantPalm.hand![0],low.hand![1]]}
const kneeUpDown=[low,firstPalm,plantPalm,highPlank(.47,.235,.079,.55,{knees:true,feetWidth:.106}),high]
const dips=[0,.5,1].map((t):Pose=>({
  ...torso(85.528-9*t),...legs([.057,-.078-.302*t,-.997+.066*t],[.06,-.078+.505*t,-.988+.081*t],[.03,-.948,-.246]),
  ...arms([.014,-1,.223*t],[-.031,-.034,1],[0,-.044,1]),
  offset:[0,0,-.071*t]
}))
const pressArm=reach([-.109,.396,.231],[.47,-1,-.034])
const deadBall=[0,.5,1].map((t):Pose=>({
  ...torso(-90),thigh:[up,arc(180-56*t)],shin:[front,arc(90+14*t)],foot:pair(up),
  arm:[t?arc(151+87*t,-11):pressArm.arm![0],pressArm.arm![1]],elbow:[t?arc(146+98*t,-8):pressArm.elbow![0],pressArm.elbow![1]],
  hand:[t?arc(129+101*t):[0,.13,1],[0,.13,1]]
}))
const stir=loop(12,a=>{
  const d=.086*sn(a)
  return {
    ...torso(39),...legs([.062,-1,-.08],[.06,.083,-1],[0,-.043,-1]),
    arm:[[-.114+d,-1,.186+.079*cs(a)],[.114+d,-1,.186+.079*cs(a)]],
    elbow:[[-.079+d,-.042,1],[.079+d,-.042,1]]
  }
})
const vStep:Pose[]=[[0,0,0],[.5,0,.059],[1,0,0],[1,.5,-.059],[1,1,0],[.5,1,.059],[0,1,0],[0,.5,-.059],[0,0,0]].map(([l,r,d])=>{
  const mid=.5*(l+r)
  const dx=.079*(l-r)
  const [a,b]=solve([.032+.158*l-dx,-.831+Math.max(0,d),.347*(l-mid)],toes(12))
  const [p,q]=solve([-.032-.158*r-dx,-.831+Math.max(0,-d),.347*(r-mid)],toes(-12))
  return {
    thigh:[a,p],shin:[b,q],foot:pair(toes(9)),offset:[dx,0,.347*mid],
    arm:pair([.092,-1,.049-.34*(l-r)],[-.092,-1,.049+.34*(l-r)]),
    elbow:[arc(71-44*(l-r)),arc(71+44*(l-r))]
  }
})
const box:Pose={...chairLegs,...arms([.267,-1,.714],[-.302,.887,.467])}
const punch:Pose={
  ...torso(4,-13),thigh:[chairLegs.thigh![0],[-.085,-.153,1]],shin:[chairLegs.shin![0],arc(28)],foot:[front,toes(-4,-12)],
  arm:[[-.132,-.13,1],box.arm![1]],elbow:[[-.187,.054,1],box.elbow![1]]
}
const elliptical=loop(16,a=>{
  const s=sn(a),c=cs(a)
  function side(k:number){
    const [leg,shin]=solve([k*.034,-.728+.089*c*k,.181+.197*s*k],toes(5*k))
    const [arm,fore]=solve([k*.047,-.169+.036*c*k,.433-.108*s*k],[.172*k,-1,0],.315,.27)
    return {leg,shin,arm,fore}
  }
  const left=side(1),right=side(-1)
  return anchor({
    ...torso(11),thigh:[left.leg,right.leg],shin:[left.shin,right.shin],foot:pair(toes(0,7)),
    arm:[left.arm,right.arm],elbow:[left.fore,right.fore],hand:pair([.018,-.012,1])
  },'hip',[0,.989,0])
})
const ski=[0,.5,1].map(t=>({
  ...planted(.169,.877-.184*t,.154*t,8),...torso(6+33*t),
  ...arms([.19+sn(126-141*t)*.102,-cs(126-141*t),sn(126-141*t)],[.153,-cs(148-162*t),sn(148-162*t)])
}))
const round={kind:'conditioning' as const,seconds:30,timed:true}
export const gymSpecialty=[
  ex('Seated ball squeeze',['adductors'],['abs'],['chair','ball'],[1,3,2,10],ballSqueeze,
    'Sit on a firm chair. Set both feet flat and place a soft, compressible ball between your thighs just above the knees.',
    'Press inward evenly until the ball gives a little. Hold for two counts. Ease off slowly without letting the ball drop.',
    'Breathe out while squeezing. Inhale as you slowly release.','Use gentle pressure and keep both hips on the seat. Stop if your groin feels pinched.','Try a softer ball or a loosely folded towel.',{...seated,angle:18,aliases:['Adductor squeeze','Seated hip adduction']}),
  ex('Band ankle dorsiflexion',['shins'],['feet'],['chair','band'],[1,3,2,12],dorsiflex,
    'Sit on a stable chair with the left heel forward. Loop a light band around the front of the shoe and secure the far end low in front of you.',
    'Keep the heel down as you draw the front of the foot toward your shin. Hold briefly and let the band bring the toes down slowly.',
    'Exhale to raise the forefoot. Inhale as you ease it down.','Check the band and anchor before starting. Avoid curling your toes or lifting the thigh.','Perform an unresisted toe lift with the knee more bent.',{...seated,...one,angle:62,aliases:['Resisted toe lift','Tibialis anterior band raise']}),
  ex('Seated band calf press',['calves'],['feet'],['chair','band'],[1,3,2,12],calfPress,
    'Sit securely with the left knee slightly bent and heel on the ground. Pass a wide, intact band around the ball of the shoe. Hold both ends low beside your hips.',
    'Press the forefoot away like a pedal, keeping the heel supported. Ease back under control until the ankle feels neutral.',
    'Exhale as you press the band away. Inhale on the return.','Keep the band well below the toes to prevent slipping. Do not point the foot hard or bend forward to pull.','Use less tension and press through a shorter range.',{...seated,...one,angle:66,aliases:['Band plantar flexion','Ankle plantarflexion']}),
  ex('Band ankle eversion',['shins','feet'],['calves'],['chair','band'],[1,4,2,10],eversion,
    'Sit with your left heel set forward and toes just clear of the floor. Fasten a very light band to a low anchor on your right and loop it around your left forefoot.',
    'Keep your kneecap facing ahead. Gently move the outer edge of the foot up and out against the pull. Return slowly to neutral.',
    'Breathe out as the foot turns out. Inhale on the way back.','Check the anchor. Keep the heel in place and use a small ankle movement without rotating the whole leg.','Move the foot without resistance first.',{...seated,...one,angle:19,aliases:['Resisted ankle eversion','Peroneal strengthening']}),
  ex('Band ankle inversion',['feet','calves'],['shins'],['chair','band'],[1,4,2,10],inversion,
    'Sit with the left heel in front of you. Attach a light band to a secure low point on the left and loop it around the front of your shoe.',
    'Gently draw the inside edge of the left foot up and toward the other foot. Pause and let the resistance bring the shoe back in line.',
    'Exhale to turn inward and inhale as you ease back.','Keep the knee still. Avoid snapping the foot inward or allowing the band to pull the ankle to its limit.','Use a very small inward motion without a band.',{...seated,...one,angle:24,aliases:['Resisted foot inversion','Tibialis posterior strengthening']}),
  ex('Heel walk',['shins','feet'],['hip flexors','abs'],[],[2,3,2,1],heelSteps,
    'Use a level, clear walking lane and supportive shoes. Stand tall and gently lift the front of each shoe.',
    'Walk a few short steps on your heels with toes held up. Let your arms swing naturally. Lower both forefeet and stop before turning.',
    air.step,'Keep the steps quiet. Stop if you lose balance or feel pressure at the heels.','Practice only lifting the toes while standing still.',{...round,loop:true,seconds:15,angle:77,aliases:['Heel walking','Toe-up walk']}),
  ex('Reverse clamshell',['abductors','glutes'],['adductors'],[],[1,4,2,9],reverseClam,
    'Lie on your right side with knees comfortably bent, thighs stacked and head supported by the lower arm. Rest your upper hand in front for balance.',
    'Keep the knees in gentle contact as your left heel rises away from the lower heel. Pause and lower it softly, maintaining a steady pelvis.',
    air.lift,'Avoid rolling forward or pressing the knees together hard. Lift only through a comfortable arc at the hip.','Raise the heel just a few centimetres.',{...one,position:'side-lying',contacts:[...side,'head','shoulders'],angle:-42,aliases:['Reverse clam','Side lying hip internal rotation']}),
  ex('Frog pump',['glutes'],['abductors','hamstrings'],[],[1,2,2,12],frog,
    'Lie on your back with knees bent. Bring the soles of your feet together loosely and let the knees open only as far as the hips allow. Rest your arms on the floor.',
    'Press the outer edges of your feet down. Tighten your glutes and lift the hips a short distance. Pause before lowering softly.',
    'Breathe out on the lift and in as the hips settle.','Do not force the knees toward the ground. Keep your neck relaxed and stop before your lower back arches.','Place both feet flat and use a regular bridge.',{...floor,angle:27,aliases:['Butterfly bridge','Frog glute bridge']}),
  ex('Bridge hamstring walkout',['hamstrings','glutes'],['abs','calves'],[],[2,4,2,5],walkouts,
    'Lie on your back with feet hip-width. Press the heels down and lift your hips just enough to make a low bridge.',
    'Take two short heel steps away from you, one foot at a time. Step back to the starting position without losing hip height. Out and back is one rep.',
    'Exhale over the two steps out and inhale on the return.','Keep your knees bent throughout. Lower the hips at once if your hamstrings cramp or the back begins to arch.','Take only one short step out and back, alternating feet.',{...floor,angle:67,seconds:32,aliases:['Heel walkout bridge','Hamstring walk-outs']}),
  ex('Kettlebell suitcase deadlift',['glutes','hamstrings','obliques'],['forearms','quads'],KB,[2,3,2,8],suitcaseDeadlift,
    'Set one light kettlebell just outside your left shoe on clear level ground. Send your hips back and bend both knees to reach the handle with the left hand.',
    'Brace and stand through both feet with the bell close to the left thigh. Keep your shoulders level as you hinge and bend to lower the bell onto the same spot.',
    air.brace,'Avoid twisting toward the bell or forcing a deep reach. Use a raised support if keeping your back long is difficult.','Practice a two-handed kettlebell deadlift between the feet.',{...one,angle:34,aliases:['One-arm suitcase deadlift','Offset deadlift']}),
  ex('Barbell hip thrust',['glutes'],['hamstrings','quads','abs'],['bench','barbell'],[2,1,3,8],barThrust,
    'Secure the bench against sliding or tipping. Use a padded bar with light, full-diameter training plates and collars. Sit with shoulder blades at the bench edge and roll the bar to your hip creases.',
    'Drive through both heels, pivoting at the shoulder blades. Pause when knees, hips and shoulders align. Lower to the start in control. Sit down fully before rolling the bar away.',
    'Breathe out on the drive and inhale through a controlled descent.','Check that the bar clears your legs before rolling it. Never add heavy plates just for clearance. Keep the pad below your abdomen and stop at level hips.','Start with an unloaded bench hip thrust.',{...floor,contacts:['feet','hips','hands','knees','shins','thighs'],support:'upper-back',angle:58,aliases:['Hip thrust (Barbell)','Barbell hip lift']}),
  ex('Cable serratus punch',['chest','shoulders'],['abs','upper back'],cable,[1,4,2,10],serratus,
    'Face away from a light chest-height pulley in a stable split stance. Hold the handle in your left hand with the arm reaching forward and the elbow soft.',
    'Slide the left shoulder blade forward around your rib cage to reach a few centimetres farther. Let it glide back without bending the elbow to row.',
    'Exhale gently through the reach. Breathe in as the shoulder blade returns.','Keep your neck long and ribs still. Use less load if you need to lean or twist.','Reach without the cable or try a wall shoulder blade press.',{...one,angle:67,aliases:['Serratus anterior cable punch','Cable scapular protraction']}),
  ex('Prone reverse snow angel',['upper back','shoulders'],['traps','lats'],[],[1,3,2,8],proneSweep,
    'Lie face down with a long neck, arms by the hips and palms toward the floor. Float both hands just above the ground.',
    'Sweep both arms in a wide arc out to the sides and into a comfortable V. Return along the same path with your shoulders away from your ears.',
    'Breathe out as you sweep forward. Inhale as the arms return.','Keep the lower ribs down. Stop before your shoulders pinch or your chin lifts.','Slide the hands on the ground and stop at shoulder height.',{position:'prone',contacts:[...prone,'head','shoulders'],angle:28,aliases:['Reverse snow angels','Prone arm sweep']}),
  ex('Knee-supported shoulder rotation',['shoulders'],['upper back'],['chair','step','dumbbells'],[2,5,2,8],supportedRotation,
    'Sit securely and place the left foot on a low, fixed step. Rest the lower part of the upper arm on the thigh just above the knee. Hold a very light dumbbell with a bent elbow.',
    'Rotate the forearm upward in a short smooth arc. Keep the upper arm supported, then lower the weight slowly toward the middle without losing shoulder control.',
    'Exhale through the outward rotation. Inhale to lower.','Avoid forcing the top position or resting the elbow point on the kneecap. Stop if you feel pinching.','Practice the same small rotation with an empty hand.',{...seated,...one,angle:25,aliases:['Seated dumbbell external rotation','Knee supported rotator cuff']}),
  ex('Seated wrist lever lift',['forearms'],['hands'],['chair','dowel'],[1,5,2,8],wristLever,
    'Sit with your left forearm resting along your thigh, thumb up and wrist just past the knee. Hold a short, light dowel slightly off-centre so the longer end points forward and up.',
    'Keep the forearm still. Tilt the thumb side of the hand gently up a few degrees. Let the dowel follow that small arc, then ease it forward again.',
    'Breathe out as the dowel rises. Inhale as it returns.','Keep the motion small and the grip relaxed. Use a clear space, a smooth stick and no added load.','Grip nearer the midpoint or make the motion with an empty hand.',{...one,...seated,angle:56,aliases:['Radial deviation lever','Dowel wrist raise']}),
  ex('Pallof side step',['obliques','abs'],['abductors','shoulders'],cable,[2,4,2,6],pallofStep,
    'Stand with your left side toward a very light chest-height cable. Hold the handle in both hands and press straight ahead with soft elbows.',
    'Take a short step away from the pulley with your right foot, then follow with the left. Return one foot at a time without letting the cable rotate you.',
    'Exhale through the step away and breathe in while stepping back.','Use a clear lane and steady tension. Reduce the distance if the handle pulls you off centre.','Hold a stationary Pallof press closer to the pulley.',{...one,angle:18,aliases:['Pallof walkout','Anti-rotation lateral walk']}),
  ex('Dumbbell plank pull-through',['obliques','abs'],['shoulders','triceps'],DB,[3,4,2,5],pullThrough,
    'Put a very light, flat-sided dumbbell on a smooth non-slip surface just inside your right hand. Set up in a wide-foot high plank with the weight below your chest.',
    'Brace through the right palm. Reach under with the left hand and slide the weight across toward the left side. Slide it back with the same hand before replacing your palm.',
    'Breathe out during each slide. Inhale while resetting your hand.','Choose a surface where the weight slides without catching. Keep fingers clear, hips square and end the set if your wrists ache.','Set the knees down and practice the reach without a weight.',{...hands,...one,angle:22,seconds:32,aliases:['Plank dumbbell drag','Anti-rotation drag']}),
  ex('Kneeling plank up-down',['triceps','abs'],['chest','shoulders'],[],[2,3,2,6],kneeUpDown,
    'Start on padded knees and forearms with elbows beneath your shoulders. Keep a straight line from your head to the knees.',
    'Place your left palm under the shoulder, then the right. Press to a kneeling high plank. Lower gently to the left forearm and then the right. Keep the same lead arm for this side.',
    'Exhale while pressing up. Breathe in as you come back down.','Avoid rocking the hips or dropping hard onto the elbows. Stop if your wrists or shoulders become sore.','Practice placing one palm and returning to both forearms.',{...one,position:'plank',contacts:forearms,angle:38,aliases:['Modified commando plank','Knee plank walk-up']}),
  ex('Forearm plank knee taps',['abs'],['quads','shoulders','glutes'],[],[2,3,2,9],dips,
    'Find a stable forearm plank with elbows below shoulders and toes tucked. Use a padded surface under the knees.',
    'Bend both knees until they brush the floor softly. Straighten the legs again while keeping the shoulders over the elbows and ribs supported.',
    'Inhale as the knees bend. Exhale through the return to plank.','Do not drop onto the kneecaps or let the waist sag. Stop the bend just before the floor if contact hurts.','Hold a static forearm plank on your knees.',{position:'plank',contacts:forearms,angle:69,aliases:['Dolphin knee taps','Plank knee drops']}),
  ex('Ball press dead bug',['abs','obliques'],['hip flexors','shoulders'],['ball'],[2,4,2,7],deadBall,
    'Lie face up with knees above the hips. Hold a soft ball between your palms and the fronts of your thighs. Use just enough pressure to keep it in place.',
    'Keep the ball still between the right palm and left thigh as you slowly reach the left arm back and the right heel forward. Return both limbs before changing sides.',
    air.core,'Use a light ball and stop the reach if your back lifts or the ball starts to roll toward your face.','Keep both hands on the ball and move only one leg.',{...floor,...one,angle:51,aliases:['Soft ball dead bug','Dead bug with ball']}),
  ex('Kneeling stir-the-pot',['abs','obliques'],['shoulders','lats'],['stability ball'],[2,5,2,1],stir,
    'Kneel on padding and rest your forearms close together on a stability ball. Choose a grippy floor and keep space clear all around.',
    'Use the forearms to trace a circle about the size of a small saucer. Keep the hips steady and reverse the circle halfway through the interval.',
    air.hold,'Start with tiny circles and stop before the ball slips forward or your lower back dips.','Hold the ball still with your forearms or rest them on a fixed bench.',{position:'kneeling',contacts:[...kneel,'hands'],support:'forearm',loop:true,angle:39,timed:true,seconds:16,aliases:['Stir the pot','Swiss ball circles']}),
  ex('Low-impact V-step',['quads','abductors'],['calves','hip flexors'],[],[1,3,2,1],vStep,
    'Stand in an open space with your feet under the hips. Picture two short diagonal paths leading forward and apart.',
    'Step forward and out with the left foot, then the right. Step back and in with the left foot, then the right. Repeat at a walking pace before switching the lead foot.',
    air.step,'Keep the steps short, avoid crossing your feet and keep one shoe on the ground.','Slow to a four-count rhythm and take smaller steps.',{...round,...one,loop:true,seconds:20,angle:21,aliases:['Aerobic V step','Out out in in']}),
  ex('Seated punch and heel dig',['shoulders','quads'],['triceps','abs'],['chair'],[1,4,2,1],[punch,box,reverse(punch)],
    'Sit toward the front of a stable, non-slip chair. Start with both feet flat and relaxed fists in front of the shoulders.',
    'Reach the left arm forward as the right heel taps out. Return them together, then change sides. Keep the punches smooth and light.',
    'Breathe out on each reach and inhale as you reset.','Stay on both sitting bones. Keep the elbow soft and never hold weights while punching.','Tap the heels alone with hands resting on your thighs.',{...round,...seated,angle:32,aliases:['Chair boxing','Seated cardio punches']}),
  ex('Elliptical trainer',['quads','glutes'],['hamstrings','calves','shoulders'],machine,[1,1,1,1],elliptical,
    'Use the fixed rails to get onto a stationary machine. Start with both feet centred on the platforms. Choose low resistance before taking the moving grips.',
    'Press one platform forward and down as the opposite arm comes forward. Link smooth oval steps without bouncing. Slow to a full stop before stepping off.',
    'Keep the pace easy enough for short sentences. Exhale naturally through each pair of steps.','Stay upright instead of hanging from the arms. Use the fixed rails if the moving handles feel unsteady.','Shorten the interval or use a stationary bike at low resistance.',{...round,loop:true,angle:62,seconds:150,aliases:['Cross trainer','Elliptical machine']}),
  ex('Ski ergometer',['lats','abs'],['triceps','glutes','hamstrings'],machine,[2,3,2,1],ski,
    'Face a double-pole ski machine at low resistance. Stand with feet hip-width and handles above eye level. Keep the elbows soft.',
    'Tip forward from the hips and use your trunk to start the pull. Guide the handles down beside your thighs as the knees bend. Stand smoothly as the cords rewind.',
    'Exhale through the pull and inhale during the upright return.','Keep the spine long and the cords clear of your face. Avoid jerking the shoulders or dropping into a deep squat.','Use a short pull at an easy pace or practice an unloaded hip hinge.',{...round,angle:59,seconds:35,aliases:['Ski machine','Ski erg','Double pole ski trainer']})
]
