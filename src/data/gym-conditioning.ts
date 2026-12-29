import type { Pose, V } from './types'
import {
  DB, KB, air, anchor, arc, arms, cs, ex, front, goblet, hands,
  highPlank, hipHeight, legs, one, pair, planted, prayer, reverse, seatSquat,
  seated, shoeHeight, sn, solve, squats, standing, toes, torso, type Extra
} from './gym-rig'

function interval(seconds:number,angle:number,opts:Extra={}):Extra {
  return {kind:'conditioning',timed:true,seconds,...opts,angle}
}
// Continuous loops repeat their exact first pose so the stride wraps without a jump.
function cycle(samples:number,frame:(degrees:number)=>Pose):Pose[] {
  const poses=Array.from({length:samples},(_,i)=>frame(i*360/samples))
  return [...poses,poses[0]]
}
function alternate(poses:Pose[]):Pose[]{
  return [...poses.slice(1).reverse().map(reverse),...poses]
}
const rhythm=(u:number):Pose=>({
  arm:[[.154,-1,.064-.455*u],[-.154,-1,.064+.455*u]],
  elbow:[arc(78-39*u,4),arc(78+39*u,-4)]
})
function marching(a:number):Pose {
  const v=cs(a), l=Math.max(0,v), r=Math.max(0,-v)
  return {
    ...torso(3,-7*v), ...rhythm(v),
    thigh:[arc(5+64*l,5),arc(5+64*r,-5)],
    shin:[arc(-5-8*l),arc(-5-8*r)],foot:[toes(4,11*l),toes(-4,11*r)],
    offset:[-.026*v,0,0]
  }
}
const crossMarch=alternate([0,.54,1].map((t):Pose=>({
  ...torso(5+11*t,19*t),thigh:[arc(6+77*t,3),arc(6,-6)],shin:[arc(-5-3*t),arc(-6)],
  foot:[toes(5,9*t),toes(-4)],arm:[[.48,-1,.23],[-.36+.84*t,-1,.24+.35*t]],
  elbow:[[.29,.83,.69],[.37,.91,.61]],offset:[-.044*t,0,0]
})))
const heelDig=alternate([0,.5,1].map((t):Pose=>{
  const [a,e]=solve([.052,-.861+.096*t+.039*sn(180*t),.379*t],front)
  const [b,f]=solve([-.052,-.861+.096*t,.066*t],front)
  return {
    ...rhythm(.72*t),thigh:[a,b],shin:[e,f],foot:[toes(4,-16*t),toes(-4)],
    offset:[-.022*t,0,-.066*t]
  }
}))
const stepJacks=alternate([0,.5,1].map((t):Pose=>{
  const h=.878-.08*t
  const [l,s]=solve([.032+.295*t,-h+.055*sn(180*t),.051*t],toes(14))
  const [r,u]=solve([-.032,-h,.051*t],front)
  return {...arms(arc(9+126*t,82),arc(14+132*t,76)),thigh:[l,r],shin:[s,u],foot:pair(toes(6)),offset:[0,0,-.051*t]}
}))
const skater=alternate([0,.5,1].map((t):Pose=>{
  const [l,s]=solve([.067+.072*t,-.831+.163*t,.175*t],toes(9))
  const [r,u]=solve([-.067-.35*t,-.831+.311*t+.087*sn(180*t),-.25*t],toes(-7))
  return {
    ...torso(8+23*t,22*t),thigh:[l,r],shin:[s,u],foot:[toes(6),toes(-7,60*t)],
    offset:[.246*t,0,-.175*t],...rhythm(t)
  }
}))
const sideStep=alternate([0,.5,1].map((t):Pose=>{
  const [a,e]=solve([.039+.131*t,-.87+.246*t+.048*sn(180*t),.181*t],toes(17))
  const [b,f]=solve([-.039-.172*t,-.87+.246*t,.181*t],toes(-12))
  return {
    ...torso(4+22*t),thigh:[a,b],shin:[e,f],foot:pair(toes(12)),
    offset:[.172*t,0,-.181*t],...prayer
  }
}))
const stepTouch=alternate([0,.49,1].map((t):Pose=>{
  const [a,e]=solve([.024,-.867+.16*t+.136*sn(180*t),.347*t],front)
  return {...torso(3), ...rhythm(t),thigh:[a,arc(9)],shin:[e,arc(-9)],foot:[toes(2),front]}
}))
const guardArms=arms([.19,-.88,.61],[-.36,.98,.39])
const boxer=(turn:number):Pose=>({...planted(.247,.801,.09,14),...torso(7,turn)})
const straightPunches=alternate([0,.5,1].map((t):Pose=>({
  ...boxer(-24*t),arm:[[.19-.53*t,-.88+.753*t,.61+.45*t],guardArms.arm![1]],
  elbow:[[-.36+.07*t,.98-.902*t,.39+.6*t],guardArms.elbow![1]]
})))
const uppercut=alternate([0,.5,1].map((t):Pose=>({
  ...planted(.231,.8-.072*sn(180*t),.068,13),...torso(11-8*t,-19*t),
  arm:[[.11-.28*t,-.84+.48*t,.49-.18*sn(180*t)+.47*t],guardArms.arm![1]],
  elbow:[[-.32+.14*t,.92,.4+.53*sn(180*t)-.22*t],guardArms.elbow![1]]
})))
const duck=alternate([0,.5,1].map((t):Pose=>({
  ...planted(.265,.804-.126*t,.083+.07*t,12), ...torso(9+7*t,13*t,11*t), ...guardArms
})))
const wallStride=alternate([0,.5,1].map((t):Pose=>({
  ...torso(15), ...arms([.02,-.31,1],[.03,.185,1],[.085,1,.027]),
  thigh:[arc(-15+78*t,5),arc(-15)],shin:[arc(-15+4*t),arc(-15)],foot:[toes(3,14*t),front]
})))
const raisedPlank=highPlank(.594,.239,.11,.52,{feetWidth:.093})
const climber=alternate([0,.25,.5,.75,1].map((t):Pose=>{
  const rise=.026*t+.078*sn(148*t)
  const d=.231+rise/.89
  const support:V=[-.093,-d,-Math.sqrt(1-d*d)]
  return {
    ...raisedPlank,...torso(76.25+104*rise),
    thigh:[arc(-76+109*t,-6),support],shin:[arc(-76-34*t-27*sn(180*t)),support],
    foot:[toes(1,104+6*t),raisedPlank.foot![1]]
  }
}))
const bear=alternate([0,.5,1].map((t):Pose=>{
  const h=.553
  const [a,e]=solve([.019+.131*t,-.563+.067*sn(180*t),.046],[.2,0,-1],.315,.27)
  const [b,f]=solve([-.019-.074*t,-.563,.046],[-.2,0,-1],.315,.27)
  const [l,s]=solve([ .078-.058*t,-h+.249,-.329],front)
  const [r,u]=solve([-.078+.068*t,-h+.249+.056*sn(180*t),-.329],front)
  return {
    ...torso(85.4),arm:[a,b],elbow:[e,f],hand:pair([.053,-.073,1]),thigh:[l,r],shin:[s,u],
    foot:pair([.041,-.96,-.24]),offset:[.074*t,0,0]
  }
}))
function benchTransition(left:number,right:number):Pose {
  const pitch=57-4*left,z=-.351+.17*left,y=.71+.061*left
  const foot=(t:number,side:number)=>{
    const step=shoeHeight(104*t)-.09+.072*sn(180*t)
    return solve([side*.039,.09+step-y,-.141-.698*t-z],toes(side*6))
  }
  const [a,e]=foot(left,1),[b,f]=foot(right,-1)
  const [p,q]=solve([.025,.553-y-.55*cs(pitch),.381-z-.55*sn(pitch)],[.58,0,-1],.315,.27)
  return hipHeight({
    ...torso(pitch),thigh:[a,b],shin:[e,f],foot:[toes(2,104*left),toes(-2,104*right)],
    arm:pair(p),elbow:pair(q),hand:pair([.09,-.07,1]),offset:[0,0,z]
  },y)
}
const inclineEntry=[0,.2,.4,.6,.8].map((t):Pose=>{
  const [leg,shin]=solve([.039,-.889+.269*t,.21*t],toes(6))
  const [arm,fore]=solve([.025,-.571+.119*t,.034+.237*t],[.58,0,-1],.315,.27)
  return {...torso(57*t),...legs(leg,shin,toes(2)),...arms(arm,fore,arc(9+77*t,4)),offset:[0,0,-.141-.21*t]}
})
const stepBack:Pose[]=[
  ...inclineEntry,...Array.from({length:9},(_,i)=>benchTransition(0,i/8)),
  ...Array.from({length:8},(_,i)=>benchTransition((i+1)/8,1))
]
const carryArms=arms([.19,-1,.021],[.063,-1,.041])
const frontHold=arms([.27,-1,.51],[-.36,.91,.16])
function gait(deg:number,style:'walk'|'farm'|'suitcase'|'goblet'|'rack'|'offset'|'push'|'drag'):Pose {
  const v=cs(deg), s=sn(deg), pushing=style==='push', dragging=style==='drag'
  const h=(pushing?.796:dragging?.783:.825)+.033*s*s
  function foot(sign:number):[V,V,V] {
    const load=sign*v, swing=Math.max(0,-sign*s)
    const heel=(pushing?19+12*swing:0)+25*Math.max(0,-load)**3+8*swing
    const z=(pushing?.168:dragging?.201:.249)*load-(pushing?.211:0)
    const delta=Math.max(0,.172*sn(heel)-.004)
    const [leg,shin]=solve([sign*.046,-h+.086*swing+delta,z],toes(sign*5))
    return [leg,shin,toes(sign*5,heel)]
  }
  const [l,q,t]=foot(1),[r,k,u]=foot(-1)
  const base:Pose={
    ...torso(pushing?28:dragging?-9:3,style==='walk'?-7*v:0),
    thigh:[l,r],shin:[q,k],foot:[t,u],offset:[.028*s,0,0]
  }
  const swing=rhythm(v)
  const grips:Record<typeof style,Pose>={
    walk:swing, farm:carryArms, goblet,
    suitcase:{arm:[carryArms.arm![0],swing.arm![1]],elbow:[carryArms.elbow![0],swing.elbow![1]]},
    rack:{arm:[frontHold.arm![0],swing.arm![1]],elbow:[frontHold.elbow![0],swing.elbow![1]]},
    offset:{arm:[frontHold.arm![0],carryArms.arm![1]],elbow:[frontHold.elbow![0],carryArms.elbow![1]]},
    push:arms([.053,-.59,1],[.063,-.41,1]),
    drag:arms([.05,-.86,.65],[-.09,-.62,.88])
  }
  return {...base,...grips[style]}
}
const strideLoop=(s:Parameters<typeof gait>[1])=>cycle(16,t=>gait(s==='drag'?-t:t,s))
const thruster:Pose[]=[
  {...seatSquat(.54,.196,22,.186),...frontHold},
  {...seatSquat(.744,.09,12,.186),...frontHold},
  {...standing(.186),...arms([.75,-.53,.61],[-.145,.974,.14])},
  {...standing(.186),...arms([.3,.878,.24],[-.085,1,.051])}
]
function ballGrip(y:number,z:number):Pose{
  const [a,e]=solve([-.071,y,z],[.32,-1,-.28],.315,.27)
  return arms(a,e,[0,.09,1])
}
const ballSquat=[
  {...standing(.183),...ballGrip(-.17,.179)},
  {...seatSquat(.695,.14,18,.183),...ballGrip(-.105,.366)},
  {...seatSquat(.523,.211,24,.183),...ballGrip(-.086,.558)}
]
const ballKnee=alternate([0,.5,1].map((t):Pose=>({
  ...torso(5), ...ballGrip(.267-.574*t,.472-.145*t),
  thigh:[arc(6+65*t,6),arc(6)],shin:[arc(-6-7*t),arc(-6)],
  foot:[toes(3,7*t),front],offset:[-.026*t,0,0]
})))
const ropeWave=cycle(10,a=>{
  const c=cs(a)
  return {...seatSquat(.697,.149,22,.211,13),
    arm:[arc(26+22*c,13),arc(26-22*c,-13)],
    elbow:[arc(71+26*c,2),arc(71-26*c,-2)]}
})
const ropeWaves=[0,.5,1].map(t=>({
  ...seatSquat(.627+.138*t,.196-.087*t,23-9*t,.229,14),
  ...arms(arc(3+63*t,11),arc(37+65*t,6))
}))
function bike(deg:number):Pose {
  // Fixed saddle and crank. Ankle paths counter-rotate around the same spindle.
  const leg=(k:number)=>solve([k*.049,-.644+k*.155*cs(deg),.243+k*.155*sn(deg)],front)
  const [a,b]=leg(1),[c,d]=leg(-1)
  return anchor({
    ...torso(25),...arms([.116,-.71,.66],[-.071,-.22,1],[0,-.09,1]),
    thigh:[a,c],shin:[b,d],foot:[toes(0,12),toes(0,12)],neck:[0,1,.12]
  },'hip',[0,1.001,0])
}
const rower=[0,.33,.67,1].map(t=>{
  const z=.41-.43*Math.min(1,t*1.41),pitch=18-31*Math.max(0,(t-.32)/.68)
  const [a,b]=solve([.034,-.202,.83-z],front)
  const pull=Math.max(0,(t-.62)/.38)
  const [p,q]=solve([-.026,-.146,.552-.377*pull],[.29,-1,-.53],.315,.27)
  return anchor({
    ...torso(pitch), ...legs(a,b,toes(1,-37)),...arms(p,q,[0,.02,1])
  },'hip',[0,.421,z])
})
const aerobic='Let the breath follow your rhythm. Ease off if you cannot speak a short sentence.'
const carryCue='Keep gentle tension around your waist and take steady breaths throughout the walk.'
const loop={loop:true}
export const gymConditioning=[
  ex('March in place',['hip flexors','quads'],['calves','shoulders'],[],[1,1,2,1],cycle(12,marching),
    'Stand tall with a clear patch of floor underfoot. Bend the elbows loosely as if walking.',
    'Lift one knee to a comfortable height as the opposite arm comes forward. Set the foot down softly, then change sides and settle into an even rhythm.',
    aerobic,'Keep your ribs above your hips. Avoid leaning backward to lift a knee higher.','Lift one heel at a time and keep your toes down.',interval(40,42,{...loop,aliases:['Standing march','Low impact high knees']})),
  ex('Cross-body knee drive',['obliques','hip flexors'],['abs','quads'],[],[1,2,2,1],crossMarch,
    'Stand with feet under your hips and your forearms lifted in front of the shoulders.',
    'Bring a knee up as the opposite elbow angles toward it. Set the foot down under you and repeat to the other side. Turn gently through the ribs.',
    'Breathe out on each knee lift and take air in as you step down.','Avoid pulling on your neck, twisting a planted knee or trying to make the elbow touch.','March slowly and keep your hands near your hips.',interval(30,18,{aliases:['Standing bicycle crunch','Elbow to knee march']})),
  ex('Alternating heel digs',['shins','quads'],['hip flexors','calves'],[],[1,2,2,1],heelDig,
    'Stand with feet under your shoulders. Keep a little spring in your knees and hands free to swing.',
    'Touch one heel just ahead of you with toes pointing up. Bring the foot back under the hip, then change sides. Swing the opposite arm forward with each tap.',
    air.step,'Tap without slamming the heel or snapping your knee straight. Keep most of your weight on the standing foot.','Tap closer to your toes and leave your arms quiet.',interval(35,47,{aliases:['Heel taps standing','Heel switches']})),
  ex('Step jack',['abductors','shoulders'],['calves','quads'],[],[1,1,2,1],stepJacks,
    'Stand with feet close but comfortable and arms at your sides. Leave room for a step in either direction.',
    'Step one foot out as both arms sweep wide and up to a comfortable V. Bring the foot in as the arms come down. Alternate right and left without jumping.',
    aerobic,'Keep the steps soft. Lower the arm height if your shoulders pinch or your back starts to arch.','Tap out with one foot and lift the arms only to the sides.',interval(35,10,{aliases:['Low impact jumping jack','No jump jacks']})),
  ex('Skater step',['glutes','abductors'],['quads','calves','obliques'],[],[1,2,2,1],skater,
    'Stand with a clear step of space on either side. Soften your knees and tip forward a little from the hips.',
    'Step out to one side and let the other toes tap behind you. Swing the opposite arm forward for balance. Return through the middle and change sides.',
    air.step,'Keep a foot on the floor, leave the knees apart and let the landing knee follow the toes.','Take shorter side-to-side steps and stay upright.',interval(30,24,{aliases:['Low impact speed skater','Side skater']})),
  ex('Side-step squat',squats,['abductors','abs'],[],[1,2,2,1],sideStep,
    'Start with feet under your hips and hands loosely together. Check the floor on both sides.',
    'Step to one side as you sit the hips back into a shallow squat. Press both feet down and step back in as you stand. Repeat the other way.',
    air.squat,'Set the moving foot flat before you add depth. Keep both knees moving with the toes.','Stay taller and make a short side tap.',interval(35,24,{aliases:['Step-out squat','Lateral step squat']})),
  ex('Alternating step taps',['hip flexors','calves'],['quads','glutes'],['step'],[1,2,2,1],stepTouch,
    'Stand facing a low, fixed aerobic step. Leave enough distance to lift your toes over its front edge.',
    'Place one foot lightly on top, return it to the floor and switch feet. Keep most of your weight on the floor. Swing the opposite arm forward with each tap.',
    air.step,'Watch for the edge and keep one foot on the floor. Choose a pace that lets you place each foot quietly.','Tap a line on the floor instead.',interval(35,56,{support:'foot',aliases:['Box taps','Step toe taps']})),
  ex('Shadowboxing straight punches',['shoulders','triceps'],['chest','obliques'],[],[1,2,2,1],straightPunches,
    'Set your feet a little wider than your hips and bend both knees slightly. Hold relaxed fists just below your cheeks with wrists straight.',
    'Punch straight ahead with one hand while the other stays in guard. Draw the fist back along its path, then change hands. Let the ribs turn a little.',
    'Breathe out briefly with each punch and inhale as you reset.','Keep the punches easy, unweighted and clear of objects. Leave a small bend at the elbow.','Stay square and use short, slow reaches.',interval(30,28,{aliases:['Shadow boxing','Jab cross']})),
  ex('Shadowboxing uppercuts',['shoulders','biceps'],['obliques','quads'],[],[1,3,2,1],uppercut,
    'Lift relaxed fists to guard with elbows close. Stand in a comfortable athletic stance and clear the space in front of you.',
    'Load both knees slightly. Drive one bent arm in a short upward arc in front of your chest, then bring it back to guard. Repeat on the other side.',
    'Use a short exhale on each upward stroke, then breathe in through the return.','Keep the fists clear of your chin. Avoid dipping deeply or throwing the shoulder forward.','Practice one arm slowly without bending the knees.',interval(25,34,{aliases:['Uppercut drill']})),
  ex('Boxing slip drill',['obliques','quads'],['glutes','abs'],[],[1,4,2,1],duck,
    'Stand with feet just wider than shoulder-width and fists relaxed near your cheeks. Imagine a line running toward the middle of your face.',
    'Bend your knees a little and move your head just to one side of the line. Return to the middle and switch. Let your shoulders and hips move with you.',
    'Exhale through the small shift and breathe in as you come back up.','Keep looking ahead. Avoid jerking your neck or bending deeply to one side.','Practice a small weight shift with your hands on your hips.',interval(30,5,{aliases:['Slip line','Shadow boxing defense']})),
  ex('Wall mountain climber',['hip flexors','abs'],['calves','shoulders'],['wall'],[1,2,2,1],wallStride,
    'Place your palms on a solid wall at shoulder height. Step back enough to lean forward slightly with both heels planted.',
    'Drive one knee toward your waist, return that foot beneath you and switch. Keep gentle pressure through both hands as the feet alternate.',
    aerobic,'Use a surface with good grip. Keep your body in one line and avoid letting the hips drift toward the wall.','Stay closer to the wall and lift the knees less.',interval(35,62,{support:'hands',aliases:['Wall march','Standing wall climber']})),
  ex('Mountain climber',['abs','hip flexors'],['quads','shoulders','triceps'],[],[2,1,2,1],climber,
    'Set up in a high plank with hands under the shoulders. Spread the fingers and press the floor away.',
    'Bring one knee forward beneath your ribs. Step back to plank before bringing the other knee forward. Keep an even pace and the back long.',
    aerobic,'Avoid bouncing the hips or sitting into the shoulders. End the set if the wrists become sore.','Put your hands on a fixed high bench or use the wall version.',interval(20,58,{...hands,aliases:['Slow climber','Mountain climbers']})),
  ex('Lateral bear step',['abs','shoulders'],['quads','obliques','triceps'],[],[2,4,2,1],bear,
    'Crouch on all fours, hands under shoulders, toes tucked. Press into your palms and toes to hover the knees just off the floor.',
    'Move your left hand and right foot a short distance to your left. Bring them back under you and change diagonals. Resist rolling at the hips.',
    'Breathe out through each move and in at the centre.','Stay low with the hips level. Set your knees down if your hands slip or your wrists ache.','Leave the knees down and step only the hands.',interval(20,32,{...hands,position:'quadruped',aliases:['Side bear crawl','Lateral beast step']})),
  ex('Bench step-back',['glutes','abs'],['quads','chest','shoulders'],['bench'],[2,3,2,1],stepBack,
    'Face the long edge of a solid bench secured against sliding. Stand close enough to place both palms on top with a comfortable bend at the knees and hips. Clear space behind you.',
    'Bend at knees and hips to plant both palms. Step back one foot at a time to an incline plank. Step in and stand tall, alternating which foot leads.',
    'Inhale as you reach down. Exhale into the plank and again as you stand.','Skip jumps and keep both feet clear of the bench legs. Stop if your lower back sags or the bench shifts.','Work at a higher fixed counter or step only one foot back.',interval(30,69,{support:'hands',aliases:['Incline burpee','No jump burpee','Elevated squat thrust']})),
  ex('Farmer carry',['forearms','traps'],['obliques','glutes','calves'],DB,[1,1,3,1],strideLoop('farm'),
    'Set two manageable dumbbells at your sides. Pick them up with bent knees and a neutral back. Stand at the start of a clear, level lane.',
    'Walk straight ahead with arms long and weights beside the thighs. Take even, quiet steps. Stop, bend the knees and lower the weights under control.',
    carryCue,'Do not rush or lean away from a swinging weight. Finish before your grip fades and turn with several small steps.','Use lighter dumbbells or hold them still for a short interval.',interval(30,32,{...loop,aliases:['Farmer walk','Farmers carry','Farmer’s walk']})),
  ex('Suitcase carry',['obliques','forearms'],['traps','abductors','glutes'],DB,[1,2,2,1],strideLoop('suitcase'),
    'Pick up one dumbbell with your left hand. Stand tall at the start of a clear walking lane with shoulders level.',
    'Walk at an easy pace. Let the free arm swing and keep the weight alongside the leg. Set it down safely and repeat with the other hand.',
    carryCue,'Stay centred over your feet. Shorten the set if you begin to tilt or shrug on the loaded side.','Choose a lighter weight and practice standing still.',interval(25,22,{...loop,...one,aliases:['Single arm farmer walk','Unilateral carry']})),
  ex('Goblet carry',['abs','biceps'],['glutes','upper back','forearms'],KB,[1,3,2,1],strideLoop('goblet'),
    'Lift a light kettlebell with both hands on the sides of the handle. Hold it close to your sternum. Check the route ahead.',
    'Walk down the lane with short measured steps, keeping forearms under the bell and the chest tall. Come to a full stop before lowering it.',
    carryCue,'Keep the bell clear of your chin. Avoid leaning back or letting the weight drift away from your chest.','Practice the hold in place or use a lighter bell.',interval(30,48,{...loop,aliases:['Kettlebell front carry']})),
  ex('Single rack carry',['obliques','shoulders'],['forearms','upper back','glutes'],KB,[2,4,2,1],strideLoop('rack'),
    'Use both hands to guide a light kettlebell to your left shoulder. Rest it softly against the outside of the forearm with the wrist straight.',
    'Keep the elbow close and walk along a clear path. Let the free arm swing. Stop before guiding the bell down with both hands. Repeat on the right.',
    carryCue,'Use a comfortable rack with no wrist pressure. Keep your rib cage over your pelvis.','Cradle the bell in both hands for a goblet carry.',interval(20,30,{...loop,...one,aliases:['Kettlebell front rack walk','One-arm rack carry']})),
  ex('Uneven rack and suitcase walk',['obliques','upper back'],['forearms','shoulders','glutes'],DB,[2,5,2,1],strideLoop('offset'),
    'Choose two dumbbells light enough to curl individually. Start with one at each side. Curl the left weight to your shoulder, keeping the wrist straight and elbow close to your ribs.',
    'Walk a short clear lane with the right arm long and steps even. Stop walking, lower the left weight to your side, then hinge and bend your knees to put both weights down.',
    carryCue,'Use a load you can control on either side. Do not lift the lower shoulder or twist toward the top weight.','Use only the lower weight for a suitcase carry.',interval(20,23,{...loop,...one,aliases:['Offset loaded carry','Mixed position dumbbell carry']})),
  ex('Dumbbell thruster',['quads','shoulders'],['glutes','triceps','abs'],DB,[2,2,2,1],thruster,
    'Bring light dumbbells to the shoulders with palms facing in. Choose a comfortable squat stance and check overhead clearance.',
    'Sit down between the feet. Stand smoothly and use the drive of your legs to help press the weights overhead. Return to the shoulders before the next squat.',
    'Inhale on the way down and exhale through the stand and press.','Keep your heels down without jumping. Stop the press before your ribs flare or your shoulders pinch.','Squat without the press, or try the full movement unweighted.',interval(25,46,{aliases:['Squat to overhead press','Dumbbell squat press']})),
  ex('Medicine ball squat press-out',['quads','glutes'],['shoulders','abs'],['medicine ball'],[1,3,2,1],ballSquat,
    'Hold a light, easy-to-grip ball in front of the chest with palms on its sides. Set both feet just outside hip-width.',
    'Sit into a comfortable squat as you extend the ball forward. Draw the ball back in as you press through the whole foot to stand.',
    air.squat,'Keep the ball below eye level and hold it securely. Shorten the reach before your back rounds.','Reach forward with empty hands and reduce squat depth.',interval(30,51,{aliases:['Counterbalance squat','Med ball squat to reach']})),
  ex('Medicine ball knee pull',['hip flexors','abs'],['shoulders','quads'],['medicine ball'],[1,4,2,1],ballKnee,
    'Stand tall and hold a very light ball out in front around forehead height. Keep a clear line of sight ahead, elbows soft and shoulders down.',
    'Pull the ball toward waist height as you lift one knee. Leave space above the thigh. Return the foot and raise the ball before the next knee.',
    'Exhale as the ball comes down. Inhale as you lift it back up.','Keep control of the ball. Avoid striking your knee or arching the back as it rises.','Use an empty-handed pull and a low march.',interval(25,42,{aliases:['Med ball marching pull-down']})),
  ex('Alternating battle ropes',['shoulders','forearms'],['abs','quads','upper back'],['rope'],[2,2,2,1],ropeWave,
    'Check a long battle rope is secure at a low anchor. Face it with one end in each hand and some slack on the ground. Soften your knees.',
    'Raise one hand as the other drops, sending small alternating waves toward the anchor. Keep the elbows comfortably bent and the torso quiet.',
    aerobic,'Clear the full width of the ropes. Start with low waves and avoid flinging the wrists or shrugging.','Use a lighter rope and slow the rhythm.',interval(20,31,{...loop,aliases:['Rope waves','Battle ropes alternating waves']})),
  ex('Double rope waves',['shoulders','quads'],['glutes','forearms','abs'],['rope'],[2,3,2,1],ropeWaves,
    'Secure the midpoint of a battle rope to a low anchor. Take an end in each hand and step in a little to leave slack. Stand wider than your hips.',
    'Straighten the knees a little as both hands rise together toward chest height. Bend the knees again to send a smooth wave down both strands.',
    'Exhale as you lower both hands. Inhale on the rise.','Keep the ropes clear of your feet. Do not snap the lower back or raise the hands above the shoulders.','Make small waves without bending the legs.',interval(20,45,{aliases:['Battle ropes double waves','Bilateral rope waves']})),
  ex('Sled push',['quads','glutes'],['calves','shoulders','abs'],['sled'],[2,2,2,1],strideLoop('push'),
    'Use a lightly loaded sled on a flat training lane. Grip both high poles, step the feet back and incline your whole body into the handles.',
    'Press down and back through one foot at a time. Take short regular steps, keeping both hands at the same height and the sled moving straight.',
    'Breathe out every few steps. Keep taking breaths even when the sled slows.','Use shoes with traction. Keep elbows soft and stop before the lane ends or your back rounds.','Use an empty sled at walking speed.',interval(20,64,{...loop,aliases:['Prowler push','Sled drive']})),
  ex('Backward sled drag',['quads','shins'],['calves','glutes','forearms'],['sled','strap'],[2,4,2,1],strideLoop('drag'),
    'Attach two rated handles to a light sled on a clear, marked lane. Face the sled and step back until the straps are just taut. Check behind you.',
    'Sit back slightly with the arms long. Walk backward with short steps and straighten each working knee gently. Stop the sled fully before releasing tension.',
    air.step,'Use a clear route with someone watching behind you. Avoid sudden pulls and never wrap straps around your hands.','Start with an empty sled and very short steps.',interval(20,64,{...loop,aliases:['Reverse sled pull','Backward sled pull']})),
  ex('Upright stationary bike',['quads','glutes'],['calves','hamstrings'],['bike'],[1,1,1,1],cycle(20,bike),
    'Adjust the saddle so your knee stays slightly bent at the bottom of the pedal stroke. Centre your forefeet on the pedals and take a relaxed grip.',
    'Start at low resistance. Pedal in smooth circles while keeping the pelvis still. Ease the pace before stopping and dismount only once the pedals are still.',
    aerobic,'Keep your knees following the feet and shoulders relaxed. Adjust the seat if you rock or feel knee pain.','Choose lower resistance and shorter intervals.',interval(180,69,{...seated,...loop,aliases:['Exercise bike','Indoor cycling','Bike erg']})),
  ex('Rowing machine',['quads','glutes','upper back'],['lats','hamstrings','biceps'],['rower'],[1,1,1,1],rower,
    'Secure the straps across the widest part of your shoes. Take a relaxed handle grip and sit tall with straight arms, hips tipped forward a little and shins near vertical.',
    'Push the footplates away, open at the hips and draw the handle to your lower ribs. Return hands first, tip forward, then bend the knees and slide in.',
    'Breathe out on the drive. Inhale through a slower recovery.','Start with low resistance and a short slide. Keep wrists flat and avoid rounding at the catch or leaning far back.', 'Shorten the slide and row at an easy pace.',interval(120,72,{...seated,aliases:['Row erg','Indoor rower','Ergometer']})),
  ex('Treadmill walk',['glutes','calves'],['hamstrings','quads'],['treadmill'],[1,1,1,1],strideLoop('walk'),
    'Fasten the safety clip to your clothing and locate the stop button. Start at the lowest walking speed and settle into the middle of the belt with a comfortable upright posture.',
    'Take normal-length steps and let the opposite arm swing. Keep looking ahead. Gradually slow down and wait until the belt is still before stepping off.',
    aerobic,'Avoid long reaching steps or leaning on the console. Reduce the speed if you drift or need the rails to keep up.','Use a flat belt at an easy pace for a shorter interval.',interval(180,59,{...loop,aliases:['Brisk treadmill walking','Walking treadmill']}))
]
