import type { Pose, V } from './types'
import {
  BB, DB, DBbench, air, anchor, arc, arms, band, cable, chairLegs, down, ex, front,
  hang, left, legs, machine, one, pair, planted, pull, reach, reverse, seated, seatedAt, sn,
  cs, solve, standing, stride, toes, torso
} from './gym-rig'

function overheadPull(t:number,width:number,spread:number,depth:number,high=.545,low=.038):Pose {
  const grip=reach([width-.2,high-(high-low)*t,depth+.07*t],[spread,-1,.1],)
  return {...grip,hand:pair([0,1,.06])}
}
function pullUp(t:number,width:number,spread:number,depth:number,bend:number):Pose {
  return anchor({
    ...torso(-3-7*t), ...legs([.046,-1,.077],[.04,-1,-bend],toes(3,19)),
    ...overheadPull(t,width,spread,depth,.548,.022)
  },'wristL',[width,2.155,0])
}
const pullup=[0,.46,.83,1].map(t=>pullUp(t,.33,1.15,.126,.42))
const chinup=[0,.45,.82,1].map(t=>pullUp(t,.198,.13,.138,.31))
const neutral=[0,.5,1].map(t=>pullUp(t,.222,.45,.149,.22))
const scapPull=[.042,.002,-.031].map(y=>anchor({
  ...torso(-3),...legs([.035,-1,.085],[.06,-1,-.28],toes(4,17)),
  ...arms([.17,1,.17],[.15,1,.27],[.11,1,.024]),scapula:[0,y,0]
},'wristL',[.292,2.178,.076]))
const supportPull=[0,.5,1].map(t=>{
  const z=.218-.159*t
  return {
    ...planted(.157,.401+.455*t,z,8),...torso(-6),
    ...armsFromHighAnchor(t,z),offset:[0,0,-z] as V,lift:.219
  }
})
function armsFromHighAnchor(t:number,z:number):Pose{
  const grip=reach([.071,.45-.455*t,.137+z],[.74,-1,0])
  return {...grip,hand:pair([0,1,.09])}
}
function inverseRow(a:number, h:number, z:number, width:number,spread:number, bend=.02):Pose {
  const d=sn(a), c=cs(a), shoulderY=.09+1.44*d, shoulderZ=.89-1.44*c
  const p=reach([width-.2,h-shoulderY,z-shoulderZ],[spread,-.3,1])
  return {
    ...torso(a-90),...legs([.034,-d,c],[.054,-d,c],toes(3,-80+a)),
    ...p,hand:pair([.02,1,bend-.34]),
    offset:[0,0,.89-.89*c]
  }
}
const inverted=[12.5,20,27].map(a=>inverseRow(a,.94,-.437,.272,.62))
const rings=[24,32,40].map(a=>inverseRow(a,1.218,-.297,.214,.31,.06))
const highRings=[28,34,41].map(a=>inverseRow(a,1.282,-.365,.394,1.38,-.11))
const latPull=[0,.5,1].map(t=>({
  ...chairLegs,...torso(-8),
  ...overheadPull(t,.381,1.27,.116,.525,-.038)
}))
const closePull=[0,.5,1].map(t=>({
  ...chairLegs,...torso(-12),
  ...overheadPull(t,.175,.1,.144,.539,-.096)
}))
const kneelingPull=[0,.5,1].map((t):Pose=>{
  const p=overheadPull(t,.25,.40,.16,.53,-.087)
  return {
    thigh:[down,front],shin:[[0,.077,-1],[0,-1,.038]],foot:[[0,-.013,-1],front],
    ...torso(6), ...left(p.arm![0],p.elbow![0],[.107,-1,.49],[-.16,-.71,.74])
  }
})
const pullDown=[108,60,8].map(a=>({
  ...planted(.191,.816,.142,7),...torso(21),
  ...arms(arc(a,4),arc(a+10,-4))
}))
const pullover=[87,68,49,34,21].map(a=>{
  const u=-.158+.258*(a-21)/66
  const x=(.057-.2-.315*u/Math.sqrt(1+u*u))/.27
  const v=Math.sqrt(1-x*x)
  return {...chairLegs,...torso(-90),
    ...arms([u,sn(a),-cs(a)],[x,v*sn(a+14),-v*cs(a+14)],[0,sn(a+6),-cs(a+6)])}
})
function rowArm(t:number,opening:number,start=.106,finish=-.259):Pose{
  return reach([opening, -.571+.366*t, start+(finish-start)*t],[.25,.13,-1])
}
function barRow(t:number,underhand=false):Pose{
  const path=underhand?[.038,-.641+.349*t,.094-.094*t*t]:[.089,-.637+.327*t,.059-.146*t*t]
  const [a,e]=solve(path as V,[.25,.13,-1],.315,.27+.17*.48)
  return arms(a,e)
}
const bentRow=[0,.25,.5,.75,1].map(t=>({
  ...planted(.19,.708,.319,11), ...torso(53),...barRow(t)
}))
const reverseBarRow=[0,.25,.5,.75,1].map(t=>({
  ...planted(.166,.736,.283,9),...torso(41),...barRow(t,true)
}))
const bentDBrow=[0,.5,1].map(t=>({
  ...planted(.176,.715,.295,7),...torso(55),...rowArm(t,.102,.018,-.255)
}))
const supportedRow=[0,.5,1].map(t=>({
  ...seatedAt({...legs([.22,-1,-1.03],[.14,-1,-.39],toes(5,27)),...torso(57)},.665),
  ...rowArm(t,.113,.039,-.237)
}))
const tRow=[0,.25,.5,.75,1].map(t=>{
  const [a,e]=solve([-.101,-.631+.329*t,.034-.076*t*t],[.32,.08,-1],.315,.27+.17*.48)
  return {...planted(.265,.694,.325,15),...torso(49),...arms(a,e)}
})
const singleDBrow=[0,.5,1].map((t):Pose=>{
  const a=rowArm(t,.041,.046,-.25)
  return {
    ...torso(78), ...left(a.arm![0],a.elbow![0], [.07,-1,.15],[.06,-1,.12]),
    hand:[a.elbow![0],[0,-.19,1]],
    thigh:[[.27,-1,-.22],[0,-1,.006]],shin:[[.11,-1,-.38],[0,.06,-1]],foot:[front,[0,0,-1]]
  }
})
const splitCableRow=[0,.5,1].map((t):Pose=>{
  const p=reach([.02,-.16-.123*t,.545-.396*t],[.39,-1,-.23])
  return {
    ...stride(.758,.31,-.381,22),...torso(13-8*t,10-17*t),
    ...left(p.arm![0],p.elbow![0],[.47,-1,.105],[-.46,-1,.21])
  }
})
const seatedRowBase:Pose={
  ...torso(-4),...legs([.09,.18,1],[.08,-.43,1],toes(8,-57)),lift:.315
}
const horizontalArms=(t:number,x:number,drop:number,flare:number):Pose=>
  reach([x, -.092-drop*t, .564-.401*t],[flare,-1,-.15])
const seatedRow=[0,.5,1].map(t=>({...seatedRowBase,...horizontalArms(t,-.102,.155,.31),hand:pair([0,.05,1])}))
const wideRow=[0,.5,1].map(t=>({...seatedRowBase,...horizontalArms(t,.163,.052,1.37)}))
const singleSeated=[0,.5,1].map((t):Pose=>{
  const p=horizontalArms(t,.023,.163,.26)
  return {...seatedRowBase,...left(p.arm![0],p.elbow![0],[.17,-1,.48],[-.12,-.83,.56])}
})
const seatedMachine=[0,.5,1].map(t=>({...chairLegs,...torso(4),...horizontalArms(t,.074,.115,.45)}))
const bandRow=[0,.5,1].map(t=>({...standing(.191,10),...torso(0),...horizontalArms(t,.036,.151,.365)}))
const highBand=[0,.5,1].map(t=>({...standing(.179,7),...torso(-3),...horizontalArms(t,.13,-.02,1.27)}))
const facePull=[0,.5,1].map(t=>({
  ...stride(.813,.226,-.34,25),...torso(-3),
  ...reach([-.09+.191*t,.04+.097*t,.56-.357*t],[1,-.68,0])
}))
const oneDBrow=[0,.5,1].map((t):Pose=>{
  const p=rowArm(t,.086,.051,-.23)
  const [a,b]=solve([.065,-.48,-.197],[-.526,0,-1],.315,.27)
  return {...reverse(stride(.747,.382,-.245,20)),...torso(53),
    arm:[p.arm![0],a],elbow:[p.elbow![0],b],hand:[p.elbow![0],[.06,-.55,1]]}
})
const bandPull=[0,.5,1].map(t=>({
  ...standing(.185,7),...torso(-3),...reach([.063,.469-.514*t,.32-.136*t],[.86,-1,.12])
}))
const shrugDB=[-.005,.025,.065].map((y):Pose=>({
  ...standing(.165,7),...arms([.21,-1,.01],[.05,-1,.06]),scapula:[0,y,0]
}))
const shrugBench=[.021,-.013,-.052].map((y):Pose=>({
  ...seatedAt({...legs([.22,-1,-.96],[.12,-1,-.33],toes(4,26)),...torso(56)},.695),
  ...arms([.18,-1,0],[.05,-1,-.04]),scapula:[0,-y*.81,y*.52]
}))

export const gymPull=[
  ex('Pull-up',['lats','upper back'],['biceps','forearms','abs'],['pull-up bar'],[3,1,3,4],pullup,
    'Use a fixed bar within safe reach. Wrap your thumbs around an overhand grip just beyond shoulder width. Begin with shoulders gently engaged.',
    'Draw the elbows down toward the sides of your ribs. Bring the chest toward the bar as far as you can without swinging. Lower for two counts.',
    air.pull,'Avoid kicking, craning your chin or dropping into a passive hang. Finish before your grip tires and put both feet on a stable surface before releasing the bar.','Use a supported pull-up or lat pulldown machine.',{...hang,angle:34,aliases:['Pull up','Pullup','Pull ups (Bodyweight)']}),
  ex('Chin-up',['lats','biceps'],['forearms','upper back','abs'],['pull-up bar'],[3,1,3,4],chinup,
    'Use a fixed bar within easy reach. Grip it at shoulder width with palms facing you and thumbs wrapped. Keep your legs still and shoulders active.',
    'Bend your elbows and draw them toward your back pockets. Pull to a comfortable height before easing your arms long again.',
    air.pull,'Avoid swinging or forcing a wrist angle. Lower with control and get both feet securely under you before opening your hands.','Try a light underhand lat pulldown.',{...hang,angle:43,aliases:['Chin up','Chinup']}),
  ex('Neutral-grip pull-up',['lats','biceps'],['upper back','forearms'],['pull-up bar'],[3,2,3,5],neutral,
    'Use secure parallel handles you can reach without jumping. Face palms toward one another, wrap your thumbs around the grips and engage the shoulders.',
    'Pull the elbows down alongside your torso. Pause when your face approaches hand height and lower with steady control.',
    air.pull,'Keep the head neutral and ribs down. Lower smoothly without shrugging. Take your weight through your feet before releasing the grips.','Use a machine with assisted neutral handles.',{...hang,angle:46,aliases:['Hammer grip pull-up']}),
  ex('Foot-assisted pull-up',['lats','upper back'],['biceps','quads'],['pull-up bar','step'],[1,3,2,7],supportPull,
    'Stand on a secure, non-slip step below a fixed bar. Grip the bar with both hands. Bend the knees while keeping feet supported and shoulders engaged.',
    'Pull your elbows down as you press lightly through the feet. Use enough leg assistance to keep the ascent smooth. Ease back down together.',
    air.pull,'Do not jump into the pull. Keep the entire step stable and the bar within reach.','Push a little more through the feet or use a seated pulldown.',{...hang,angle:48,support:'foot',aliases:['Leg assisted pull-up']}),
  ex('Scapular pull-up',['traps','upper back'],['lats','forearms'],['pull-up bar'],[2,3,2,7],scapPull,
    'Choose a secure bar you can reach without jumping. Wrap your thumbs around it just outside shoulder width. Ease into a pain-free hang with elbows comfortably straight.',
    'Without bending the elbows, gently draw the shoulders away from the ears. Your body rises a few centimetres. Ease back under control.',
    'Exhale as you lift slightly. Breathe in as you release.','Keep a small range, minimal swing and a comfortable grip. Avoid a sudden drop into the shoulder joints.','Keep feet supported on a step for the same shoulder-blade motion.',{...hang,angle:19,aliases:['Scap pull up','Active hang']}),
  ex('Inverted row',pull,['biceps','forearms','abs'],['barbell','rack'],[2,2,3,8],inverted,
    'Use a firmly locked horizontal bar that cannot roll or lift off its supports. Grip just outside your shoulders and extend the legs with heels down.',
    'Maintain a straight line from heels to shoulders. Draw the lower chest toward the bar, then extend the arms under control.',
    air.pull,'Never hang from a bar resting loose in rack hooks. Test your support before leaning back. Keep your hips lifted and neck in line with your spine.','Raise the fixed bar to make your body more upright.',{position:'supine',angle:58,contacts:['feet','hands','hips','knees','shins'],aliases:['Australian pull-up','Bodyweight row']}),
  ex('Ring row',pull,['biceps','abs','forearms'],['rings'],[2,3,3,8],rings,
    'Set secure rings at equal heights. Hold with palms facing and walk your feet forward until your straight arms support a comfortable backward lean.',
    'Pull your ribs toward the rings while the elbows travel close to your body. Straighten your arms slowly to the starting incline.',
    air.pull,'Keep the straps secure and hips in line. Move your feet back if the rings wobble or shoulders tip forward.','Stand taller and use less backward lean.',{angle:52,aliases:['Suspension row','TRX row']}),
  ex('Ring high row',['upper back','shoulders'],['traps','biceps','abs'],['rings'],[2,4,2,8],highRings,
    'Check that the rings are level and secure. Lean back gently with a wide, comfortable grip and straight legs.',
    'Draw your elbows outward as the rings approach the sides of your upper chest. Pause, then lower to long arms without losing the body line.',
    air.pull,'Keep elbows slightly below shoulder height. Avoid flaring the ribs or leaning on loose straps.','Move the feet back and shorten the pull.',{angle:41,aliases:['Suspension high row']}),
  ex('Lat pulldown',['lats'],['biceps','upper back','forearms'],machine,[1,1,3,10],latPull,
    'Set the thigh pad snugly. Grip the bar a little wider than shoulder width and sit tall with a small backward lean.',
    'Bring the elbows down toward the side seams of your shirt as the bar approaches your upper chest. Return smoothly to long arms.',
    air.pull,'Keep the bar in front of you. Avoid jerking backward, pulling behind the head or letting the weight stack crash.','Use less resistance or choose a neutral grip.',{...seated,angle:30,aliases:['Lat pulldown (Cable)','Lat pulldown (Machine)','Wide grip lat pulldown']}),
  ex('Underhand pulldown',['lats','biceps'],['forearms','upper back'],machine,[1,2,3,9],closePull,
    'Secure the thighs and take a shoulder-width grip with palms toward you. Set your torso at a small, steady backward angle.',
    'Keep the elbows close as you pull toward the top of your chest. Pause with shoulders low and allow the arms to extend under control.',
    air.pull,'Keep your wrists aligned with your forearms. Do not lean farther back to complete the pull.','Reduce the load and use a neutral grip if your wrists prefer it.',{...seated,angle:41,aliases:['Reverse grip lat pulldown','Underhand lat pulldown']}),
  ex('Half-kneeling cable pulldown',['lats'],['biceps','obliques','upper back'],cable,[2,3,2,10],kneelingPull,
    'Use a high pulley with a single handle. Kneel on the padded left knee with right foot forward and left arm reaching toward the cable.',
    'Draw the left elbow down beside the ribs as the hand approaches your shoulder. Reach back under control without twisting.',
    air.pull,'Keep your ribs aligned over your pelvis. Move closer to the pulley if your lower back starts to arch.','Use a light two-handed seated lat pulldown.',{...one,position:'kneeling',contacts:['feet','knees','shins','hands'],angle:43,aliases:['Single arm lat pulldown']}),
  ex('Straight-arm cable pulldown',['lats'],['triceps','abs','upper back'],cable,[2,2,2,12],pullDown,
    'Face a high pulley with a short bar. Take a small step back, bend the knees and hinge forward slightly with arms extended ahead.',
    'With a soft, constant elbow angle, draw the bar down toward the thighs. Let it rise back toward shoulder height under control.',
    'Exhale through the downward sweep and inhale as you reach forward.','Do not bend the elbows to turn it into a pressdown or rock your body for momentum.','Start with a lighter setting and a shorter sweep.',{angle:63,aliases:['Straight arm pushdown','Cable pullover']}),
  ex('Dumbbell pullover',['lats','chest'],['triceps','abs'],DBbench,[2,2,2,9],pullover,
    'Lie fully supported along a flat bench. Hold a light, fixed-head dumbbell securely in both hands over the chest. Keep the elbows softly bent.',
    'Lower the dumbbell in an arc toward the space above your forehead, stopping comfortably before the arms become level with the bench. Return above the chest.',
    'Breathe in as you reach back. Exhale to bring the weight forward.','Keep your ribs down and use a secure grip. Never lower through a shoulder pinch or let the weight pull your spine into an arch.','Use a standing straight-arm pulldown with minimal resistance.',{position:'supine',support:'supine',angle:63,aliases:['Pullover (Dumbbell)']}),
  ex('Bent-over barbell row',pull,['biceps','lower back','forearms'],BB,[2,1,3,8],bentRow,
    'Stand with an overhand grip just outside the legs. Soften the knees and push the hips back until the bar hangs near knee level.',
    'Hold the torso still as you draw both elbows back. Bring the bar toward the lower ribs and lower until the arms are long.',
    air.pull,'Avoid jerking the torso up, rounding your back or throwing the bar into the abdomen.','Use a chest-supported dumbbell row.',{angle:62,aliases:['Bent over row (Barbell)','Barbell row','Bent-over row']}),
  ex('Underhand barbell row',['lats','biceps'],['upper back','forearms'],BB,[2,3,3,8],reverseBarRow,
    'Take an easy shoulder-width underhand grip on a light bar. Hinge back and keep the chest open with soft knees.',
    'Guide the elbows close to the waist and pull the bar toward your navel. Lower without changing your torso angle.',
    air.pull,'Do not curl the wrists inward, jerk the weight up or let the elbows flare.','Use light dumbbells with palms facing each other.',{angle:58,aliases:['Reverse grip bent over row','Yates row']}),
  ex('Bent-over dumbbell row',pull,['biceps','lower back','forearms'],DB,[2,1,3,9],bentDBrow,
    'Hold two dumbbells with palms inward. Hinge back, bend the knees a little and let the weights hang beneath the shoulders.',
    'Pull the elbows toward your hips. Pause as the weights approach the lower ribs and let your arms lengthen under control.',
    air.pull,'Use equal speed on both sides. Avoid straightening your back to heave the weights upward.','Lie chest-down against an incline bench.',{angle:55,aliases:['Bent over row (Dumbbell)','Two arm dumbbell row']}),
  ex('Dumbbell row',pull,['biceps','forearms','obliques'],DBbench,[1,1,3,9],singleDBrow,
    'Support your right hand and right knee on a stable bench. Plant the left foot beside it, hinge at the hips and let a light dumbbell hang from your left hand.',
    'Pull the left elbow back toward the hip. Bring the weight close to the lower ribs, pause and lower without rotating the torso.',
    air.pull,'Keep your neck long and the support hand firm. Avoid twisting the chest toward the ceiling.','Use a lighter weight or practice without a dumbbell.',{...one,position:'kneeling',support:'knee',angle:62,aliases:['One arm dumbbell row','Single arm dumbbell row','Dumbbell row (Dumbbell)']}),
  ex('Split-stance dumbbell row',['lats','upper back'],['obliques','biceps','lower back'],DB,[2,3,2,9],oneDBrow,
    'Hold one dumbbell in the left hand. Step the right foot ahead, fold from the hips and support the right hand on the thigh above the knee.',
    'Pull the left elbow toward your back pocket, keeping your chest facing the floor. Lower slowly until the arm is long.',
    air.pull,'Press on the thigh rather than the kneecap. Avoid twisting or shrugging the left shoulder.','Use a sturdy bench to support your free hand and knee.',{...one,angle:58,aliases:['Tripod row','Thigh supported dumbbell row']}),
  ex('Chest-supported dumbbell row',pull,['biceps','traps'],DBbench,[1,2,3,10],supportedRow,
    'Set a bench at a low incline and support your chest on it. Plant both feet, keep the head clear and let the dumbbells hang below the shoulders.',
    'Draw your elbows back toward the hips until the weights approach the sides of the bench. Lower to a gentle reach.',
    air.pull,'Keep the chest in contact with the pad. Do not pull the head upward or bang the weights into the bench.','Use lighter dumbbells and a steeper incline.',{position:'prone',support:'chest',angle:53,aliases:['Incline dumbbell row','Chest supported row (Dumbbell)']}),
  ex('Landmine T-bar row',pull,['biceps','forearms','lower back'],['barbell','landmine'],[2,3,3,8],tRow,
    'Secure a light bar in a landmine behind you. Straddle it with a suitable close-grip handle attached near the free end. Hinge from the hips.',
    'Pull the handle toward the lower ribs and stop before the plate reaches your chest. Ease it down until your arms extend.',
    air.pull,'Use the proper handle and check the pivot. Avoid rounding or jerking your torso upright.','Try a close-grip seated cable row.',{angle:49,aliases:['T bar row','Landmine row']}),
  ex('Seated cable row',pull,['biceps','forearms'],cable,[1,1,3,10],seatedRow,
    'Sit at a low rowing station with feet braced and knees soft. Hold a close neutral handle. Lengthen your spine and keep a slight backward incline.',
    'Draw your elbows toward the waist as the handle approaches the lower ribs. Pause and let the shoulders reach forward gently.',
    air.pull,'Avoid rocking the trunk or collapsing the chest as the cable returns.','Use less resistance and keep the pull short.',{...seated,angle:57,aliases:['Seated row (Cable)','Cable row','Close grip cable row']}),
  ex('Wide-grip cable row',['upper back','shoulders'],['traps','biceps','lats'],cable,[2,2,3,9],wideRow,
    'At a seated row, brace your feet and grip a wide bar outside shoulder width, palms down. Sit tall with your ribs quiet.',
    'Pull toward the middle of your chest. Allow the elbows to angle out below shoulder height and return the bar slowly.',
    air.pull,'Avoid shrugging or letting your ribs flare as the bar approaches.','Set a lighter weight or change to a close-grip handle.',{...seated,angle:41,aliases:['Wide grip seated row']}),
  ex('Single-arm seated row',['lats','upper back'],['biceps','obliques'],cable,[2,3,2,10],singleSeated,
    'Sit facing a low pulley with feet supported. Hold a single handle in the left hand and rest the other hand lightly on your thigh.',
    'Pull the left elbow toward your waist while your sternum stays forward. Ease the cable back without letting it pull the trunk around.',
    air.pull,'Keep your back long. Reduce the load if your shoulders rotate.','Use two hands on a close-grip handle.',{...seated,...one,angle:49,aliases:['Single arm cable row (Seated)']}),
  ex('Chest-supported machine row',pull,['biceps','traps'],machine,[1,1,3,10],seatedMachine,
    'Adjust the chest pad and seat until both handles sit below the shoulders. Plant your feet and take a comfortable neutral grip.',
    'Lead with both elbows, drawing the handles toward your ribs. Pause without leaving the chest pad and return slowly.',
    air.pull,'Keep the chin tucked gently. Avoid shrugging, banging the stack or pushing into the pad for leverage.','Reduce the weight and use a comfortable middle range.',{...seated,support:'chest',angle:55,aliases:['Seated row (Machine)','Machine row']}),
  ex('Standing cable row',['lats','upper back'],['obliques','biceps','glutes'],cable,[2,3,2,9],splitCableRow,
    'Face a mid-height pulley in a staggered stance, left foot forward. Hold a single handle in the left hand and let that arm reach ahead.',
    'Draw the left elbow toward your hip as your shoulders gently square up. Let the arm extend without being pulled off balance.',
    air.pull,'Keep both feet grounded and the pelvis still. Avoid yanking or rotating the hips.','Use a lighter weight or a seated station.',{...one,angle:55,aliases:['Single arm standing cable row']}),
  ex('Standing band row',pull,['biceps','forearms'],band,[1,2,3,10],bandRow,
    'Secure an intact band at lower chest height in front of you. Hold both ends and step back until the band has light tension.',
    'Bring the elbows toward your sides and draw both hands toward the ribs. Let the arms reach forward in a controlled return.',
    air.pull,'Test the anchor first. Keep shoulders below the ears and your weight evenly balanced over the feet.','Stand closer to the anchor.',{angle:49,aliases:['Resistance band row']}),
  ex('Band high row',['upper back','shoulders'],['biceps','traps'],band,[1,3,2,12],highBand,
    'Anchor a light band securely at upper-chest height. Face it with feet planted and arms reaching forward.',
    'Draw the elbows out and back as the hands approach the upper chest. Pause and release to the starting reach.',
    air.pull,'Keep elbows just below the shoulder line and hold the band clear of your face.','Use less band tension and keep the elbows a little lower.',{angle:34,aliases:['High resistance band row']}),
  ex('Face pull',['upper back','shoulders'],['traps','biceps'],cable,[2,2,2,12],facePull,
    'Set a light rope attachment around eye level. Stand back in a stable staggered stance with thumbs toward your face.',
    'Pull the ends apart toward the sides of your face with elbows below the shoulder line. Pause, then reach forward slowly.',
    air.pull,'Keep the rope ends clear of your face. Use gentle tension and avoid leaning back or forcing shoulder rotation.','Use a light band high row at chest height.',{angle:34,aliases:['Face pull (Cable)','Rope face pull']}),
  ex('Band pulldown',['lats','upper back'],['biceps','abs'],band,[1,3,2,12],bandPull,
    'Fasten a light band to a secure high anchor. Face the anchor with feet firmly planted, holding both ends at a comfortable reach.',
    'Pull your elbows down alongside the ribs until the hands approach shoulder height. Let the elbows straighten slowly.',
    air.pull,'Check the anchor. Keep the band clear of your face and avoid tipping the head back.','Take a step toward the anchor for less tension.',{angle:41,aliases:['Lat pulldown (Band)']}),
  ex('Dumbbell shrug',['traps'],['forearms','upper back'],DB,[1,1,3,10],shrugDB,
    'Stand upright with a light dumbbell at each side. Let the arms hang long and look straight ahead.',
    'Lift both shoulders gently toward your ears. Pause at a comfortable height, then lower the shoulder blades with control.',
    'Exhale to lift your shoulders. Breathe in as you lower.','Keep your neck neutral and elbows straight. Avoid rolling the shoulders in circles.','Practice shoulder lifts with empty hands.',{angle:17,aliases:['Shrug (Dumbbell)']}),
  ex('Incline scapular row',['traps','upper back'],['forearms'],DBbench,[2,5,2,10],shrugBench,
    'Lie chest-down on a low incline bench with your feet supported. Let very light dumbbells hang beneath your shoulders.',
    'Keep the elbows long and bring the shoulder blades gently toward each other. Let the weights lift only a few centimetres, then release slowly.',
    'Exhale as the blades move together. Inhale on the release.','Keep the chest down. Avoid pinching as hard as possible, shrugging or bending the elbows.','Practice with no weights and a comfortable incline.',{position:'prone',support:'chest',angle:141,aliases:['Kelso shrug','Chest-supported shrug']})
]
