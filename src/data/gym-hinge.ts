import type { Pose, V } from './types'
import {
  BB, DB, KB, air, arms, band, cable, crossChest, down, ex, floor,
  floorArms, front, hinge, hips, legs, machine, one, planted,
  rack, reverse, reach, seated, seatedAt, side, sn, cs, solve, standing, stride, toes, torso,
  up, arc
} from './gym-rig'

function hingePath(grip:Pose, pitch:number, width:number, depth:number, back:number, toeTurn:number):Pose[] {
  return [0,.5,1].map(t=>({
    ...(t ? planted(width,.88+(depth-.88)*t,t*back,toeTurn) : standing(width,toeTurn)),
    ...torso(pitch*t), ...grip
  }))
}
// Keep the load on its vertical line above the instep. A straight arm hangs
// from the moving shoulder, so the arm direction changes slightly through a hinge.
function loadedHinge(width:number,turn:number,bend:number,h:number,z:number,grip=.276,over=.153):Pose[]{
  // Reach knee height with the shins nearly vertical, then allow the knees to
  // advance as the load settles below them. The shoe and the bar keep their tracks.
  const tall=.44+Math.sqrt(.45**2-(width-.095)**2)
  const travel=Math.max(.018,Math.sqrt(.45**2-(width-.085)**2-(h-.425)**2)-z)
  return [0,.125,.25,.375,.5,.625,.75,.875,1].map((t):Pose=>{
    const height=tall-(tall-h)*t*t
    const forward=travel*t**3
    const rise=Math.sqrt(.44**2-(.01*t)**2-forward**2)
    const knee=width-.095+.01*t
    const depth=Math.sqrt(Math.max(0,.45**2-knee**2-(height-rise)**2))
    const arm:V=[grip-.2,-.641,over+depth-forward-.55*sn(t*bend)]
    return {...legs([knee,rise-height,depth],[-.01*t,-rise,-forward],toes(turn)),
      ...torso(t*bend),...arms(arm),offset:[0,0,forward-depth]}
  })
}
const outerGrip=arms([.21,-1,.01],[.094,-1,.04])
const conventional = loadedHinge(.164,10,54,.471,.313)
const splitHinge = [0,.5,1].map(t=>({
  ...stride(.865-.18*t,.057+.27*t,-.265+.27*t,31,.045),
  ...torso(5+51*t),...outerGrip
}))
const singleHinge = (a:Pose,angle:number):Pose[]=>[0,.5,1].map(t=>{
  const [lead,shin]=solve([.015,-.877+.135*t,.295*t],front)
  return {
    ...torso(6+t*angle),...a,thigh:[lead,arc(-9-angle*t)],shin:[shin,arc(-22-angle*t)],
    foot:[front,toes(0,20+angle*.65*t)],offset:[0,0,-.295*t]
  }
})
const pullThrough=[0,.5,1].map(t=>({
  ...(t?planted(.25,.87-.22*t,.31*t,19):standing(.25,19)),...torso(6+53*t),
  ...arms([-.32,-1,.13-.78*t],[-.18,-1,.152-.75*t],[0,-1,.13-.67*t])
}))
const seatedFold=[0,.5,1].map(t=>({
  ...legs([.36,-.03,1],[0,-1,.02],toes(17)),...torso(40*t),
  ...arms([.3,-1,.46],[-.87,.94,.33],[-.4,.88,.15])
}))
const hipExtension=[0,.5,1].map(t=>{
  const pitch=96-51*t
  const rotate=([x,y,z]:V):V=>[x,y*cs(pitch)-z*sn(pitch),y*sn(pitch)+z*cs(pitch)]
  const [a,e]=solve([-.145,-.113,.168],[.42,-.9,0],.315,.27)
  return seatedAt({...legs([.19,-1,-1],[.19,-1,-1],toes(4,45)),
    ...torso(pitch),...arms(rotate(a),rotate(e),rotate([0,.961,.26]))},.95)
})

// Shoulders stay on the ground, knees bend around a fixed heel target.
function bridge(t:number,dist=.392,spread=.13,opening=7):Pose {
  const angle=23*t, y=.116+.55*sn(angle), z=-.55*(1-cs(angle))
  const [l,s]=solve([spread-.095,.09-y,dist-z],[sn(opening),1,0])
  return {
    ...torso(-90-angle),neck:[0,0,-1],gaze:up,...floorArms,...legs(l,s,toes(opening)),offset:[0,0,z]
  }
}
function oneBridge(t:number,extended=false):Pose{
  const p=bridge(t,.403,.116,3)
  return {...p,thigh:[p.thigh![0],extended?[0,.13+.37*t,1]:up],
    shin:[p.shin![0],extended?[0,.12+.31*t,1]:front],foot:[front,up]}
}
export const hipThrust=(t:number):Pose=>{
  const pitch=55+35*t, h=.495-.55*cs(pitch), z=-.55*(1-sn(pitch))
  const [l,s]=solve([.075,.09-h,.458-z],[.15,1,0])
  return {...torso(-pitch),...legs(l,s,toes(9)),neck:[0,.59,-1],gaze:[0,1,.59],
    ...arms([.56,-.27,1],[-.05,-.22,1]),offset:[0,0,z]}
}
const hamCurl=(t:number,tool:'towel'|'ball'):Pose=>{
  const ball=tool==='ball'
  const angle=ball?27+13*t:9+12*t, y=.116+.55*sn(angle)
  const dist=ball?.835-.355*t:.849-.353*t
  const [l,s]=solve([.026,(ball?.534:.092)-y,dist],[.03,1,0])
  return {
    ...torso(-90-angle), neck:[0,0,-1],gaze:up,...floorArms,...legs(l,s,ball?[0,1,.48]:toes(4,-62+43*t)),
    offset:[0,0,-.55*(1-cs(angle))]
  }
}
const quadBase:Pose={
  ...torso(79),...arms([.03,-1,0],[.05,-1,.07],[0,-.08,1]),...legs([0,-1,0],[0,.09,-1],[0,-.05,-1])
}
const donkey=[0,.5,1].map((t):Pose=>({
  ...quadBase,thigh:[arc(-82*t),down],shin:[arc(-95-80*t),[0,.09,-1]],foot:[arc(-143-80*t),[0,-.05,-1]]
}))
const fire=[0,24,51].map((s):Pose=>({
  ...quadBase,thigh:[arc(s,90),down],shin:[[0,.09,-1],[0,.09,-1]],foot:[[sn(s),-.05,-1],[0,-.05,-1]]
}))
export const sideBase:Pose={
  spine:[0,.154,-1],shoulders:[0,1,.154],pelvis:up,neck:[0,-.157,-1],gaze:[-1,0,0],
  arm:[[0,-.06,.99],[0,-.039,-1]],elbow:[[-1,-1,0],[-.499,.396,.89]],hand:[[-.7,-1,0],[.15,.85,.39]]
}
const clamshell=[0,21,44].map((a):Pose=>({
  ...sideBase,thigh:[[-.62*cs(a),.62*sn(a),.79],[-.62,0,.79]],shin:[[.62*cs(a),-.62*sn(a)-.11,.79],[.62,0,.79]],
  foot:[[-1,.02,.1],[-1,0,.1]]
}))
const sideUp=[0,14,30].map((a):Pose=>({
  ...sideBase, thigh:[[.04,sn(a),cs(a)],[-.5,0,.82]],shin:[[.05,sn(a),cs(a)],[.67,0,.74]],foot:[[-1,0,.03],[-1,0,.15]]
}))
const sideIn=[0,8,19].map((a):Pose=>({
  ...sideBase, thigh:[[-.89,.524,.39],[0,sn(a),cs(a)]],shin:[[-.15,-.93,.36],[0,sn(a),cs(a)]],foot:[[-1,0,.12],[-.94,0,.13]]
}))

export const gymHinge=[
  ex('Deadlift',hinge,['quads','lower back','forearms','traps'],BB,[2,1,3,5],
    [...conventional].reverse(),
    'Stand with the bar over midfoot. Hinge back and bend the knees to grip just outside your legs. If the bar is too low, rest the plates on matching, stable lifting blocks.',
    'Brace, take the slack out of the bar and push the ground away. Keep it close to the shins, stand tall, then hinge first to lower it.',
    air.brace,'Use a manageable load and a level spine. Never jerk the bar off the floor or lean back at the top.','Start with a kettlebell elevated on a stable block.',{angle:66,aliases:['Deadlift (Barbell)','Barbell deadlift','Conventional deadlift']}),
  ex('Sumo deadlift',['glutes','quads','adductors'],['hamstrings','forearms','lower back'],BB,[2,2,3,5],
    loadedHinge(.35,33,50,.445,.25,.145,.154).reverse(),
    'Take a comfortably wide stance with the toes turned out. Grip the bar between the knees, hands under the shoulders.',
    'Keep knees tracking outward and press through the whole foot. Guide the bar close to the body, finish tall and lower steadily.',
    air.brace,'Avoid forcing an extreme stance or letting the knees collapse inward.','Use a light kettlebell between the feet and shorten the range.',{angle:34,aliases:['Sumo deadlift (Barbell)']}),
  ex('Trap bar deadlift',['quads','glutes'],['hamstrings','forearms','traps'],['trap bar'],[2,2,3,6],
    hingePath(outerGrip,43,.18,.56,.248,13).reverse(),
    'Stand centrally inside the trap bar with its high handles available. Bend knees and hips and grip each handle at its midpoint.',
    'Keep the natural curves of your spine, brace and push through both feet to stand. Lower the whole frame evenly to a quiet stop.',
    air.brace,'Keep your hands centred so neither end tips. Avoid shrugging at the top.','Use the empty trap bar with high handles or two light dumbbells.',{angle:54,aliases:['Hex bar deadlift','Trap-bar deadlift']}),
  ex('Kettlebell deadlift',hinge,['quads','abs','forearms'],KB,[1,1,3,8],
    loadedHinge(.239,23,50,.464,.293,.074,.106).reverse(),
    'Set a kettlebell between your arches. Push the hips back, bend the knees, then take the handle in both hands.',
    'Draw the shoulders away from the ears. Stand up with the bell close and set it back between your shoes after each rep.',
    air.brace,'The bell travels up and down, without swinging. Stop before your back rounds.','Raise the bell on a stable platform and use a lighter load.',{angle:53,aliases:['KB deadlift']}),
  ex('Romanian deadlift',hinge,['lower back','forearms','upper back'],BB,[2,1,3,8],
    loadedHinge(.15,7,56,.723,.344),
    'Stand with a light bar against your thighs. Unlock the knees slightly and keep the shoulders broad.',
    'Push your hips back while the bar skims the legs. Stop at a light pull down the backs of the thighs. Press through the feet to stand.',
    air.brace,'Keep the knee angle nearly constant. Avoid lowering beyond your available hip motion.','Practice an unloaded hip hinge with hands on your hips.',{angle:69,aliases:['RDL','Romanian deadlift (Barbell)','Barbell RDL']}),
  ex('Dumbbell Romanian deadlift',hinge,['forearms','lower back'],DB,[1,1,3,8],
    loadedHinge(.174,9,53,.727,.339,.228,.159),
    'Hold a dumbbell at the front of each thigh. Soften the knees and keep your feet hip-width apart.',
    'Fold at the hips, sliding both weights down close to the legs. Reverse when the hamstrings tighten gently and stand tall.',
    air.brace,'Keep the weights close enough to brush your legs. Avoid rounding to reach the floor.','End the hinge just above the kneecaps with light weights.',{angle:59,aliases:['DB RDL','Romanian deadlift (Dumbbell)']}),
  ex('Kickstand deadlift',hinge,['abductors','forearms','abs'],DB,[2,3,3,8],splitHinge,
    'With dumbbells at your sides, step the right toes back about one shoe length. Let the left leg carry most of your weight.',
    'Push your hips back without turning them. Lower the dumbbells beside the front leg, then drive through your left foot to rise.',
    air.brace,'Keep the right heel up and your pelvis level. Do not shift weight onto the back leg as you hinge.','Set the weights aside and practice the staggered stance.',{...one,angle:57,aliases:['B-stance RDL','Staggered Romanian deadlift']}),
  ex('Single-leg hip hinge',hinge,['abductors','feet','abs'],[],
    [2,2,2,7],singleHinge(arms([.89,-.42,.09],[1,-.25,.04]),48),
    'Shift onto the left foot with a slight knee bend. Spread both arms gently for balance.',
    'Reach the right heel behind you as the torso folds forward. Keep both hip bones facing the floor and slowly return to tall.',
    'Breathe in as you tip and out as you come back up.','Do not chase a horizontal position by opening the right hip or arching your back.','Leave the right toes on the floor as a kickstand.',{...one,angle:53,aliases:['Single leg RDL (Bodyweight)','Airplane hinge']}),
  ex('Single-leg dumbbell deadlift',hinge,['abductors','forearms','obliques'],DB,[2,3,2,8],
    singleHinge({arm:[[.77,-.36,0],[.12,-1,.19]],elbow:[[1,-.3,0],[.23,-1,.34]]},51),
    'Hold one light dumbbell in the right hand. Stand on the left foot and reach the left arm outward.',
    'Hinge with the right leg trailing. Guide the weight toward your left shin, keeping your pelvis square. Push through the left foot to return.',
    air.brace,'Stay within a range where the ankle stays steady. Avoid twisting toward the bell.','Practice the single-leg hinge without a load.',{...one,angle:62,aliases:['Single leg RDL (Dumbbell)']}),
  ex('Rack pull',['glutes','hamstrings','traps'],['forearms','lower back'],rack,[2,3,3,6],
    loadedHinge(.17,9,38,.68,.29,.276,.174).reverse(),
    'Set a light bar on level rack pins just below the knees. Stand close, hinge the hips back and grip just outside your legs.',
    'Brace with straight arms and stand tall, keeping the bar over midfoot. Hinge back to lower it to both pins simultaneously.',
    air.brace,'Check both pins before lifting. Avoid overloading the short range or arching at lockout.','Raise the pins slightly or rehearse with an empty bar.',{angle:66}),
  ex('Hip hinge to wall',hinge,['lower back','abs'],['wall'],[1,2,2,10],
    hingePath(hips,44,.166,.75,.291,8),
    'Stand with your back to a wall about one short footstep away. Rest hands in the creases at the fronts of the hips.',
    'Unlock your knees. Slide the hips back until they touch the wall while your chest tips forward. Press the floor away to stand.',
    'Inhale as the hips move back and exhale to stand.','Keep the shins nearly vertical. Touch lightly without resting your weight against the wall.','Step closer to the wall.',{angle:77,support:'hip',aliases:['Wall hinge']}),
  ex('Bodyweight good morning',hinge,['lower back','upper back'],[],[1,1,2,12],
    hingePath(crossChest,51,.156,.742,.323,5),
    'Stand with soft knees and forearms folded over your chest. Keep the back of your neck long.',
    'Reach the hips behind you as you incline forward. Pause as the hamstrings begin to tension, then stand by extending the hips.',
    'Breathe in as you hinge, then exhale to stand.','Keep a natural back curve. Avoid bending mostly at the waist.','Try a hip hinge to a nearby wall.',{angle:72,aliases:['Good morning (Bodyweight)']}),
  ex('Seated good morning',['glutes','lower back'],['hamstrings','abs'],['bench'],[1,4,2,10],seatedFold,
    'Sit on the edge of a firm bench. Plant both feet wide enough for your torso to move between the thighs.',
    'Tip forward from the hips with a long spine. Pause in a comfortable range before returning upright with steady pressure through both feet.',
    'Inhale as you fold. Breathe out while returning to seated.','Keep both sitting bones supported. Stop before your spine rounds.','Make a small forward nod from the hips and rest hands on the thighs.',{...seated,angle:61}),
  ex('Cable pull-through',['glutes','hamstrings'],['abs','lower back'],cable,[2,3,3,10],pullThrough,
    'Face away from a low pulley, holding the rope between your legs. Step forward until you feel gentle tension.',
    'Hinge your hips back and let the rope travel between your thighs. Push through both feet to bring the hips under your ribs.',
    air.brace,'Choose a load that keeps you balanced. Keep the arms long and finish upright. After the last rep, step back carefully until the stack rests before releasing the rope.','Practice a bodyweight good morning.',{angle:58}),
  ex('45-degree back extension',['glutes','hamstrings','lower back'],['abs'],machine,[2,2,2,10],hipExtension,
    'Adjust the angled station so the pad ends just below the hip creases and your feet are secure. Hold your hands together near your chest.',
    'Fold from the hips with a neutral spine, then extend the hips until torso and legs form one line. Return under control.',
    'Exhale up to the straight line. Breathe in as you hinge.','Keep the movement at the hips. Stop in line with the legs rather than arching beyond them.','Limit the range and keep your hands on the support handles.',{position:'prone',support:'thigh',angle:72,aliases:['Hyperextension','Roman chair back extension']}),
  ex('Glute bridge',['glutes'],['hamstrings','abs'],[],[1,1,3,12],
    [0,.5,1].map(t=>bridge(t)),
    'Lie on your back with knees bent, feet hip-width and arms long at your sides. Set the heels a short distance from the hips.',
    'Press down through both heels. Raise your hips until your shoulders, hips and knees make a line, then lower one smooth rep at a time.',
    'Exhale as the hips rise. Breathe in as you return.','Keep pressure on the upper back and feet, never the neck. Stop before the lower back arches.','Use a smaller lift with a pause halfway up.',{...floor,aliases:['Hip bridge','Bridge (Bodyweight)']}),
  ex('Long-lever bridge',['hamstrings','glutes'],['calves','abs'],[],[1,4,2,10],
    [0,.5,1].map(t=>bridge(t*.77,.658,.137,6)),
    'Lie face up and walk your feet farther from the hips than in a regular bridge. Keep a gentle knee bend and heels down.',
    'Imagine dragging the heels toward you without moving them. Raise your hips a short distance and lower slowly.',
    'Breathe out to lift and in to lower.','Shorten the lever if the hamstrings start to cramp. Avoid pushing through your head.','Walk both heels nearer the hips.',{...floor,angle:72,aliases:['Heel dig bridge']}),
  ex('Single-leg bridge',['glutes'],['hamstrings','obliques'],[],[2,2,3,8],
    [0,.5,1].map(t=>oneBridge(t)),
    'Lie on your back and plant the left heel. Float your right knee above the hip with the shin parallel to the floor.',
    'Push through your left heel while keeping the belt line level. Lift until you feel the left glute work, then lower smoothly.',
    'Exhale up and inhale down.','Avoid letting the raised knee swing or the pelvis roll to one side.','Keep the right toes on the floor for light support.',{...floor,...one,angle:53,aliases:['Single leg glute bridge']}),
  ex('Bridge march',['glutes','abs'],['hip flexors','obliques'],[],[2,3,2,6],
    [bridge(.87),reverse(oneBridge(.87)),bridge(.87),oneBridge(.87),bridge(.87)].reverse(),
    'Start in a low bridge with feet hip-width, head relaxed and arms pressing lightly into the floor.',
    'Float the left knee over the hip, replace the foot and switch legs. Keep the pelvis at a steady height. Count both sides as one rep.',
    'Exhale as a foot lifts, then inhale as it lands.','Use a small step if your trunk rotates. Keep your upper back heavy.','Shift weight between feet while keeping both soles down.',{...floor,angle:43,seconds:36}),
  ex('Banded bridge press-out',['glutes','abductors'],['hamstrings','abs'],band,[1,3,2,12],
    [bridge(0,.41,.154,6),bridge(.92,.41,.154,6),bridge(.92,.41,.154,29)],
    'Loop a light band just above both knees. Lie face up with feet flat, hip-width apart.',
    'Lift into a bridge and gently spread your knees against the band. Return knees over the feet before lowering your hips.',
    'Exhale on the lift and press-out. Breathe in as the hips lower.','Open from the hips without rolling the feet onto their outer edges.','Skip the band and practice a regular bridge.',{...floor,angle:23}),
  ex('Hip thrust',['glutes'],['hamstrings','quads','abs'],['bench'],[1,2,3,10],
    [0,.5,1].map(t=>hipThrust(t)),
    'Secure a padded, non-slip bench so it cannot tip or slide. Sit on the floor with shoulder blades at its edge and knees bent.',
    'Pivot around the bench and raise the hips. At the top, aim for a line from shoulders to knees. Lower without sliding the bench.',
    'Exhale while driving upward. Inhale on the controlled descent.','Keep the chin softly tucked and ribs down. Do not support the load on your neck.','Use a floor glute bridge.',{...floor,contacts:['feet','hips','hands','knees','shins','thighs'],support:'upper-back',angle:69,aliases:['Hip thrust (Bodyweight)']}),
  ex('Dumbbell hip thrust',['glutes'],['hamstrings','quads'],['bench','dumbbells'],[2,2,3,10],
    [0,.5,1].map(t=>({...hipThrust(t),...reach([-.09,.203+.045*(1-t)-.55*cs(55+35*t),.55*sn(55+35*t)-.038-.01*(1-t)],[1,-.2,0]),hand:[[0,-.17,1],[0,-.17,1]] as [V,V]})),
    'Sit on the floor, shoulder blades at the edge of a bench secured against tipping or sliding. Hold a light, padded dumbbell across your hip creases with both hands.',
    'Keep the weight stable and press through both feet. Raise the hips to align your waist with the shoulders and knees, then lower.',
    air.brace,'Steady the weight with both hands and keep it below your abdomen. Finish with hips on the floor, then move the dumbbell to one side before standing.','Remove the weight and practice the bodyweight hip thrust.',{...floor,contacts:['feet','hips','hands','knees','shins','thighs'],support:'upper-back',angle:57,aliases:['Hip thrust (Dumbbell)']}),
  ex('Towel hamstring slide',['hamstrings'],['glutes','abs'],['towel'],[2,4,2,7],
    [0,.5,1].map(t=>hamCurl(t,'towel')),
    'Lie on your back with both heels on a folded towel on a smooth surface. Keep your knees slightly bent and lift the hips a little.',
    'Draw the heels toward your hips while maintaining a low bridge. Slowly slide the heels away and stop before the knees straighten completely.',
    'Exhale as the heels draw in. Take a long breath in as you lengthen the legs.','Control the outward slide and keep shoulders heavy. Stop if your hamstrings cramp.','Slide only a hand-length or rest the hips between reps.',{...floor,angle:72,aliases:['Slider leg curl','Sliding hamstring curl']}),
  ex('Stability ball leg curl',['hamstrings','glutes'],['abs','calves'],['stability ball'],[2,3,2,8],
    [0,.5,1].map(t=>hamCurl(t,'ball')),
    'Lie face up with heels on a stable exercise ball. Rest your arms wide for balance and lift your hips just clear of the floor.',
    'Dig the heels into the ball to roll it toward you as your knees bend. Roll it away slowly, keeping the pelvis level.',
    'Exhale to curl and inhale as you roll the ball away.','Stay on a non-slip surface with room around the ball. Avoid driving weight onto your neck.','Keep the hips down during the curl.',{...floor,support:'heel',angle:62,aliases:['Swiss ball hamstring curl']}),
  ex('Donkey kick',['glutes'],['hamstrings','abs'],[],[1,1,2,10],donkey,
    'Begin on hands and knees with wrists under shoulders, knees under hips and left knee bent to a right angle.',
    'Move your left thigh back and up with the knee still bent. Stop just below hip height and return the knee underneath you.',
    'Breathe out as your heel rises. Inhale on the return.','Keep your abdomen gently braced. Stop before the lower back arches.','Lift the thigh just a few inches.',{...one,position:'quadruped',contacts:['feet','hands','knees','shins'],angle:68,aliases:['Quadruped hip extension','Glute kickback']}),
  ex('Fire hydrant',['abductors','glutes'],['obliques'],[],[1,2,2,10],fire,
    'Stack hands under shoulders and knees under hips. Keep a right angle in your left knee.',
    'Open your left knee out to the side while keeping both hands equally loaded. Pause briefly and return under your hip.',
    'Exhale as the knee opens. Breathe in to close.','Keep the trunk still. Stop when you would have to rotate the pelvis to go higher.','Reduce the knee lift and spread your hands a little wider.',{...one,position:'quadruped',contacts:['feet','hands','knees','shins'],angle:39,aliases:['Quadruped hip abduction']}),
  ex('Clamshell',['abductors','glutes'],['obliques'],[],[1,2,2,12],clamshell,
    'Lie on your right side with hips stacked, knees bent and heels together. Support the head on your arm.',
    'Keep your heels touching and roll the left knee upward from the hip. Lower slowly until the knees meet.',
    'Exhale as you open the knees. Breathe in to close.','Do not roll your waist backward to lift the knee higher.','Use a smaller range and place the top hand on the floor for balance.',{...one,position:'side-lying',contacts:[...side,'head','shoulders'],angle:-36,aliases:['Side lying clam']}),
  ex('Side-lying leg raise',['abductors'],['glutes','obliques'],[],[1,1,2,12],sideUp,
    'Lie on your right side with the lower knee bent for balance. Rest your head on your arm. Extend the top leg in line with the trunk.',
    'Reach the left heel away and lift the straight leg about a foot. Lead with the heel and lower smoothly without rolling backward.',
    'Exhale on the lift and inhale on the return.','Keep the top toes facing ahead. Do not hike the waist toward the ribs.','Use a smaller lift with the knee soft.',{...one,position:'side-lying',contacts:[...side,'head','shoulders'],angle:-48,aliases:['Lying hip abduction']}),
  ex('Side-lying inner thigh lift',['adductors'],['obliques'],[],[1,3,2,12],sideIn.map(reverse),
    'Lie on your left side with the left leg long. Bend the right leg and place that foot on the ground in front of you. Support your head.',
    'Lift the lower, straight left leg toward the upper knee. Pause, then lower to a gentle tap without leaning forward.',
    'Exhale as the inner thigh lifts. Inhale as it lowers.','Avoid rolling onto your back or using momentum.','Make the lift only a few centimetres high.',{...one,position:'side-lying',contacts:[...side,'head','shoulders','abdomen'],angle:42,aliases:['Lying hip adduction']}),
]
