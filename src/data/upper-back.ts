import {
  exercise as e, arms, aim, reach, left, up, front, down, chair, chairOpts, one, flow, wallOpts, body, pair, pitch,
  stride, back, supineOpts, doorOpts, seated, kneel, kneelOpts, type Limb,
  sideOpts, onSide, foldArms, ears, lowLunge, quadOpts, quad, seatedOpts, sit, plant, plantedReach, groundedHands
} from './upper-poses'
import type { Exercise, Pose, V } from './types'

const shoulderHook = (turn:number) => ({...stride,...body(foldArms,0,0,turn)})
const bow = (h:number,b=0,t=0) => ({...stride,...body(foldArms,h,b,t)})
const thighBrace = (h:number,turn=0) => {
  const p={...stride,...body({},h,0,turn)}
  return {...p,...arms(aim(p,[.216,-.038,.144],[1,.3,.28],[0,-1,-.28]),
    aim(p,[-.216,-.038,.144],[-1,.3,.28],[0,-1,-.28],-1))}
}
const lowTwist=(a:number) => thighBrace(42,a)
const pinwheel = (a:number,w:V) => ({...stride,...body({},51,0,a),...arms([w],[[-.16,-1,.05],[0,-1,-.03]])})
const glide = (x:number,z=0):Pose => {
 const p:Pose={...stride,spine:[x,1,z],neck:up,gaze:front,shoulders:left}
 return {...p,...arms(aim(p,[.246,.105,.057],[1,-.28,-.35],[-.2,-.97,.41]),
  aim(p,[-.246,.105,.057],[-1,-.28,-.35],[.2,-.97,.41],-1))}
}
const clap = (a:number) => ({...stride,...body(arms([[.16,.06,1]],[[-.16,.06,1]]),0,0,a)})
const rhomboid = (p:number) => ({...body({},p),...arms(reach([.046,-.06,.55],[1,-.5,.15],[-.47,-.15,.85]))})
const doorwayBack = (a:number) => ({
  ...body({},a), ...arms([[-.18,-.21,1],[-.19,-.17,1]],[[.19,-.35,1],[.21,-.19,1]]),
  ...plant(-.55*Math.sin(a*Math.PI/180),0,.242)
})
const supported = (turn:number,v:V)=>{
 const p={...plant(0,0,.14),...body({},32,0,turn)}
 return {...p,...arms([v],plantedReach(p,[-.213,1.043,.703],[-1,-1,-.2],front,-1))}
}
const chairTouch = (h:number) => {
 const p=chair({},h)
 return {...p,...arms(plantedReach(p,[.143,.638,.253],[.5,-1,-.45],[0,-.12,1]))}
}
const elbowBack = (turn:number) => {
  const p=chair({},0,0,turn)
  return {...p,...arms(aim(p,[.223,.012,.02],[1,.04,-1],[0,-1,.21]),
    aim(p,[.041,.103,.207],[-1,.1,.76],[.46,-.17,.88],-1))}
}
const seatedThread = (h:number,t:number,l:Limb) => {
 const p=chair({},h,0,t)
 return {...p,...arms(l,plantedReach(p,[-.159,.648,.24],[-1,-1,-.35],front,-1))}
}
const kneeTurn = (a:number) => ({...lowLunge,...body(arms([[1,-.06,.13]],[[.03,-.94,.39],[.53,-.42,.84]]),0,0,a)})
const halfBook = (a:number,arm:V) => {
 const p={...lowLunge,...body({},0,0,a)}
 return {...p,...arms([arm],aim(p,[-.293,.54,.56],[-1,-.76,-.28],front,-1))}
}
const thorax = (a:number) => kneel(foldArms,0,0,a)
const seatedHinge=(h:number) => ({...seated,...body({},h),...arms([[.38,-1,.03],[.17,-1,.02]])})
const earTurn=(turn:number,pole:V) => {
 const a=body(arms(reach([.16,.111,.063],pole,[-.47,.86,-.18])),83,0,turn)
 return quadTurn(turn,[a.arm![0],a.elbow![0],a.hand![0]])
}
const supportedArm = (dy:number):Limb => {
  // Support the wrist roughly 3 cm above the floor as the rib cage rotates.
  const a=Math.acos(Math.max(.23,Math.min(1,(dy-.035)/.585)))
  return [[-.08,-Math.cos(a),-Math.sin(a)],[.09,-Math.cos(a),Math.sin(a)],front]
}
const quadTurn = (turn:number,arm:Limb) => {
  const support= .55+.55*Math.cos(83*Math.PI/180)-.2*Math.sin(turn*Math.PI/180)
  return quad({...body({},83,0,turn),...arms(arm,supportedArm(support))})
}
const fourPoint = (arc:number,chin:number,curve=0) => groundedHands(quad({
 curve,spine:[0,arc,1],neck:pitch(chin)(front),gaze:pitch(chin)(down),
 scapula:[0,(.101-arc)*.55,0]
}))
const allFoursSide = (s:number) => groundedHands(quad({spine:[s,.111,1],neck:[s*1.6,.11,1],
 gaze:[s*1.8,-1,-.13],shoulders:[1,0,-s]}))
const bothKnees = { ...quadOpts, contacts:['feet','shins','knees','hands','forearms','elbows'] as Exercise['contacts'] }
const needle1 = quad({ ...body({},94,0,-23),...arms([[-.78,-.92,.1],[-1,-.37,.14],[-1,-.09,.01]],supportedArm(.60)) })
const needle2 = quad({ ...body({},123,0,-44),neck:[0,-.51,.91],gaze:[-.76,-.46,-.19],
  ...arms([[-1,-.22,.04],[-1,-.13,.14],[-1,-.03,.12]],supportedArm(.355))})
const sideWith = { ...sideOpts,...one,gear:['towel'] as Exercise['gear'],support:'head' as const }
const book = (turn:number,top?:Limb) => {
 const p=onSide({},turn)
 const raised=top??aim(p,[-.55,-.075,.441],[1,.11,.08],front)
 const resting=aim(p,[-.55,-.134,.442],[-1,.1,.07],front,-1)
 return {...p,...arms(raised,resting)}
}
const floorTurn=(turn:number)=>{
 const p=sit({},7,0,turn)
 const near=aim(p,[.307,.001,-.004-turn*.004],[1,-.3,-1],[.25,-.53,.81])
 const far=aim(p,[-.086+.007*turn,.096,.235],[-1,-.23,.83],[.33+.025*turn,-.091,.64],-1)
 return {...p,...arms(near,far)}
}
const roller = (a:number,c:number) => ({
 ...back(ears),...body(ears,-a),curve:c,
 thigh:pair([.16,.86,.96]),shin:pair([.09,-.98,1])
})
const wallRelief = (y:number) => ({...arms([[.31,y,1],[.04,y,1]],[[.04,-.43,.95],[.42,.21,1]]),thigh:pair([.04,-1,-.16-y*.12]),shin:pair([.04,-1,.49+y*.14])})
const halfOpts={ ...kneelOpts,...one,level:2 as const }

export const spineExercises = [
  e('thoracic-twist','Standing thoracic twist','upper back','obliques',
    [shoulderHook(0),shoulderHook(33),shoulderHook(0),shoulderHook(-33)],
    'Stand with feet a little wider than hips and knees unlocked. Cross your forearms lightly in front of your upper chest.',
    'Turn your breastbone to one side, then return to center and rotate the other way. Let the head travel with your ribs.',
    'Keep the pelvis facing ahead without bracing hard. Do not bounce or twist through knee pain.',
    'Make a much smaller turn or sit upright on a firm chair.',
    {...flow,angle:18,rarity:1,aliases:['Standing spinal rotation','Trunk rotation','T spine twist'],breathe:'Exhale gently with each turn and inhale as you face forward.'}),
  e('sternum-lift','Upper back fold and lift','upper back','chest',
    [{...bow(19),curve:-.04},bow(1),{...bow(-8),curve:.029}],
    'Stand evenly over both feet. Fold the arms loosely over your upper ribs and let your chin settle.',
    'Gently round the top of your rib cage, then lift the breastbone a few centimeters as the upper back opens. Keep your eyes near level.',
    'Keep the lower back and hips quiet. Avoid throwing the head backward.',
    'Keep the lift small and finish upright instead of leaning back.',
    {...flow,rarity:3,angle:66,breathe:'Breathe into your upper back as you fold. Inhale across the chest as you lift.',aliases:['Standing thoracic flexion and extension']}),
  e('standing-cat','Standing cat–cow',['upper back','lower back'],'abs',
    [{...thighBrace(34),curve:.032,neck:pitch(14)(up),gaze:pitch(14)(front)},thighBrace(43),{...thighBrace(55),curve:-.059,neck:pitch(74)(up),gaze:pitch(74)(front)}],
    'Soften your knees, hinge forward and let both hands rest above your knees. Leave the neck in line with your spine.',
    'Let your chest reach forward gently, then press lightly into your thighs as you round your back and let your head follow.',
    'Do not lock your knees, push on the kneecaps or drop your head abruptly.',
    'Keep the hands higher on the thighs and use a smaller change of shape.',
    {...flow,rarity:2,angle:66,aliases:['Standing cat cow'],breathe:'Inhale as the chest lengthens forward. Exhale slowly as your back rounds.'}),
  e('thigh-brace-twist','Supported shoulder dip','upper back','obliques',
    [lowTwist(0),lowTwist(28)],
    'Take a comfortable wide stance and hinge a little. Rest your palms on the thighs above the knees.',
    'Allow one shoulder to dip toward the opposite thigh as your chest turns. Keep both knees pointing over the feet and come back to center.',
    'Use your hands for light support only. Avoid pushing the knees outward.',
    'Bring your feet closer together and turn with your hands on your hips.',
    {...one,...flow,angle:18,rarity:3,aliases:['Hands on thighs thoracic rotation']}),
  e('hinge-windmill','Bent-over windmill',['upper back','obliques'],'shoulders',
    [pinwheel(0,[.11,-1,.02]),pinwheel(19,[.94,-.32,.42]),pinwheel(38,[.66,.68,.26])],
    'Stand wide with knees soft. Hinge at the hips until your torso angles forward and let both arms hang.',
    'Leave one hand pointing down and open the other out and up as your upper ribs turn. Return along the same path.',
    'Keep the back comfortably long and avoid reaching for the ground. Let your eyes face down if your neck prefers.',
    'Brace the lower hand on the thigh and make a short opening.',
    {...one,...flow,angle:34,level:2,rarity:2,aliases:['Standing windmill stretch']}),
  e('rib-glide','Side-to-side rib glides',['obliques','upper back'],'lower back',
    [glide(0),glide(.115),glide(0),glide(-.115)],
    'Stand with both hands near the waist. Picture a horizontal line joining your shoulders.',
    'Move your rib cage sideways a few centimeters while keeping that line level. Come through center and glide the other way.',
    'Keep the pelvis centered and avoid tipping the head toward the moving side.',
    'Practice one small glide at a time with your back near a wall.',
    {...flow,angle:8,rarity:4,aliases:['Rib isolation','Thoracic side shift']}),
  e('rib-compass','Rib cage compass',['upper back','obliques'],'abs',
    [glide(0,.11),glide(.115,.015),glide(0,-.055),glide(-.115,.015),glide(0,.11)],
    'Stand softly with hands on your hips and shoulders level. Think of moving just the breastbone.',
    'Glide the ribs forward, out to one side, slightly back and across to the other side. Link the points into a small loop. Reverse halfway.',
    'Avoid forcing the low back into a deep arch. Keep the pelvis quiet and make the loop small.',
    'Practice the four points separately, returning to the center after each.',
    {...flow,angle:29,rarity:5,aliases:['Rib circles'],breathe:'Keep the breathing quiet and continuous throughout the loop.'}),
  e('reach-turn','Parallel arm rotation',['upper back','obliques'],'shoulders',
    [clap(0),clap(32)],
    'Stand with feet apart and arms reaching forward. Keep both hands at the same height, thumbs pointing up.',
    'Sweep both hands together along a level path as your breastbone turns. Keep your hands parallel and return to center.',
    'Avoid pulling farther with one arm or turning the knees inward. Let the head move with the chest.',
    'Bend your elbows and hold both hands near your ribs.',
    {...one,...flow,angle:21,rarity:3,aliases:['Double-arm thoracic rotation']}),
  e('rhomboid','Interlaced upper back stretch','upper back',['shoulders','traps'],
    [rhomboid(0),{...rhomboid(12),curve:-.032,scapula:[0,0,.026],neck:[0,1,.36],gaze:[0,-.42,1]}],
    'Hook your fingers together in front of the chest with palms inward. Keep the elbows slightly bent.',
    'Reach the joined hands forward as if wrapping your arms around a large ball. Let the back widen between the shoulder blades.',
    'Avoid hanging the head or squeezing the fingers. Keep your weight over the middle of both feet.',
    'Rest each hand on the opposite upper arm in a loose hug.',
    {angle:56,rarity:2,aliases:['Upper back stretch','Standing rhomboid stretch'],breathe:'Take slow breaths into the space between your shoulder blades.'}),
  e('door-back','Doorframe back stretch',['upper back','lats'],'shoulders',
    [doorwayBack(8),doorwayBack(22)],
    'Face the side of a fixed doorframe and place both hands on the sturdy trim at chest height, one just above the other.',
    'Soften the knees and let the hips drift back a short distance. Reach through the arms and feel your shoulder blades glide apart.',
    'Use a fixed frame and stay balanced over your own feet. Never pull on the door, handle or loose trim.',
    'Keep the hands together in open space and round your upper back slightly.',
    {...doorOpts,angle:52,rarity:3,seconds:20,aliases:['Doorway upper back stretch']}),
  e('chair-reach-open','Chair-supported rib rotation','upper back',['obliques','shoulders'],
    [supported(0,[.02,-.61,1]),supported(18,[.91,-.21,.38]),supported(38,[1,.46,.08])],
    'Secure a chair so it cannot roll, slide or tip. Rest your right hand lightly on the backrest and step back enough to hinge slightly.',
    'Sweep the left arm outward and a little upward as your upper chest turns left. Return your hand toward the chair and repeat.',
    'Keep the supporting elbow soft. Avoid pushing the chair sideways or turning through a sore knee.',
    'Rest the free hand on the waist and turn your ribs a few degrees.',
    {...one,...flow,gear:['chair'],support:'chair-back',angle:28,rarity:4,aliases:['Standing supported thoracic rotation']}),
  e('chair-cat','Seated cat–cow',['upper back','lower back'],'abs',
    [{...chairTouch(13),curve:-.054,...{neck:pitch(25)(up),gaze:pitch(31)(front)}},chairTouch(0),{...chairTouch(-7),curve:.033}],
    'Sit near the front of a firm chair, feet planted and hands resting above your knees.',
    'Gently roll the pelvis back and soften the chest inward. Roll upright and lift your heart slightly, keeping the head balanced.',
    'Let your spine move smoothly without leaning hard into the chair or pinching the low back.',
    'Work through a smaller pelvic rock and keep your gaze level.',
    {...chairOpts,...flow,rarity:2,angle:72,aliases:['Chair cat cow'],breathe:'Exhale to round. Inhale to sit tall and widen your chest.'}),
  e('chair-extension','Chair-back thoracic extension','upper back','chest',
    [chair(ears,4),{...chair(ears,-12),curve:.043}],
    'Choose a chair that cannot roll or tip, with a broad backrest ending below the shoulder blades. Plant both feet and let your hands hover by your ears.',
    'Let your upper back open a few degrees over the support. Keep the lower ribs quiet and the neck in line, then return upright.',
    'Keep hands light. Avoid pulling the head or pressing your spine into a narrow, hard edge.',
    'Move forward on the seat, cross the arms over the chest and make a small chest lift.',
    {...chairOpts,...flow,angle:69,rarity:2,aliases:['Seated thoracic extension'],breathe:'Inhale across the front ribs as you open. Exhale gently to return.'}),
  e('chair-twist','Seated spinal twist','upper back','obliques',
    [elbowBack(0),elbowBack(32)],
    'Sit with both feet and knees facing forward. Rest your right hand on your left thigh and let your left hand settle beside your left hip.',
    'Grow taller and turn your upper ribs gently to the left. Keep both sitting bones heavy and unwind before switching hands.',
    'Avoid using the hand on the thigh as a lever. Keep the neck in line with the sternum.',
    'Cross your arms loosely over the chest and use a small turn.',
    {...one,...chairOpts,angle:19,rarity:1,aliases:['Chair twist','Seated thoracic rotation']}),
  e('seated-thread','Seated diagonal thread','upper back',['shoulders','obliques'],
    [seatedThread(11,0,[[.15,-1,.4],[0,-.58,.81]]),seatedThread(31,-26,[[-.75,-.53,.44],[-1,-.26,.14]])],
    'Sit on a stable chair with feet apart. Lean forward a little and rest your right hand on your right thigh.',
    'Reach the left arm across toward the outside of your right knee. Let the upper ribs follow the hand, then unwind and sit up.',
    'Avoid going between the legs toward the floor. Keep the weight on the seat.',
    'Place both hands across the chest and turn gently without the reach.',
    {...one,...flow,...chairOpts,angle:16,rarity:4,aliases:['Chair thread the needle']}),
  e('chair-fold','Chair-supported back release','lower back','upper back',
    [seatedHinge(15),seatedHinge(46)],
    'Sit with feet wider than hips. Keep plenty of contact with the seat and rest your hands near the outsides of your thighs.',
    'Hinge forward until your torso approaches your thighs. Let the arms hang on either side of the knees, keeping your feet grounded.',
    'Stay high enough to keep your hands clear of the floor. Come up slowly and stop if you feel light-headed.',
    'Support your forearms on your thighs and stay more upright.',
    {...chairOpts,angle:49,rarity:2,seconds:25,breathe:'Let the ribs expand into the upper back. Exhale slowly, keeping the belly soft.',aliases:['Seated forward fold on a chair']}),
  e('tall-turn','Tall-kneeling trunk rotation','upper back','obliques',
    [thorax(0),thorax(29),thorax(0),thorax(-29)],
    'Kneel upright on both knees, using padding as needed. Fold the arms lightly across the chest.',
    'Rotate the sternum to one side, pass through center and repeat on the other side. Let the movement come from the ribs.',
    'Keep the hips over your knees. Stop if your kneecaps or lower back feel uncomfortable.',
    'Sit tall on a chair for the same rotation.',
    {...kneelOpts,...flow,level:2,angle:20,rarity:3,aliases:['Tall kneeling thoracic rotation']}),
  e('lunge-turn','Half-kneeling reach and rotate',['upper back','obliques'],'shoulders',
    [kneeTurn(-13),kneeTurn(26)],
    'Kneel on one padded knee with the other foot forward and a little out to the side. Rest the opposite hand near the front thigh.',
    'Open the arm on the front-leg side as your chest turns toward that knee. Keep your pelvis facing forward and return with control.',
    'Avoid forcing a deep lunge or using your hand to pull on the leg. Choose a chair if you feel unsteady.',
    'Rest both hands on the front thigh and use a small chest turn.',
    {...halfOpts,...flow,angle:24,rarity:3,aliases:['Half kneeling upper back rotation']}),
  e('half-book','Half-kneeling wall book',['upper back','chest'],'shoulders',
    [halfBook(0,[-.29,.04,1]),halfBook(21,[.64,.18,.81]),halfBook(38,[.94,.19,-.21])],
    'Kneel on your padded right knee beside a wall on your right, left foot forward. Reach both arms ahead and touch the wall lightly with your right hand.',
    'Open your left arm to the side as your ribs turn left. Keep the right arm forward and return as if closing a book.',
    'Keep the knee padded, hips square and movement easy. Never force your free hand toward the wall behind you.',
    'Use a staggered standing stance and reach only halfway out.',
    {...halfOpts,...flow,gear:['wall'],angle:28,rarity:4,aliases:['Half kneeling open book']}),
  e('cat-cow','Cat–cow',['upper back','lower back'],['neck','abs'],
    [fourPoint(.176,-10),fourPoint(.104,-23,.041),fourPoint(.174,-10),fourPoint(.212,19,-.068)],
    'Start on hands and knees with palms under shoulders and knees under hips. Keep elbows soft and spread your fingers.',
    'Tip your tailbone back and let your chest reach gently forward. Reverse by tucking the tailbone and broadening the shoulder blades. Let your head follow.',
    'Move through a comfortable curve. Do not throw your head back or press into a pinching sensation.',
    'Practice seated cat–cow with both feet grounded.',
    {...quadOpts,...flow,angle:73,seconds:35,rarity:1,aliases:['Cat cow','Cat stretch','Marjaryasana','Cat camel'],breathe:'Inhale as the chest opens. Exhale as you round from the tailbone through the upper back.'}),
  e('quad-side','Tabletop side glide',['obliques','lower back'],'upper back',
    [allFoursSide(0),allFoursSide(.155),allFoursSide(0),allFoursSide(-.155)],
    'Set hands and knees comfortably apart on the floor. Keep your gaze down and elbows unlocked.',
    'Glide the rib cage a little to one side, lengthening the other side of the waist. Return through center and repeat to the other side.',
    'Keep equal weight across your knees and avoid twisting a planted wrist.',
    'Sit in a chair with arms folded and shift the ribs gently to either side.',
    {...quadOpts,...flow,angle:35,rarity:4,aliases:['Quadruped lateral spine glide']}),
  e('quad-elbow','Hand-to-ear thoracic rotation','upper back','obliques',
    [earTurn(-4,[.48,-.21,1]),earTurn(11,[.91,-.14,.42]),earTurn(28,[1,.1,.07])],
    'Begin on all fours, then bring one hand lightly beside your ear. Center your weight over the other hand and both knees.',
    'Turn your chest as the free elbow traces a short arc out to the side. Lower it gently toward the opposite forearm, then open again.',
    'Leave the head free. Avoid tugging the neck or pushing into wrist discomfort.',
    'Keep the free hand on the ribs and turn less.',
    {...one,...quadOpts,...flow,level:2,angle:33,rarity:2,aliases:['Quadruped T spine rotation']}),
  e('quad-open','Quadruped open wing',['upper back','chest'],'shoulders',
    [quadTurn(0,[down,down,front]),quadTurn(13,[[.8,-.4,.27]]),quadTurn(34,[[.84,.61,.09]])],
    'Start on hands and knees with a comfortable base. Keep your right palm and both knees firmly supported as your left hand begins to lift.',
    'Reach the left arm out and up as your rib cage turns. Bring the hand back down under your left shoulder with control.',
    'Keep the support elbow soft. Avoid tipping your hips or chasing a vertical arm position.',
    'Keep the left hand at your waist or sit on a stable chair and open the arm partway.',
    {...one,...quadOpts,...flow,level:2,angle:29,rarity:3,aliases:['All fours thoracic reach']}),
  e('thread-needle','Thread the needle',['upper back','shoulders'],'obliques',
    [quad(),needle1,needle2],
    'Start on hands and knees with enough room to slide an arm under your chest. Use a soft surface and keep the supporting hand firm.',
    'Slide your left arm palm up beneath your right. Bend the right elbow as the left shoulder nears the floor. Rest the side of your head lightly if comfortable.',
    'Keep weight on your knees and right palm, never your neck. To exit, press gently through that palm to lift your head and chest, then slide your left arm free.',
    'Stop halfway with your head lifted in line with your spine.',
    {...one,...bothKnees,contacts:[...bothKnees.contacts!,'head','shoulders'],level:2,angle:32,rarity:1,aliases:['Thread the needle stretch','Thread through']}),
  e('book','Open book stretch',['upper back','chest'],'obliques',
    [book(0),book(17,[[0,.79,.71]]),book(40,[[0,.78,-.67]])],
    'Lie on your side with knees comfortably bent and arms reaching forward together. Support the head on a folded towel.',
    'Sweep the top arm up and open, allowing your ribs to roll with it. Leave the knees together and return as if closing a book.',
    'Do not force the hand to the floor behind you. Let your gaze stay forward if turning the head bothers your neck.',
    'Leave the top hand on your ribs and make a smaller turn.',
    {...sideWith,...flow,rarity:1,angle:23,aliases:['Open book','Side lying thoracic rotation'],breathe:'Inhale across the chest while opening. Exhale slowly as the hands meet.'}),
  e('side-archer','Side-lying archer','upper back',['chest','shoulders'],
    [book(0),book(15,[[.56,-.34,.9],[-.47,.41,.81]]),book(36,[[.94,-.014,.295],[-.81,.31,.72]])],
    'Lie on your side with arms reaching forward, palms together. Bend the knees and support your head on a folded towel.',
    'Slide the top hand along the lower arm toward your chest. Lead with the bent elbow as the ribs roll open, then slide the hand forward again.',
    'Keep the knees stacked. Avoid pulling your shoulder far behind the line of your ribs.',
    'Slide only as far as the opposite elbow.',
    {...sideWith,...flow,angle:29,rarity:4,aliases:['Open book archer']}),
  e('wall-rhomboid','Shoulder blade ball release','upper back','traps',
    [wallRelief(-.21),wallRelief(.17)],
    'Stand with your back near a wall. Place a soft ball against the muscle between one shoulder blade and the spine, well clear of bone.',
    'Use just enough contact to steady the ball. Move the arm on that side slowly forward and a little up. Relax it down and repeat.',
    'Stay off the spine, neck, shoulder blade edges and ribs that feel tender. Stop for tingling, bruising or pain.',
    'Remove the ball and give yourself a loose hug.',
    {...one,...wallOpts,gear:['wall','ball'],kind:'release',support:'upper-back',angle:143,rarity:4,seconds:25,aliases:['Rhomboid wall ball massage']}),
  e('roller-thoracic','Supported mid-back extension','upper back','chest',
    [roller(74,.009),roller(79,.04)],
    'Sit with feet planted and knees bent. Use your hands to ease back onto a soft roller set crosswise below your shoulder blades. Cradle your head without pulling.',
    'Let your upper back open a few degrees over the roller, then return. Keep hips and feet heavy. To finish, place hands on the floor and ease yourself upright.',
    'Skip this if spinal pressure is unsuitable for you. Keep the roller still and clear of your neck and lower back. Never tip the head back.',
    'Use a low folded towel for support or try a gentle seated chest lift.',
    {...supineOpts,...flow,gear:['roller'],support:'upper-back',angle:70,rarity:3,seconds:25,level:2,aliases:['Thoracic extension over a foam roller']}),
  e('mat-twist','Cross-legged spine turn','upper back','obliques',
    [floorTurn(0),floorTurn(28)],
    'Sit comfortably on the floor with legs loosely crossed. Let both sitting bones settle and reach up through the crown.',
    'Turn toward one side. Rest the opposite hand near your knee and the other hand beside the hip as you hold an easy twist.',
    'Do not use the arms as levers. Keep the weight even and release the twist before changing sides.',
    'Sit on a chair with feet flat and turn a little less.',
    {...one,...seatedOpts,contacts:[...seatedOpts.contacts!,'knees'],angle:24,rarity:2,aliases:['Seated cross-legged spinal twist']}),
]
