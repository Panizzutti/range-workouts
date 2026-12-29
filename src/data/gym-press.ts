import type { Pose } from './types'
import {
  DBbench, DB, air, arms, band, bench, bentSupine, cable, chairLegs, cs, ex, floor,
  front, hands, highPlank, machine, one, pair, push, reach, seated,
  sn, solve, standing, stride, torso
} from './gym-rig'

function wallPush(a:number,width=.255):Pose{
  const pressure=reach([width-.2,1.411-(.09+1.44*cs(a)),.816-1.44*sn(a)],[.8,-1,0])
  return {
    ...torso(a),thigh:pair([.06,-cs(a),-sn(a)]),shin:pair([.06,-cs(a),-sn(a)]),foot:pair(front),
    offset:[0,0,.89*sn(a)],...pressure,hand:pair([.05,1,0])
  }
}
const wall=[11,17,22].map(a=>wallPush(a))
const benchPush = [.57,.465,.332].map(y=>highPlank(y,.257,.107,.63,{platform:.455}))
const kneePush = [.576,.47,.339].map(y=>highPlank(y,.262,.111,.62,{knees:true}))
const standard = [.582,.451,.316].map(y=>highPlank(y,.248,.14,.65))
const narrow = [.569,.467,.347].map(y=>highPlank(y,.165,.161,.24))
const offset = [.546,.437,.327].map(y=>highPlank(y,.243,.134,.55,{stagger:-.072}))
const feetUp = [.578,.472,.335].map(y=>highPlank(y,.253,.14,.63,{feetRise:.147}))
const scissors = [.544,.447,.331].map((y,i)=>highPlank(y,.361,.132,.69,{lateralShift:.073*i,feetWidth:.17,leftSpread:.42}))
const pushPlus = [.579,.628].map((h):Pose=>({
  ...highPlank(h,.236,.13,.61),...arms([.06,-1,-.228],[.067,-1,-.205],[.082,-.095,1]),scapula:[0,.604-h,.12*(h-.604)]
}))
const wallScap=[9.4,11.9].map((a):Pose=>({
  ...wallPush(a,.203),...arms([0,-.08,1],[0,-.13,1],[.1,1,.07]),scapula:[0,.005,.268-1.44*sn(a)]
}))
const benchCross=[0,.5,1].map((t):Pose=>{
  const p=highPlank(.569,.236,.099,.6,{platform:.485,feetWidth:.15})
  const [a,e]=solve([-.017-.31*t,-.535+.416*t,-.13+.049*t],[.1,0,-1],.315,.27)
  return {...p,arm:[a,p.arm![1]],elbow:[e,p.elbow![1]],hand:[[-.12-.78*t,-.05,1-.94*t],p.hand![1]]}
})
const pressBase=(incline=0):Pose=>({...chairLegs,...torso(incline-90)})
const pressArm=(t:number,wide:number,pressWidth:number,tuck:number,bottom=.233):Pose=>{
  const distance=wide+(pressWidth-wide)*t
  return {...reach([distance-.2,bottom+(.572-bottom)*t,tuck*(1-t)+.014*t],[.93,-.33,.79]), hand:pair([0,1,.04])}
}
function benchPath(incline:number,wide:number,top:number,tuck:number,low=.233):Pose[]{
  return [1,.5,0].map(t=>({...pressBase(incline),...pressArm(t,wide,top,tuck,low)}))
}
const benchBar=benchPath(0,.35,.35,.153)
const benchDB=benchPath(0,.417,.18,.143)
const benchIncline=benchPath(27,.34,.34,.161,.263)
const benchDBincline=benchPath(29,.404,.182,.175,.273)
const closeBench=benchPath(0,.218,.218,.201,.231)
const neutralPress=[1,.5,0].map((t):Pose=>({
  ...pressBase(0),...reach([.103-.128*t,.239+.337*t,.239-.204*t],[.39,-.45,1])
}))
const alternPress=[1,.5,0].map((t):Pose=>{
  const p=pressArm(t,.395,.18,.152),r=pressArm(1,.395,.18,.152)
  return {...pressBase(0),arm:[p.arm![0],r.arm![1]],elbow:[p.elbow![0],r.elbow![1]]}
})
const dumbbellFloor=[1,.5,0].map(t=>({
  ...bentSupine,...arms([.79*(1-t)-.015*t,.048+.93*t,.64*(1-t)+.03*t],[-.043,1,-.105+.14*t],[0,1,0])
}))
const unilateralFloor=[1,.5,0].map((t):Pose=>({
  ...bentSupine,arm:[[.74*(1-t)-.014*t,.013+.963*t,.69*(1-t)+.072*t],[-.81,-.08,.7]],
  elbow:[[-.06,1,-.013],[-.73,-.12,.7]],hand:[[0,1,0],[-.96,-.04,.2]]
}))
const squeeze=[1,.5,0].map(t=>({
  ...pressBase(),...reach([-.122,.21+.348*t,.175*(1-t)+.042],[.53,-.42,1]),hand:pair([0,1,.08])
}))
const flatFly=(incline=0):Pose[]=>[1,.5,0].map(t=>({
  ...pressBase(incline),
  ...arms([cs(13+92*t),sn(13+92*t),.335-.316*t],[cs(34+59*t),sn(34+59*t),-.116+.167*t])
}))
const chestArms=(t:number,sep=.16,h=.024):Pose=>
  reach([sep*(1-t)-.018*t,-.069+t*(h+.069),.182+.39*t],[.87,-1,0])
const chestPress=[0,.5,1].map(t=>({...chairLegs,...torso(-5),...chestArms(t)}))
const inclineMachine=[0,.5,1].map(t=>({...chairLegs,...torso(-22),...reach([.153-.184*t,.03+.215*t,.167+.36*t],[.84,-1,.17])}))
const splitStance=stride(.787,.279,-.366,27,.053)
const cablePress=[0,.5,1].map(t=>({...splitStance,...torso(7),...chestArms(t,.177,-.028)}))
const onePress=[0,.5,1].map((t):Pose=>{
  const p=chestArms(t,.137,.025)
  return {
    ...stride(.803,.281,-.36,26,.046),...torso(4,4*t),
    arm:[p.arm![0],[-.48,-1,.07]],elbow:[p.elbow![0],[.5,-1,.24]]
  }
})
const bandPress=[0,.5,1].map(t=>({
  ...standing(.2,8),...chestArms(t,.119,-.037),...torso(2)
}))
const pecDeck=[0,.5,1].map(t=>({
  ...chairLegs,...torso(-7),
  ...arms([cs(13+83*t),-.23,sn(13+83*t)],[cs(37+68*t),-.036,sn(37+68*t)])
}))
function crossover(y:number):Pose[]{
  return [0,.5,1].map(t=>({
    ...splitStance,...torso(8),
    ...arms([cs(12+84*t),-.14+y*(1-2*t),sn(12+84*t)],[cs(39+66*t),-.093+y*(.93-2*t),sn(39+66*t)])
  }))
}

export const gymPress=[
  ex('Wall push-up',push,['shoulders','abs'],['wall'],[1,1,2,10],wall,
    'Face a wall with your hands a little wider than your shoulders at chest height. Walk your feet back to a comfortable incline.',
    'Keep a line from ankles to shoulders. Bend the elbows back at a diagonal to bring your chest toward the wall, then push away.',
    air.push,'Keep heels grounded. Move the whole body rather than leading with the chin.','Stand closer to the wall.',{support:'hands',angle:58,aliases:['Wall press up']}),
  ex('Incline push-up',push,['shoulders','abs'],['bench'],[1,1,3,8],benchPush,
    'Secure a sturdy, non-slip bench so it cannot tip or slide. Grip its edge at shoulder width and step back until your body makes a straight incline.',
    'Bend your elbows toward the back corners of the bench. Lower the chest close to the edge, then press evenly through both hands.',
    air.push,'Check the bench cannot slide. Stop before your hips sag or shoulders pinch.','Use a higher fixed surface or wall.',{position:'plank',support:'hands',angle:57,aliases:['Hands elevated push-up','Push Up (Incline)']}),
  ex('Knee push-up',push,['shoulders','abs'],[],[1,1,2,8],kneePush,
    'Kneel on a padded surface and walk the hands forward until knees, hips and shoulders align. Set hands just beyond shoulder width.',
    'Bring chest and hips down together, elbows travelling diagonally back. Push through the palms to the start.',
    air.push,'Keep your knees cushioned and avoid folding at the hips to make the rep easier.','Use a wall push-up to take pressure off the knees.',{...hands,aliases:['Kneeling push-up','Modified push up']}),
  ex('Push-up',push,['shoulders','abs'],[],[2,1,3,8],standard,
    'Set your hands slightly outside shoulder width, fingers open. Step back onto the toes and brace from shoulders through heels.',
    'Lower your chest and hips together while elbows travel diagonally back. Stop just above the floor and press to straight arms.',
    air.push,'Keep the head in line with the spine. End the set before the lower back sags.','Place hands on a solid bench for an incline push-up.',{...hands,aliases:['Push ups','Press-up','Push Up (Bodyweight)']}),
  ex('Close-grip push-up',['triceps','chest'],['shoulders','abs'],[],[2,2,2,7],narrow,
    'Begin in a high plank with hands just inside shoulder width. Keep fingers spread and wrists comfortable.',
    'Bend the elbows alongside the ribs, lowering the sternum toward your hands. Press up as a single unit.',
    air.push,'Keep the hands far enough apart for wrist comfort. Do not squeeze elbows forcefully into the torso.','Use a solid incline with the same hand spacing.',{...hands,aliases:['Narrow push-up','Triceps push-up']}),
  ex('Staggered push-up',['chest','triceps'],['obliques','shoulders'],[],[2,4,2,5],offset,
    'Take a push-up position. Place the left hand a little nearer your waist and the right a little farther forward.',
    'Lower your chest midway between the palms. Press evenly and keep the shoulders square. Reverse the hand positions for the second side.',
    air.push,'Only offset the hands by a small amount. Stop if your ribs turn or one wrist feels crowded.','Use the same stagger with your knees down.',{...hands,...one,angle:37}),
  ex('Low decline push-up',['chest','shoulders'],['triceps','abs'],['step'],[2,3,2,7],feetUp,
    'Place both hands on the floor, then walk the toes onto a low non-slip step. Brace and look at the floor.',
    'Bend the elbows to bring the upper chest toward the ground. Keep your body in one line and press through the whole palm.',
    air.push,'Use a low rise. Do not drop the head or let the lower back dip.','Keep both feet on the floor.',{...hands,angle:62,support:'toes',aliases:['Feet elevated push-up']}),
  ex('Lateral shift push-up',['chest','triceps'],['shoulders','obliques'],[],[3,4,2,4],scissors,
    'Set your palms a little wider than usual in a high plank. Widen your feet for stability and press both hands into the floor.',
    'As you lower, shift your chest a small distance toward the left hand. Keep both elbows soft. Press through both hands to recenter.',
    air.push,'Keep both shoulders level. Do not try to transfer all your weight to one arm.','Practice small side shifts in a straight-arm plank.',{...hands,...one,angle:24,aliases:['Assisted archer push-up']}),
  ex('Scapular push-up',['upper back','shoulders'],['chest','abs'],[],[1,3,2,10],pushPlus,
    'Find a comfortable high plank with hands under the shoulders. Keep the elbows straight without locking them.',
    'Allow the chest to settle slightly as shoulder blades move closer. Press the floor away to spread the blades across your ribs.',
    'Breathe in as your chest settles. Exhale to push the floor away.','Move just a few centimetres. Keep the neck long and the hips steady.','Do the movement at a wall.',{...hands,angle:67,aliases:['Scap push-up','Push-up plus']}),
  ex('Wall shoulder blade press',['upper back','shoulders'],['chest'],['wall'],[1,3,2,12],wallScap.reverse(),
    'Stand with palms on a wall directly forward of the shoulders. Keep a little pressure through the heels of your hands.',
    'Let your shoulders come together slightly without bending your arms. Then push the wall away and let the shoulder blades spread.',
    'Exhale gently on the press away. Inhale on the release.','Keep the elbows quiet and shoulders away from the ears.','Stand closer and move through a smaller range.',{angle:72,support:'hands',aliases:['Wall scapular push-up']}),
  ex('Incline plank shoulder tap',['abs','obliques'],['shoulders','triceps'],['bench'],[1,3,2,8],benchCross,
    'Place your palms on a fixed bench, walk your feet back and space them a little wider than your hips.',
    'Shift onto your right palm. Tap your right shoulder with your left hand and place it back on the bench. Steady yourself on both palms before the next tap.',
    'Exhale on each tap. Inhale when both hands are supported.','Keep your belt line level. Avoid rolling onto one edge of your feet.','Use a taller surface and lift the palm just clear of it.',{...one,position:'plank',angle:26,support:'hands'}),
  ex('Bench press',['chest'],['triceps','shoulders'],['barbell','rack','bench'],[2,1,3,6],benchBar,
    'Use a spotter. Test the rack’s safety arms with an empty bar so they can catch it clear of your neck. Plant both feet and grip just outside shoulder width, thumbs wrapped.',
    'Unrack above the shoulders. Lower toward the middle of your chest with forearms close to vertical. Press up and slightly back over the shoulders.',
    air.brace,'Start light. Keep your hips down and never bounce the bar. After the last press, guide it back to both uprights with your spotter and settle it into both hooks before letting go.','Practice with a light training bar, the same safety setup and a spotter, or use a seated chest press machine.',{...bench,angle:35,aliases:['Bench press (Barbell)','Barbell bench press','Flat bench press']}),
  ex('Incline barbell bench press',['chest','shoulders'],['triceps'],['barbell','rack','bench'],[2,1,3,7],benchIncline,
    'Lock the bench at a low incline in a rack with safeties set for that angle. Plant both feet, wrap your thumbs around the bar and have a spotter help you start over the shoulders.',
    'Lower the bar toward the upper chest, clear of your throat. Keep the forearms upright and press back to the start.',
    air.brace,'Keep your upper back supported and hips down. Stop before your shoulders strain. Ask your spotter to guide the bar back into both hooks, then check it rests securely.','Choose an incline press machine with a light setting.',{...bench,angle:49,aliases:['Incline bench press (Barbell)','Incline bench press']}),
  ex('Close-grip bench press',['triceps','chest'],['shoulders'],['barbell','rack','bench'],[2,2,3,8],closeBench,
    'Set safeties and use a spotter. Lie on the flat bench with feet planted and take a wrapped, shoulder-width grip.',
    'Guide the bar toward your lower chest with elbows near your sides. Press it up and back until the arms are comfortably straight.',
    air.push,'Keep wrists above elbows. A very narrow grip can strain the wrists. Finish with arms extended and have your spotter guide the bar toward the uprights and down into both hooks.','Try a neutral-grip press on the bench with two light dumbbells.',{...bench,angle:42,aliases:['Close grip bench press (Barbell)','CGBP']}),
  ex('Dumbbell bench press',['chest'],['triceps','shoulders'],DBbench,[1,1,3,8],benchDB,
    'Sit on a flat bench with light dumbbells resting on your thighs. Guide them close to your shoulders as you lie back. Plant both feet, settle your shoulder blades against the pad and press to the start.',
    'Lower the weights on either side of the chest until the upper arms approach bench height. Press them up along matching arcs.',
    air.push,'Keep wrists over elbows and leave space between the weights. Lower them beside your chest before sitting up. Ask a spotter to take them if the transition feels awkward.','Choose lighter dumbbells and stop the descent well before your elbows reach the bench.',{...bench,angle:31,aliases:['Bench press (Dumbbell)','DB bench press']}),
  ex('Incline dumbbell press',['chest','shoulders'],['triceps'],DBbench,[1,1,3,9],benchDBincline,
    'Set a bench around 30 degrees. Support the head and back and hold light dumbbells over the shoulders.',
    'Lower toward the sides of the upper chest. Press up as the hands travel slightly toward each other, finishing over the shoulders.',
    air.push,'Use a comfortable elbow angle. Stop lowering before your shoulders roll forward.','Lower the bench angle and lighten the weights.',{...bench,angle:46,aliases:['Incline bench press (Dumbbell)','Incline dumbbell bench press']}),
  ex('Neutral-grip dumbbell press',['triceps','chest'],['shoulders'],DBbench,[1,2,3,9],neutralPress,
    'Lie on a flat bench with an easy weight in each hand and palms facing each other. Keep both feet planted.',
    'Bend the elbows close to your sides so the weights descend beside the ribs. Press straight up with your palms still facing in.',
    air.push,'Keep wrists straight and stop before either elbow dips uncomfortably below the bench.','Use the same palms-in grip with lighter weights and a shorter descent.',{...bench,angle:37,aliases:['Hammer grip bench press']}),
  ex('Offset dumbbell press',['chest','triceps'],['obliques','shoulders'],DBbench,[2,4,2,7],alternPress,
    'Start on a flat bench with two light dumbbells above the shoulders. Keep both feet grounded and hips square.',
    'Keep the right weight steady above that shoulder as you lower the left weight beside your chest. Press it back up and steady both weights before the next rep.',
    air.push,'Keep hips level and weights clear of your face. If the holding arm starts drifting, end the set by lowering both weights to chest level together.','Use two arms together with a lighter load.',{...bench,...one,angle:20,aliases:['Alternating dumbbell bench press']}),
  ex('Dumbbell floor press',push,['shoulders'],DB,[1,1,3,9],dumbbellFloor,
    'Lie on your back with knees bent and feet flat. Hold two light dumbbells above the chest, palms angled inward.',
    'Lower until the backs of your upper arms touch down gently. Pause briefly, then press the weights over the shoulders.',
    air.push,'Do not bounce the elbows against the floor or drop the weights to the sides.','Use lighter dumbbells or press without weights.',{...floor,angle:29,aliases:['Floor press (Dumbbell)','DB floor press']}),
  ex('Single-arm floor press',['chest','triceps'],['obliques','shoulders'],DB,[2,3,2,8],unilateralFloor,
    'Lie on your back with both feet flat. Hold one light dumbbell over the left shoulder and place your right arm out on the floor.',
    'Lower the left upper arm to a soft touch. Brace the torso and press the dumbbell back over the shoulder.',
    air.push,'Keep the opposite shoulder heavy. Keep the weight over the arm rather than the face.','Use two smaller dumbbells and press both arms together.',{...one,...floor,angle:38}),
  ex('Dumbbell squeeze press',['chest','triceps'],['shoulders'],DBbench,[2,3,2,10],squeeze,
    'Lie on a flat bench with two light flat-sided dumbbells held together above the sternum. Keep palms facing in.',
    'Maintain gentle inward pressure as you bend the elbows close to your sides. Stop just over the chest, then press upward.',
    air.push,'Use weights that meet securely. Avoid an aggressive squeeze or shifting the bells toward your face.','Use the neutral-grip press with a small gap between the weights.',{...bench,angle:22,aliases:['Hex press','Crush press']}),
  ex('Chest press machine',['chest'],['shoulders','triceps'],machine,[1,1,3,10],chestPress,
    'Adjust the seat so that the handles line up with mid-chest. Keep the upper back against the pad and both feet supported.',
    'Push the handles away until your arms are comfortably straight. Control them back until your elbows are level with the torso.',
    air.push,'Avoid pulling the shoulders forward, locking the elbows or hitting the weight stack.','Set a lighter weight and shorten the return.',{...seated,angle:48,aliases:['Chest press (Machine)','Machine bench press']}),
  ex('Incline chest press machine',['chest','shoulders'],['triceps'],machine,[1,2,3,9],inclineMachine,
    'Adjust the incline press so the grips sit just below the collarbones and the pad supports your head and back.',
    'Press up and forward along the machine path. Return until you feel a gentle chest tension without letting your shoulders tip forward.',
    air.push,'Keep hips on the seat, shoulders down and wrists aligned with the handles.','Use the lightest setting on a flat chest press machine.',{...seated,angle:58,aliases:['Incline chest press (Machine)']}),
  ex('Standing cable chest press',['chest','triceps'],['abs','shoulders'],cable,[2,2,3,10],cablePress,
    'Set both pulleys at chest level. Face away, take a staggered stance and hold the handles beside your chest under light tension.',
    'Press both hands forward and slightly inward. Keep the trunk still as you control the handles back toward the ribs.',
    air.push,'Use a weight that lets you stay upright. Stop before the arms pull behind the body.','Use a light resistance band or seated press machine.',{angle:48,aliases:['Cable chest press']}),
  ex('Single-arm cable chest press',['chest','triceps'],['obliques','shoulders'],cable,[2,3,2,9],onePress,
    'Set a single cable at chest height behind the left shoulder. Step the left foot ahead for balance and bring the handle beside your ribs.',
    'Brace against rotation and press the left hand straight ahead. Let the elbow fold under control until the handle returns to your chest.',
    air.push,'Keep your chest and hips facing forward. Do not use a twisting lunge to move the weight.','Practice the same press with a lighter band.',{...one,angle:57}),
  ex('Band chest press',['chest','triceps'],['shoulders','abs'],band,[1,2,2,12],bandPress,
    'Wrap a long intact band around your upper back, below the armpits. Hold the ends under control at chest height.',
    'Press both hands forward until your arms are long. Slowly fold the elbows back beside the torso while retaining band tension.',
    air.push,'Keep the band below the neck and away from your face. Check it for cuts or damage first.','Use a lighter band or start with wall push-ups.',{angle:44,aliases:['Resistance band press']}),
  ex('Dumbbell fly',['chest'],['shoulders','biceps'],DBbench,[2,2,2,10],flatFly(),
    'Lie flat on a bench with very light dumbbells above the chest. Let the palms face each other and keep a soft bend at the elbows.',
    'Open the arms in a wide arc to a comfortable chest stretch. Keep the same elbow angle as you draw the weights together again.',
    'Inhale to open the arms. Exhale while you bring the weights together.','Stop before the upper arms fall below the level of the torso. Avoid turning the rep into a press.','Use an adjustable pec deck with a short range.',{...bench,angle:18,aliases:['Chest fly (Dumbbell)','Dumbbell flyes']}),
  ex('Incline dumbbell fly',['chest'],['shoulders','biceps'],DBbench,[2,3,2,9],flatFly(24),
    'Choose a low incline and very light weights. Lie against the pad and hold the weights above your upper chest, palms facing one another and elbows softly bent.',
    'Keep a slight elbow bend as you open the arms a little below shoulder height. Close the arc with a gentle hugging action.',
    'Breathe in as you open. Exhale as you close.','Keep elbows slightly forward of the shoulders. Do not force the bottom stretch.','Switch to a light incline dumbbell press.',{...bench,angle:25,aliases:['Incline chest fly (Dumbbell)']}),
  ex('Pec deck fly',['chest'],['shoulders'],machine,[1,1,3,10],pecDeck,
    'Set the handles close to chest height and limit the start angle so the hands stay slightly forward of the shoulders. Sit tall.',
    'Sweep both arms in front of you as if hugging a large ball. Keep your upper back on the pad and return slowly.',
    'Exhale to close the handles. Inhale as they separate.','Avoid shrugging or letting the arms pull behind the shoulders.','Narrow the start angle and reduce the resistance.',{...seated,angle:27,aliases:['Pec deck','Chest fly (Machine)','Butterfly machine']}),
  ex('High-to-low cable fly',['chest'],['shoulders','abs'],cable,[2,2,2,10],crossover(.36),
    'Face away from two pulleys set slightly above shoulder level. Stagger your feet and hold the grips wide with elbows gently bent.',
    'Sweep the hands down and inward until they nearly meet in front of your lower chest. Return through the same arc.',
    'Exhale as the handles meet. Breathe in as you open the arms.','Keep the arms slightly in front of the torso. Do not pull the weights down with a body swing.','Set the pulleys lower and reduce the load.',{angle:23,aliases:['Cable crossover','High cable fly']}),
  ex('Low-to-high cable fly',['chest','shoulders'],['abs'],cable,[2,3,2,10],crossover(-.49),
    'Set both pulleys low. Stand just forward of the posts with a staggered stance and hands down beside your thighs.',
    'Sweep the hands forward and up toward the upper chest with a soft elbow angle. Open slowly while controlling the stack.',
    'Exhale as you sweep up and in. Inhale as the arms open.','Keep your ribs stacked and stop below chin height. Avoid swinging up from the hips.','Start with a shorter low-to-mid-chest arc.',{angle:19,aliases:['Low cable fly']})
]
