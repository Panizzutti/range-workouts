import {
  exercise as e, arms, restR, reach, up, front, down, chair, chairOpts,
  back, supineOpts, one, flow, wallOpts, quadOpts, quad, pair, body,
  plant, plantedReach, groundedHands, aim, forward, doorOpts, yaw, sit, seatedOpts, type Limb, hipR, bothFlow
} from './upper-poses'
import type { V, Pose } from './types'

const flexBase = (hand:V,wrist:V) => arms([[-.32,-.17,1],[-.42,-.05,1],hand],reach(wrist,[-1,-1,.3],[.73,.42,.81],-1))
const extendBase = (hand:V,wrist:V) => arms([[-.34,-.53,1],[-.32,-.45,1],hand],reach(wrist,[-1,-.5,.4],[.65,.41,.81],-1))
const wristHigh = (hand:V) => arms([[.08,-1,.1],front,hand])
const wristSingle = (hand:V) => arms([[.1,-.9,.45],[0,.09,1],hand],restR)
const prayer = (y:number,h:V=up,x=.027,z=.196) => arms(reach([x,y,z],[1,-.15,.18],h))
const sideHands = (x:number) => arms([front,front,[x,0,1]],[front,front,[x,0,1]])
const wr = ['forearms','hands'] as const
const wrist = () => [...wr]
const seatedHand = (hand:V) => {
 const p=chair({},18)
 const left=plantedReach(p,[.153,.64,.474],[.1,-1,-1],hand)
 return {...p,...arms(left,plantedReach(p,[-.14,.633,.248],[-.59,-1,-.38],front,-1))}
}
const wristWall = (a:number) => {
 const p={...plant(a*.004,0,.065),...body({},a)}
 return {...p,...arms(plantedReach(p,[.2,1.501,.578],[.62,-1,.05],up))}
}
const wallElbow=(h:number,z:number,forearm:V,hand:V)=>({
 ...plant(z,0,.14),...body({},h),...arms([[.015,.58,1],forearm,hand],restR)
})
const prayerHinge=(h:number,z:number,y:number,d:number)=>({
 ...plant(z),...body({},h),...arms([[0,y,1],[-.16+d*.36,1,d],[0,.68,-.8]])
})
const kneelPalm = (angle:number,tilt:number,side=0):Pose => groundedHands(quad({
  spine:[side,.108,1],thigh:pair([0,-1,tilt])
}),.21,.545,yaw(angle)(front))
const seatedSupport = (h:number) => {
 const p=sit({},h)
 return {...p,...arms(aim(p,[.278,-.016,-.16],[.73,-1,-.53],[.64,-.51,-.89]))}
}
const forearmMassage=(z:number) => {
 const p=chair({},14)
 const supported=plantedReach(p,[.147,.652,.398],[.01,-1,-.77],front)
 const rolling=plantedReach(p,[.086,.878-.41*(z-.25),z],[.15,-1,.61],[.84,-.41,-.48],-1)
 return {...p,...arms(supported,rolling)}
}

export const wristExercises = [
  e('wrist-flexors','Palm-up forearm stretch','forearms','hands',
    [flexBase([0,-.3,1],[-.086,-.117,.545]),flexBase([0,-1,.35],[-.081,-.195,.503])],
    'Reach your left arm forward, elbow soft and palm up. Rest your right hand across the left palm near the base of the fingers.',
    'Let your left hand tip down at the wrist with the right hand following. Stop at a light pull on the palm side of your forearm.',
    'Never pull on the fingers. Release the supporting hand first and stop for tingling or numbness.',
    'Keep the elbow bent and move the wrist using its own muscles.',
    {...one,angle:57,rarity:1,seconds:20,aliases:['Wrist flexor stretch','Forearm flexor stretch']}),
  e('wrist-extensors','Palm-down forearm stretch','forearms','hands',
    [extendBase([0,-.45,1],[-.057,-.326,.454]),extendBase([-.1,-1,.02],[-.068,-.378,.419])],
    'Reach your left arm forward on a low diagonal, palm down. Lay your right palm lightly over the back of your left hand.',
    'Let your left wrist curl under its own weight until you feel a gentle stretch on top of the forearm. Keep the elbow soft.',
    'Leave your fingers loose. Do not push down with your right hand or twist the elbow to increase the stretch.',
    'Move your elbow closer to the ribs and leave off the second hand.',
    {...one,rarity:1,seconds:20,angle:65,aliases:['Wrist extensor stretch','Forearm extensor stretch']}),
  e('wrist-prayer','Prayer stretch',wrist(),'biceps',
    [prayer(-.09),prayer(-.255)],
    'Bring your palms together in front of your sternum. Point the fingertips up and leave the shoulders down.',
    'Lower your joined hands until you feel mild tension on the insides of your wrists. Stop before the heels of the hands separate.',
    'Use a light touch between the palms. Do not lean your weight on them.',
    'Keep the hands higher or let the palms part slightly.',
    {rarity:1,angle:18,seconds:20,aliases:['Namaste wrist stretch'],breathe:'Exhale as the hands sink a little. Breathe freely and keep the fingers relaxed.'}),
  e('wrist-reverse-prayer','Back-of-hand stretch',wrist(),'shoulders',
    [prayer(-.28,[0,-1,.28],.036,.27),prayer(-.147,down,.036,.27)],
    'Touch the backs of your hands lightly in front of your lower chest, fingers pointing down. Allow the elbows out to the sides.',
    'Raise the hands a little, keeping the wrist bones level. Feel the backs of the forearms lengthen.',
    'Do not force the knuckles together. Stop for pinching at the front of the wrist.',
    'Leave space between the hands and curl one wrist at a time.',
    {angle:29,seconds:18,rarity:3,aliases:['Reverse prayer wrists']}),
  e('wrist-pumps','Wrist pumps',wrist(),'biceps',
    [wristHigh(front),wristHigh([0,1,.43]),wristHigh(front),wristHigh([0,-1,.43])],
    'Stand with your elbows at your sides and forearms parallel to the floor. Turn both palms down.',
    'Lift both hands at the wrists, pass through straight and let them dip. Keep the elbows still throughout each cycle.',
    'Use a slow tempo and keep your fingers soft rather than making tight fists.',
    'Rest your forearms on your thighs and move through a smaller arc.',
    {...flow,angle:68,rarity:1,aliases:['Wrist flexion and extension']}),
  e('wrist-wipers','Wrist windshield wipers','forearms','hands',
    [forward,sideHands(.37),forward,sideHands(-.37)],
    'Reach both arms forward at shoulder height, palms down. Let the thumbs float free.',
    'Point the hands a little to one side and then the other as if small wipers were sliding across a window. Keep the forearms facing ahead.',
    'Move sideways through a comfortable arc. Avoid rotating the arms to make the stroke bigger.',
    'Bend your elbows and support them against your ribs.',
    {...flow,angle:27,rarity:3,seconds:25,aliases:['Wrist radial deviation','Wrist ulnar deviation']}),
  e('wrist-circles','Wrist circles',wrist(),'biceps',
    [wristSingle([0,.65,1]),wristSingle([.4,.15,1]),wristSingle([0,-.6,1]),wristSingle([-.28,.12,1]),wristSingle([0,.65,1])],
    'Stand with one elbow bent and the forearm just above horizontal. Make a very loose fist.',
    'Trace a small, unhurried circle with your knuckles. Make a few laps in each direction without moving the elbow.',
    'Skip any catch or painful click. Circular motion should feel smooth.',
    'Draw half circles with a supported forearm.',
    {...flow,...one,angle:55,seconds:20,rarity:1,aliases:['Wrist rotations','Wrist circumduction']}),
  e('wrist-floss','Opposing wrist waves',wrist(),'shoulders',
    [forward,arms([front,front,[0,1,.4]],[front,front,[0,-1,.4]]),forward,arms([front,front,[0,-1,.4]],[front,front,[0,1,.4]])],
    'Hold both arms forward with soft elbows and palms down. Let the fingers reach long.',
    'Tip one hand up while you fold the other down. Return through neutral and exchange positions smoothly.',
    'Keep the hands separate. Do not force the elbows straight or continue if your hands tingle.',
    'Do the same alternating motion with elbows tucked in by your sides.',
    {...bothFlow,angle:63,seconds:25,rarity:4,aliases:['Alternating wrist flexion and extension']}),
  e('prayer-fan','Prayer fan','hands','forearms',
    [prayer(-.20),prayer(-.17,[-.6,1,0],.083),prayer(-.18,[-.88,1,0],.115)],
    'Join your palms and fingertips at chest height with the shoulders relaxed.',
    'Keep the finger pads lightly touching as you peel the palms apart. Bring them together again with very little pressure.',
    'Avoid locking your finger joints backward. Stop if the thumb bases hurt.',
    'Move just the heels of your hands a few millimeters apart.',
    {...flow,angle:12,seconds:20,rarity:4,aliases:['Fingertip steeple']}),
  e('seated-wrist-lift','Supported wrist extension','forearms','hands',
    [seatedHand([0,-.54,1]),seatedHand([0,.55,1])],
    'Sit and lean forward slightly. Support one forearm palm down on the thigh, with the wrist just beyond the knee.',
    'Let your hand hang loosely, then lift the knuckles toward you. Ease down slowly while the forearm stays supported.',
    'Keep the hand empty and the fingers loose. Stop if you feel a pinch on top of the wrist.',
    'Move between a gentle droop and a straight wrist only.',
    {...one,...flow,...chairOpts,angle:73,rarity:2,seconds:20,aliases:['Seated wrist extension','Wrist lifts']}),
  e('wall-palm','Wall palm stretch','forearms',['hands','chest'],
    [wristWall(0),wristWall(4)],
    'Face a wall at arm’s length. Put your palms near shoulder height with fingers up and elbows slightly bent.',
    'Keep the hands flat and let your elbows soften as you approach the wall by a few centimeters. Pause with a light stretch at the wrists.',
    'Move your body as one unit. Never drive through the heel of a painful hand.',
    'Stand closer, bend the elbows further and use a light fingertip contact.',
    {...wallOpts,angle:75,seconds:20,rarity:2,aliases:['Wall wrist flexor stretch']}),
  e('wall-wrist-side','Side-on wall wrist stretch','forearms',['biceps','hands'],
    [arms([[1,-.58,.04],[1,-.11,.22],[.074,1,.04]],restR),{...arms([[1,-.32,.08],[1,-.24,.08],[.16,1,.04]],restR),offset:[-.026,0,.028]}],
    'Stand sideways to a wall with one palm on it below shoulder level, fingers up.',
    'Take a tiny step away so the elbow unbends a little. Settle into a mild stretch in the forearm without lifting the shoulder.',
    'Keep the arm slightly in front of the body. Back off immediately for tingling or numbness.',
    'Lower the palm toward waist height and keep the elbow bent.',
    {...one,...wallOpts,angle:17,seconds:18,rarity:3,aliases:['Lateral wall forearm stretch']}),
  e('quadruped-wrists','Tabletop wrist rocks',wrist(),'shoulders',
    [kneelPalm(0,.22),kneelPalm(0,-.08)],
    'Set your hands shoulder-width apart on the floor, fingers forward. Keep both knees down and most of your weight back.',
    'Rock your shoulders gently toward your hands. Ease away before the palms begin to lift. Let the hips follow the motion.',
    'Never bounce over the wrists. Stop if the heel of the hand hurts.',
    'Shift more weight onto your knees or try a standing wall palm stretch.',
    {...flow,...quadOpts,angle:76,seconds:25,rarity:2,aliases:['Wrist rock backs']}),
  e('outward-wrist-rock','Turned-out wrist weight shift',wrist(),'shoulders',
    [kneelPalm(60,0),kneelPalm(60,0,.16)],
    'Start on all fours, knees bearing most of your weight. Set hands slightly wide with fingers angled comfortably outward.',
    'Shift your ribs a little toward the left palm, then back to center. Keep most of your weight on your knees and the fingers comfortably spread.',
    'Turn the entire arm together when setting up. Stop for sharp pressure in the wrist.',
    'Face the fingers farther forward and shift only a few centimeters.',
    {...one,...flow,...quadOpts,angle:26,seconds:20,level:2,rarity:4,aliases:['Quadruped wrist side shifts']}),
  e('forearm-ball','Seated forearm ball release','forearms','hands',
    [forearmMassage(.27),forearmMassage(.356)],
    'Sit with one forearm resting on your thigh, palm down. Hold a soft ball over the muscle on the back of that forearm.',
    'Move the ball in short, easy passes across the fleshy middle of the forearm. Pause on a comfortable spot for one breath.',
    'Stay off the wrist, elbow and bony edge. Never press through tingling or numbness.',
    'Use the broad palm of your free hand for lighter pressure.',
    {...one,...chairOpts,kind:'release',gear:['chair','ball'],support:'forearm',angle:40,rarity:4,seconds:30,aliases:['Forearm extensor ball massage']}),
  e('palm-roll','Palm ball massage','hands','forearms',
    [chair(arms(reach([.025,-.28,.29],[1,-.5,.27],[.18,.24,1]),reach([-.025,-.22,.30],[-1,-.25,.25],[.26,.06,1],-1))),
     chair(arms(reach([.015,-.28,.29],[1,-.5,.27],[.18,.24,1]),reach([.005,-.19,.25],[-1,-.23,.25],[.46,-.08,1],-1)))],
    'Sit tall with one hand open, palm up, over your lap. Place a small soft ball in the palm and cover it loosely with the other hand.',
    'Roll the ball over the fleshy portions of the palm with small passes. Let the fingers soften as the ball moves.',
    'Avoid deep pressure at the base of the wrist, finger joints or sore spots.',
    'Put the ball away and trace the same path with two fingertips.',
    {...one,...chairOpts,kind:'release',gear:['chair','ball'],support:'palm',angle:46,rarity:4,seconds:25,aliases:['Hand massage with a ball']}),
]

const tricepStart: Limb = [[.2,1,.43],[-.18,.54,-1],[0,-.4,-1]]
const tricepEnd: Limb = [[-.04,1,.1],[-.33,-.77,-.7],[.02,-1,.04]]
const elbowGuide = reach([.076,.335,.127],[-1,1,.16],[1,-.25,-.61],-1)
const lowGrip: Limb = [[-.15,-1,-.34],[.51,.2,-.88],[.46,.65,.1]]
const backReach = (d:number) => arms([[.05,-1,-d],[-.03,-1,-d],[-.055,-1,-d]])
const pull = (wrist:V,h:V) => arms(reach(wrist,[1,-.63,.18],h))
const tucked = arms([[.11,-1,0],[-.12,.8,.58],[0,.94,.18]])
const lowFolds = arms([[.13,-1,0],[-.09,-.43,1],[0,-.39,1]])

export const armExercises = [
  e('overhead-triceps','Overhead triceps stretch','triceps',['shoulders','lats'],
    [arms(tricepStart,elbowGuide),arms(tricepEnd,elbowGuide)],
    'Raise your left arm a little in front of your ear. Bend the elbow, letting the hand move toward your upper back. Rest your right hand near the elbow.',
    'Point the bent elbow comfortably upward and let the forearm settle behind you. Feel the stretch along the back of your arm.',
    'Keep your ribs down and head upright. Avoid tugging on the elbow. Release your right hand before lowering your left arm.',
    'Drop the guiding hand and let the upper arm stay slightly forward.',
    {...one,angle:36,rarity:1,aliases:['Tricep stretch','Standing triceps stretch'],breathe:'Breathe into the ribs under the lifted arm. Let the elbow float on each exhale.'}),
  e('triceps-active','Active elbow fold overhead','triceps',['biceps','shoulders'],
    [arms([[.12,.93,.35]],hipR),arms([[.12,.93,.35],[-.18,.36,-1]],hipR),arms([[.12,.93,.35],[-.25,-.46,-1],[0,-1,-.19]],hipR)],
    'Rest one hand near your waist and bring the other arm up slightly ahead of your ear.',
    'Keeping the upper arm still, bend the elbow to reach behind the shoulder. Slowly unfold the arm toward the ceiling.',
    'Keep your head neutral and stop before the shoulder pinches. Do not snap the elbow straight.',
    'Angle the arm farther forward and shorten the elbow bend.',
    {...one,...flow,angle:70,rarity:3,aliases:['Dynamic overhead triceps stretch']}),
  e('towel-triceps','Towel-assisted triceps stretch','triceps',['shoulders','lats'],
    [arms([[.03,.96,.28],[-.4,-.49,-1],[0,-.69,-1]],lowGrip),arms(tricepEnd,lowGrip)],
    'Drape a long towel over your left shoulder. Hold it above with the bent left arm. Take the lower end behind your waist only if your right hand reaches easily.',
    'Let your left elbow bend under its own power until the back of your arm lengthens. Keep a little slack in the towel.',
    'Do not pull with the lower arm. Release your right hand before lowering your left elbow. Stop if either shoulder feels trapped.',
    'Use a longer towel or skip the lower grip.',
    {...one,gear:['towel'],angle:143,rarity:3,seconds:20,aliases:['Towel elbow flexion']}),
  e('wall-triceps','Wall elbow stretch','triceps','lats',
    [wallElbow(13,0,[0,1,-.04],[0,1,-.2]),wallElbow(29,-.143,[-.26,.83,-.63],[-.16,.41,-1])],
    'Face a wall. Place the back of a bent elbow against it just above shoulder height, fingertips pointing up.',
    'Hinge back slightly at the hips as your hand drifts toward the same shoulder. Keep the elbow comfortably supported.',
    'Keep pressure light and spread above the elbow tip. Avoid arching the low back.',
    'Take a smaller step back and keep your torso upright.',
    {...one,...wallOpts,support:'elbow',angle:78,rarity:3,aliases:['Wall triceps stretch']}),
  e('chair-prayer','Chair prayer stretch',['triceps','lats'],'upper back',
    [prayerHinge(55,0,-.958,-.05),prayerHinge(62,-.09,-.595,-.22),prayerHinge(70,-.155,-.189,-.54)],
    'Secure a heavy, non-rolling chair against a wall. Stand behind it and rest your forearms lightly on the broad, smooth top of the backrest.',
    'Soften your knees and send your hips back. Let the hands fold toward your shoulders as your chest lowers between the upper arms.',
    'Skip narrow edges and chairs that can slide or tip. Keep the ribs quiet and stand back up before lifting the arms off.',
    'Use a taller support and make a short hip hinge.',
    {gear:['chair','wall'],support:'chair-back',level:2,rarity:4,angle:70,aliases:['Supported prayer lat stretch']}),
  e('floor-triceps','Supine elbow fold','triceps','shoulders',
    [back(arms([front],restR)),back(arms([[.02,.32,1],[-.21,1,-.25],[0,.82,-.51]],restR))],
    'Lie on your back with knees bent. Reach one arm toward the ceiling, keeping the other arm beside you.',
    'Angle the raised arm just past vertical toward the head. Bend that elbow so your hand passes beside the ear, then unfold it slowly.',
    'Keep your hand clear of your face. Stop before the shoulder lifts or the ribs arch.',
    'Keep the upper arm vertical and bend the elbow less.',
    {...one,...flow,...supineOpts,rarity:4,angle:72,aliases:['Lying triceps mobility']}),
  e('triceps-side','Triceps and side seam stretch',['triceps','lats'],'obliques',
    [arms(tricepEnd,hipR),body(arms(tricepEnd,hipR),0,17)],
    'Raise one bent elbow, fingertips near the back of the shoulder. Set the other hand on your hip.',
    'Grow tall, then tip the ribs away from the high elbow. Reach that elbow toward the ceiling to open the long side of your upper arm.',
    'Leave the pelvis level. Move out of the side bend before lowering your arm.',
    'Stay upright and keep the elbow in front of the ear.',
    {...one,rarity:3,angle:10,aliases:['Overhead elbow bend with side stretch']}),
  e('biceps-reach','Low backward arm reach','biceps',['chest','forearms'],
    [backReach(.075),backReach(.41)],
    'Stand tall with both palms facing forward, arms hanging loose at the sides.',
    'Reach your fingertips down and then a little behind your hips. Broaden the fronts of the shoulders until the fronts of the arms lengthen.',
    'Keep the elbows soft. Avoid tipping your torso forward to move the arms farther back.',
    'Keep the hands beside the thighs and simply turn the palms forward.',
    {angle:69,rarity:2,aliases:['Standing biceps stretch']}),
  e('wall-biceps','Wall biceps stretch','biceps',['chest','forearms'],
    [arms([[1,-.31,.06],[1,-.28,.11],[1,-.2,.26]],restR),
     {...body({},0,0,-18),...arms([[1,-.26,-.03],[1,-.18,.03],[1,-.18,.085]],restR)}],
    'Stand with the working side next to a wall. Reach the arm out below shoulder height and let the thumb side of the hand rest lightly on the surface.',
    'Keep a little softness in the elbow. Turn the sternum a few degrees away from the hand, stopping at a gentle pull in the upper arm.',
    'Avoid locking the elbow, twisting the wrist or pushing into tingling.',
    'Lower the arm and take the turn out of your chest.',
    {...one,...wallOpts,angle:37,rarity:2,aliases:['Standing wall bicep stretch']}),
  e('door-low-arm','Low doorframe arm opener',['biceps','chest'],'shoulders',
    [arms([[.6,-1,-.19],[.48,-1,-.18]],hipR),{...arms([[.49,-1,-.52],[.46,-1,-.44]],hipR),offset:[.052,0,.15]}],
    'Stand just inside a clear doorway with your side near the frame. Let the working hand touch the trim near hip level.',
    'Move your feet a short step ahead of your hand and keep the shoulder centered. Pause with the upper arm extending slightly behind the body.',
    'Do not grip tightly or lean your weight back into a straight elbow.',
    'Stand even with the frame and move just your chest forward.',
    {...one,...doorOpts,angle:19,rarity:3,aliases:['Doorway biceps stretch']}),
  e('seated-behind','Seated biceps opening',['biceps','chest'],'shoulders',
    [seatedSupport(-12),seatedSupport(-4)],
    'Sit on the floor with legs comfortably crossed, palms resting just behind the hips and fingers angled outward.',
    'Bring your chest a little taller while keeping the palms light. If needed, walk the hands back a few centimeters.',
    'Avoid leaning your weight into the hands or letting the shoulders roll forward.',
    'Rest your hands beside your hips and keep the elbows bent.',
    {...seatedOpts,contacts:[...seatedOpts.contacts!,'knees'],angle:70,level:2,rarity:2,aliases:['Seated bicep stretch','Floor shoulder extension']}),
  e('elbow-waves','Elbow flexion sweep',['biceps','triceps'],'forearms',
    [lowFolds,tucked],
    'Stand with both upper arms resting near the ribs, palms forward.',
    'Fold your elbows until your fingertips approach your shoulders, then lengthen the arms forward and down. Move slowly through the middle.',
    'Keep the wrists quiet and stop before either end of the elbow range feels forced.',
    'Rest the elbows on a table and move one forearm at a time.',
    {...flow,angle:53,rarity:2,seconds:25,aliases:['Elbow flexion and extension']}),
  e('palms-out','Interlaced palm press',['forearms','hands'],'upper back',
    [pull([.042,-.16,.3],[-.6,1,.3]),pull([.053,-.08,.555],[-.62,1,.13])],
    'Interlace your fingers loosely at chest height. Turn your palms away from you to a comfortable angle.',
    'Reach the heels of the hands forward, keeping your elbows soft and the base of your neck relaxed.',
    'Avoid forcing the fingers backward. Stop if the wrists or knuckles pinch.',
    'Leave the fingers apart and reach both palms forward independently.',
    {angle:49,rarity:1,seconds:20,aliases:['Hands clasped forward stretch']}),
  e('biceps-open-fold','Wide arm fold and fan',['biceps','chest'],'shoulders',
    [arms([[1,-.49,.18],[-.52,.81,.56]]),arms([[1,-.4,.22],[1,-.23,.36]]),arms([[1,-.44,-.06],[1,-.22,.02]])],
    'Start with elbows wide and lower than the shoulders, fingers pointing loosely toward each ear.',
    'Unfold the arms out to a wide low V, palms facing forward. Pause briefly, then let the elbows bend again.',
    'Do not snap the elbows back or draw the hands behind the body.',
    'Move the arms out at waist height and leave a larger bend in the elbows.',
    {...bothFlow,angle:17,rarity:3,aliases:['Wide elbow flexion and extension']}),
  e('biceps-self-release','Upper arm palm release','biceps','forearms',
    [chair(arms([[.07,-1,.45],[-.45,.2,1],front],reach([.09,-.09,.17],[-1,-1,.43],[1,.2,-.32],-1))),
     chair(arms([[.07,-1,.45],[-.45,.2,1],front],reach([.09,-.21,.19],[-1,-1,.43],[1,.06,-.4],-1)))],
    'Sit with your left elbow bent near your ribs and forearm hovering palm up. Rest the broad part of your right hand lightly on the left biceps.',
    'Glide lightly along the middle of the biceps. Return to the start, then repeat without squeezing.',
    'Avoid the inside edge of the arm, armpit and elbow crease. Stop for bruising, tingling or pain.',
    'Rest a warm palm still on the muscle and breathe easily.',
    {...one,...chairOpts,kind:'release',angle:20,rarity:4,seconds:25,aliases:['Biceps self-massage']}),
]
