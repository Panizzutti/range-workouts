import type { Pose, V } from './types'
import {
  DB, DBbench, KB, air, arc, arms, band, cable, chairLegs, cs, down, ex,
  front, kneel, left, legs, machine, one, pair, planted, rack, reach, seated,
  seatedAt, side, sn, solve, standing, stride, toes, torso
} from './gym-rig'

function overhead(t:number,grip=.384,top=.234,tuck=.205):Pose {
  const x=grip+(top-grip)*t
  return reach([x-.2,.083+.487*t,tuck*(1-t)+.058*t],[.64,-1,.42])
}
const barPress=[0,.42,.78,1].map(t=>({
  ...standing(.182,7),...torso(-2+2*t),
  ...reach([.079,.015+.561*t,.22-.152*t*t],[.31,-.92,.38]),
  neck:[0,1,-.17*(1-t)] as V
}))
const seatedPress=[0,.5,1].map(t=>({...chairLegs,...torso(-7),...overhead(t)}))
const standingPress=[0,.5,1].map(t=>({...standing(.17,13),...overhead(t,.366,.214,.245)}))
const neutral=[0,.5,1].map(t=>({...chairLegs,...torso(-4),...overhead(t,.237,.199,.294)}))
const machinePress=[0,.5,1].map(t=>({...chairLegs,...torso(-11),...overhead(t,.4,.32,.222)}))
const oneBell=[0,.5,1].map((t):Pose=>{
  const p=overhead(t,.223,.219,.246)
  return {...standing(.191,10), ...left(p.arm![0],p.elbow![0],[.45,-1,-.14],[-.46,-1,.33])}
})
// Left knee down, right foot forward to give the working arm room.
const halfKneel:Pose = {
  thigh:[down,front],shin:[[0,.077,-1],[0,-1,.038]],foot:[[0,-.013,-1],front]
}
const kneelPress=[0,.5,1].map((t):Pose=>{
  const p=overhead(t,.294,.209,.242)
  return {...halfKneel,...left(p.arm![0],p.elbow![0],[.2,-1,.56],[-.26,-.77,.7])}
})
const landmineArm=(t:number):Pose=>{
  const [a,e]=solve([-.023,.019+.3*t,.193+.295*t],[.47,-1,.19],.315,.27)
  return left(a,e,[.47,-1,-.06],[-.47,-1,.26])
}
const landmine=[0,.5,1].map(t=>({...stride(.82,.231,-.298,24),...torso(5),...landmineArm(t)}))
const landmineKneeling=[0,.5,1].map(t=>({...halfKneel,...torso(2),...landmineArm(t)}))
const landmineBoth=[0,.5,1].map(t=>({...standing(.2,12),...torso(6),...reach([-.14,-.111+.369*t,.204+.26*t],[.52,-1,.21]),hand:pair([-.06,.6,.77])}))

const raise=(a:number,sweep=77,elbow=7):Pose=>arms(arc(a,sweep),arc(a-elbow,sweep-14))
const sideRaise=[11,46,82].map(a=>({...standing(),...raise(a)}))
const sitRaise=[14,44,79].map(a=>({...chairLegs,...raise(a,74,8)}))
const frontRaise=[7,41,83].map(a=>({...standing(.171,5),...arms(arc(a,6),arc(a+10,-4))}))
const scaption=[9,44,86].map(a=>({...standing(.155,8),...raise(a,47,3)}))
const bentRaise=[7,38,77].map(a=>({
  ...standing(.163,6),...arms(arc(a,81),[.11,-.04,1])
}))
const cableRaise=[-14,4,40,81].map((a):Pose=>({
  ...standing(.153,6),
  ...left([sn(a),-cs(a),.204],[sn(a-8),-cs(a-8),.24],[.51,-1,-.06],[-.56,-1,.24])
}))
const plateRaise=[7,44,81].map(a=>({
  ...standing(.161,11),...arms([-.079,-cs(a),sn(a)],[-.294,-cs(a+15),sn(a+15)])
}))
const machineRaise=[13,42,73].map(a=>({
  ...chairLegs,...torso(-7),...arms(arc(a,77),[.02,.37,1])
}))
const bandRaise=[6,44,77].map(a=>({
  ...standing(.155,4),...raise(a,68,4)
}))
const folded=planted(.174,.735,.305,8)
const reverseFly=[1,32,74].map(a=>({
  ...folded,...torso(61),...arms([sn(a),-cs(a),.04], [sn(a-7),-cs(a-7),.228])
}))
const pecRear=[0,.5,1].map(t=>({
  ...chairLegs,...torso(5),
  ...arms(arc(78,9+71*t),arc(83,-18+82*t))
}))
const cableRear=[0,.5,1].map(t=>({
  ...standing(.18,8),...torso(4),
  ...arms(arc(80,-2+81*t),arc(84,-20+87*t))
}))
const benchProne:Pose=seatedAt({...legs([.193,-1,-1.11],[.16,-1,-.42],toes(5,24)),...torso(61)},.667)
const raiseY=[0,.5,1].map(t=>({
  ...benchProne,...arms(arc(8+110*t,35),arc(6+103*t,35))
}))
const raiseW=[0,.5,1].map(t=>({
  ...benchProne,...arms([.46+.47*t,-1+.911*t,-.14-.46*t],[.13+.16*t,-.71+1.12*t,.9])
}))
const shoulderBand=[0,24,52].map(yaw=>({
  ...standing(),...arms([.08,-1,.095],[sn(yaw),0,cs(yaw)])
}))
const cableRotation=(a:number):Pose=>({
  ...standing(.16,9),...left([.12,-1,.077],[sn(a),0,cs(a)],[.48,-1,-.04],[-.42,-.95,.36])
})
const lyingRotation=[0,37,69].map((a):Pose=>({
  ...legs([.01,.02,1],[0,0,1],[-1,0,0]),spine:[0,.154,-1],shoulders:[0,1,.154],neck:[0,-.177,-1],pelvis:[0,1,0],gaze:[-1,0,0],
  arm:[[0,.044,1],[0,-.018,-1]],elbow:[[-cs(a),sn(a),0],[-.52,.23,.69]]
}))
const wallArm=[0,.5,1].map(t=>({
  ...standing(.174,8),...torso(0,0,2*t),...left([.35+.056*t,-1,0],[.07,-.04,1])
}))
const frontArc=[0,.5,1].map(t=>({
  ...standing(.158,6),...arms(arc(84,19+53*t),arc(86,-8+66*t))
}))
export const gymShoulders=[
  ex('Barbell overhead press',['shoulders','triceps'],['abs','upper back'],rack,[2,1,3,6],barPress,
    'Check overhead clearance. Set rack hooks just below shoulder height and grip a light bar just outside your shoulders, thumbs wrapped. Unrack to the front of your shoulders, elbows slightly forward.',
    'Brace and move the chin back just enough to clear the bar. Press up in front of your face. Finish tall with the bar over midfoot and lower slowly.',
    air.brace,'Stop for rib flare, back arching or a shoulder pinch. Lower the bar in front to your shoulders, walk to both uprights and set it firmly in both hooks.','Use a light shoulder press machine or an angled landmine press.',{angle:52,aliases:['Standing military press','Overhead press (Barbell)','OHP','Strict press']}),
  ex('Seated dumbbell shoulder press',['shoulders'],['triceps','traps'],DBbench,[1,1,3,8],seatedPress,
    'Sit on a near-upright bench with back support, feet planted and a light dumbbell beside each shoulder. Let elbows angle slightly forward.',
    'Press both hands up along comfortable arcs. Stop just before the elbows lock, then lower to roughly ear height.',
    air.push,'Keep your lower ribs down and head supported. Do not force the weights together.','Use smaller weights and stop below the point where your back wants to arch.',{...seated,angle:31,aliases:['Shoulder press (Dumbbell)','Dumbbell shoulder press']}),
  ex('Standing dumbbell press',['shoulders','triceps'],['abs','glutes'],DB,[2,2,3,8],standingPress,
    'Stand with knees soft, glutes gently braced and light dumbbells at shoulder height. Start with forearms close to vertical.',
    'Press both dumbbells up and slightly inward. Finish with your ribs over the pelvis and ease back to the shoulder rack.',
    air.push,'Do not dip your knees to drive the load. Keep the weights in a pain-free arc.','Sit against a high bench back and reduce the weight.',{angle:43,aliases:['Overhead press (Dumbbell)','Standing shoulder press']}),
  ex('Neutral-grip shoulder press',['shoulders','triceps'],['upper back'],DBbench,[1,2,3,9],neutral,
    'Sit with your back supported. Hold two light dumbbells just ahead of your shoulders, palms facing each other.',
    'Reach the weights up while keeping your elbows slightly in front of the ribs. Lower under control until the handles reach ear height.',
    air.push,'Avoid twisting the wrists or driving the lower back off the pad. Stop before any pinch.','Use one arm at a time with an easy load.',{...seated,angle:56,aliases:['Hammer grip shoulder press']}),
  ex('Shoulder press machine',['shoulders'],['triceps','traps'],machine,[1,1,3,10],machinePress,
    'Adjust the seat for handles at shoulder height. Keep both feet supported and choose the grip that leaves your wrists neutral.',
    'Press along the guided track until your arms are comfortably long. Bend the elbows to return the handles without dropping the stack.',
    air.push,'Keep the head and back against the pad. Avoid locking out or lowering past a comfortable range.','Start with the lightest setting and a shorter motion.',{...seated,angle:35,aliases:['Overhead press (Machine)','Machine shoulder press']}),
  ex('Single-arm kettlebell press',['shoulders','triceps'],['obliques','forearms'],KB,[2,3,2,7],oneBell,
    'Use both hands to place a light bell at your left shoulder. Rest it against the back of your forearm with the wrist straight.',
    'Press the left hand smoothly overhead without leaning. Pause, then lower into the rack. Use both hands again to set the bell down.',
    air.brace,'Do not let the bell pull the wrist backward or the rib cage up. Keep the path in front of the shoulder.','Use a light neutral-grip dumbbell press.',{...one,angle:32,aliases:['Overhead press (Kettlebell)']}),
  ex('Half-kneeling dumbbell press',['shoulders','triceps'],['abs','glutes'],DB,[2,3,2,8],kneelPress,
    'Kneel on a padded left knee with the right foot in front. Hold one light dumbbell in the left hand just ahead of your shoulder.',
    'Squeeze your left glute lightly and press the dumbbell straight up. Stay tall as you bring it back to the shoulder.',
    air.push,'Keep your hips facing forward. Do not lean away from the bell or work through knee discomfort.','Try a seated neutral-grip press.',{...one,contacts:[...kneel,'hands'],position:'kneeling',angle:36}),
  ex('Single-arm landmine press',['shoulders','chest'],['triceps','obliques'],['barbell','landmine'],[2,3,2,8],landmine,
    'Secure the bar in a landmine. Take a small staggered stance facing the pivot and support the free end at your left shoulder.',
    'Press the bar diagonally up and toward its anchor. Let the shoulder blade glide forward as your elbow straightens. Lower with control.',
    air.push,'Keep ribs down and the pivot secure. Use two hands to pick up and put away the bar.','Share the press between both hands.',{...one,angle:59,aliases:['Landmine shoulder press']}),
  ex('Half-kneeling landmine press',['shoulders','chest'],['triceps','abs'],['barbell','landmine'],[2,4,2,8],landmineKneeling,
    'Face the secured landmine with left knee padded on the floor and right foot forward. Place the free end near your left shoulder.',
    'Keep your hips tall and press the bar forward and upward until your arm lengthens. Follow its arc back toward your shoulder.',
    air.push,'Keep your back neutral. Do not lean your weight on the bar. Support it with both hands during transitions.','Use a two-handed standing landmine press.',{...one,contacts:[...kneel,'hands'],position:'kneeling',angle:54}),
  ex('Two-hand landmine press',['shoulders','chest'],['triceps','abs'],['barbell','landmine'],[1,3,3,8],landmineBoth,
    'Check the landmine anchor and start with an unloaded bar. Face the anchor with feet hip-width. Use a stand or partner to position the free end in both hands near your upper chest.',
    'Press up and away following the natural arc of the bar. Keep an even grip and bring it back to the sternum slowly.',
    air.push,'Keep your knees soft and follow the bar’s arc. Finish with the end back at chest height and return it to the stand or partner before letting go.','Use the empty bar or a light incline chest press machine.',{angle:61}),
  ex('Dumbbell lateral raise',['shoulders'],['traps'],DB,[1,1,3,12],sideRaise,
    'Stand with light dumbbells at your sides and elbows soft. Aim slightly forward of a straight side line.',
    'Lift both arms out in wide arcs until the elbows are just below shoulder height. Lower for two counts.',
    air.lift,'Keep the thumbs level or slightly up. Avoid swinging, shrugging or pouring the weights inward.','Use lighter weights and a shorter arc.',{angle:16,aliases:['Lateral raise (Dumbbell)','Side raise']}),
  ex('Seated lateral raise',['shoulders'],['traps'],DBbench,[1,2,2,12],sitRaise,
    'Sit tall at the edge of a bench with feet planted and light dumbbells hanging clear of the seat.',
    'Guide both elbows outward and slightly forward. Stop around shoulder height, then bring the weights down with your torso quiet.',
    air.lift,'Do not rock off the seat or let the shoulders crowd the ears.','Use bent elbows to shorten the lever.',{...seated,angle:25}),
  ex('Dumbbell front raise',['shoulders'],['upper back','abs'],DB,[1,2,2,10],frontRaise,
    'Hold a very light dumbbell in each hand in front of your thighs with elbows gently bent.',
    'Raise both hands ahead of you to just below shoulder height. Lower along the same path without leaning back.',
    air.lift,'Keep the ribs down and the neck relaxed. Do not use a hip swing.','Lift one arm at a time with less weight.',{angle:56,aliases:['Front raise (Dumbbell)']}),
  ex('Dumbbell scaption',['shoulders'],['traps','upper back'],DB,[1,3,2,10],scaption,
    'Stand with very light dumbbells beside the hips and thumbs pointing forward. Imagine a wide V ahead of you.',
    'Lift both arms along the V with thumbs facing up. Stop just below the shoulder line and lower slowly.',
    air.lift,'Use a smooth, comfortable arc. Avoid shrugging or twisting the thumbs downward.','Rehearse the same V shape without weights.',{angle:32,aliases:['Scapular plane raise','Full can raise']}),
  ex('Bent-arm lateral raise',['shoulders'],['traps','upper back'],DB,[1,3,2,10],bentRaise,
    'Stand tall with elbows bent to right angles and forearms pointing forward. Hold very light dumbbells with palms facing in.',
    'Lift the elbows outward while keeping your forearms comfortably level. Stop short of shoulder height and lower slowly.',
    air.lift,'Avoid turning the hands down or rocking the trunk. Reduce the arc if the shoulder pinches.','Use empty hands with a smaller elbow lift.',{angle:33}),
  ex('Cable lateral raise',['shoulders'],['traps'],cable,[2,2,2,12],cableRaise,
    'Stand with your right side by a low pulley. Hold the handle in your left hand just in front of your hips and keep a soft elbow.',
    'Lift the left arm outward in a small forward angle. Stop just below shoulder height and resist the cable on the return.',
    air.lift,'Stay tall. Keep the cable clear of the legs and avoid swinging across the body.','Use a lighter dumbbell for a lateral raise.',{...one,angle:19,aliases:['Lateral raise (Cable)']}),
  ex('Plate front raise',['shoulders'],['chest','forearms'],['plates'],[1,3,2,10],plateRaise,
    'Choose a light plate with secure grips. Hold it at opposite sides just ahead of your thighs with a slight elbow bend.',
    'Raise the plate forward to chest height with the arms moving together. Pause and lower it slowly to the thighs.',
    air.lift,'Use a solid two-handed grip. Keep the plate below eye level and avoid back lean.','Use a smaller plate or empty hands.',{angle:59,aliases:['Front plate raise']}),
  ex('Lateral raise machine',['shoulders'],['traps'],machine,[1,2,3,12],machineRaise,
    'Adjust the seat so your shoulders align with the machine pivots. Rest the arms on the pads above the elbows.',
    'Press the pads outward and up until the elbows approach shoulder height. Let the machine return slowly.',
    air.lift,'Keep the shoulders relaxed and wrists neutral. Avoid forcing the upper range.','Select less resistance and stop earlier.',{...seated,angle:19,aliases:['Lateral raise (Machine)']}),
  ex('Band lateral raise',['shoulders'],['traps'],band,[1,3,2,12],bandRaise,
    'Step on the middle of an intact long band with both shoes. Hold one end in each hand with just a little starting tension.',
    'Lead with the elbows as you raise the arms slightly in front of your sides. Control the band back to the hips.',
    air.lift,'Check the band is securely pinned under both shoes. Stop below shoulder height.','Use a longer or lighter band.',{angle:13,aliases:['Lateral raise (Band)']}),
  ex('Bent-over reverse fly',['shoulders','upper back'],['traps','lower back'],DB,[2,2,3,10],reverseFly,
    'Hold two light dumbbells and hinge forward with soft knees and a neutral back. Let the hands hang below the shoulders.',
    'Lead both elbows outward with a soft bend. Pause as the upper arms approach the line of your torso, then lower slowly.',
    air.lift,'Keep your neck long and the hinge still. Avoid heaving the torso upright.','Support your chest on a low incline bench or use the reverse fly machine.',{angle:36,aliases:['Rear delt fly','Reverse fly (Dumbbell)','Reverse pec fly (Dumbbell)']}),
  ex('Reverse pec deck',['shoulders','upper back'],['traps'],machine,[1,2,3,10],pecRear,
    'Face the chest pad. Align the handles with shoulder height and set the start comfortably in front of you.',
    'Open the arms in a broad arc. Stop with the arms about level with your torso, then let the handles come forward under control.',
    air.lift,'Keep your chest supported. Avoid pulling the elbows behind your back or shrugging.','Use a lighter setting and a smaller arc.',{...seated,angle:153,support:'chest',aliases:['Reverse fly (Machine)','Rear delt machine']}),
  ex('Cable reverse fly',['shoulders','upper back'],['traps','obliques'],cable,[2,3,2,10],cableRear,
    'Face two pulleys at shoulder height. Hold opposite handles so the cables cross in front, away from the face. Soften your knees.',
    'Draw your elbows outward, keeping a gentle bend in both arms. Pause at the side line of the torso and return slowly.',
    'Exhale to open the arms. Breathe in as they close.','Keep cables clear of your neck. Avoid leaning back or forcing end range.','Use a light band pull-apart.',{angle:164,aliases:['Reverse fly (Cable)']}),
  ex('Incline Y raise',['traps','upper back'],['shoulders'],['bench'],[1,4,2,9],raiseY,
    'Lie chest-down against a low incline bench with your feet planted. Let your arms hang and turn the thumbs forward.',
    'Lift both arms forward and wide into a Y, thumbs up. Stop when the arms line up comfortably with the torso. Lower slowly.',
    air.lift,'Keep the forehead clear of the pad and neck long. Stop before your shoulders bunch up.','Lift one arm at a time through a smaller arc.',{position:'prone',support:'chest',angle:141,aliases:['Prone Y raise','Trap 3 raise']}),
  ex('Incline W raise',['upper back','shoulders'],['traps'],['bench'],[1,4,2,10],raiseW,
    'Support your chest on an incline bench, feet firmly on the floor. Bend your elbows and let the shoulders relax.',
    'Draw the elbows up and out while turning the forearms gently forward to make a W. Hold briefly and release.',
    'Exhale as the shoulder blades move together. Inhale on the release.','Keep elbows below the shoulder line. Do not crank the hands behind the head.','Lift the elbows only halfway and keep the forearms neutral.',{position:'prone',support:'chest',angle:151,aliases:['Prone W raise']}),
  ex('Band external rotation',['shoulders'],['upper back'],band,[1,3,2,12],shoulderBand,
    'Hold a light resistance band between both hands. Keep elbows bent at your sides and forearms pointing ahead.',
    'Rotate the forearms apart without moving the elbows off the ribs. Pause at a comfortable width and return gently.',
    'Exhale as you separate the hands. Inhale as they come together.','Keep wrists neutral. Do not force a large rotation or let the band snap back.','Use a looser band or practice with no resistance.',{angle:30,aliases:['Banded external rotation','No money drill']}),
  ex('Cable external rotation',['shoulders'],['upper back'],cable,[1,3,2,10],
    [-26,4,38].map(cableRotation),
    'Stand with the right side near a pulley at elbow height. Hold the handle in your left hand, elbow at your side and bent to a right angle.',
    'Rotate your left forearm away from the abdomen. Keep your upper arm still and return the handle slowly across the front of your body.',
    'Exhale as you turn outward. Inhale back to the start.','Use a very light setting. Do not twist your waist or force the wrist back.','Rehearse the same rotation without a handle.',{...one,angle:26,aliases:['External rotation (Cable)']}),
  ex('Cable internal rotation',['shoulders'],['chest','lats'],cable,[1,3,2,10],
    [31,0,-38].map(cableRotation),
    'Clip a single handle to a pulley at elbow height and select very light resistance. Stand left side toward the pulley. Hold the handle in your left hand, elbow against your waist.',
    'Rotate the left forearm gently toward the abdomen, keeping the elbow bent to a right angle. Control the return outward.',
    'Exhale as the handle comes in. Inhale to return.','Keep your shoulder still and wrist straight. Avoid heavy resistance or painful rotation.','Try a light band and shorten the arc.',{...one,angle:35,aliases:['Internal rotation (Cable)']}),
  ex('Side-lying external rotation',['shoulders'],['upper back'],DB,[1,4,2,10],lyingRotation,
    'Lie on your right side with your head supported. Keep the left elbow bent at your side and hold a very light dumbbell in front of the abdomen.',
    'Rotate from the shoulder to raise your left forearm. Pause short of vertical, then lower without rolling backward.',
    air.lift,'Keep the elbow in place and use a small load. Stop if the shoulder catches.','Remove the dumbbell and use a smaller rotation.',{...one,position:'side-lying',contacts:[...side,'head','shoulders'],angle:-47,aliases:['External rotation (Dumbbell)']}),
  ex('Isometric lateral wall press',['shoulders'],['upper back','obliques'],['wall'],[1,4,2,1],wallArm,
    'Stand with your left side beside a wall. Bend your elbow and rest the outside of the upper arm lightly against the wall.',
    'Press the upper arm gently outward into the wall. Keep the wrist relaxed and the ribs stacked. Hold, then gradually release.',
    air.hold,'Use light pressure only. Keep the neck loose and avoid leaning your whole weight into the wall.','Use a shorter, lighter press with the elbow nearer the ribs.',{...one,support:'elbow',angle:31,timed:true,seconds:15}),
  ex('Band pull-apart',['upper back','shoulders'],['traps'],band,[1,2,2,12],frontArc,
    'Stand tall with both hands gripping a light band just below shoulder height. Keep a soft elbow bend and space between the shoulders and ears.',
    'Separate your hands until the band approaches the upper chest. Pause as the shoulder blades move together, then ease your hands back toward each other.',
    'Exhale to pull apart and inhale on the return.','Check the band for damage. Keep it below your face and avoid arching the back.','Use a longer grip on the band to reduce tension.',{angle:17,aliases:['Resistance band pull apart']})
]
