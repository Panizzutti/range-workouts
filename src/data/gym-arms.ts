import type { Pose, V } from './types'
import {
  BB, DB, DBbench, air, arc, arms, band, cable, chairLegs, ex, front,
  left, legs, machine, one, pair, planted, reverse, seated, seatedAt, standing, stride,
  toes, torso
} from './gym-rig'

function curlPath(upper:V,opening:number, base:Pose, lo=11,hi=137):Pose[] {
  return [lo,(lo+hi)/2,hi].map(a=>({...base,...arms(upper,arc(a,opening))}))
}
const dbCurl=curlPath([.154,-1,.217],7,standing(.158,7))
const hammer=curlPath([.173,-1,.062],-3,standing(.165,12),5,132)
const crossHammer=[13,77,133].map((a):Pose=>({
  ...standing(.18,9),...left([.18,-1,.522],arc(a,-47))
}))
const altLeft=[8,76,138].map((a):Pose=>({
  ...standing(),...left([.16,-1,.264],arc(a,3),[.16,-1,.264],arc(8,3))
}))
const alt=[...altLeft].reverse().concat(altLeft.slice(1).map(reverse))
const seatedCurl=curlPath([.353,-1,.036],16,chairLegs,6,138)
const bbCurl=curlPath([.043,-1,.193],0,standing(.154,9),12,143)
const ezReverse=curlPath([.118,-1,.17],2,standing(.146,7),17,128)
const inclineCurl=curlPath([.338,-1,-.116],14,{...chairLegs,...torso(-28)},4,129)
const preacherCurl=curlPath([.12,-.83,.56],-2,{...chairLegs,...torso(13)},43,147)
const spider=curlPath([.159,-1,-.026],-2,seatedAt({
  ...legs([.19,-1,-.86],[.17,-1,-.334],toes(6,23)),...torso(48)
},.677),5,127)
const concentrate=[11,71,134].map((a):Pose=>({
  ...legs([.809,-.16,1],[.02,-1,.03],toes(27)),...torso(37),
  ...left([.011,-.91,.121],arc(a,-22),[.53,-1,.23],[.25,-1,.16])
}))
const drag=[0,.5,1].map(t=>({
  ...standing(.146,8),...arms([.13,-1,.129-.78*t],arc(18+88*t,3))
}))
const cableCurl=curlPath([.101,-1,.13],0,standing(.168,5),23,141)
const cableBehind=[-4,56,112].map((a):Pose=>({
  ...stride(.803,.242,-.323,16),...torso(6),...left([.104,-1,-.19],arc(a,6))
}))
const resistanceCurl=curlPath([.156,-1,.104],4,standing(.186,11),15,140)
const tricepsCableArms=(a:number,splay=0):Pose=>arms([.122,-1,.06],[splay,-Math.cos(a*Math.PI/180),Math.sin(a*Math.PI/180)])
const lowPull=[97,54,18].map(a=>({
  ...planted(.16,.862,.066,8), ...torso(8),...tricepsCableArms(a)
}))
const ropePress=[96,52,6].map((a,i)=>({
  ...planted(.162,.838,.094,8),...torso(12),...tricepsCableArms(a,-.42+.291*i)
}))
const onePress=[88,41,9].map((a):Pose=>({
  ...standing(.161,11),...torso(5), ...left([.193,-1,-.031],arc(a,-21),[.4,-1,-.09],[-.37,-1,.36])
}))
const bandPush=[101,48,7].map(a=>({
  ...standing(.18,7),...torso(6),...tricepsCableArms(a,.116)
}))
const cableSweep=[82,41,5].map(a=>({
  ...stride(.812,.265,-.293,21),...torso(3),
  ...left([.214,-1,.494],arc(a,-57),[.51,-1,-.04],[-.56,-1,.24])
}))
const kickback=[-8,-32,-53].map((a):Pose=>({
  ...planted(.181,.696,.327,7),...torso(56),
  ...arms([.156,-.61,-.87],arc(a))
}))
const singleKick=[-4,-35,-67].map((a):Pose=>({
  ...torso(77),...left([.371,-.34,-1],arc(a),[.03,-1,.16],[.056,-1,.11]),
  hand:[arc(a),[0,-.17,1]],thigh:[[.26,-1,-.17],[0,-1,.059]],shin:[[.1,-1,-.29],[0,.06,-1]],foot:[front,[0,0,-1]]
}))
const cableKick=[6,-25,-51].map(a=>({
  ...planted(.184,.719,.297,8),...torso(49),...left([.343,-.718,-.81],arc(a,4),[.11,-1,.026],[-.24,-1,.53])
}))
const tricepsMachine=[0,.5,1].map(t=>({
  ...chairLegs,...torso(11),...arms([.25,-1,-.62+.58*t],arc(88-75*t))
}))
const elbowMachine=[136,88,41].map(a=>({
  ...chairLegs,...torso(12),...arms([.11,-.84,.615],arc(a))
}))
const plankPress=[0,.5,1].map((t):Pose=>{
  const pitch=9+13*t
  return {
    ...torso(pitch),thigh:pair([.05,-1,-Math.tan(pitch*Math.PI/180)]),shin:pair([.06,-1,-Math.tan(pitch*Math.PI/180)]),
    offset:[0,0,.89*Math.sin(pitch*Math.PI/180)],
    ...arms([.09,-.42-.57*t,1-.73*t],[.02,.37+.76*t,1-.32*t],[0,1,.072])
  }
})
const wristMotion=(a:number):Pose=>({
  ...legs([.27,-.157,1],[0,-1,.021],toes(12)),...torso(49),
  ...arms([.11,-1,-.41],front,[0,Math.sin(a*Math.PI/180),Math.cos(a*Math.PI/180)])
})
const pinch=[0,.5,1].map((t):Pose=>({
  ...standing(.18,9), ...arms([.23,-1,.08],[.1,-1,0]),scapula:[0,-.021+.025*t,0]
}))
const suitcaseHold=[0,.5,1].map((t):Pose=>({
  ...standing(.193,8),...left([.21,-1,.026],[.086,-1,.018],[.37,-1,.086],[.171,-1,.121]),
  ...torso(4-4*t)
}))

export const gymArms=[
  ex('Dumbbell curl',['biceps'],['forearms'],DB,[1,1,3,10],dbCurl,
    'Stand with one light dumbbell at each side, palms facing forward and elbows under the shoulders.',
    'Keeping upper arms near your ribs, bend both elbows and bring the weights toward your shoulders. Pause and lower fully under control.',
    air.curl,'Avoid swinging your torso, bending the wrists back or throwing the elbows forward.','Use smaller weights and sit upright for extra stability.',{angle:53,aliases:['Bicep curl (Dumbbell)','Dumbbell biceps curl','Biceps curl']}),
  ex('Hammer curl',['biceps','forearms'],['hands'],DB,[1,1,3,10],hammer,
    'Hold the dumbbells beside your thighs with thumbs pointing forward. Stand tall and keep an easy bend in the knees.',
    'Keep palms facing each other through the whole curl. Bring the thumbs toward the shoulders, then lower slowly.',
    air.curl,'Do not rotate the hands at the top or lean back to finish.','Use less weight and curl one hand at a time.',{angle:49,aliases:['Hammer curl (Dumbbell)','Neutral grip curl']}),
  ex('Cross-body hammer curl',['forearms','biceps'],['hands'],DB,[1,3,2,10],crossHammer,
    'Hold a dumbbell at your left side with the palm facing the thigh. Keep the elbow just in front of the ribs.',
    'Curl diagonally toward the opposite side of the chest, thumb leading. Stop before your shoulder rotates, then reverse slowly.',
    air.curl,'Move from the elbow without twisting your trunk or bending your wrist.','Use a lighter weight and curl straight ahead.',{...one,angle:23,aliases:['Pinwheel curl']}),
  ex('Alternating dumbbell curl',['biceps'],['forearms','obliques'],DB,[1,2,2,10],alt,
    'Stand with a dumbbell at each side and your shoulders relaxed. Start with the left palm facing forward.',
    'Curl the left dumbbell toward the shoulder as the right stays still. Lower the left before curling the right. Count a curl on each arm as one rep.',
    air.curl,'Do not rock side to side or let the resting arm swing.','Set one weight down and finish a side at a time.',{angle:43,seconds:60,aliases:['Alternating bicep curl']}),
  ex('Seated dumbbell curl',['biceps'],['forearms'],DBbench,[1,2,2,12],seatedCurl,
    'Sit at the edge of a flat bench, feet planted and arms hanging clear of the pad. Hold dumbbells with palms forward.',
    'Curl both hands toward the front of the shoulders without leaving the seat. Lower for two steady counts.',
    air.curl,'Avoid rounding the shoulders or rocking on the bench.','Choose a lighter pair and keep your feet a little wider.',{...seated,angle:41,aliases:['Seated bicep curl (Dumbbell)']}),
  ex('Barbell curl',['biceps'],['forearms','hands'],BB,[1,1,3,9],bbCurl,
    'Take an underhand shoulder-width grip on a light bar. Stand tall with the bar in front of your thighs.',
    'Keep both elbows near the waist as the bar rises toward your chest. Lower along the same arc until the elbows are nearly straight.',
    air.curl,'Avoid arching your back or letting the bar slip into bent fingers.','Use lighter dumbbells with a comfortable wrist angle.',{angle:49,aliases:['Bicep curl (Barbell)','Standing barbell curl']}),
  ex('EZ-bar reverse curl',['forearms','biceps'],['hands'],['EZ bar'],[2,3,2,10],ezReverse,
    'Choose a light EZ bar and take a comfortable overhand grip on its angled sections. Set the wrists straight.',
    'Lift the bar by bending the elbows with the backs of the hands facing upward. Lower until the arms are comfortably long.',
    air.curl,'Avoid letting your wrists droop. Use substantially less weight than a regular curl.','Use a light hammer curl if the grip strains your wrists.',{angle:52,aliases:['Reverse curl (EZ Bar)','Reverse grip curl']}),
  ex('Incline dumbbell curl',['biceps'],['forearms'],DBbench,[2,2,2,9],inclineCurl,
    'Set a backrest to a modest recline. Let two light dumbbells hang at your sides with palms forward and your back supported.',
    'Hold the upper arms still while you curl. Lower until the elbows are almost straight, keeping a comfortable shoulder position.',
    air.curl,'Avoid forcing your arms behind your body. Stop if the fronts of the shoulders feel strained.','Raise the backrest closer to upright.',{...seated,angle:55,aliases:['Incline curl (Dumbbell)']}),
  ex('Preacher curl',['biceps'],['forearms'],['EZ bar','bench'],[2,2,2,10],preacherCurl,
    'Adjust the preacher bench so both upper arms rest fully on the pad and you can reach the cradles with elbows slightly bent. Take an underhand grip on a light EZ bar.',
    'Curl the bar toward the shoulders while keeping both upper arms on the pad. Lower slowly and stop short of locking the elbows.',
    air.curl,'Avoid bouncing out of the bottom or leaning back. Set the bar into both cradles before letting go. Get help if you have to overstretch to reach them.','Choose a lighter load or a supported curl machine.',{...seated,support:'elbow',angle:57,aliases:['Preacher curl (EZ bar)','EZ bar preacher curl']}),
  ex('Spider curl',['biceps'],['forearms'],DBbench,[2,4,2,9],spider,
    'Lie chest-down against an incline bench, feet braced and arms hanging freely beyond the sides. Hold light dumbbells with palms forward.',
    'Keep the elbows below your shoulders as you curl toward the upper chest. Pause without moving the shoulders, then lower deliberately.',
    air.curl,'Keep the head clear of the bench and avoid swinging your shoulders.','Use a seated dumbbell curl with a lighter pair.',{position:'prone',angle:57,support:'chest',aliases:['Spider curl (Dumbbell)']}),
  ex('Concentration curl',['biceps'],['forearms'],DBbench,[1,2,2,10],concentrate,
    'Sit with your feet apart on a bench. Lean forward and brace the back of your left upper arm lightly against the inside of the left thigh.',
    'Curl the weight toward your chest while keeping your upper arm supported. Squeeze gently, then lower without locking the elbow.',
    air.curl,'Place the upper arm against the soft thigh, clear of the kneecap. Avoid twisting the wrist at the top.','Use a very light weight or an unloaded practice curl.',{...seated,...one,angle:26,aliases:['Concentration curl (Dumbbell)']}),
  ex('Dumbbell drag curl',['biceps'],['forearms','upper back'],DB,[2,4,2,9],drag,
    'Stand tall with dumbbells in front of the thighs and palms facing forward. Rest the shoulders down.',
    'Let the elbows drift back a little as the dumbbells travel close to your shirt. Pause near the lower ribs and reverse the path.',
    air.curl,'Stop if the upper arm position bothers the shoulder. Avoid arching or using a shrug.','Try a regular curl with the elbows at your sides.',{angle:67,aliases:['Drag curl']}),
  ex('Cable curl',['biceps'],['forearms'],cable,[1,2,3,10],cableCurl,
    'Face a low cable with a short bar. Stand far enough back to feel slight tension with the arms nearly straight and palms up.',
    'Curl from the elbows until the bar reaches the lower chest. Keep shoulders quiet as you return to the start.',
    air.curl,'Keep the cable clear of the shins. Avoid leaning backward or pulling your elbows forward.','Use a lighter setting and keep a soft elbow at the bottom.',{angle:59,aliases:['Bicep curl (Cable)','Cable biceps curl']}),
  ex('Behind-body cable curl',['biceps'],['forearms'],cable,[2,4,2,9],cableBehind,
    'Face away from a low cable with the handle in your left hand. Step only far enough ahead for the upper arm to trail the ribs slightly.',
    'Curl your palm toward the left shoulder while the elbow stays still. Return until you feel mild tension, without forcing a stretch.',
    air.curl,'Keep this range small. Avoid letting the cable pull your shoulder back or your elbow into lockout.','Face the cable for a traditional curl.',{...one,angle:66,aliases:['Bayesian curl','Bayesian cable curl']}),
  ex('Resistance band curl',['biceps'],['forearms','hands'],band,[1,2,2,12],resistanceCurl,
    'Stand on the middle of a long band with both shoes. Check for wear, hold both ends with palms forward and keep tension light.',
    'Bend the elbows until your hands approach shoulder height. Resist the pull of the band on the way down.',
    air.curl,'Keep the band secure underfoot. Avoid dropping the hands suddenly or driving the elbows ahead.','Use a longer length of band for less resistance.',{angle:41,aliases:['Bicep curl (Band)']}),
  ex('Triceps pressdown',['triceps'],['forearms'],cable,[1,1,3,10],lowPull,
    'Attach a short bar to a high pulley. Take an overhand grip and tuck both elbows near your sides. Stand a small step back.',
    'Straighten your elbows to move the handle toward the thighs. Pause with long arms and let the bar rise just above waist height.',
    air.push,'Keep your elbows still. Avoid folding over the bar, locking hard or bending your wrists.','Use less resistance or switch to a rope grip.',{angle:61,aliases:['Triceps pushdown','Triceps pushdown (Cable)','Cable pressdown']}),
  ex('Rope triceps pushdown',['triceps'],['forearms','hands'],cable,[1,1,3,10],ropePress,
    'Hold both ends of a rope on a high pulley, palms facing in. Hinge slightly forward with elbows beside your ribs.',
    'Extend the elbows and separate the ends just outside the thighs. Let the hands come back together as the elbows fold.',
    air.push,'Keep shoulders relaxed. Do not spread the hands so far that your elbows flare outward.','Keep the rope ends closer together and lower the resistance.',{angle:37,aliases:['Triceps rope pressdown','Triceps rope pushdown']}),
  ex('Single-arm pressdown',['triceps'],['forearms'],cable,[1,2,2,10],onePress,
    'Face a high pulley with a single handle in the left hand. Set your left elbow under the shoulder and hold your ribs still.',
    'Push the handle toward the outside of your left thigh. Let the forearm rise slowly until the elbow is at a right angle again.',
    air.push,'Keep your upper arm steady and your wrist in line with the forearm. Do not rotate your body.','Use the lowest setting or a two-handed pressdown.',{...one,angle:50,aliases:['Single arm triceps pushdown']}),
  ex('Band triceps extension',['triceps'],['forearms'],band,[1,3,2,12],bandPush,
    'Check a long band and fasten it securely overhead. Face the anchor, take one end per hand and keep the elbows at your sides.',
    'Straighten the arms beside your thighs. Resist the elastic as the forearms rise back to a comfortable right angle.',
    air.push,'Keep the band out of line with the face. Avoid jerking your upper arms backward.','Use less tension and limit the bottom range.',{angle:57,aliases:['Banded triceps pressdown']}),
  ex('Cross-body cable extension',['triceps'],['forearms','obliques'],cable,[2,4,2,10],cableSweep,
    'Stand with a high pulley on your right. Hold the handle in your left hand with your left forearm crossing your abdomen and elbow tucked.',
    'Straighten the left elbow along a diagonal toward the left hip. Pause just short of locking and slowly return across your body.',
    air.push,'Keep the cable clear of your neck. Avoid turning the trunk or wrenching the shoulder back.','Choose a light single-arm pressdown facing the cable.',{...one,angle:23,aliases:['Crossbody triceps pushdown']}),
  ex('Dumbbell triceps kickback',['triceps'],['shoulders','lower back'],DB,[2,2,2,10],kickback,
    'Hold two light dumbbells and hinge forward with soft knees. Draw your upper arms alongside your torso with forearms hanging down.',
    'Keep your upper arms still and straighten both elbows so the hands move behind you. Pause briefly and fold the forearms down.',
    'Breathe out as the arms extend. Inhale as they fold.','Do not swing the weights or force your elbows above your back. Keep the spine long.','Support one arm on a stable bench and work one side at a time.',{angle:67,aliases:['Triceps extension (Dumbbell)','Triceps kickback']}),
  ex('Bench-supported kickback',['triceps'],['shoulders'],DBbench,[1,3,2,10],singleKick,
    'Brace your right hand and knee on a flat bench with the left foot planted wide. Hold a light weight in your left hand, elbow near the waist.',
    'With the upper arm level with the torso, straighten the left elbow until the arm is long. Lower the forearm slowly.',
    'Exhale through the extension. Inhale on the way down.','Keep your shoulder still. Pause before the elbow locks and avoid twisting at the waist.','Practice with no weight or a lighter dumbbell.',{...one,position:'kneeling',support:'knee',angle:71,aliases:['Single arm triceps kickback']}),
  ex('Cable kickback',['triceps'],['upper back','obliques'],cable,[2,4,2,10],cableKick,
    'Clip a single handle to a low pulley. Take the handle in your left hand and hinge toward the machine. Keep your upper arm beside your ribs and elbow bent.',
    'Straighten the left arm back against light tension. Slowly let the forearm travel forward without moving your shoulder.',
    'Exhale to straighten. Inhale to return.','Leave room for the cable to pass beside the knee. Avoid rounding or jerking your back.','Use a light supported dumbbell kickback.',{...one,angle:63,aliases:['Triceps kickback (Cable)']}),
  ex('Seated dip machine',['triceps','chest'],['shoulders'],machine,[1,3,3,9],tricepsMachine,
    'Sit with feet firmly supported. Set the handles at your sides so your upper arms start close to the torso in a comfortable bend.',
    'Press both handles down toward your hips. Pause with the elbows just short of straight and control the handles up.',
    air.push,'Avoid letting the shoulders roll forward, lifting off the seat or allowing a deep stretch at the bottom.','Use a lighter setting or a cable pressdown.',{...seated,angle:44,aliases:['Triceps dip (Machine)']}),
  ex('Triceps extension machine',['triceps'],['forearms'],machine,[1,3,2,10],elbowMachine,
    'Set your seat so the elbow joints line up with the pivots. Support the upper arms on the pad and grip the handles lightly.',
    'Straighten the elbows against the machine. Keep the upper arms supported, then allow the handles to return slowly.',
    air.push,'Do not drive your body into the pads or snap the elbows straight.','Use a smaller elbow range with minimum resistance.',{...seated,angle:57,support:'elbow',aliases:['Triceps extension (Machine)']}),
  ex('Wall triceps extension',['triceps'],['shoulders','abs'],['wall'],[1,4,2,8],plankPress,
    'Place both palms against a wall at roughly eye height and step back slightly. Keep your elbows pointing down and your whole body in line.',
    'Bend just the elbows to bring the forearms toward the wall. Keep your head clear. Extend the arms slowly to move your body away.',
    air.push,'Stay close enough to work without wrist or elbow strain. Keep the abdomen firm and avoid flaring your elbows.','Stand closer to the wall and make a smaller bend.',{angle:70,support:'hands',aliases:['Bodyweight wall extension']}),
  ex('Seated wrist curl',['forearms'],['hands'],DBbench,[1,2,2,12],
    [-19,0,29].map(wristMotion),
    'Sit with forearms supported along your thighs, palms up and wrists just beyond your knees. Use very light dumbbells.',
    'Bend the wrists so your palms curl toward the forearms. Lower slowly through a small, comfortable arc.',
    'Exhale as your palms rise and inhale to lower.','Keep the forearms still. Maintain a closed grip and never force a deep wrist stretch.','Try empty hands, keeping the forearms supported.',{...seated,angle:61,aliases:['Wrist curl (Dumbbell)']}),
  ex('Seated reverse wrist curl',['forearms'],['hands'],DBbench,[1,3,2,12],
    [-29,0,21].map(wristMotion),
    'Rest your forearms on the thighs with palms down and wrists clear of the knees. Choose very light weights.',
    'Lift the backs of the hands gently. Pause with wrists slightly extended and lower without moving the elbows.',
    air.lift,'Avoid a large range or a tight, painful grip. Keep your upper arms relaxed.','Use no weights and a smaller arc.',{...seated,angle:52,aliases:['Wrist extension (Dumbbell)']}),
  ex('Plate pinch hold',['hands','forearms'],['traps'],['plates'],[2,4,2,1],pinch,
    'Stand on a clear floor in closed shoes. Hold one small, light plate in each hand with the fingers on one side and thumb on the other.',
    'Stand tall with arms beside the hips and keep a steady pinch. Stop well before the plates begin to slip and set them down carefully.',
    air.hold,'Keep the plates well away from your toes. Avoid slick or awkwardly large plates.','Use a thin, light plate or hold small dumbbells with a full grip.',{angle:31,timed:true,seconds:15,aliases:['Plate pinch']}),
  ex('Suitcase hold',['obliques','forearms'],['hands','traps'],DB,[1,3,2,1],suitcaseHold,
    'Take one manageable dumbbell in the left hand. Stand with feet hip-width and shoulders level.',
    'Draw yourself tall and keep the weight just outside your left thigh. Resist leaning toward or away from it. Hold, set it down slowly and switch.',
    air.hold,'Keep the ribs over the hips. Stop before the grip tires or the shoulder starts to drop.','Use a lighter dumbbell or halve the hold time.',{...one,angle:14,timed:true,seconds:20})
]
