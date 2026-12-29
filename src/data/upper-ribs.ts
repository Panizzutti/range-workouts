import {
 exercise as e, arms, restR, reach, chair, chairOpts, one, flow, pair,
 front, up, wallOpts, body, stride, pitch, supineOpts, back, belly,
 bellyOpts, seatedOpts, type Limb, mirror, plantedReach
} from './upper-poses'
import type { Pose, V } from './types'

const opposite=(v:Limb)=>v.map(d=>mirror(d!)) as Limb
const sky:Limb=[[.145,.84,.42],[-.045,.95,.32],[.063,.35,.79]]
const earth:Limb=[[.345,-1,.22],[.039,-1,.13],[.78,-.41,.63]]
const meeting=arms(reach([.12,-.277,.279],[1,-.72,.05],[-.56,.18,.89]))
const passing:Limb=[[.49,-.31,.84],[-.26,.94,.47],[-.52,.62,.48]]
const lower:Limb=[[.38,-1,.241],[-.21,-.46,.92],[.061,-.19,1]]
const flank=(a:number,s:number)=>{
 const p=chair({},0,a)
 const left=body(arms(reach([.19+s,-.276,.107],[1,-.68,-.14],[-.85,.29,.416])),0,a)
 const right=plantedReach(p,[-.164,.632,.247],[-.49,-1,-.38],front,-1)
 return {...p,...arms([left.arm![0],left.elbow![0],left.hand![0]],right)}
}
const wallElbows=(d:number,s:number):Pose=>({
 ...body(arms([[.55,-1,d],[.02,.16,1]]),-3),
 scapula:[0,0,s],thigh:pair([.07,-1,.25]),shin:pair([.025,-1,.13])
})
const openWing=(a:number,h:number,l:Limb)=>{
 const p=chair({},h,0,a)
 const left=body(arms(l,restR),h,0,a)
 const right=plantedReach(p,[-.152,.637,.213],[-.81,-1,.09],front,-1)
 return {...p,...arms([left.arm![0],left.elbow![0],left.hand![0]],right)}
}
const seatedLegs:Pose={
 thigh:pair([.415,.178,1]),shin:pair([.397,-.206,1]),foot:pair([.16,1,.28])
}
const forwardCurl=(h:number,c:number):Pose=>({
 ...seatedLegs,...body(arms([[.09,-.064,1]]),h),curve:c,
 neck:pitch(h*1.52)(up),gaze:pitch(h*1.52)(front)
})
const saw=(h:number,t:number,l:V,r:V):Pose=>({
 ...seatedLegs,...body(arms([l],[r]),h,0,t)
})
const crocodile=(d:number,c:number):Pose=>({
 ...belly({...arms([[.29,-1,.178],[-.035,-1,.045]]),neck:[0,.99,.04]},89),
 scapula:[0,d,0],curve:c
})
const roll=(a:number,t:number):Pose=>back({
 ...arms([[-a,0,1]],[[-.57,-1,-.098]]),shoulders:[1,0,t]
})
const sweep=(arm:V,elbow:V=arm,hand:V=elbow)=>({...stride,...arms([arm,elbow,hand])})

export const ribExercises=[
  e('sky-earth','Separate sky and earth',['lats','obliques'],'shoulders',
    [meeting,arms(passing,opposite(lower)),arms(sky,opposite(earth)),arms(passing,opposite(lower)),
     meeting,arms(lower,opposite(passing)),arms(earth,opposite(sky))],
    'Stand with knees soft and hands in front of your waist. Leave space above you and keep your ribs balanced over your hips.',
    'Float one hand high as the other reaches toward the ground. Lengthen gently between the palms, then bring them back to the middle and trade roles.',
    'Keep both heels down and your spine tall. Avoid bracing the wrists or pushing a shoulder into a tight overhead position.',
    'Let the upper palm stop near your forehead and keep the lower one near your waistband.',
    {...flow,angle:18,rarity:4,seconds:35,aliases:['Qigong separate heaven and earth','Alternating high and low palms'],breathe:'Inhale as your hands come together. Let the breath out easily as they separate.'}),
  e('chair-flank','Chair side-rib breathing','obliques',['lats','abs'],
    [flank(0,0),flank(7,0),flank(7,.021)],
    'Sit on a firm chair. Cup the side of your lower ribs with one hand and let the other hand rest on its thigh.',
    'Lean a little away from the cupped ribs. Let them widen gently into your palm with the next breath, then sit tall again.',
    'Use your hand only to feel the movement. Stay evenly seated and avoid squeezing your ribs or taking oversized breaths.',
    'Remain upright with both hands resting over the sides of your lower ribs.',
    {...one,...flow,...chairOpts,angle:23,rarity:4,seconds:30,aliases:['Unilateral costal breathing','Side rib expansion'],breathe:'Inhale softly into the side under your hand. Exhale at your usual pace as you come upright.'}),
  e('wall-elbow-draw','Back-to-wall elbow draw','chest',['shoulders','upper back'],
    [wallElbows(.43,.025),wallElbows(.121,0),wallElbows(-.161,-.016)],
    'Stand with the upper back near a wall and feet a short step forward. Bend the elbows by your sides as if carrying a tray.',
    'Let the elbows drift back toward the wall. Keep the forearms pointing ahead and allow the collarbones to broaden. Rest there for a few easy breaths.',
    'There is no need to touch the wall. Avoid forcing the elbows into it or lifting the lower ribs.',
    'Keep more space behind the elbows and practice a tiny opening across the chest.',
    {...wallOpts,support:'back',angle:53,rarity:3,seconds:20,aliases:['Wall elbow opener','Elbows-back chest stretch']}),
  e('chair-wing','Seated hug to open wing',['chest','upper back'],'obliques',
    [openWing(-12,10,[[-.39,-.45,.89],[-1,.29,-.39]]),
     openWing(1,5,[[.28,-.35,1],[-.062,.159,1]]),
     openWing(26,0,[[1,.07,.29],[.96,.21,.122]])],
    'Sit with feet planted and one hand on its thigh. Wrap the other arm gently across the front of your chest, letting the upper back soften.',
    'Unfold that arm as you sit tall and turn the ribs toward it. Reach out just above shoulder height, then return to the loose half hug.',
    'Let the arm lead without flinging it behind you. Keep both sitting bones heavy and your neck in line with your chest.',
    'Open only to the front corner of the room with the elbow bent.',
    {...one,...flow,...chairOpts,angle:11,rarity:3,seconds:25,aliases:['Chair one-arm chest spiral'],breathe:'Inhale as the chest opens. Breathe out as your arm folds across your chest.'}),
  e('pilates-spine','Pilates spine stretch forward','upper back',['lower back','abs'],
    [forwardCurl(0,0),forwardCurl(9,-.028),forwardCurl(19,-.053)],
    'Sit on the floor with legs comfortably apart, knees soft and toes up. Reach your arms forward at shoulder height.',
    'Nod slightly and reach your hands forward over an imaginary ball. Let the upper spine round as your waist draws gently back, then uncurl to sit tall.',
    'Keep the movement small and avoid pulling yourself toward your knees. Skip this if rounding your back causes symptoms.',
    'Sit in a chair with feet flat. Let the upper back widen without leaning forward.',
    {...seatedOpts,...flow,level:2,angle:55,rarity:2,seconds:30,aliases:['Spine stretch forward','Pilates seated roll forward'],breathe:'Exhale gently through the forward reach. Inhale as you return to sitting tall.'}),
  e('saw','Short-range Pilates saw','obliques',['upper back','hamstrings'],
    [saw(0,0,[1,0,.088],[-1,0,.088]),saw(3,-23,[.64,0,.78],[-.99,-.036,.058]),
     saw(15,-28,[-.184,-.251,1],[-.97,.094,-.173])],
    'Sit tall with legs comfortably apart, toes up and knees a little bent. Open the arms out to the sides at shoulder height.',
    'Turn your chest toward one leg. Incline slightly forward as the opposite hand reaches toward the shin and the other arm opens behind you. Sit tall before untwisting.',
    'Keep both sitting bones grounded. Avoid rounding hard into the turn, bouncing or pulling on the leg.',
    'Use a smaller turn with hands on your shoulders and leave out the forward lean.',
    {...one,...flow,...seatedOpts,level:2,angle:19,rarity:4,seconds:25,aliases:['Pilates saw','Seated opposite shin reach'],breathe:'Inhale to sit tall. Exhale during the reach, then breathe in as you rise.'}),
  e('crocodile','Crocodile breathing','lower back',['abs','obliques'],
    [crocodile(0,-.006),crocodile(.011,-.032)],
    'Lie face down with your forehead on a folded towel and arms relaxed beside you. Check that the nose and mouth are completely clear.',
    'Feel the belly expand gently against the floor and the back of your waistband widen. Allow your whole trunk to soften on the return.',
    'Do not push the belly down or hold the breath. Choose a seated version if lying on your front is uncomfortable or affects breathing.',
    'Sit with your hands on the sides of your waist and let those areas expand gently.',
    {...bellyOpts,kind:'release',gear:['towel'],support:'head',angle:57,rarity:4,seconds:40,aliases:['Prone belly breathing','Prone diaphragmatic breathing'],breathe:'Use a comfortable nasal inhale and an easy unforced exhale. Pause if you feel light-headed.'}),
  e('rib-roll','Reclining upper-rib roll',['upper back','obliques'],'shoulders',
    [roll(0,0),roll(.39,.123),roll(.881,.226)],
    'Lie face up with both knees bent and feet planted. Reach one arm toward the ceiling and let the other arm rest on a low diagonal.',
    'Sweep the raised hand toward the far side of the room. Let that shoulder blade peel up as the upper ribs roll slightly, then settle back onto the floor.',
    'Leave the head and pelvis heavy. Stop before your knees drift or the back of your shoulder pinches.',
    'Keep the reaching elbow bent and allow only a very small shoulder lift.',
    {...one,...flow,...supineOpts,angle:23,rarity:4,seconds:25,aliases:['Supine thoracic reach across','Rib cage roll']}),
  e('gather','Gathering arm circles',['chest','shoulders'],'lats',
    [sweep([.29,-1,.18]),sweep([1,-.52,.25]),sweep([1,.09,.241]),
     sweep([.78,.123,.53],[-.74,.61,.32],[-.96,.31,.16]),
     {...stride,...arms(reach([.138,-.074,.34],[1,-.87,.11],[-.72,.06,.47]))},
     {...stride,...meeting}],
    'Stand with feet comfortably apart and elbows loose. Let your hands hang beside your hips and check for space at each side.',
    'Sweep the arms outward to shoulder level. Fold the elbows to gather the hands toward the chest and lower them together toward the waist. Trace the same path in reverse.',
    'Let your shoulders rotate freely. Keep your arms below any pinch and avoid forcing the hands to meet.',
    'Use a smaller semicircle below chest level with elbows bent throughout.',
    {...flow,angle:21,rarity:3,seconds:35,aliases:['Qigong gathering breath','Gathering and lowering arms'],breathe:'Take an easy breath in as the arms spread. Breathe out slowly as the hands come inward.'}),
]
