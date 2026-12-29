import type {Exercise} from './types'
import {A, B, C, F, G, H, I, O, Q, catalog, lying, mobile, still} from './lower-catalog'
import {add, cos, flip, frames, front, knee, leg, reach, sin, sup, target, toes, up} from './lower-rig'
import type {Arms,Leg} from './lower-rig'

export const supine:Exercise[]=[]
const mat=catalog(supine,'supine',lying)
// A lengthened leg can rest along the back of the lower leg as well as the heel.
const longMat=catalog(supine,'supine',[...lying,'shins'])
// Build directions with the hip as origin in the standing frame, then rotate onto the back.
// A heel on the floor is a tiny negative Z offset in this frame.
const bent=(d=.462,turn=0,x=0):Leg=>target([x,-d,-.024],[sin(turn),0,cos(turn)],toes(0,-90))
const base=bent()
const rest=leg(2,7,0,-13)
const handDown:Arms=m=>[[m.sign*.53,-1,-.09],[m.sign*.23,-1,-.1],[m.sign*.15,-1,-.08]]
const spread:Arms=m=>[[m.sign,-.12,-.082],[m.sign,-.13,-.09],[m.sign,-.15,-.06]]
const frontHug=reach(m=>add(m.sign===1?m.knee:m.otherKnee,[.07*m.sign,.01,.042]))
const thighHug=reach(m=>add(m.sign===1?m.knee:m.otherKnee,[.07*m.sign,-.042,-.067]))
const rearHug=reach(m=>add(m.sign===-1?m.knee:m.otherKnee,[.078*m.sign,-.077,-.137]))
const bothKnees=reach(m=>add(m.knee,[.061*m.sign,.018,.062]))
const bothThighs=reach(m=>add(m.knee,[.031*m.sign,-.012,-.079]))
const webbing=reach(m=>[m.sign*.151,.194,.446])
const fold=(f:number):Leg=>leg(f,f+6,0,-14)
const frog=(t:number,d=.498):Leg=>target([-.039,-d,-.025],[sin(t),0,cos(t)],[0,-1,.084])
const cross=(r:Leg):Leg=>{
  const [,y,z]=knee(r,false)
  return target([-.189,y+.079,z+.066],[1,-.075,.26],[-.22,-.45,1])
}
const swings=(q:number)=>sup(bent(.498,q,.089),bent(.498,q,-.089),spread)
const happy=(q:number)=>leg(97+12*q,55-14*q,22+10*q,36+14*q)

mat('single-knee','Supine knee to chest',still,[G,B],H,1,1,25,true,65,
  frames([90,115],f=>sup(fold(f),base,frontHug)),
  'Lie on your back with knees bent and feet flat. Wrap both hands around the upper shin of one leg.',
  'Draw the bent thigh toward your ribs until the back of the hip lengthens. Keep your head heavy and the other foot down.',
  'Keep pressure off the kneecap. Stop before a pinch in the hip or a strain in the neck.',
  'Hold behind the thigh and allow the knee to stay farther away.',
  {aliases:['Single knee to chest','SKTC','Reclining glute stretch']})

mat('double-knee','Double knee to chest',still,[G,B],H,1,1,25,false,57,
  frames([93,113],f=>sup(fold(f),flip(fold(f)),bothKnees)),
  'Lie on your back with knees bent. Bring one leg up at a time and cradle each upper shin or thigh.',
  'Settle the thighs toward your ribs with the knees comfortably apart. Rest your head and let the shoulders soften.',
  'Avoid compressing the abdomen or pulling on the kneecaps. Keep your breathing easy.',
  'Leave one foot planted and draw in one knee at a time.',
  {aliases:['Apanasana','Wind relieving pose','Double knee hug']})

mat('opposite-shoulder','Reclining cross-body glute stretch',still,[G,O],B,1,2,25,true,37,
  frames([0,1],t=>sup(leg(93+18*t,104+16*t,-3-19*t,-14),base,frontHug)),
  'Lie on your back with both feet down. Support one bent thigh with both hands, keeping the other foot planted.',
  'Guide the working knee gently toward the opposite shoulder. Hold a mild stretch in the outer buttock.',
  'Keep your shoulders heavy. Stop if your hip pinches, the knee feels twisted or symptoms travel down your leg.',
  'Draw the thigh straight toward the chest and leave out the diagonal.',
  {aliases:['Supine knee to opposite shoulder','Diagonal piriformis stretch']})

longMat('lying-hip-flexor','Reclined hip flexor stretch',still,I,[Q,G],1,2,25,true,73,
  frames([0,1],t=>sup(leg(24-21*t,51-42*t,0,-8),fold(108),reach(m=>add(m.sign===-1?m.knee:m.otherKnee,[.071*m.sign,-.033,-.055])))),
  'Lie on your back with knees bent. Cradle the right thigh loosely and leave the left heel down, ready to slide.',
  'Keep the pelvis quiet as the stretching heel glides forward. Pause when the front of the lengthening hip feels gently open.',
  'Do not force the long knee flat or arch the waist. Leave the opposite hip comfortable.',
  'Keep the sliding knee a little bent at the end of the reach.',
  {aliases:['Supine hip flexor stretch','Floor Thomas stretch']})

mat('lying-figure-four','Reclining figure four',still,[G,O],A,1,1,30,true,44,
  frames([0,.6,1],t=>{
    const support=leg(66+32*t,115-6*t,0,-67+49*t)
    return sup(cross(support),support,rearHug)
  }),
  'Lie on your back with knees bent and feet down. Place one ankle above the opposite knee with the foot gently flexed.',
  'Thread your hands behind the uncrossed thigh and draw it toward you until you feel the crossed hip lengthen.',
  'Keep the head and shoulders rested. Avoid pushing the crossed knee, especially if the knee feels twisted.',
  'Leave the support foot on the floor and keep the legs farther away.',
  {aliases:['Supine figure four','Supine figure 4','Reclined pigeon','Lying piriformis stretch','Eye of the needle']})

mat('lying-four-rock','Figure-four hip rocks',mobile,[G,O],B,2,4,30,true,23,
  frames([-8,0,16],q=>{
    const support=bent(.429,q)
    return sup(cross(support),support,spread)
  }),
  'Lie on your back with one ankle across the opposite thigh. Rest the arms out to the sides with one foot planted.',
  'Gently roll the legs a few inches together to one side and back through center. Keep the crossed foot active and the motion small.',
  'Let the supporting foot pivot. Avoid trying to touch either knee to the ground.',
  'Keep both feet down and rock the knees without crossing the legs.')

mat('supine-hamstring','Supine hamstring stretch',still,H,[C,G],1,1,30,true,76,
  frames([62,29],k=>sup(leg(90,k,0,77-k),base,thighHug)),
  'Lie on your back with one foot planted. Bring the other thigh up and support it with the hands behind the leg.',
  'Keep the thigh nearly vertical and slowly unfold the knee. Hold at the first comfortable pull along the back of that thigh.',
  'Rest the head down and keep the knee slightly bent. Release if there is tingling in the foot or calf.',
  'Hold the thigh a little farther away and leave the knee more bent.',
  {aliases:['Lying hamstring stretch','Reclined hamstring pull','Supine 90 90 hamstring stretch']})

longMat('active-leg-raise','Active straight leg raise',mobile,[H,I],Q,1,2,25,true,62,
  frames([6,34,65],f=>sup(leg(f,7,0,f-12),rest,handDown)),
  'Lie on your back with both legs comfortably long and your hands by your sides. Leave a slight bend in each knee.',
  'Lift one leg from the hip without help from the hands. Stop when the back of the leg tightens, pause briefly and lower slowly.',
  'Keep the opposite thigh heavy and your pelvis still. End the lift before your lower back changes shape.',
  'Bend the resting knee and keep that foot planted.',
  {aliases:['ASLR','Active straight-leg raise mobility']})

longMat('strap-hamstring','Strap hamstring stretch',still,H,[G,C],1,1,30,true,61,
  frames([44,68],f=>sup(leg(f,8,0,f-7),rest,webbing)),
  'Loop a strap around the ball of one shoe or foot. Lie back and hold one end in each hand with the other leg long.',
  'Support the leg as it rises, keeping the knee a little soft. Rest at a light pull behind the thigh, with the ankle relaxed.',
  'Leave a little slack in the strap and keep the hip relaxed. Stop at any tingling or sharp pain.',
  'Plant the opposite foot and keep the raised knee more bent.',
  {gear:['strap'],support:'foot',aliases:['Reclined hand to big toe stretch','Supta padangusthasana','Lying hamstring strap stretch']})

longMat('strap-adductor','Reclined strap inner-thigh stretch',still,[A,H],G,2,3,25,true,23,
  frames([0,24,44],q=>sup(leg(66,8,q,52),rest,[reach([.349+.005*q,.149,.408]),handDown])),
  'Lie back with a strap around the ball of the left foot. Hold both ends in the left hand and lift the leg to a comfortable angle.',
  'Ease the raised leg out to the side, keeping a little bend at the knee. Feel the inner thigh lengthen while the opposite hip stays down.',
  'Support the leg with the strap so it cannot drop open. Bring it back over the hip and bend the knee before releasing the strap.',
  'Bend the moving knee and keep the arc close to center.',
  {gear:['strap'],support:'foot',aliases:['Supine strap adductor stretch','Reclining side leg stretch']})

longMat('strap-outer','Cross-body strap stretch',still,[O,G],H,2,3,25,true,19,
  frames([0,-12,-23],q=>sup(leg(68,11,q,51),rest,[spread,reach([-.294,.165,.438])])),
  'Lie back with a strap around the ball of the left foot. Raise the leg comfortably. Take both ends in the right hand and open the left arm out.',
  'Guide the leg a little past the center line. Stop as soon as the outside of the lifted hip gently lengthens.',
  'Keep the left shoulder down and the ankle relaxed. Stop for any pull at the outer knee. Guide the leg back to center before lowering.',
  'Bend the working knee more and bring the leg only to center.',
  {gear:['strap'],support:'foot',aliases:['Supine IT band stretch','Lying TFL stretch']})

mat('supine-calf-towel','Reclined towel calf stretch',still,C,[F,H],1,3,25,true,70,
  frames([31,57],q=>sup(leg(62,23,0,q),base,webbing)),
  'Sit down and loop a long towel around the ball of one foot. Lie back with the other knee bent and its foot flat.',
  'Support the raised thigh at a comfortable angle and ease the forefoot toward the shin. Pause at a gentle calf stretch.',
  'Avoid hooking the towel around the toes. Ease the tension immediately if the foot becomes numb or the tendon hurts.',
  'Leave more bend in the working knee and hold the towel loosely.',
  {gear:['towel'],support:'foot'})

longMat('supine-heel-slide','Supine heel slides',mobile,[Q,H],G,1,1,25,true,64,
  frames([.39,.613,.862],d=>sup(target([0,-d,-.023],front,toes(0,-89+Math.max(0,d-.47)*174)),base,handDown)),
  'Lie on your back with knees bent. Rest the heels on a surface that allows an easy slide.',
  'Glide one heel away, letting the toes rise as the leg lengthens. Draw the heel toward you again through an easy knee bend.',
  'Keep the kneecap pointing up and the pelvis still. Avoid forcing either end of the range.',
  'Use a shorter path that lets the foot move freely.',
  {aliases:['Heel slide mobility','Lying knee flexion']})

mat('supine-butterfly','Reclining butterfly',still,A,[G,O],1,2,30,false,35,
  frames([27,47,63],q=>sup(frog(q),flip(frog(q)),handDown)),
  'Lie on your back and bring the soles of the feet together in front of you. Let the knees open as far as feels easy.',
  'Keep the feet relaxed and let gravity soften both inner thighs. Rest your arms at your sides and breathe slowly.',
  'Leave both knees free to hover. Never use your elbows or hands to force them toward the ground.',
  'Move the heels farther from your hips or put pillows under your thighs.',
  {aliases:['Supine butterfly','Reclining bound angle','Supta baddha konasana']})

mat('frog-slides','Reclining frog slides',mobile,[A,I],G,2,4,30,false,44,
  frames([.448,.599,.741],d=>sup(frog(56,d),flip(frog(56,d)),handDown)),
  'Lie back with the soles of the feet together and knees opened gently to the sides. Rest the arms a little away from the hips.',
  'Let the outside edges of both feet slide away as a pair, then return a short distance. Keep the knees loosely open.',
  'Avoid grinding the feet against a rough floor or forcing the knees wide. Stop at any inside-knee discomfort.',
  'Narrow the knee opening and move the heels only a few inches.')

mat('happy-baby','Happy baby preparation',still,[A,G],B,1,2,25,false,37,
  frames([0,1],q=>sup(happy(q),flip(happy(q)),bothThighs)),
  'Lie on your back, bring both knees above the hips and hold behind each thigh. Let the knees spread comfortably.',
  'Gently guide the thighs toward the sides of your ribs and let the feet rise a little. Keep the tailbone relaxed on the ground.',
  'Avoid hauling on the feet or lifting your chin to reach higher. Leave space at the front of both hips.',
  'Keep the knees closer together and the shins lower.',
  {aliases:['Happy baby','Ananda balasana','Modified happy baby']})

mat('half-happy-baby','Half happy baby',still,[A,G],I,1,3,25,true,31,
  frames([0,1],q=>sup(happy(q),base,[bothThighs,handDown])),
  'Lie back and keep one foot planted. Open the opposite bent thigh toward the same-side ribs and cradle it from behind.',
  'Ease the raised knee gently toward that armpit while the heel lifts. Keep both sides of the pelvis heavy.',
  'Use only the range your hand can reach with your shoulder down. Stop before any groin pinch.',
  'Keep the raised knee lower and closer to center.',
  {aliases:['Single-leg happy baby']})

mat('falls','Supine knee fallout',mobile,A,[O,G],1,2,25,true,27,
  frames([0,31,61],q=>sup(bent(.471,q),base,handDown)),
  'Lie back with both knees bent and the soles of the feet flat, hip-width apart.',
  'Let one thigh rotate outward under control. Return the knee to center without letting the other leg or your pelvis follow.',
  'Let the outside edge of the foot roll naturally. Avoid forcing the knee to touch the floor.',
  'Open the thigh only a few inches and return.',
  {aliases:['Bent knee fallout','BKFO','Hooklying hip opening']})

mat('supine-wipers','Supine windshield wipers',mobile,[G,O],B,1,1,35,false,43,
  frames([-48,-22,0,22,48],swings),
  'Lie back with your feet flat a little wider than the hips. Place the arms out to the sides and keep your head at rest.',
  'Guide both knees in the same direction. Come back through center and move to the other side in a slow rhythm.',
  'Use a modest arc. Let your feet pivot freely and avoid trying to reach the ground with your knees.',
  'Move the feet closer together and keep the knees near vertical.',
  {aliases:['Lying windshield wipers','Lying knee rolls']})

longMat('supine-roll-in','Reclined internal hip rotation',still,[O,G],A,2,4,20,true,18,
  frames([0,1],q=>sup(bent(.519,-15-28*q,.226),rest,handDown)),
  'Lie on your back. Keep one leg long and step the working foot comfortably outside the line of that hip.',
  'Allow the bent knee to move a little toward the middle, letting the whole thigh turn inward. Pause at a light outer-hip pull.',
  'Avoid levering the knee with your other foot. Let the working heel pivot and stop at any pinch.',
  'Plant both feet and make the inward movement smaller.',
  {aliases:['Supine reverse butterfly','Hip internal rotation stretch']})

mat('supine-hip-circle','Reclined hip circles',mobile,[I,G,O],A,1,3,30,true,46,
  frames([0,60,120,180,240,300,360],a=>sup(leg(87+17*cos(a),96+11*cos(a),12+22*sin(a),-17),base,frontHug)),
  'Lie on your back with one foot down. Hold the opposite knee lightly at the upper shin or behind the thigh.',
  'Trace a small, slow oval with the knee. Explore the hip socket gently and circle back in the opposite direction.',
  'Avoid pulling through a click that hurts or letting the pelvis roll away with the thigh.',
  'Guide the knee through a small arc instead of a full circle.',
  {aliases:['Hip clock lying down','Knee circles']})

mat('lying-leg-circles','Single leg circles',mobile,[I,G,O],A,2,3,25,true,30,
  frames([0,60,120,180,240,300,360],a=>sup(leg(65+9*cos(a),11,14*sin(a),45),base,handDown)),
  'Lie back with one foot planted. Lift the other leg with the knee soft and the heel aimed diagonally upward.',
  'Trace an easy circle with the whole leg from the hip. Keep both sides of your pelvis grounded and reverse the circle.',
  'Reduce the diameter before your trunk rocks. Avoid snapping the knee straight.',
  'Bend the raised knee and draw the circle with the thigh instead of the foot.',
  {aliases:['Pilates single leg circle','Supine straight leg circles']})

longMat('supine-knee-glide','Reclined hamstring glide',mobile,H,C,1,3,25,true,63,
  frames([0,.5,1],q=>sup(leg(86,82-51*q,0,17+11*q),rest,thighHug)),
  'Lie on your back and cup one thigh from behind, with its knee loosely bent above the hip. Leave the other leg long.',
  'Slowly extend the raised knee as you relax the foot into a slight point. Bend the knee and bring the toes back up.',
  'Keep the ankle movement easy and the back of the leg comfortable. Stop at any numbness, burning or tingling.',
  'Move the thigh away from the chest and use a smaller knee motion.',
  {aliases:['Supine dynamic hamstring stretch','Knee extension with ankle glide']})

mat('air-straddle','Reclined straddle openings',mobile,A,[H,I],2,4,30,false,28,
  frames([7,19,33],q=>sup(leg(78,15,q,52),leg(78,15,-q,52),handDown)),
  'Lie back and raise the legs one at a time toward the ceiling. Keep the knees a little bent and arms resting by the hips.',
  'Let both legs open into a small V. Pause at light tension and bring them back together smoothly using the inner thighs.',
  'Keep the tailbone down and do not let the legs drop open. Bring the thighs together, bend the knees and lower one foot at a time.',
  'Open your thighs with knees bent and feet much closer together.',
  {aliases:['Supine dynamic straddle','Lying adductor openers']})

mat('wall-hamstrings','Legs up the wall',still,[H,C],G,1,2,35,false,71,
  frames([0,1],q=>{
    const l=target([0,-.294,.628+.196*q],up,toes(0,21+39*q))
    return sup(l,flip(l),handDown)
  }),
  'Sit sideways beside a clear wall, then lower to your back as you bring your legs up. Leave space between hips and wall.',
  'Slide the heels upward until the knees are softly lengthened. Let the wall carry the legs and stay at a gentle hamstring stretch.',
  'Keep the pelvis down. Stop if lightheaded. To come out, bend the knees and slide your feet down the wall before rolling onto your side.',
  'Move your hips farther from the wall and soften the knees.',
  {gear:['wall'],support:'heel',aliases:['Wall hamstring stretch','Viparita karani']})

mat('wall-straddle','Wall straddle stretch',still,[A,H],G,2,3,30,false,41,
  frames([.193,.337,.48],x=>{
    const l=target([x,-.278,Math.sqrt(.872**2-x*x-.278**2)],up,toes(20,59))
    return sup(l,flip(l),handDown)
  }),
  'Lie back a little away from a smooth wall with both heels supported up it. Set the knees soft and arms comfortably at the sides.',
  'Ease the heels apart into a shallow V. Hold at gentle tension in the inner thighs with the pelvis resting on the ground.',
  'Open only as far as you can close without help. To finish, bring the heels together, bend the knees and slide the feet down before rolling to one side.',
  'Bend the knees further and keep the V narrow.',
  {gear:['wall'],support:'heel',aliases:['Wall adductor stretch','Legs up wall wide stretch']})

mat('wall-four','Figure four against a wall',still,[G,O],A,1,3,25,true,55,
  frames([0,1],q=>{
    const r=target([0,-.48,.291+.15*q],up,front)
    return sup(cross(r),r,handDown)
  }),
  'Lie on your back with feet against a wall and knees bent. Place one ankle above the opposite knee and keep the foot gently flexed.',
  'Slide the supported foot slightly higher until you feel the outside of the crossed hip lengthen. Let the arms rest at your sides.',
  'Keep your hips down and the crossed knee free. Do not force the foot into the wall or lift the pelvis.',
  'Move farther from the wall to reduce the bend in both hips.',
  {gear:['wall'],support:'foot',aliases:['Wall piriformis stretch']})
