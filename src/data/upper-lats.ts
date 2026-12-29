import {
  exercise as e, arms, restR, reach, front, chair, chairOpts, one, flow, wallOpts, body, pair,
  stride, hipR, back, supineOpts, doorOpts, seated, kneel, kneelOpts, type Limb, quadOpts,
  sideOpts, onSide, seatedOpts, sit, heels, aim, plant, plantedReach, up, groundedHands
} from './upper-poses'
import type { Pose, V, Contact } from './types'

const armSky:Limb = [[.1,1,.21],[-.14,.91,.11]]
const arc = (b:number,t=0,h=0,arm:Limb=armSky) => {
 const p=body(arms(arm,hipR),h,b,t)
 const other=aim(p,[-.213,.093,.076],[-1,-.38,-.24],[.021,-.93,.085],-1)
 return {...stride,...p,...arms([p.arm![0],p.elbow![0],p.hand![0]],other)}
}
const joinHigh = (a:number) => arms(reach([.046,.49,a],[1,.09,.13],[-.35,.93,-.02]))
const wristCatch=arms([[-.055,1,.11],[-.37,.94,.06],[-.31,1,.03]],reach([-.01,.514,.091],[-1,.3,.04],[.87,.49,-.13],-1))
const stagger:Pose={thigh:pair([.05,-1,-.19],[-.09,-1,.29]),shin:pair([.03,-1,-.23],[-.04,-1,.13])}
const standingHinge = (h:number,b:number,z:number,wall:boolean,single=false) => {
 const p={...plant(z),...body({},h,b)}
 const hand=wall?up:front
 const target:V=wall?[.2,1.43,.862]:[single?.07:.202,1.01,.784]
 const left=plantedReach(p,target,[.56,-1,.12],hand)
 const resting:Limb=wall?aim(p,[-.215,.065,.09],[-1,-.61,-.3],[.08,-1,.19],-1):
   aim(p,[-.229,-.127,.211],[-.89,-1,.18],[.16,-1,.26],-1)
 return {...p,...(single?arms(left,resting):arms(left))}
}
const frontCorner = (x:number) => {
 const p={...plant(0,0,.1),...body({},13,0,-12)}
 return {...p,...arms(plantedReach(p,[x,1.81,.559],[.8,-1,.25],up),hipR)}
}
const sittingBow=(h:number,y:number)=>{
 const p={...seated,...body({},h)}
 return {...p,...arms(plantedReach(p,[.217,y,.685],[.47,-1,.13],up))}
}
// Knees stay on the mat and the elbows on the same spot on the bench.
// Solve the small horizontal hip shift from the two fixed supports.
const kneelBow = (h:number,fold:boolean) => {
 const a=h*Math.PI/180
 let z=0,y=0,d=0
 for(let i=0;i<5;i++){
  const hip=.09+Math.sqrt(.45**2-z*z)
  y=.51-hip-.55*Math.cos(a)
  d=Math.sqrt(.315**2-y*y)
  z=.676-.55*Math.sin(a)-d
 }
 return {...kneel({},h),offset:[0,0,z] as V,thigh:pair([0,-Math.sqrt(.45**2-z*z),-z]),
   ...arms(fold?[[0,y,d],[-.21,1,-.043+z*2.7],[-.18,.88,-.54]]:[[0,y,d],[.02,-.026,1],front])}
}
const lowBow = (h:number,q:number,z:number,wide=false) => groundedHands({
 ...kneel({},h),thigh:pair([wide?.369:.06,-1,q])
},.226,z)
const childContacts:Contact[]=['feet','knees','shins','hands','forearms','elbows','head']
const foldedBody = (h:number,b=0):Pose => ({
 ...heels,...body({},h,b),offset:[0,0,-.389],...arms([[-b*.017,-.29,1],[-b*.022,-.19,1],[ -b*.02,-.05,1]],
    [[-b*.017,-.29,1],[-b*.022,-.19,1],[-b*.02,-.05,1]]),
 thigh:pair([.41,-.43,1]),curve:-.026
})
const bar = (a:number) => ({...body({},a),...arms([[.18,1,.29],[.19,1,.25],[.18,.92,.35]])})
const seatBend=(a:number) => chair(arms(armSky,[[-.05,-1,.05],[0,-1,.04],front]),0,a)
const diagonalSeat=(a:number) => {
 const p=chair({},25,0,-a)
 return {...p,...arms(aim(p,[-.074,.12,.34],[1,.36,.19],[-.84,-.17,.12]),[[-.05,-1,.07],[-.24,-1,.21],[0,-1,.22]])}
}
const stretchSlide=(a:number) => {
 const p=sit({},0,a)
 const l=body(arms(armSky,restR),0,a)
 return {...p,...arms([l.arm![0],l.elbow![0],l.hand![0]],aim(p,[-.316-.008*a,-.051,.017],[-.63,.1,-1],[-.88,-.41,.2],-1))}
}
const longLine=(b:number) => ({...onSide(arms([[.14,1,.21],[-.03,1,.17]], [front])),
  spine:[-1,.15,b],thigh:pair([1,-.207,-.05],[.84,-.015,.63]),shin:pair([1,-.202,-.025],[.89,.01,-.56])} as Pose)
const lateralRelease=(a:number) => ({
  ...body({},0,-a),...arms([[.09,.93,.58],[-.26,.9,.42]],hipR)
})

export const latExercises=[
  e('sky-stretch','Clasped overhead stretch',['lats','shoulders'],'upper back',
    [joinHigh(.253),joinHigh(.116)],
    'Stand with your feet grounded. Loosely join your hands above and in front of your forehead, allowing the elbows out.',
    'Float the hands upward and let the upper arms approach your ears. Grow longer through both sides of the waist without lifting your heels.',
    'Avoid straightening the elbows hard or pushing the hands behind your head.',
    'Keep the hands separate and reach forward on a high diagonal.',
    {angle:26,rarity:1,aliases:['Full body reach','Overhead stretch'],breathe:'Inhale into both sides of your rib cage. Exhale softly without shortening your waist.'}),
  e('side-bend','Standing side bend','obliques',['lats','lower back'],
    [arc(0),arc(21)],
    'Stand with feet just wider than hips. Place one hand near the hip and raise the arm on the side you want to stretch.',
    'Reach up first, then arc gently toward the hand on your hip. Keep both heels heavy and your chest facing the front.',
    'Do not fold forward, force the waist sideways or pull on the lifted arm.',
    'Keep the lifted hand on your shoulder and use a much smaller lean.',
    {...one,angle:12,rarity:1,aliases:['Side stretch','Lateral trunk stretch','Standing lateral flexion'],breathe:'Breathe into the ribs under your raised arm. Come upright gently before lowering it.'}),
  e('wrist-catch','Wrist-catch lat stretch','lats',['obliques','shoulders'],
    [wristCatch,body(wristCatch,0,14)],
    'Reach both arms up, slightly ahead of your ears. Make a loose ring with your right hand around your left wrist and soften the left elbow.',
    'Reach up through your left arm under its own power, then lean gently to the right. Let the right hand simply follow.',
    'Never tug on the wrist. Return upright and let go before lowering your arms. Stop for tingling or pinching overhead.',
    'Keep the arms separate and lift only one arm at a time.',
    {...one,angle:21,rarity:2,aliases:['Standing lat stretch']}),
  e('diagonal-lat','Overhead diagonal lat reach','lats',['upper back','obliques'],
    [arc(0),arc(12,-18),arc(14,-23,13,[[-.19,.94,.4],[-.17,.86,.49]])],
    'Raise one arm in front of the ear with the other hand resting at the waist. Stand with feet a little wider than hips.',
    'Reach the high hand across on a forward diagonal as you tip and rotate the ribs slightly away from that side. Feel a line from the armpit toward your back pocket.',
    'Keep both feet down. Avoid collapsing your chest or forcing the shoulder to your ear.',
    'Reach at eye level and omit the turn.',
    {...one,angle:31,rarity:4,aliases:['Standing cross-body overhead reach']}),
  e('split-sky','Staggered overhead reach',['lats','obliques'],'hip flexors',
    [{...stagger,...arms([[.24,.68,.8]],hipR)},{...stagger,...body(arms(armSky,hipR),0,11)}],
    'Step one foot slightly back, keeping both feet flat. Bring the arm on that side forward and up.',
    'Reach away from the back heel through your fingertips. Move a little across the crown of the head, keeping the pelvis level.',
    'Stay in a short, steady stance. Do not lean back or force the rear heel downward.',
    'Place feet side by side and keep the high hand at forehead level.',
    {...one,angle:35,rarity:3,aliases:['Split stance lat stretch']}),
  e('wall-lat','Wall lat stretch','lats',['shoulders','upper back'],
    [standingHinge(33,0,0,true),standingHinge(50,0,-.074,true),standingHinge(67,0,-.128,true)],
    'Face a wall with your hands near shoulder height. Step back enough to hinge at the hips and soften your knees.',
    'Let your hips travel back as you lower your chest between the arms. Keep your elbows soft and stop where your sides lengthen.',
    'Avoid sinking into your shoulders, bowing the low back or leaning hard on your wrists.',
    'Move closer to the wall and hinge just a little.',
    {...wallOpts,angle:59,rarity:1,aliases:['Wall prayer stretch','Wall shoulder flexion stretch']}),
  e('wall-lat-single','Single-arm wall lat bias','lats',['shoulders','obliques'],
    [standingHinge(35,0,0,true,true),standingHinge(57,12,-.108,true,true)],
    'Place one hand against a wall at about shoulder height. Rest the other hand on the waist and take a short step back.',
    'Hinge back gently, then allow your ribs to drift slightly away from the supported arm. Reach long under the armpit.',
    'Keep your hips level and your palm light. Stop if your shoulder feels unstable.',
    'Keep both hands on the wall and hinge straight back.',
    {...one,...wallOpts,angle:63,rarity:3,aliases:['One-arm wall lat stretch']}),
  e('wall-diagonal','Cross-wall reach','lats',['upper back','shoulders'],
    [frontCorner(.083),frontCorner(-.093)],
    'Face a wall with one hand a little above your eyes. Rest the other hand near your waist.',
    'Glide the high hand diagonally toward the opposite side while keeping your hips facing forward. Pause briefly, then glide back.',
    'Use a light touch on a smooth surface and stay below any uncomfortable overhead angle.',
    'Lower the hand to chest height and slide horizontally.',
    {...one,...flow,...wallOpts,angle:27,rarity:4,aliases:['Diagonal wall slide']}),
  e('door-lat','High doorframe lat stretch','lats',['shoulders','obliques'],
    [{...plant(0,0,.2),...arms([[.53,1,.43],[.38,1,.31]],hipR)},
     {...plant(-.143,0,.1),...body({},11,12),...arms([[.69,.96,.53],[.76,.94,.44]],hipR)}],
    'Stand inside a doorway. Rest one hand high on the fixed frame, keeping the elbow easy and both feet secure.',
    'Move your ribs a little away from the frame as your hips drift back. Hold your own weight and feel the side below the raised arm lengthen.',
    'Do not hang from the frame or pull on the door. Avoid lifting the hand through a pinch.',
    'Place the hand just above your shoulder and stay upright.',
    {...one,...doorOpts,angle:26,rarity:3,aliases:['Doorway lat stretch']}),
  e('chair-lat','Chair-back lat hinge','lats',['upper back','shoulders'],
    [standingHinge(40,0,0,false),standingHinge(55,0,-.14,false),standingHinge(69,0,-.29,false)],
    'Set a stable, non-rolling chair on a nonslip surface. Place both hands lightly on the backrest and walk your feet back a little.',
    'Send your hips back with knees soft, letting your chest lower between your arms. Keep a long line from tailbone to fingertips.',
    'Avoid hanging your body weight on the chair. Make sure it cannot move or tip.',
    'Keep your knees comfortably bent and your chest higher.',
    {gear:['chair'],support:'chair-back',angle:58,rarity:2,aliases:['Standing chair lat stretch','Chair prayer hinge']}),
  e('chair-lat-diagonal','Chair-back diagonal reach',['lats','upper back'],'obliques',
    [standingHinge(40,0,0,false,true),standingHinge(59,12,-.215,false,true)],
    'Use a non-rolling chair secured against sliding or tipping. Stand behind it with your left hand on the middle of the backrest and right arm relaxed.',
    'Send your hips back and drift your ribs slightly to the right as the left arm lengthens. Keep only a light touch on the backrest.',
    'Keep your weight even over both feet. Come upright before taking your hand off the chair.',
    'Face the chair squarely, place both hands on it and shorten the hinge.',
    {...one,gear:['chair'],support:'chair-back',angle:32,rarity:4,aliases:['Single arm chair lat stretch']}),
  e('chair-wall-lat','Seated wall hinge','lats',['shoulders','upper back'],
    [sittingBow(13,.998),sittingBow(17,1.11),sittingBow(24,1.251),sittingBow(31,1.363),sittingBow(37,1.416)],
    'Sit on a solid chair facing a wall, close enough to rest both hands on it near shoulder height. Plant both feet.',
    'Hinge slightly forward as the arms lengthen. Let the hands slide up just enough for a mild stretch under both arms.',
    'Keep your sitting bones down and elbows soft. Avoid pushing the chair back with your hands.',
    'Choose a taller seat or keep your hands below shoulder height.',
    {...chairOpts,gear:['chair','wall'],angle:65,rarity:4,aliases:['Seated wall lat stretch']}),
  e('seated-lat','Seated side reach',['lats','obliques'],'lower back',
    [seatBend(0),seatBend(19)],
    'Sit tall with feet down and one hand beside your hip at the edge of a firm seat. Bring the other hand above your shoulder.',
    'Reach your high hand over the crown of your head, keeping the opposite seat contact light and both sitting bones heavy.',
    'Do not anchor yourself by pulling on the seat or tilt the chair.',
    'Rest both hands on the thighs and make a short side bend.',
    {...one,...chairOpts,angle:18,rarity:2,aliases:['Chair side bend']}),
  e('seated-diagonal-lat','Seated knee anchor stretch',['lats','upper back'],'obliques',
    [diagonalSeat(1),diagonalSeat(24)],
    'Sit steadily, hinge a little forward and rest one hand near the outside of the opposite knee.',
    'Allow the working shoulder blade to glide forward as the chest turns toward that knee. Let the low ribs move away from the hand.',
    'Avoid pulling on the knee or forcing your spine into a deep twist.',
    'Use the inside of the opposite thigh as a closer hand target.',
    {...one,...chairOpts,angle:25,rarity:4,seconds:20,aliases:['Chair cross-body back stretch']}),
  e('bench-prayer','Bench prayer stretch','lats',['triceps','upper back'],
    [kneelBow(63,true),kneelBow(70,true),kneelBow(82,true)],
    'Kneel on padding facing a fixed bench. Rest your elbows on top, shoulder-width apart, forearms pointing upward.',
    'Sit your hips back a little, folding the forearms toward your shoulders. Pause where the sides of your chest lengthen.',
    'Avoid pressing on the tips of your elbows or dropping the ribs into a low-back arch.',
    'Rest your palms on the bench instead or use a standing wall lat stretch.',
    {...kneelOpts,gear:['bench'],support:'elbow',angle:67,level:2,rarity:3,aliases:['Bench lat stretch','Prayer bench stretch']}),
  e('bench-lat','Kneeling bench rock-back','lats',['shoulders','upper back'],
    [kneelBow(61,false),kneelBow(70,false),kneelBow(77,false)],
    'Kneel on a padded surface at a stable bench. Rest both forearms across the top, palms facing inward.',
    'Rock the hips back and let the chest move gently toward the space between the arms. Return until your upper arms are comfortably below the ears.',
    'Stay clear of the bench edge and keep the lower ribs tucked. Do not collapse into the joints.',
    'Choose a higher support or make the rock smaller.',
    {...kneelOpts,...flow,gear:['bench'],support:'forearm',angle:61,level:2,rarity:4,aliases:['Forearms on bench lat stretch']}),
  e('puppy','Extended puppy stretch',['lats','shoulders'],'upper back',
    [lowBow(92,.12,.797),lowBow(108,.21,.892),lowBow(118,.32,.88)],
    'From hands and knees on a soft surface, walk the hands forward, keeping your knees anchored and hips high.',
    'Send the chest toward the floor only as far as the shoulders allow. Keep your neck long and head comfortably lifted in line with the spine.',
    'Avoid hanging at the shoulders or dropping the belly. Walk the hands back before rising.',
    'Set your forearms on a firm bench and reduce the reach.',
    {...quadOpts,contacts:['feet','shins','knees','hands','forearms'],level:2,angle:67,rarity:2,aliases:['Puppy pose','Anahatasana','Uttana Shishosana']}),
  e('child','Extended child’s pose',['lats','lower back'],['shoulders','upper back'],
    [lowBow(101,.48,.72,true),foldedBody(99)],
    'Start on hands and knees with knees comfortably apart. Keep the tops of your feet relaxed on a soft surface.',
    'Reach forward and let the hips drift toward the heels. Rest your forehead lightly on the ground or on a folded towel, keeping the nose clear.',
    'Never force a deep knee bend. Keep moving room for the belly and come out if a knee or shoulder hurts.',
    'Stay higher with the hips well away from the heels and the hands nearer your shoulders.',
    {...kneelOpts,contacts:childContacts,angle:59,rarity:1,seconds:35,aliases:["Child's pose",'Child pose','Balasana'],breathe:'Take slow breaths into the sides and back of the ribs. Let your shoulders relax as you breathe out.'}),
  e('child-side','Child’s pose side walk',['lats','obliques'],'lower back',
    [foldedBody(98),foldedBody(98,13)],
    'From hands and knees on a soft surface, ease your hips back toward your heels. Keep the arms forward and leave space above your heels.',
    'Walk both hands a few small steps to the right, letting the chest follow. Pause at a gentle stretch down the left side. Walk back to center before switching.',
    'Keep your nose clear and avoid twisting your neck. Lift the forehead slightly to move across, then rest it lightly. Stop if your knees hurt.',
    'Start higher on all fours and move the hands only a little to the side.',
    {...one,...kneelOpts,contacts:childContacts,angle:35,rarity:2,aliases:['Side child pose','Lateral child’s pose']}),
  e('mat-side','Cross-legged side bend',['obliques','lats'],'upper back',
    [stretchSlide(2),stretchSlide(22)],
    'Sit cross-legged with one hand resting lightly on the floor beside your hip. Reach the other arm upward.',
    'Slide the supporting hand a little farther away while reaching the top fingertips over your ear. Keep the opposite sitting bone down.',
    'Support your weight with the seat. Avoid pushing through a sore wrist or turning your chest toward the ground.',
    'Sit on a chair and rest the lower hand on your thigh.',
    {...one,...seatedOpts,contacts:[...seatedOpts.contacts!,'knees'],angle:9,rarity:2,aliases:['Seated mermaid stretch']}),
  e('floor-lat','Supine one-arm lat stretch','lats','shoulders',
    [back(arms([front], [[-.21,-1,.05]])),back(arms([[.07,.99,.14]],[[ -.21,-1,.05]]))],
    'Lie on your back with knees bent. Let one arm rest by your side and point the working hand toward the ceiling.',
    'Slowly take the raised hand past your forehead toward the floor above your head. Pause as soon as the side of your rib cage starts to lengthen.',
    'Keep your ribs from lifting. Do not force your hand to the floor or rotate the shoulder through a pinch.',
    'Bend your elbow and stop the movement above your eyes.',
    {...one,...supineOpts,angle:72,rarity:2,aliases:['Lying lat reach']}),
  e('side-length','Side-lying lengthener',['lats','obliques'],'shoulders',
    [longLine(.18),longLine(0)],
    'Lie on your side with the head supported on a folded towel. Bend the lower leg slightly and extend the top leg. Reach the top arm beyond your ear.',
    'Gently lengthen in opposite directions through the upper fingertips and the top heel. Let the upper side ribs expand.',
    'Keep the shoulders stacked and avoid twisting backward or forcing the arm overhead.',
    'Keep the high elbow bent with the hand in front of your forehead.',
    {...one,...sideOpts,gear:['towel'],support:'head',angle:27,rarity:4,aliases:['Side-lying lat stretch']}),
  e('kneeling-side','Tall-kneeling side arc','obliques',['lats','lower back'],
    [kneel(arms(armSky,hipR)),kneel(arms(armSky,hipR),0,16)],
    'Kneel tall with padding under your knees. Place one hand on the waist and bring the other arm above the shoulder.',
    'Lift through the fingertips and let the ribs drift over to the opposite side. Keep the hips centered over your knees.',
    'Stay upright through the breastbone. Do not move into knee discomfort or tilt to the point of losing balance.',
    'Sit on a sturdy chair for the same arc.',
    {...one,...kneelOpts,angle:10,rarity:3,level:2,aliases:['Kneeling oblique stretch']}),
  e('overhead-dowel-arc','Dowel side arc',['lats','obliques'],'shoulders',
    [{...stride,...arms([[.34,1,.37]])},{...stride,...body(arms([[.34,1,.38]]),0,17)}],
    'Stand with feet apart and a wide, secure grip on a very light dowel. Raise it in front of you to a comfortable height just ahead of your ears.',
    'Tip the dowel and your upper ribs gently to the right as a unit. Feel your left side lengthen and return upright before lowering the dowel in front.',
    'Keep your hips level. Do not pull either end down or take the dowel behind your head. Stop for shoulder pinching.',
    'Leave out the stick and reach one hand up.',
    {...one,...flow,gear:['dowel'],angle:16,rarity:4,level:2,aliases:['Stick overhead side bend']}),
  e('bar-lat','Feet-supported bar stretch',['lats','shoulders'],'upper back',
    [bar(0),{...bar(9),thigh:pair([.06,-1,.24]),shin:pair([.04,-1,-.19]),arm:pair([.19,1,.16]),elbow:pair([.19,1,.14])}],
    'Stand beneath a fixed bar low enough to reach without jumping or rising on your toes. Take a light, shoulder-width grip with both feet flat.',
    'Let the knees soften while the arms lengthen overhead. Keep almost all your weight on your feet and the shoulders active.',
    'Do not hang your body weight, lock the elbows or use an unstable bar. Skip this if overhead support feels uncertain.',
    'Use a lower hand position on a wall and hinge slightly.',
    {gear:['pull-up bar'],angle:38,rarity:3,level:2,seconds:20,aliases:['Supported lat hang']}),
  e('wall-lat-release','Wall lat ball release','lats','shoulders',
    [lateralRelease(0),lateralRelease(4)],
    'Stand beside a wall. Place a soft ball between the wall and the broad muscle on the back of your side, well below the armpit. Raise the arm comfortably.',
    'Use a tiny side-to-side shift to vary the gentle contact on the muscle. Release between passes and keep your feet planted.',
    'Avoid the armpit, spine and any bony point on the ribs. Skip this if pressure is uncomfortable.',
    'Remove the ball and do a standing side bend.',
    {...one,kind:'release',gear:['wall','ball'],support:'back',angle:25,rarity:5,seconds:25,aliases:['Lat ball massage']}),
]
