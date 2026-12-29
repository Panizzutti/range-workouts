import {
 exercise as e, arms, restR, reach, chair, chairOpts, one, flow,
 sideOpts, onSide, front, tip, lean, plantedReach, type Limb
} from './upper-poses'
import type { Pose, V } from './types'

const shrug=(d:number):Pose=>({
 ...chair(arms([[.21,-1,.026],[.033,-1,.17]])),scapula:[0,d,0]
})
const cradled=(a:number)=>{
 const supported=arms([[-.084,-1,.526],[-.92,.17,.46]],
   reach([.056,-.346,.203],[-.82,-1,.89],[.85,.39,-.205],-1))
 return {...supported,...tip(a)}
}
const benchSlide=(a:number,x:number):Pose=>{
 const p=chair({},0,-a)
 const hand:V=[1,0,.196]
 const other=plantedReach(p,[-.149,.634,.221],[-.59,-1,-.38],front,-1)
 // Use the chair leg chain to keep the forearm level at bench height.
 const floorToHip=.09+.44/Math.hypot(1,.08)+.45*.03/Math.hypot(.1,.03,1)
 const elbowY=.786-floorToHip-.55*p.spine![1]-.2*p.shoulders![1]
 const dx=x*.315
 const dz=Math.sqrt(Math.max(.0001,.315**2-dx**2-elbowY**2))
 return {...p,...arms([[dx,elbowY,dz],hand],other)}
}
const benchFan=(angle:number):Pose=>{
 const a=angle*Math.PI/180
 return {...chair(),...arms([[.154,-1,.165],[Math.sin(a),0,Math.cos(a)]],
    reach([-.165,-.455,.245],[-.39,-1,-.26],front,-1))}
}
const assisted=(y:number,z:number)=>{
 const l=reach([.071,y,z],[.51,-1,-.08],[.06,.39+y,.82])
 const r=reach([-.044,y-.062,z-.021],[-.59,-1,.02],[.89,.32,.11],-1)
 return chair(arms(l,r))
}
const wheel=(a:number)=>{
 const side=(s:1|-1):Limb=>{
  const [x,y]=lean(a)([s*.218,0,0])
  return reach([x,y-.134,.455],[.66*s,-1,.065],[-.088*s,.06,1],s)
 }
 return arms(side(1),side(-1))
}
const comb=(w:V,h:V)=>arms(reach(w,[.96,-.41,.4],h),restR)
const rail=(a:number,v:V)=>{
 const p=onSide({},a)
 return {...p,scapula:[0,0,.2*Math.sin(-a*Math.PI/180)] as V,
  ...arms([v,[-.06,-.53,1]],[[-.64,-.045,.76],[.42,-.01,.92]])}
}
const supportedBench={
 ...one,...flow,...chairOpts,gear:['chair','bench','towel'] as ('chair'|'bench'|'towel')[],
 support:'forearm' as const
}

export const comfort=[
  e('chair-shrug','Seated shoulder lift and release','traps',['neck','shoulders'],
    [shrug(0),shrug(.053),shrug(.017),shrug(-.009)],
    'Sit on a stable armless chair with both feet flat. Let your hands hang freely beside the seat.',
    'Float both shoulders a little toward your ears. Pause, then let the weight of the arms carry the shoulders slowly back down.',
    'Keep the chin level and elbows relaxed. Avoid squeezing the neck or pushing down on the chair.',
    'Leave the hands in your lap and make the lift barely visible.',
    {...chairOpts,kind:'release',angle:18,rarity:1,seconds:30,aliases:['Unweighted shoulder shrugs','Trap relaxation'],breathe:'Inhale as the shoulders float upward. Let them settle over a comfortable exhale.'}),
  e('neck-cradle','Arm-supported neck stretch',['neck','traps'],'shoulders',
    [cradled(0),cradled(13)],
    'Stand with one forearm across your waist. Rest the weight of that elbow in the opposite palm and let the supported shoulder soften.',
    'Tip your ear a little away from the supported elbow. Keep your eyes forward and pause as you feel a light stretch between that shoulder and ear.',
    'Do not lift the elbow into a shrug or reach for the head. Return upright for dizziness, tingling or pain into the arm.',
    'Keep the head level and simply let the weight of the elbow settle in your hand.',
    {...one,angle:14,rarity:4,seconds:18,aliases:['Supported upper trapezius stretch','Unloaded neck side bend']}),
  e('bench-side-slide','Supported sideways arm slide',['shoulders','lats'],'obliques',
    [benchSlide(0,.141),benchSlide(7,.42),benchSlide(15,.636)],
    'Sit beside a broad stable bench at elbow height. Rest the forearm sideways on it with the hand on a folded towel and both feet planted.',
    'Slide the towel away to the side. Allow the ribs to lean slightly that way as your upper arm moves away from the body, then slide back.',
    'Stay well inside the bench edge and keep both sitting bones heavy. Never put body weight on the sliding hand.',
    'Move only a few centimeters with the forearm pointing diagonally forward.',
    {...supportedBench,angle:19,rarity:4,seconds:25,aliases:['Table abduction slide','Lateral shoulder table slide']}),
  e('bench-fan','Supported forearm fan','shoulders','upper back',
    [benchFan(0),benchFan(19),benchFan(39)],
    'Sit beside a stable bench near elbow height. Let one forearm rest on it, elbow close to your side and hand on a folded towel pointing ahead.',
    'Keep the elbow in place and slide the towel outward in a small arc. Let the upper arm turn in its socket and return the hand to the front.',
    'Keep the wrist straight and stay clear of the bench edge. Do not swivel your body to move the hand farther.',
    'Fan the hand outward only a few degrees with the elbow supported.',
    {...supportedBench,angle:34,rarity:4,seconds:25,aliases:['Tabletop shoulder external rotation','Seated towel arc']}),
  e('chair-helping-hand','Assisted forward shoulder lift','shoulders','lats',
    [assisted(-.323,.33),assisted(-.139,.49),assisted(.05,.52),assisted(.243,.428)],
    'Sit on a steady chair and let one arm reach forward at a low angle. Slip your other palm under that forearm just above the wrist.',
    'Let the supporting hand share the weight as both hands rise together toward eye level. Keep the elbow a little bent and lower the arm slowly.',
    'Keep the ribs still and the wrist loose. Stop the lift before the shoulder hikes up or pinches.',
    'Keep the movement below chest height and bend the working elbow further.',
    {...one,...flow,...chairOpts,angle:55,rarity:2,seconds:30,aliases:['Active assisted shoulder flexion','Self-assisted arm elevation']}),
  e('towel-wheel','Towel steering wheel','shoulders',['forearms','upper back'],
    [wheel(0),wheel(24),wheel(0),wheel(-24)],
    'Stand with a rolled hand towel held horizontally in front of your chest, hands about shoulder-width apart and elbows soft.',
    'Imagine turning a steering wheel a short way. Raise one end as the other lowers, keeping the center of the towel in front of your chest. Pass through level to the other side.',
    'Use a light grip without pulling hard on the towel. Keep the wrists in line with the forearms and the hips still.',
    'Bring the towel closer to your body and use smaller turns.',
    {...flow,gear:['towel'],angle:16,rarity:4,seconds:30,aliases:['Steering wheel shoulder mobility','Towel tilts']}),
  e('hair-comb','Hand-to-crown sweep','shoulders','triceps',
    [comb([.245,.085,.224],[-.58,.82,-.47]),comb([.214,.22,.174],[-.67,.65,-.65]),comb([.139,.342,.065],[-.67,-.025,-.75])],
    'Stand with one elbow bent and your hand in front of the ear on the same side. Let the other arm rest.',
    'Trace an arc just outside your hairline and over the crown, as if combing your hair. Ease back along the same path.',
    'Keep your gaze level. Do not tilt the head toward your hand or push the elbow behind the shoulder.',
    'Trace only the first part of the arc, from cheek to temple.',
    {...one,...flow,angle:27,rarity:3,seconds:25,aliases:['Combing hair shoulder mobility','Grooming reach']}),
  e('side-glide','Side-lying shoulder blade reach',['upper back','shoulders'],'chest',
    [rail(3,[.21,-.51,1]),rail(-7,[.034,-.65,1])],
    'Lie on your side with the head supported on a folded towel. Bend your knees and reach both arms out in front of your chest, top hand above the lower one.',
    'Reach the upper fingertips just beyond the lower hand. Feel the top shoulder blade slide around your ribs. Let it glide back without turning your chest open.',
    'Keep the lower shoulder comfortable and the neck supported. Avoid forcing the upper arm into a long stretch.',
    'Keep the upper elbow bent and slide the hand a shorter distance along the lower forearm.',
    {...one,...flow,...sideOpts,gear:['towel'],support:'head',angle:36,rarity:4,seconds:30,aliases:['Side-lying scapular protraction','Shoulder blade slide']}),
]
