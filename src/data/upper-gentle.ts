import {
  exercise as e, arms, restR, reach, up, front, chair, chairOpts,
  back, supineOpts, one, flow, bothFlow, lean, pitch, plantedReach,
  type Limb
} from './upper-poses'
import type { V } from './types'

// Small movements stay near the front of the body so that the wrist paths,
// the hand doing the supporting and the relaxed shoulders remain visible.
const dart = (hand:V) => {
 const p=chair({},18)
 const left=plantedReach(p,[.155,.648,.49],[.09,-1,-1],hand)
 const right=plantedReach(p,[-.14,.633,.248],[-.59,-1,-.38],front,-1)
 return {...p,...arms(left,right)}
}
const prayerTilt=(a:number)=>{
 const f=lean(a)
 const side=(s:1|-1):Limb=>{
  const [x,y]=f([s*.029,0,0])
  return reach([x,y-.154,.255],[s,-.61,.17],f(up),s)
 }
 return arms(side(1),side(-1))
}
const thumbSide=(hand:V)=>arms([[.042,-1,.17],[-.186,.15,1],hand],
 reach([.042,-.354,.195],[-.74,-1,.12],[.87,.46,.54],-1))
const turnStick=(x:number)=>arms([[.13,-1,.088],front,[x,0,1]],restR)
const shake=(x:number,z:number)=>arms([[.29,-1,.081],[.06+x*.21,-.88,.59],[x,-.99,z]],
  [[-.29,-1,.081],[-.06+x*.21,-.88,.59],[x,-.99,1.12-z]])
const knot=(x:number,y:number,a:number,b:number) => {
 const side=(s:1|-1) => reach([x+.056*s,y-.12,.415],[s*.54,-1,-.05],[a-.54*s,b,.91],s)
 return arms(side(1),side(-1))
}
const flat:Limb=[[1,-.295,.237]]
const ripple:Limb=[[1,-.295,.237],[1,-.295,.237],[.75,.68,.26]]
const wristPeak:Limb=[[1,-.295,.237],[1,.18,.237],[1,-.78,.26]]
const elbowPeak:Limb=[[1,.085,.237],[1,-.71,.237],[1,-.22,.26]]
const wave=(a:Limb,b:Limb)=>arms(a,b.map(d=>[-d![0],d![1],d![2]]) as Limb)
const palmSweep=(z:number)=>arms([[-.05,-1,.13],[-.5,.23,1],[-.34,.26,1]],
  reach([-.058,-.208+.245*(z-.303),z],[-1,-1,.124],[1,-.34,.35],-1))
const cradle=(a:number)=>{
 const v=pitch(-a)(front)
 return arms([[-.089,-1,.381],[-.11,v[1],v[2]]],
   reach([.044,-.347+.235*v[1],.136+.222*v[2]],[-.83,-1,.12],[.83,.41,-.04],-1))
}
const foldedReach=(a:number)=>{
 const v=pitch(a)(front)
 return arms([[-.18,v[1],v[2]],[.084,.62+.016*a,-.8+.022*a],[.29,.23,-.91]],
  reach([.029,.302*v[1]-.061,.311*v[2]+.027],[-.8,-1,.32],[.91,.25,-.11],-1))
}
const armStroke=(t:number)=>arms([[-.31,-.39,1],[-.81,.38,.45]],
  reach([.046+.036*t,-.191+.059*t,.235-.038*t],[-.71,-1,.69],[1,.23,-.315],-1))
const easyElbows=(v:V)=>back(arms([[.48,-1,-.209],v]))
const brake=(v:V)=>arms([[.85,-.54,.48],[.89,-.48,.46],v])

export const gentleArms=[
  e('dart-wrist','Dart thrower’s wrist glide','forearms','hands',
    [dart([-.269,.399,1]),dart(front),dart([.27,-.38,1])],
    'Sit on a steady chair and rest one forearm along your thigh with the hand free just past the knee. Face your palm mostly down.',
    'Lift the thumb side of the hand slightly toward you. Sweep diagonally down toward the little finger side, then retrace the same short path.',
    'Keep your elbow quiet and your hand empty. Stop if your wrist catches, locks or clicks painfully.',
    'Rest both forearms on the thighs and make a much shorter diagonal.',
    {...one,...flow,...chairOpts,angle:40,rarity:5,seconds:20,aliases:['Dart thrower motion','Diagonal wrist mobility']}),
  e('prayer-tilt','Prayer wrist tilts',['hands','forearms'],'shoulders',
    [prayerTilt(0),prayerTilt(19),prayerTilt(0),prayerTilt(-19)],
    'Bring the palms together in front of your lower chest, fingers pointing upward and elbows loose.',
    'Tip your fingertips a little toward one shoulder while keeping the heels of your hands near the center. Return upright and tip the other way.',
    'Keep the palms light against each other. Do not bend the fingers back or force a wrist sideways.',
    'Let the palms separate slightly and tip the fingers just a few degrees.',
    {...flow,angle:15,rarity:4,seconds:20,aliases:['Side prayer wrists','Joined hand tilts']}),
  e('thumb-wrist','Thumb-side wrist stretch','forearms','hands',
    [thumbSide([-.186,.15,1]),thumbSide([-.17,-.26,1])],
    'Bend one elbow at your side with the thumb facing up. Cradle the underside of that forearm in your other hand.',
    'Keep the thumb loose. Tip the little finger edge of the hand toward the floor under its own power, stopping at a gentle pull along the thumb side.',
    'Leave the thumb outside the fingers. Stop for tingling, a sharp tug or pain at the base of the thumb.',
    'Move only from slightly thumb-up to a straight wrist without dipping below it.',
    {...one,angle:57,rarity:4,seconds:15,aliases:['Gentle ulnar deviation stretch','Radial wrist stretch']}),
  e('dowel-turn','Balanced dowel forearm turn','forearms',['hands','biceps'],
    [turnStick(0),turnStick(.073),turnStick(0),turnStick(-.073)],
    'Stand with one elbow at your side and your forearm level. Hold a short, very light dowel upright at its midpoint, with clear space around it.',
    'Rotate the forearm to tip the top of the dowel a little outward. Return to vertical and tip inward, keeping the wrist nearly straight.',
    'Do not hold the end of the stick or use a weighted tool. Avoid bending the wrist to add range.',
    'Try the same turn with an empty hand, following the thumb with your eyes.',
    {...one,...flow,gear:['dowel'],angle:16,rarity:4,seconds:25,aliases:['Forearm pronation and supination','Dowel rotation for wrists'],breathe:'Breathe evenly and use only enough grip to keep the stick secure.'}),
  e('hand-shake','Loose hand shakeout','hands','forearms',
    [shake(0,.56),shake(.28,.29),shake(-.27,.83),shake(.26,.26),shake(-.24,.78),shake(0,.56)],
    'Stand with your arms hanging a little away from the hips, elbows soft and hands open.',
    'Move your forearms just enough to let the hands sway loosely from side to side. Let the fingers follow, then gradually settle.',
    'Use a small, easy motion. Avoid whipping the hands or snapping the elbows straight.',
    'Keep the forearms still and let the hands sway through a tiny arc.',
    {...bothFlow,angle:29,rarity:2,seconds:20,aliases:['Wrist shake out','Grip release']}),
  e('wrist-eight','Joined-hand figure eight',['forearms','hands'],'shoulders',
    [knot(0,0,0,0),knot(.054,.039,.127,.218),knot(.088,0,.196,0),knot(.054,-.039,.127,-.218),
     knot(0,0,0,0),knot(-.054,.039,-.127,.218),knot(-.088,0,-.196,0),knot(-.054,-.039,-.127,-.218),knot(0,0,0,0)],
    'Cup one hand loosely over the other in front of the chest. Let your elbows hang below the hands.',
    'Draw a small sideways figure eight with the knuckles. Let both wrists bend a little as your hands round each loop, passing through the same middle point.',
    'Keep your fingers loose and your shoulders still. Shrink the loops if a wrist feels compressed.',
    'Uncup the hands and trace a single small loop in front of you.',
    {...flow,angle:13,rarity:4,seconds:30,aliases:['Clasped wrist infinity circles']}),
  e('arm-wave','Traveling arm wave',['shoulders','forearms'],'hands',
    [wave(flat,flat),wave(ripple,flat),wave(wristPeak,flat),wave(elbowPeak,flat),
      wave(flat,elbowPeak),wave(flat,wristPeak),wave(flat,ripple),wave(flat,flat)],
    'Open your arms wide just below shoulder height with palms down and elbows unlocked. Make sure both sides are clear.',
    'Lift the fingers of one hand, then its wrist and elbow in sequence. Pass the rise to the other elbow, wrist and fingers. Reverse the wave slowly.',
    'Stay below any shoulder pinch. Avoid locking the elbows or snapping a wrist to make the wave larger.',
    'Keep the elbows low and pass the wave between your hands in front of your chest.',
    {...flow,angle:8,rarity:5,seconds:30,aliases:['Dance arm wave','Arm undulation'],breathe:'Breathe naturally as the wave travels. Let the tops of your shoulders relax.'}),
  e('palm-sweep','Open palm self-massage','hands','forearms',
    [palmSweep(.282),palmSweep(.33),palmSweep(.383)],
    'Stand with one elbow at your side and your palm open to the ceiling. Lay the finger pads of the other hand lightly across the palm.',
    'Stroke gently from the padded heel of the palm toward the base of the fingers. Lift off, return to the start and repeat.',
    'Stay clear of the wrist crease and avoid pressing into sore joints. Stop for burning or tingling.',
    'Use a very light, still touch over the fleshy base of the thumb.',
    {...one,kind:'release',angle:36,rarity:3,seconds:25,aliases:['Palm rub','Hand massage']}),
  e('cradled-elbow','Supported elbow bend',['biceps','triceps'],'forearms',
    [cradle(-20),cradle(11),cradle(42),cradle(63)],
    'Let one upper arm rest close to your side, elbow bent. Slip your other palm just under the forearm near the wrist.',
    'Bend the elbow to bring your hand closer to the front of your shoulder. Let the lower hand carry a little of the weight as you slowly open the elbow again.',
    'Keep the moving wrist straight. Never press the forearm toward the shoulder or pull the elbow straight.',
    'Try a short bend in the middle of the range with the upper arm resting against your ribs.',
    {...one,...flow,angle:31,rarity:3,seconds:25,aliases:['Active assisted elbow flexion','Cradled arm curl'],breathe:'Exhale gently as the hand rises and inhale as you ease back down.'}),
  e('elbow-cradle','Supported low triceps stretch','triceps','shoulders',
    [foldedReach(22),foldedReach(11),foldedReach(0)],
    'Bend one elbow in front of you with that hand near the side of your face. Rest the other palm under the upper arm just above the elbow.',
    'Lift the bent elbow only to shoulder height while your hand drifts toward the same shoulder. Pause at a gentle stretch behind the upper arm.',
    'Keep your head still. Do not push up on the elbow or force the hand behind your neck.',
    'Keep the elbow at chest level and simply let the forearm fold toward you.',
    {...one,angle:22,rarity:4,seconds:20,aliases:['Chest-height triceps stretch','Low elbow fold stretch']}),
  e('triceps-stroke','Back-of-arm palm release','triceps','shoulders',
    [armStroke(0),armStroke(1)],
    'Bring one bent arm a little across your chest. Cup the fleshy back of that upper arm with your opposite hand.',
    'Glide your finger pads slowly up the middle of the triceps, then back toward the starting point. Keep the arm loose in your hand.',
    'Stay away from the armpit, the inner edge of the arm and the tip of the elbow. Release for any tingling.',
    'Use an open palm for a few seconds of very light contact at the middle of the upper arm.',
    {...one,kind:'release',angle:26,rarity:4,seconds:25,aliases:['Self triceps massage']}),
  e('resting-elbows','Supported biceps lengthener','biceps','forearms',
    [easyElbows([.31,-.46,.95]),easyElbows([.36,-.81,.52]),easyElbows([.4,-1,-.066])],
    'Lie face up with knees bent and feet planted. Let your upper arms rest a short distance from your sides with elbows bent and palms facing you.',
    'Turn the palms toward the ceiling as you unfold the elbows. Let the forearms settle near the floor and feel the front of each elbow lengthen.',
    'Keep a little softness in the elbows. Do not press the backs of the hands into the floor.',
    'Leave a comfortable bend in both elbows and support the forearms on folded towels.',
    {...supineOpts,angle:38,rarity:3,seconds:25,aliases:['Lying elbow extension stretch','Supine biceps stretch']}),
  e('wide-palm','Low V palm reach',['forearms','biceps'],['hands','chest'],
    [brake([.89,-.48,.46]),brake([.78,-.67,-.11]),brake([.49,-.74,-.49])],
    'Open your arms to a low V slightly in front of you. Turn the palms forward and keep a small bend at the elbows.',
    'Let the fingers travel gently toward the floor as the heels of the hands press outward. Pause at the first mild pull along the inner forearms.',
    'Keep your neck neutral and do not force the shoulders down. Release at once for pins and needles or a sharp tug.',
    'Keep the elbows closer to your sides and move the hands only a little.',
    {angle:21,rarity:3,seconds:15,aliases:['Wide arm wrist flexor stretch']}),
]
