import {
  exercise as e, arms, relaxed, reach, left, up, front, chair, chairOpts, one, flow, wallOpts, body, pair, lean,
  stride, hipR, back, supineOpts, longSupineOpts, kneel, kneelOpts, foldArms, akimbo, lowLunge, quadOpts, quad, seatedOpts, sit,
  T, longLegs, belly, bellyOpts, aim, seated, pitch, plant, plantedReach, groundedHands
} from './upper-poses'
import type {Pose, V, Exercise} from './types'

const sacrum = arms(reach([.158,-.428,-.147],[1,-.28,-.38],[-.53,-.79,.16]))
const chestLift = (h:number,c:number) => ({...body(sacrum,h),curve:c,neck:up,gaze:[0,.09,1] as V})
const palmsHigh = (a:number) => body(arms([[.14,1,.28],[-.22,1,.09]]),a)
const sternum = arms(reach([.052,-.08,.18],[1,-.82,.38],[-.55,.37,-.43]),reach([-.057,-.32,.19],[-1,-.53,.1],[.8,-.52,-.24],-1))
const wallBend = (h:number,c:number) => {
 const p={...plant(0,0,.065),...body({},h),curve:c}
 return {...p,...arms(plantedReach(p,[.2,1.598,.654],[.81,-1,.21],up))}
}
const pendulum = (a:number) => ({...stride,...body(relaxed,0,a)})
const waist = (b:number,t=0) => ({...stride,...body(foldArms,0,b,t)})
const drawLine = (a:number,b:number) => ({...stride,...body(arms([[.95,.05,.22]],[[-.95,.05,.22]]),0,b,a)})
const sail = (a:number) => ({...stride,...body(arms([[.53,.92,.19]],[[-.81,-.52,.23]]),0,a)})
const chairClock = (t:number,z:number,c:number) => ({...chair(akimbo,z,0,0),curve:c,pelvis:lean(t)(left)})
const sittingLift = (h:number,c:number) => {
 const p=chair({},h)
 return {...p,...arms(plantedReach(p,[.153,.64,.187+h*.007],[.42,-1,-.18],[0,-.17,1])),curve:c}
}
const tiltKnee = (c:number,h:number) => ({...kneel(akimbo,h),curve:c})
const lungeSky = (turn:number,x:number,y:number,z:number) => {
 const joined=arms(reach([x+.048,y,z],[.68,-1,.14],[-.23,.05,1]),
   reach([x-.048,y,z],[-.68,-1,.14],[.23,.05,1],-1))
 return {...lowLunge,...body(joined,0,0,turn)}
}
const ribLift = (c:number) => ({
 ...back(arms(reach([.182+c,-.204,.121],[1,-.35,-.3],[-.87,-.165,.34]))),curve:c
})
const clock = (a:number,c:number) => ({...back(),pelvis:lean(a)(left),curve:c})
const kneeRock = (a:number):Pose => {
 const p=back({})
 return {...p,thigh:pair([a,1,-.24],[a-.13,1,-.24]),shin:pair([-.05,-.29,1],[-.07,-.29,1]),
  foot:pair([.04,.96,.2]),pelvis:lean(17*(a-.06))(left),
  ...arms(aim(p,[.24+.33*a,.27,-.049],[1,.19,-.25],[-.863,.07,.921]),
    aim(p,[-.24+.33*(a-.13),.27,-.049],[-1,.19,-.25],[.863,.07,.921],-1))}
}
const longLift = (a:number) => back(arms([pitch(a)(up)]),longLegs)
const banana = (b:number):Pose=>({
 ...back(arms([[-b,1,.076]], [[-b,1,.11]]),longLegs),spine:[-b,0,-1],shoulders:[1,0,-b],neck:[-b,0,-1],
 thigh:pair([-.75*b,-.03,1],[-.75*b,-.03,1]),shin:pair([-b,-.03,1],[-b,-.03,1])
})
const diagonals = (s:number):Pose=>({
 ...back(arms([[.16,.83,.62-s*.51]],[[-.11,-1,.09]]),longLegs),
 thigh:pair([.07,.6,1],[-.12,.32-s*.33,1]),shin:pair([.02,-.64,1],[-.04,-.35+s*.32,1]),foot:pair([0,.66,1],[-.16,1,.07])})
const twist = (a:number):Pose=>({
 ...back(T,longLegs),pelvis:lean(a*17)(left),
 thigh:pair([-.87*a,.94-.23*a,.61],[-.07,-.02,1]),shin:pair([.026,-.89+.31*a,.63],[-.02,-.02,1]),
 foot:pair([-.27*a,.1,.91],[-.09,1,.13])})
const chairRest=(c:number):Pose=>({...back(),thigh:pair([.05,1,.04]),shin:pair([.04,-.03,1]),foot:pair([.12,1,.03]),curve:c})
const onChair = {...supineOpts,gear:['chair'] as Exercise['gear'],support:'calf' as const}
const smallArch = (h:number,curve:number,v:V,w:V) => ({...belly({},h),...arms([v,w,front]),curve})
const grounded = (h:number,curve:number) => ({...quad({spine:pitch(h)(up),neck:pitch(h)(up),gaze:pitch(h)(front)}),curve})
const allFoursRock = (q:number,a:number) => groundedHands({
 ...quad(),thigh:pair([.13,-1,q]),...body({},a),curve:-.03
},.225,.596)
const wallShift = (a:number) => ({...plant(0,a*.009,.07),...body({},0,a),...arms([[.84,-.22,.19],[0,1,.04],up],hipR)})
const lowerSide = (a:number) => ({...seated,...body(arms(
 reach([.169,.132,.066],[1,.27,.15],[-.49,.74,-.3]),[[-.22,-1,.23],[0,-1,.12]]),0,a)})
const reachAway = (a:number) => {
 const p=chair({},16+a,a,-13-a)
 return {...p,...arms(plantedReach(p,[.072-.023*a,.76-.008*a,.621],[1,-1,.22],[-.21-a*.036,-.32,.82]),
   plantedReach(p,[-.174,.637,.213],[-1,-1,.11],front,-1))}
}
const seatedRound=(a:number) => {
 const p=sit({},a)
 return {...p,...arms(aim(p,[.17,.094,.244],[.98,-.84,.02],[.21,-.37,.91])),
  curve:-a*.0023,neck:pitch(a*1.35)(up),gaze:pitch(a*1.35)(front)}
}
const spineC=(a:number) => ({
 ...body(arms([[.13,-.39,1],[.05,-.16,1]]),-a),
 thigh:pair([.24,.64,1]),shin:pair([.14,-.73,1]),foot:pair([.17,0,1]),curve:-a*.0036
})
const sideFold=(a:number):Pose => {
 const p=body({},6,a)
 const raised=body(arms([[.39,.86,.27],[-.045,.93,.21]]),6,a)
 return {...p,...arms([raised.arm![0],raised.elbow![0]],aim(p,[-.251-.008*a,.135,.14+.005*a],[-.12,.18,-.83],[-.71,-.014,.72],-1)),
  thigh:pair([.69,.13,.71],[-.78,.11,.69]),shin:pair([-.83,-.18,.35],[-.79,-.15,.62]),foot:pair([-.93,0,.24],[-.74,.64,.31])}
}
const flowingSides = (a:number) => ({...stride,...body(arms([[.26,.83,.61]],[[-.26,.83,.61]]),10,a)})
const supportedC = (h:number,c:number) => {
 const p={...plant(0,0,.089),...body({},h)}
 return {...p,...arms(plantedReach(p,[.19,1.407,.609],[.65,-1,.04],up)),curve:c}
}
const wallRelease = (c:number) => ({...body(arms([[.39,-1,.05],[0,-1,.18]]),-4),curve:c,thigh:pair([.07,-1,.29]),shin:pair([.03,-1,.11])})
const boxTuck = (x:number,y:number) => groundedHands({
 ...quad(),thigh:pair([.12,-1,.1]),spine:[x,y,1],neck:[x,.14,1],gaze:[x,-1,.1]
},.224,.569)
const waves=(d:number,c:number)=>({
 ...stride,...body(arms([[.24,-1,.17],[-.11,-1,.22]]),d),curve:c,neck:pitch(d+10)(up),gaze:pitch(d+10)(front)
})

export const trunkExercises = [
  e('standing-abs','Standing abdominal stretch','abs',['hip flexors','chest'],
    [chestLift(0,0),chestLift(-8,.038)],
    'Stand with knees soft and hands resting lightly on the back of your pelvis, below the waist.',
    'Grow taller before lifting your breastbone slightly. Let the front of the torso lengthen while the hips stay above the heels.',
    'Never push on the spine with your hands. Stop before your low back feels compressed.',
    'Leave the hands on the waist and simply rise through the crown of the head.',
    {angle:72,rarity:2,seconds:18,aliases:['Standing back extension','Ab stretch'],breathe:'Inhale into the front and sides of your trunk. Breathe out without forcing a deeper arch.'}),
  e('mountain-lift','Mountain abdominal reach','abs',['lats','shoulders'],
    [palmsHigh(4),{...palmsHigh(-5),curve:.029}],
    'Stand tall with arms up slightly ahead of your ears. Keep the heels grounded and the pelvis over your feet.',
    'Let the fingertips float higher as your breastbone rises a little. Reach long through the front of your waist and return upright.',
    'Do not thrust your belly forward or tilt the head back. Keep your arms below any pinch.',
    'Use a lower arm position with bent elbows and keep your gaze straight ahead.',
    {...flow,angle:52,rarity:3,seconds:25,aliases:['Standing overhead abdominal stretch']}),
  e('breath-ribs','Standing rib expansion',['abs','obliques'],'chest',
    [{...sternum,curve:-.013,spine:[0,1,.05]},{...sternum,curve:.012,spine:up}],
    'Place one hand over the upper chest and one on the front of the lower ribs. Stand with shoulders relaxed.',
    'Allow a gentle expansion under the lower hand, including the sides and back of the waist. Let the ribs settle inward without squeezing.',
    'Avoid lifting the shoulders, gulping air or holding your breath. Stop if you feel light-headed.',
    'Sit supported and use ordinary, smaller breaths.',
    {...flow,angle:47,rarity:3,seconds:35,breathe:'Inhale comfortably through the nose. Exhale a little longer, allowing the shoulders to soften.',aliases:['Standing lateral rib breathing']}),
  e('wall-abs','Wall-supported front line stretch','abs',['chest','lats'],
    [wallBend(8,.008),wallBend(13,.035)],
    'Stand facing a wall with palms just above shoulder level. Step back a short distance with both feet flat.',
    'Keeping only light pressure on the palms, let the upper chest rise as your body leans a little toward the wall. Feel room open along the front of your waist.',
    'Do not let the hips sag forward or force an arch in the low back.',
    'Stand nearer the wall with hands lower and lift only the breastbone.',
    {...wallOpts,angle:69,rarity:4,seconds:20,aliases:['Wall abdominal stretch']}),
  e('wall-pelvis','Back-to-wall pelvic glide',['lower back','abs'],'glutes',
    [wallRelease(.022),wallRelease(-.012)],
    'Stand with upper back and pelvis near a wall. Move both feet a short step forward and soften the knees.',
    'Let the gap at your lower back grow a little smaller as you tip the belt line toward your ribs. Relax back to your starting posture.',
    'Never push the waist flat against the wall or lock the knees. Keep the shoulders still.',
    'Try the movement seated on a chair without wall pressure.',
    {...flow,...wallOpts,support:'back',angle:72,rarity:3,seconds:25,breathe:'Exhale gently through the tilt. Allow a natural curve to return as you inhale.',aliases:['Standing pelvic tilt at wall']}),
  e('wall-spinal-wave','Wall-assisted upper spine wave',['upper back','lower back'],'abs',
    [supportedC(11,.015),supportedC(5,-.011),{...supportedC(9,-.055),neck:pitch(22)(up),gaze:pitch(22)(front)}],
    'Face a wall with palms at chest height and elbows soft. Keep your feet planted and your shoulders relaxed.',
    'Let the breastbone travel a little toward the wall. Then press the wall away lightly as you round the back and let the chin nod.',
    'Avoid swinging the hips or using the wall to force a curve. Keep the neck long.',
    'Rest your hands on a stable chair back and use a much smaller arc.',
    {...flow,...wallOpts,angle:64,rarity:4,breathe:'Inhale as the front opens and exhale through the small rounded shape.',aliases:['Wall cat cow']}),
  e('standing-spine-wave','Standing spine wave',['upper back','lower back'],'abs',
    [waves(0,0),waves(9,-.033),waves(25,-.056),waves(17,-.021),waves(0,0)],
    'Stand with feet comfortably apart and both knees soft. Let the arms hang loose.',
    'Give a small nod, soften your upper chest and roll into a shallow forward curve. Slowly stack the spine upright, finishing with the head.',
    'Stay well above the knees and skip this movement if spinal rounding or changes in head position cause symptoms.',
    'Practice only a small upper-back curve with hands on your thighs.',
    {...flow,angle:63,rarity:4,level:2,breathe:'Breathe out as your upper back softens. Take a normal breath before you rise.',aliases:['Standing spinal articulation']}),
  e('pendulum-side','Alternating waist slides',['obliques','lower back'],'lats',
    [pendulum(0),pendulum(16),pendulum(0),pendulum(-16)],
    'Stand with feet comfortably wide. Let the hands rest near the side seams of your trousers.',
    'Slide one hand a little toward the knee as the other shoulder rises. Pass through center and slide down the other side.',
    'Keep your gaze forward and your hips quiet. Avoid rushing through the middle.',
    'Sit on a chair and move your shoulders just a few centimeters.',
    {...flow,angle:11,rarity:2,aliases:['Standing lateral trunk flexion']}),
  e('side-pocket','Opposite waist reach',['obliques','lower back'],'upper back',
    [waist(0),waist(11),waist(12,-16)],
    'Stand with arms folded comfortably and feet wide enough for a steady base.',
    'Tilt the rib cage slightly to one side. Turn your chest a little toward that side pocket, unwind and return to upright.',
    'Keep the effort light and the pelvis centered. Do not combine a deep bend with a large twist.',
    'Leave out the rotation and perform a shallow side tilt.',
    {...one,...flow,level:2,angle:19,rarity:5,seconds:20,aliases:['Oblique bend with rotation']}),
  e('oblique-sail','Low-to-high diagonal reach','obliques',['lats','shoulders'],
    [sail(0),sail(14)],
    'Stand with feet apart and one arm on a comfortable high diagonal. Let the other hand point outward and down.',
    'Reach the upper and lower arms away from each other as your ribs arc slightly toward the lower hand. Keep the crown of the head long.',
    'Avoid shrugging the high shoulder or leaning forward. Make the movement smooth.',
    'Bend both elbows and use a shorter side arc.',
    {...one,angle:14,rarity:4,aliases:['Diagonal oblique stretch']}),
  e('t-ribs','T-arm rib rotation','obliques',['upper back','chest'],
    [drawLine(0,0),drawLine(25,0),drawLine(25,8),drawLine(25,0)],
    'Stand with arms extended just ahead of shoulder level like a wide T. Keep the pelvis facing forward and the knees easy.',
    'Turn your ribs gently to the left. Let your right hand float a little lower, bring it back to level, then return to center.',
    'Stay in a small range, and keep both feet grounded. Avoid forcing the twist with your arms.',
    'Keep elbows bent and remove the tilt.',
    {...one,...flow,angle:20,level:2,rarity:5,seconds:25,aliases:['Standing T rotation with tilt']}),
  e('high-sway','Overhead side-to-side sway','obliques','lats',
    [flowingSides(0),flowingSides(15),flowingSides(0),flowingSides(-15)],
    'Stand with feet apart and knees soft. Raise both arms on a comfortable forward diagonal, palms facing one another.',
    'Sway both hands together over to one side until your waist lengthens. Return through center and sway to the other side.',
    'Keep the movement slow. Avoid letting the weight drift to the outer edges of your feet.',
    'Hold the hands at forehead level and make the arc shorter.',
    {...flow,angle:20,rarity:3,breathe:'Inhale in the middle and let a soft exhale travel into each reach.',aliases:['Overhead trunk sway']}),
  e('wall-waist','Wall-supported waist glide',['obliques','lower back'],'lats',
    [wallShift(0),wallShift(10)],
    'Stand beside a wall with the near forearm upright against it, elbow a little below the shoulder. Keep your feet a short, comfortable distance from the wall.',
    'Let your hips drift gently toward the wall while your upper ribs stay supported. Return smoothly without pushing the floor away.',
    'Keep your balance over both feet. Avoid compressing the shoulder or twisting your knees.',
    'Stand closer and use only a tiny weight shift.',
    {...one,...wallOpts,...flow,support:'forearm',angle:32,rarity:4,seconds:25,aliases:['Standing lumbar side glide']}),
  e('seat-pelvis','Seated pelvic rock',['lower back','abs'],'glutes',
    [chairClock(0,1,.029),chairClock(0,-6,-.035)],
    'Sit toward the front of a firm seat, feet planted and hands near the hip creases.',
    'Rock gently toward the front of your sitting bones, then toward the back. Let the low back follow rather than thrusting your chest.',
    'Keep both feet down and avoid a large slump. Stop for any pain into a leg.',
    'Move only enough to notice the weight shift under your seat.',
    {...chairOpts,...flow,angle:72,rarity:2,aliases:['Chair pelvic tilt'],breathe:'Exhale as you roll toward the back of the sitting bones. Inhale to sit tall.'}),
  e('seat-clock','Seated pelvic clock',['lower back','obliques'],'abs',
    [chairClock(0,3,.023),chairClock(7,0,0),chairClock(0,-5,-.022),chairClock(-7,0,0),chairClock(0,3,.023)],
    'Sit securely on a flat chair. Place your hands over your hip bones and imagine a small clock on the seat.',
    'Guide the pressure under your pelvis from front to side, back and around to the other side. Change direction after a few circles.',
    'Stay centered on the chair. Avoid leaning your shoulders to draw a bigger circle.',
    'Move between just the front and back of the clock.',
    {...chairOpts,...flow,angle:43,rarity:4,seconds:35,breathe:'Keep breathing naturally through each circle, letting the belly relax.',aliases:['Chair pelvic circles']}),
  e('chair-solar','Seated front-body opener','abs','chest',
    [sittingLift(6,-.017),sittingLift(-7,.028)],
    'Sit tall with hands resting on your thighs. Keep both feet planted, heels under your knees.',
    'Let your hands glide back toward your pockets as the front ribs rise slightly. Find a gentle stretch from the belly toward the chest.',
    'Avoid shifting forward on the seat, pulling on your legs or looking at the ceiling.',
    'Keep your spine vertical and lift only the breastbone.',
    {...chairOpts,angle:62,rarity:3,seconds:20,aliases:['Seated abdominal stretch']}),
  e('seat-oblique','Seated elbow side reach',['obliques','lower back'],'lats',
    [lowerSide(0),lowerSide(18)],
    'Sit steadily. Rest one hand near your ear with that elbow pointing outward. Allow the other hand to hang beside the seat.',
    'Lift through the bent elbow as the other hand slides down toward the outside of its hip. Return to center before changing sides.',
    'Keep the hand light near the ear and both feet on the floor. Avoid pulling on the neck.',
    'Place your upper hand on the shoulder and move less.',
    {...one,...chairOpts,angle:21,rarity:4,aliases:['Seated lateral trunk flexion']}),
  e('seat-paddle','Seated diagonal paddle','obliques','upper back',
    [reachAway(0),reachAway(12)],
    'Sit near the front of a chair, feet stable. Rest one hand on the thigh and reach the other diagonally forward.',
    'Sweep the fingertips past an imaginary point in front of the opposite knee. Let the side of your waist open, then trace the same path back.',
    'Avoid tipping the chair or shifting all the weight onto one hip.',
    'Keep the hand near the center of the chest and make a short diagonal bow.',
    {...one,...flow,...chairOpts,angle:23,rarity:5,aliases:['Chair diagonal trunk reach']}),
  e('kneel-abs','Tall-kneeling abdominal opener','abs','hip flexors',
    [tiltKnee(0,0),tiltKnee(.032,-6)],
    'Kneel upright on both knees, using padding as needed. Place both hands on the sides of the hips and grow tall.',
    'Lift the chest gently while keeping the thighs upright. Let the area from your waistband to your ribs lengthen without pressing on the hips.',
    'Avoid a deep backbend. Come out if the knees or low back feel compressed.',
    'Stand with hands at the waist and make a very small chest lift.',
    {...kneelOpts,angle:66,rarity:3,seconds:18,level:2,aliases:['Kneeling front body stretch']}),
  e('half-arc','Half-kneeling diagonal arm sweep',['obliques','upper back'],['shoulders','abs'],
    [lungeSky(-19,-.141,-.317,.217),lungeSky(0,0,-.013,.475),lungeSky(23,.116,.216,.338)],
    'Kneel on your padded right knee, left foot forward. Bring your fingertips together loosely in front of your right hip.',
    'Sweep both empty hands across the chest and up to the left. Turn through the ribs, keeping the pelvis still. Retrace the diagonal.',
    'Stop before the front knee rolls inward. Keep a wide stance and avoid lifting the hands into a shoulder pinch.',
    'Work between waist and chest height or practice the same sweep seated.',
    {...one,...flow,...kneelOpts,angle:8,level:2,rarity:4,aliases:['Half-kneeling diagonal lift','Unloaded reverse chop'],breathe:'Exhale gently as your hands rise. Inhale on the way back to your hip.'}),
  e('mat-curve','Cross-legged back rounding',['lower back','upper back'],'abs',
    [seatedRound(0),seatedRound(18)],
    'Sit on the floor with legs comfortably crossed and hands resting loosely over the shins.',
    'Allow the waistband to roll back slightly as you broaden the back of the ribs. Let the chin nod and pause for a few easy breaths.',
    'Do not pull against your legs or sink into a deep slump. Skip if rounding causes symptoms.',
    'Sit on the edge of a chair and let the top of your back soften slightly.',
    {...seatedOpts,contacts:[...seatedOpts.contacts!,'knees'],angle:55,seconds:20,rarity:3,breathe:'Allow each inhale to expand the back of your ribs. Let the shoulders soften on the exhale.',aliases:['Seated spinal flexion']}),
  e('mat-c','Seated C-curve','lower back','abs',
    [spineC(0),spineC(13)],
    'Sit with knees bent and feet on the ground. Reach both arms forward at a low angle.',
    'Roll gently toward the back of the sitting bones, making a shallow C shape as your hands reach forward. Return to sitting tall.',
    'Stay well short of rolling down. Avoid straining the hip flexors or rounding through pain.',
    'Hold lightly behind your thighs and rock through a tiny range.',
    {...seatedOpts,...flow,angle:64,rarity:3,level:2,aliases:['Seated pelvic roll back']}),
  e('side-long-seat','Half-straddle side reach','obliques',['lats','adductors'],
    [sideFold(0),sideFold(18)],
    'Sit with one leg comfortably extended out to the side and the other knee bent, sole resting near the inner thigh. Keep a little softness in the extended knee.',
    'Raise the arm on the bent-knee side. Reach up and across toward the long leg, letting your lower hand glide along the thigh.',
    'Avoid pulling on the foot or twisting down toward the knee. Keep your sitting bones heavy.',
    'Bend the long leg further and rest both hands on your waist.',
    {...one,...seatedOpts,contacts:[...seatedOpts.contacts!,'knees'],angle:15,level:2,rarity:4,aliases:['One-leg seated side bend']}),
  e('quadruped-pelvis','All-fours pelvic tilt',['lower back','abs'],'glutes',
    [grounded(80,.028),grounded(80,-.029)],
    'Start on hands and knees with your eyes toward the floor. Leave the shoulders and upper back comfortably still.',
    'Tip your belt line toward your ribs to soften the low-back curve. Ease back to neutral, then explore a small tilt the other way.',
    'Move only through a comfortable range. Do not force the belly down or tuck the head.',
    'Use a seated pelvic rock with your feet flat.',
    {...quadOpts,...flow,angle:74,rarity:3,breathe:'Exhale as the belt line rises. Let the low back relax as you breathe in.',aliases:['Quadruped pelvic tilt']}),
  e('rock-back','Quadruped rock-back','lower back',['glutes','lats'],
    [allFoursRock(.04,83),allFoursRock(.46,87),allFoursRock(.91,89)],
    'Set your hands beneath the shoulders and your knees comfortably apart. Cushion the knees on a soft surface.',
    'Send your hips back toward the heels while reaching the hands forward. Stop well short of sitting down, then return over the knees.',
    'Keep your neck long and the movement easy on the hips, knees and wrists.',
    'Keep the hips high and rock back only a few centimeters.',
    {...flow,...quadOpts,angle:66,rarity:2,aliases:['Rock backs','All fours rock']}),
  e('quadruped-clock','Tabletop rib circles',['lower back','obliques'],'upper back',
    [boxTuck(0,.119),boxTuck(.13,.096),boxTuck(0,.061),boxTuck(-.13,.096),boxTuck(0,.119)],
    'Start on all fours with knees slightly wider than hips. Keep the elbows easy and the weight evenly distributed.',
    'Draw a small circle with the bottom of your rib cage, moving side to side and slightly toward and away from the floor. Reverse halfway.',
    'Keep the circle small enough to leave the hips quiet. Avoid sagging or loading one wrist heavily.',
    'Sit on a chair and make a tiny circle with your rib cage.',
    {...flow,...quadOpts,rarity:5,angle:35,level:2,seconds:30,aliases:['Quadruped rib cage circles']}),
  e('pelvic-tilt','Supine pelvic tilt',['lower back','abs'],'glutes',
    [clock(0,.024),clock(0,-.014)],
    'Lie on your back with knees bent and feet flat. Rest the arms by your sides and note the natural space beneath your waist.',
    'Tip the waistband toward the ribs so the gap behind your low back gently narrows. Let go slowly without lifting the hips.',
    'Avoid driving the heels into the floor, bracing hard or forcing the spine completely flat.',
    'Start with a slow exhale and allow a very small change at the waist.',
    {...supineOpts,...flow,rarity:1,angle:71,aliases:['Lying pelvic tilt','Pelvic rock'],breathe:'Breathe out as the gap narrows. Let a comfortable curve return on the inhale.'}),
  e('supine-clock','Supine pelvic clock',['lower back','obliques'],'abs',
    [clock(0,-.017),clock(8,.004),clock(0,.024),clock(-8,.004),clock(0,-.017)],
    'Lie face up with knees bent. Imagine a small clock under the pelvis with twelve toward your head.',
    'Tilt toward twelve, one side, six and the other side, tracing a small circle with your pelvis. Reverse the direction halfway.',
    'Keep shoulder blades heavy and avoid pushing hard into the floor or swinging both knees.',
    'Explore only twelve and six with a small pelvic tilt.',
    {...supineOpts,...flow,angle:38,rarity:4,seconds:35,aliases:['Lying pelvic circles']}),
  e('supine-ribs','Lower-rib breathing','abs',['obliques','lower back'],
    [ribLift(-.008),ribLift(.017)],
    'Lie on your back with your knees bent and feet supported. Rest your palms on the sides of the lower rib cage.',
    'Let the lower ribs spread toward your hands on a comfortable inhale. Feel the ribs settle back toward the floor as you release the breath.',
    'Keep the jaw, shoulders and belly easy. Do not force a deep breath or hold your breath.',
    'Place one hand on the belly and simply notice your usual breathing rhythm.',
    {...supineOpts,...flow,angle:52,rarity:3,seconds:40,breathe:'Use a comfortable nasal inhale and a slow, unforced exhale. Pause if light-headed.',aliases:['Lateral costal breathing']}),
  e('knee-rocks','Hugged knee sway','lower back','glutes',
    [kneeRock(.06),kneeRock(.28),kneeRock(.06),kneeRock(-.16)],
    'Lie on your back and bring both knees toward the chest, holding gently behind the thighs. Keep the head down.',
    'Let both bent legs travel together a short distance to one side, then through center to the other side. Allow the pelvis to follow a little.',
    'Do not pull on your kneecaps or roll onto the shoulder. Keep the arc small and stop for hip pinching.',
    'Keep the feet on the floor and allow a slight side-to-side shift in your pelvis.',
    {...supineOpts,...flow,angle:34,rarity:3,aliases:['Knees to chest rocking']}),
  e('floor-long','Full-body lying reach',['abs','lats'],'hip flexors',
    [longLift(48),longLift(8)],
    'Lie face up, legs resting long and hands reaching above your forehead. Leave the knees soft.',
    'Reach in opposite directions through your fingertips and heels. Let your front waist lengthen without changing the comfortable curve of your lower back.',
    'Do not press your hands down or hold the legs rigidly straight. Reduce the reach for any low-back pinching.',
    'Bend both knees and rest your forearms just above your forehead.',
    {...longSupineOpts,angle:58,rarity:2,aliases:['Morning stretch','Full body stretch'],breathe:'Imagine each inhale widening your waistband. Let the shoulders stay soft on the exhale.'}),
  e('banana','Supine crescent',['obliques','lats'],'lower back',
    [banana(0),banana(.17)],
    'Lie on your back with legs long and arms resting overhead or on a high diagonal. Keep both sides of the pelvis heavy.',
    'Walk your feet and hands a short distance in the same direction. Make a soft crescent shape through the opposite side of the waist.',
    'Keep both shoulders comfortable and avoid dragging your neck or twisting your hips.',
    'Move just the feet, leaving both hands beside your hips.',
    {...one,...longSupineOpts,angle:35,rarity:3,seconds:30,aliases:['Bananasana','Banana stretch','Lying side bend']}),
  e('diagonal-floor','Opposite heel and hand reach',['abs','obliques'],'lats',
    [diagonals(0),diagonals(1)],
    'Lie on your back with one foot planted and the opposite leg comfortably long. Reach the hand on the bent-knee side above the shoulder.',
    'Extend the high hand gently past your forehead as the opposite heel slides away. Pause when you feel a light diagonal stretch across your trunk.',
    'Avoid lifting the ribs or locking the long knee. Keep the weight of the heel on the floor.',
    'Reach only as far as the top of the head and keep both knees bent.',
    {...one,...longSupineOpts,angle:47,rarity:4,aliases:['Lying opposite limb reach']}),
  e('supine-spinal-twist','Single-leg reclining twist',['obliques','lower back'],'glutes',
    [twist(0),twist(1)],
    'Lie on your back with arms open and your right leg long. Bend your left knee and plant the foot a comfortable distance from your hips.',
    'Ease your left knee toward the right as the pelvis rolls a little. Pause before the shoulder lifts. Bring the knee back to center before straightening the leg.',
    'Never pull the knee to the floor. Keep the neck neutral and stop if your low back or hip feels pinched.',
    'Keep both feet down and move the knees only a few centimeters.',
    {...one,...longSupineOpts,angle:30,level:2,rarity:2,aliases:['Supine twist','Lying spinal twist']}),
  e('calf-rest','Chair-supported lumbar reset','lower back','abs',
    [chairRest(.024),chairRest(-.004)],
    'Lie on your back in front of a steady chair, calves resting across the seat. Arrange the hips and knees at comfortable right angles.',
    'Allow the weight of your legs to settle. Let your waistband soften toward the floor as you breathe out, then release on the inhale.',
    'Avoid pushing your calves down or trying to flatten the back forcefully. Keep the chair from moving.',
    'Return feet to the floor with the knees comfortably bent.',
    {...onChair,kind:'release',angle:57,rarity:3,seconds:40,breathe:'Slow your exhale a little. Let the legs feel heavy and soften the lower ribs.',aliases:['Legs on chair back release','90 90 supported breathing']}),
  e('low-cobra','Low cobra stretch','abs',['chest','lower back'],
    [smallArch(89,.007,[.07,.04,-1],[0,-.67,1]),smallArch(72,.034,[.21,-.37,-1],[-.11,-.72,1])],
    'Lie face down with palms beside your lower ribs, elbows pointing back and legs resting comfortably long.',
    'Reach the crown of your head forward and lift your upper chest just a little. Use the hands lightly while keeping the elbows bent and pelvis heavy.',
    'Do not straighten the arms or tip your head back. Lower immediately for low-back pain or pinching.',
    'Keep the chest close to the floor and imagine lengthening forward.',
    {...bellyOpts,level:2,angle:66,seconds:15,rarity:1,aliases:['Baby cobra','Cobra pose','Bhujangasana']}),
  e('sphinx','Sphinx stretch','abs',['chest','hip flexors'],
    [smallArch(72,.016,[0,-.83,.5],[0,.01,1]),smallArch(65,.025,[.08,-1,.06],[0,.02,1])],
    'Lie on your front and bring the forearms forward, elbows a little ahead of the shoulders. Keep both hips comfortably supported.',
    'Draw the elbows a little closer to the ribs. Let your forearms take a light share of your weight as the breastbone rises and the lower belly relaxes.',
    'Stay low and keep the neck in line. Do not push into back compression or any pain down a leg.',
    'Slide the elbows farther forward and keep the chest closer to the floor.',
    {...bellyOpts,angle:61,level:2,seconds:20,rarity:2,aliases:['Sphinx pose','Prone on elbows']}),
]
