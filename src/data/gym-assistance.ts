import type { Pose, V } from './types'
import {
  air, anchor, arc, arms, band, cable, chairLegs, cs, down, ex, front, hips, legs, machine,
  one, pair, planted, prayer, relax, reverse, seated, seatedAt, sn, solve, squats,
  standing, toes, torso
} from './gym-rig'

const handles=arms([.37,-1,-.38],[.13,-1,.37],[.1,-.9,.45])
const machineSit:Pose={...torso(-10),...handles}
const legPress=(t:number,single=false):Pose=>{
  const [l,s]=solve([.082,.14,.56+.302*t],[.27,1,0])
  return seatedAt({...machineSit,...torso(-27),
    thigh:[l,single?[0,-.2,1]:[-l[0],l[1],l[2]]],
    shin:[s,single?[0,-1,.12]:[-s[0],s[1],s[2]]],
    foot:[toes(6,-77),single?front:toes(-6,-77)]},.64)
}
const sledSquat=[0,.5,1].map(t=>{
  const [l,s]=solve([.114,-.725+.305*t,.471-.186*t],[.2,.3,1])
  return {...legs(l,s,toes(12,-10)),...torso(-31),
    ...arms([.48,-1,.09],[.13,1,.28]),offset:[0,0,.186*t] as V}
})
const extend=[-3,36,81].map(a=>seatedAt({
  ...machineSit,...legs([.06,-.015,1],arc(a),toes(3,-a))
},.53))
const curl=[74,39,-6].map(a=>seatedAt({
  ...machineSit,...legs([.105,.075,1],arc(a),toes(4,-a))
},.52))
const proneCurl=[0,39,83].map(a=>seatedAt({
  ...torso(87),...arms([.46,-.39,1],[.04,.22,1]),...legs([.08,-.13,-1],arc(-90-a),arc(-12-a))
},.78))
const spreadMachine=(a:number,squeeze:boolean):Pose=>({
  ...machineSit,...torso(squeeze?-12:6),
  ...legs([sn(a),.04,cs(a)],[.01,-1,-.24],toes(a*.76,-15)),lift:.117
})
const wallArms:Pose=arms([.19,-.52,1],[.08,.72,1],[0,1,.3])
const wallRight:Pose={
  arm:[[.52,-.96,-.17],[-1,-.25,.04]],
  elbow:[[-.54,-1,.53],[-1,.35,.15]],hand:[[-.12,-1,.27],[-.53,.81,.05]]
}
const flexKnee=[0,38,77].map((a):Pose=>({
  ...torso(7),...wallArms,thigh:[[0,-1,-.095],down],shin:[arc(-8-a),down],foot:[toes(0,8+a),front]
}))
const swing=(l:V,f:V,lean=1):Pose=>({
  ...torso(lean),...wallRight,thigh:[l,[0,-1,0]],shin:[l,[0,-1,0]],foot:[f,front]
})
const kickback=[3,14,25].map((a):Pose=>({
  ...torso(12),...wallArms,thigh:[arc(-a),down],shin:[arc(-a-8),down],foot:[toes(0,a+8),front]
}))
const hipAbduct=[3,15,28].map(a=>swing(arc(a,90),[0,0,1]))
const hipAdduct=[22,9,-14].map(a=>swing([sn(a),-cs(a),.26],[0,.17,1]))
const cableMarch=[5,37,74].map((a):Pose=>({
  ...torso(0),...wallRight,thigh:[arc(a),down],shin:[arc(a*.45),down],foot:[toes(0,-a*.45),front]
}))
const machineKnee:Pose[]=[0,.5,1].map(t=>{
  const [l,s]=solve([.04,-.82-.065*t,.07],[0,0,1])
  const [r,u]=solve([-.04,-.82-.065*t,-.28+.07*t],[0,0,1])
  return {...torso(8-7*t),...hips,thigh:[l,r],shin:[s,u],foot:[front,toes(0,22)]}
})
const chamber=(s:number):Pose=>{
  const [a,b]=solve([.064,-.88,.025],front)
  return {
    ...torso(0),...arms([.68,-1,.08],[-.28,-1,.52]),
    thigh:[[.27+.17*s,-.22,.91],[-a[0],a[1],a[2]]],shin:[[0,-1,-.07],[-b[0],b[1],b[2]]],
    foot:[front,front]
  }
}
function bandStep(x:number,forward:number):Pose[]{
  const width=.178, low=.751
  const p:Pose[]=[]
  for(const [l,r,lift] of [[0,0,0],[.5,0,.058],[1,0,0],[1,.5,-.058],[1,1,0]]) {
    const mid=(l+r)/2, shiftX=mid*x, shiftZ=mid*forward
    const [a,b]=solve([width-.095+(l-mid)*x,-low+Math.max(0,lift),.14+(l-mid)*forward],[.23,0,1])
    const [c,d]=solve([-(width-.095)+(r-mid)*x,-low+Math.max(0,-lift),.14+(r-mid)*forward],[-.23,0,1])
    p.push({...prayer,...torso(19),thigh:[a,c],shin:[b,d],foot:pair(toes(6)),offset:[shiftX,0,shiftZ]})
  }
  return p
}
const hike=[0,-6,-12].map((a):Pose=>anchor({
  ...torso(0),...reverse(wallRight),pelvis:[cs(a),-sn(a),0],
  thigh:[[.14,-1,0],[-.2,-1,.04]],shin:[down,down],foot:[front,front]
},'ankleL',[.157,.224,0]))
const calves=(a:Pose,kneeBend:number,angle=31):Pose[]=>[0,.5,1].map(t=>({
  ...(kneeBend?planted(.157,.8,.026,7):standing(.148,7)),
  ...torso(kneeBend?9:0),...a,foot:pair(toes(6,angle*t)),offset:[0,0,.045*t]
}))
const seatedCalf=[0,17,34].map(a=>{
  const [u,v]=solve([-.039,-.365+sn(a)*.15,.176],[.42,.03,-1],.315,.27)
  return seatedAt({...torso(12),...arms(u,v,[0,-.17,1]),
    ...legs([.15,-.044+sn(a)*.35,1],[.01,-1,-.097],toes(6,a))},.547)
})
const singleCalf=[0,14,29].map((a):Pose=>({
  ...torso(6),...wallArms,thigh:[down,[0,-1,-.09]],shin:[down,[0,-.58,-.8]],
  foot:[toes(1,a),toes(0,44)],offset:[0,0,.05*sn(a)]
}))
const toeLift=[0,11,23].map(a=>({...torso(0),...relax,...legs([.09,-1,.28],[.09,-1,.28],toes(6,-a))}))
const toeWalk=[0,1,2].map((i):Pose=>({
  ...torso(0),...hips,thigh:[arc(i===1?20:1),down],shin:[arc(i===1?2:0),down],
  foot:[toes(0,i===1?17:29),toes(0,29)]
}))
const singleCalfPress=[0,.5,1].map(t=>seatedAt({
  ...torso(-24),...handles,
  ...legs([.19,.25,1],[0,-.07,1],toes(6,-89+29*t))
},.55))
const bandSeated=[0,15,31].map(a=>seatedAt({
  ...chairLegs,...torso(0),...relax,
  shin:[ [sn(a),-cs(a),0],down],foot:[toes(-a*.55),front]
},.54))
export const gymAssistance=[
  ex('Leg press',squats,['hamstrings','adductors'],machine,[1,1,3,10],[0,.5,1].map(t=>legPress(t)),
    'Set the safety stops and adjust the seat so your lower back and hips stay supported. Start light, feet shoulder-width apart in the middle of the platform.',
    'Press through both feet until the knees are almost straight. Return slowly until just before your hips would roll off the pad.',
    'Breathe out as the platform moves away. Inhale on its return.','Avoid locking your knees or lifting your heels. Follow the machine’s instructions to secure the carriage and check it holds before stepping off.','Use a lighter resistance and reduce the depth.',{...seated,angle:62,aliases:['Leg press (Machine)','Horizontal leg press']}),
  ex('Single-leg press',squats,['abductors','hamstrings'],machine,[2,3,2,9],[0,.5,1].map(t=>legPress(t,true)),
    'Use a press designed for one-leg work. Align the left foot with the left hip and rest the other foot on the stationary footrest.',
    'Keep hips level against the seat as you press the platform away. Bend the working knee slowly along the line of your toes.',
    'Exhale on the push and inhale as you ease back.','Set the safety stops and begin light. Stop if your hip lifts or the knee wobbles. Return the carriage to its secured resting position before changing feet.','Use both feet on the platform.',{...seated,...one,angle:56,aliases:['Single leg press (Machine)']}),
  ex('Hack squat',['quads','glutes'],['adductors','calves'],machine,[2,2,3,8],sledSquat,
    'Set the safety catches. Rest your back and shoulders on the pads with feet centred on the platform at shoulder width.',
    'Hold the handles and take the sled’s weight through both feet before releasing the catches as directed on the machine. Bend the knees with hips against the pad, then press through both feet.',
    air.squat,'Keep your heels down and knees soft at the top. Re-engage the catches before leaving.','Use a lighter sled or train a box squat.',{angle:64,aliases:['Hack squat (Machine)'],support:'back'}),
  ex('Leg extension',['quads'],[],machine,[1,1,3,12],extend,
    'Align the knee joints with the machine axis. Place the padded roller just above your ankles and sit back against the support.',
    'Straighten both knees smoothly. Pause just short of locking, then lower the roller without dropping the stack.',
    'Breathe out as the feet rise. Inhale during the return.','Avoid kicking the load up, lifting the hips or working through knee pain.','Use the lightest setting and work in a shorter pain-free arc.',{...seated,angle:65,aliases:['Leg extension (Machine)']}),
  ex('Seated leg curl',['hamstrings'],['calves'],machine,[1,1,3,10],curl,
    'Align your knees with the pivot. Place the roller just above the heels, secure the thigh pad and sit against the backrest.',
    'Draw both heels down and back under the seat. Pause briefly and let your legs lengthen under control.',
    'Exhale to bend the knees and inhale to lower the stack.','Keep hips pinned to the seat. Avoid lifting the shoulders to finish a rep.','Use less resistance or stop the curl a little earlier.',{...seated,angle:67,aliases:['Seated leg curl (Machine)','Hamstring curl']}),
  ex('Lying leg curl',['hamstrings'],['calves'],machine,[1,2,3,10],proneCurl,
    'Lie face down on a leg curl machine. Align the knees with the hinge and set the roller just above the heels.',
    'Keep hips heavy as you curl the heels toward your seat. Pause before your pelvis starts to lift and lower slowly.',
    'Exhale through the curl. Inhale while straightening your legs.','Avoid arching your lower back or snapping the knees straight.','Use a lighter weight or choose the seated machine.',{position:'prone',angle:69,support:'chest',aliases:['Lying leg curl (Machine)','Prone hamstring curl']}),
  ex('Hip abduction machine',['abductors','glutes'],['abs'],machine,[1,2,3,12],
    [5,19,34].map(a=>spreadMachine(a,false)),
    'Sit back with feet supported and pads just outside the thighs. Start with both knees comfortably apart.',
    'Move your knees away from each other without tipping your pelvis. Pause, then let the pads return in a controlled arc.',
    'Exhale as the knees separate and inhale on the return.','Keep the movement smooth. A wider range is unnecessary if your hips pinch.','Lower the weight and use a smaller arc.',{...seated,angle:14,aliases:['Hip abduction (Machine)','Seated hip abduction']}),
  ex('Hip adduction machine',['adductors'],['abs'],machine,[1,2,2,12],
    [31,17,4].map(a=>spreadMachine(a,true)),
    'Set a comfortable starting width before loading the machine. Rest the inner thighs against the pads and support both feet.',
    'Bring the knees toward one another slowly. Keep the pelvis against the pad while returning to the starting width.',
    'Exhale as you close the legs. Inhale as they reopen.','Do not let the machine force an intense groin stretch. Avoid bouncing at the start.','Narrow the start setting and reduce resistance.',{...seated,angle:12,aliases:['Hip adduction (Machine)','Seated hip adduction']}),
  ex('Standing hamstring curl',['hamstrings'],['calves'],['wall'],[1,2,2,12],flexKnee,
    'Face a wall with fingertips resting lightly against it. Shift weight to the right leg and soften that knee.',
    'Bend the left knee to bring the heel behind you. Let the thigh stay nearly vertical and lower the foot without swinging.',
    'Breathe out as the heel rises. Breathe in as it lowers.','Avoid pulling the knee forward or hollowing the back. Stop before cramping.','Bend the working knee only halfway.',{...one,angle:67,support:'hands',aliases:['Standing leg curl']}),
  ex('Cable hip abduction',['abductors'],['glutes','abs'],cable,[2,3,2,12],hipAbduct,
    'Stand with your right side by the cable column. Attach a low cable cuff to the left ankle. Use the fixed frame for balance.',
    'With toes facing forward, sweep the left leg a short distance out to the side. Pause and bring it back beside the right foot.',
    air.lift,'Avoid hiking the hip or leaning far to the side. Check that the cable clears the supporting foot.','Try the side lift without the cuff.',{...one,angle:14,aliases:['Standing cable abduction']}),
  ex('Cable hip adduction',['adductors'],['abs','abductors'],cable,[2,3,2,10],hipAdduct,
    'Stand with your left side toward a low pulley, cuff on the left ankle. Hold a stable rail and step far enough away for light tension.',
    'Guide the left foot inward across the front of the supporting ankle. Pause under control, then slowly allow the cable to draw it out.',
    'Exhale as the leg moves in. Breathe in on the return.','Keep the pelvis level. Do not cross so far that you twist the trunk.','Use a very light resistance and stop with the feet together.',{...one,angle:18,aliases:['Standing cable adduction']}),
  ex('Cable glute kickback',['glutes'],['hamstrings','abs'],cable,[2,2,3,10],kickback,
    'Face a low cable with the cuff on your left ankle. Hold the frame, soften the standing knee and tip forward a little.',
    'Extend the left hip, sending your heel behind you without changing the curve of your back. Lower the foot beside the right one.',
    air.lift,'Do not kick high or rotate the foot outward. Use the hip rather than the spine.','Remove the cuff and perform a small supported rear leg lift.',{...one,angle:71,aliases:['Cable hip extension','Glute kickback (Cable)']}),
  ex('Cable hip flexion',['hip flexors'],['abs','quads'],cable,[2,4,2,10],cableMarch,
    'Face away from a low pulley with a cuff fastened on the left ankle. Hold a stable support and start with very little weight.',
    'Draw the left knee toward the waist. Pause below hip height and lower with control until the shoes are side by side.',
    'Exhale as the knee comes up and inhale on the way down.','Avoid leaning back, swinging, or letting the cable drag the leg behind you.','Practice an unloaded knee drive against a wall.',{...one,angle:56,aliases:['Cable knee drive']}),
  ex('Band terminal knee extension',['quads'],['glutes'],band,[1,4,2,12],machineKnee,
    'Fasten a light band to a secure anchor at knee height in front of you. Step into the loop with the band behind your left knee.',
    'Start with the left knee slightly bent. Press that thigh back until the leg is comfortably straight. Ease forward under control.',
    'Exhale on the press back. Inhale as you unlock the knee.','Do not snap into a locked knee or pull the heel off the ground. Check the anchor first.','Use minimal band tension and shorten the motion.',{...one,angle:61,aliases:['TKE','Banded TKE']}),
  ex('Wall hip press',['abductors','glutes'],['obliques','hip flexors'],['wall'],[1,4,2,1],
    [{...standing(.138),...relax},chamber(0),chamber(1)],
    'Stand with your left side next to a wall. Raise the left knee to a comfortable height and lightly touch the outer thigh to the wall.',
    'Press the outer thigh gently into the wall just above the knee. Keep your right hip tall and your belt line level. Hold, relax and step down.',
    air.hold,'Use light pressure and stay upright. Keep a safe handhold available if balance is uncertain.','Raise the knee less and shorten the hold.',{...one,angle:23,timed:true,seconds:15,support:'knee',aliases:['Glute medius wall press']}),
  ex('Lateral band walk',['abductors','glutes'],['quads','calves'],band,[1,2,2,8],bandStep(.24,0),
    'Place a mini band just above the knees. Stand in a shallow squat with feet a little wider than your hips and toes facing forward.',
    'Step left, then let the right foot follow while keeping gentle band tension. Count that pair as one step. Stop with enough clear space to stand up safely.',
    air.step,'Keep a steady hip height and avoid dragging the trailing shoe on the floor.','Remove the band or shorten each step.',{...one,angle:11,aliases:['Crab walk','Banded side steps']}),
  ex('Diagonal monster walk',['abductors','glutes'],['quads','hamstrings'],band,[1,3,2,8],bandStep(.18,.238),
    'Loop a light band above the knees and assume a small squat. Clear a diagonal line of travel ahead of you.',
    'Step diagonally forward and left. Let the right foot follow to hip width. Return along the same line slowly before switching the lead side.',
    air.step,'Keep the knees in line with the feet. Check behind you before returning.','Take shorter steps with no resistance.',{...one,angle:28,aliases:['Monster walk','Banded diagonal steps']}),
  ex('Step hip hike',['abductors','glutes'],['obliques','feet'],['step','wall'],[2,4,2,10],hike,
    'Stand on the left foot at the right edge of a low step with left fingertips on a wall. Let the right foot hover clear of the floor.',
    'Keep the standing knee softly extended. Lower the right side of the pelvis a little, then use the left outer hip to return to level.',
    'Inhale during the small drop, exhale as the hips level.','Avoid side bending or hiking above level. Keep the movement at the supporting hip.','Practice a smaller movement with the right toes near the ground.',{...one,angle:8,support:'foot',aliases:['Pelvic drop','Hip hike']}),
  ex('Standing calf raise',['calves'],['feet'],[],[1,1,3,12],calves(hips,0),
    'Stand hip-width on a level floor. Rest your hands on your hips and spread pressure evenly across the fronts of both feet.',
    'Rise slowly onto the balls of your feet. Pause briefly at the top and lower the heels quietly.',
    air.lift,'Keep the ankles centred over your toes. Avoid rocking outward or bouncing.','Use a nearby wall for support and lift the heels less.',{angle:58,aliases:['Calf raise','Calf raise (Bodyweight)']}),
  ex('Single-leg calf raise',['calves'],['feet','abductors'],['wall'],[2,2,2,10],singleCalf,
    'Place both palms against a wall for balance. Shift to the left foot and bend the right knee just enough to lift that foot clear of the floor.',
    'Lift your left heel while keeping the knee gently straight. Press through the big-toe mound, pause and lower for two counts.',
    'Breathe out as the heel rises. Inhale through the slow return.','Avoid rolling onto the little toe or pressing hard with the arms.','Keep the right toes down and use both legs.',{...one,angle:61,support:'hands',aliases:['Single leg standing calf raise']}),
  ex('Bent-knee calf raise',['calves'],['quads','feet'],['wall'],[1,3,2,12],calves(wallArms,1,24),
    'Rest your palms against a wall with feet parallel. Bend both knees a little and keep that bend throughout the set.',
    'Lift both heels without straightening the knees. Pause on the balls of the feet, then lower smoothly to the floor.',
    air.lift,'Keep the knees tracking over your toes. Avoid bouncing the ankles at the bottom.','Use a smaller heel rise and a gentler knee bend.',{angle:74,support:'hands',aliases:['Standing soleus raise']}),
  ex('Seated dumbbell calf raise',['calves'],['feet'],['bench','dumbbells'],[1,2,3,12],seatedCalf,
    'Sit on a bench with feet flat. Rest light dumbbells on the lower thighs, above the kneecaps, and hold them securely.',
    'Keep the balls of both feet grounded as the heels rise. Hold briefly and let the heels settle back under control.',
    air.lift,'Keep the weights off the kneecaps. Avoid rocking the torso or letting the ankles tip outward.','Perform seated heel raises without the weights.',{...seated,angle:61,aliases:['Seated calf raise (Dumbbell)']}),
  ex('Calf press on leg press',['calves'],['feet'],machine,[2,3,3,12],singleCalfPress,
    'Use a leg press approved for calf work. Set its safeties and place both forefeet securely on the platform. Keep the knees softly extended.',
    'Push the platform a short distance with the balls of the feet. Return to a neutral ankle without changing the knee angle.',
    'Exhale as you point the feet. Inhale to return to neutral.','Start light and keep the heels near neutral. Keep your knees soft. Secure the carriage before changing foot position or stepping off.','Use supported standing calf raises instead.',{...seated,angle:73,aliases:['Leg press calf raise']}),
  ex('Wall tibialis raise',['shins'],['feet'],['wall'],[1,3,2,15],toeLift,
    'Rest your upper back and hips on a wall. Set the feet one short step forward with both heels planted.',
    'Lift the fronts of both shoes toward your shins. Hold for a count, then lower the whole forefoot quietly.',
    'Exhale as the toes rise and inhale as the feet flatten.','Keep heels heavy and avoid rocking your hips off the wall.','Step the feet closer to the wall.',{angle:72,support:'back',aliases:['Tib raises','Wall toe raises']}),
  ex('Heel-up march',['calves','hip flexors'],['feet','abs'],[],[2,4,2,8],
    [toeWalk[0],toeWalk[1],toeWalk[2],reverse(toeWalk[1]),toeWalk[0]],
    'Stand near a stable support. Raise both heels a little, keeping equal pressure across the balls of the feet.',
    'Keep heels just above the floor as you lift one foot and then the other. Count a left and right step as one rep.',
    air.step,'Keep steps small and controlled. Lower both heels between steps if balance is uncertain.','Practice a slow march with flat feet.',{angle:42,seconds:30,aliases:['Tiptoe march']}),
  ex('Banded seated hip rotation',['glutes','abductors'],['hip flexors'],['chair','band'],[2,5,2,8],bandSeated,
    'Sit tall in a sturdy chair with a very light loop at the ankles. Keep both knees over the seat edge and feet clear of obstacles.',
    'Keep the left knee in one spot as the thigh turns inward and the left ankle sweeps out. Keep the right foot still. Return slowly until the shoes are level.',
    'Exhale to sweep the foot out. Inhale while returning.','Move only as far as the hip turns freely. Stop for twisting pressure at the knee or a pinch at the hip.','Practice a small arc without the band.',{...seated,...one,angle:12,aliases:['Seated resisted hip internal rotation']})
]
