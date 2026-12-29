import type {Exercise, V} from './types'
import {A, C, F, G, H, I, O, Q, S, catalog, facedown, flow, mobile, release, sideways, still} from './lower-catalog'
import {add, arc, bend, both, cos, down, flip, frames, front, hips, instepOnFloor, leg, orient, pose, prone, reach, restingFoot, restingShin, sin, target, toes, up} from './lower-rig'
import type {Leg} from './lower-rig'

export const side:Exercise[]=[]
const lateral=catalog(side,'side-lying',sideways)
const faceDown=catalog(side,'prone',facedown)

const cushion:ReturnType<typeof reach>=()=>[[.04,1,.04],[-.018,1,.07],[0,1,.05]]
const balance=reach([-.166,.288,.31],[.6,-1,.3],up,.275)
const bottom=leg(36,67,0,-29,-3)
const onSide=(top:Leg,base:Leg=bottom,upper=balance)=>orient(pose(top,base,bend(0,0,6),[upper,cushion],
  {neck:[-.314,1,.01],gaze:[0,0,1]}),0,90)
const catchAnkle=reach(m=>add(m.ankle,[.028,.012,-.015]),[.42,-.83,-1])

lateral('side-quad','Side-lying quad stretch',still,Q,I,1,2,25,true,-18,
  frames([0,1],p=>onSide(leg(4-9*p,143+3*p,0,-132,-3),bottom,catchAnkle)),
  'Lie on your right side with your head on your arm and lower knee bent. Bend the left knee and cradle the ankle only if it comes within easy reach.',
  'Keep your waist long. Let the top thigh move into line with the trunk and stop when the front of the thigh stretches.',
  'Avoid pulling hard on the ankle or letting the upper knee drift toward the ceiling. Release for any kneecap discomfort.',
  'Leave the foot free and bend the knee only as far as you can without using your hand.',
  {aliases:['Side lying quadriceps stretch','Lying heel to glute']})

lateral('side-knee-hug','Side-lying knee hug',still,[G,I],H,1,4,25,true,22,
  frames([79,105],p=>onSide(leg(p,113,0,p-113),leg(4,8,0,-8,-3),
    reach(m=>add(m.knee,[.05,-.048,.032]),[.72,-1,-.38]))),
  'Rest on one side with your head on your arm. Lengthen the lower leg and bend the top leg, holding behind that thigh.',
  'Invite the upper knee toward your lower ribs while reaching the bottom heel away. Relax into the side of the upper buttock.',
  'Keep the pelvis stacked and the bottom knee soft. Stop short of a pinching sensation in the hip crease.',
  'Rest the top hand on the thigh and allow a smaller knee bend.',
  {aliases:['Side lying glute stretch']})

lateral('reverse-clam','Clam rotation switches',mobile,[O,G],A,1,4,30,true,-14,
  [onSide(target([-.143,-.69,.035],[.68,.12,.87],toes(0,-37)),bottom,hips),
   ...frames([0,14,26],a=>onSide([[-.20,-.74,.65],[sin(a)-.107,-.808*cos(a),-.59*cos(a)],toes(0,-37)],bottom,hips))],
  'Lie on your side with your head on the lower arm. Stack the bent knees a little in front of you and rest your upper hand on your hip.',
  'Keep the heels together as the upper knee opens. Close the knees softly, then leave them together as the top heel rises. Alternate the two arcs.',
  'Keep the pelvis still. Pause at the stacked position before changing direction. Stop for twisting pressure at the knee.',
  'Make both movements tiny, alternating between a light knee and a light foot.',
  {aliases:['Clam to reverse clam','Side lying hip rotation switches']})

lateral('side-kick','Pilates front and back kick',flow,[H,I],G,2,3,30,true,-9,
  frames([-8,16,46,66],a=>onSide(leg(a,10,0,a-18,6))),
  'Lie on your side with your lower arm under your head, lower knee bent and upper hand on the floor in front. Hover the long top leg at hip height.',
  'Guide the upper heel forward at a comfortable height. Lengthen the leg back to just behind the hip. Move slowly in both directions.',
  'Avoid snapping the knee, rocking your ribs or increasing the arch at your waist.',
  'Soften the top knee more and swing only a few inches either way.',
  {aliases:['Side lying leg swing','Pilates side kicks']})

lateral('side-bicycle','Side-lying bicycle',mobile,[I,H,G],Q,2,4,30,true,16,
  [onSide(leg(-4,17,0,-23,4)),onSide(leg(7,86,0,-83,3)),onSide(leg(71,97,0,-34,7)),
   onSide(leg(61,26,0,29,6)),onSide(leg(28,15,0,12,4)),onSide(leg(-4,17,0,-23,4))],
  'Lie on your side, head supported by the lower arm. Bend your bottom leg and place the top hand on the ground for balance.',
  'Fold the top heel back. Lead the knee forward, lengthen the leg, then sweep the foot down and back to trace a pedal stroke. Reverse halfway.',
  'Keep the leg at a comfortable height. Stop before your hip pinches, the knee feels compressed or your pelvis starts to roll.',
  'Keep the top knee bent throughout and draw a smaller loop.',
  {aliases:['Pilates bicycle','Side lying pedal']})

lateral('side-circles','Side-lying leg circles',mobile,[O,G],I,2,4,25,true,29,
  frames([0,60,120,180,240,300,360],a=>onSide(leg(10+11*cos(a),8,0,11*cos(a),11+9*sin(a)))),
  'Lie on your side with your bottom knee bent, head on the lower arm and top palm in front. Float the upper heel level with your hip.',
  'Draw a small circle in the air with the heel, moving the whole leg from the hip. Pause after a few circles to reverse.',
  'Keep the toes facing forward. Rest if the waist starts to shorten or the hip catches.',
  'Use a smaller circle and allow the knee to bend a little more.',
  {aliases:['Pilates side leg circles','Side lying hip circles']})

lateral('side-hamstring','Side-lying hamstring extension',mobile,H,[I,C],2,4,25,true,-24,
  frames([99,65,33],a=>onSide(leg(76,a,0,76-a,0),bottom,reach(m=>add(m.knee,[.024,-.065,-.076])))),
  'Lie on one side with the bottom knee slightly bent. Support the top thigh from behind, bringing the knee toward your waist.',
  'Keep the thigh steady. Unfold the top knee until a light stretch appears in the hamstring, then slowly fold it again.',
  'Keep your head relaxed on your lower arm. Do not straighten into tingling or pull hard behind the knee.',
  'Lower the top thigh a little and stop earlier in the extension.',
  {aliases:['Side lying knee extension stretch']})

// In prone rest, the forehead is supported on folded hands, leaving the airway clear.
const padded:ReturnType<typeof reach>=({sign})=>[[.78*sign,.44,.183],[-.96*sign,.32,.003],[-sign,.04,0]]
const rest=leg(5.5,3.8,0,-76.2)
const face={curve:-.041,neck:[0,1,-.32] as V,gaze:[0,0,1] as V}
const downRest=(l:Leg,r:Leg=rest,arm=padded)=>{
  const p=prone(l,r,[arm,padded],face)
  return l===rest||r===rest?instepOnFloor(p):p
}

faceDown('prone-quad','Prone quad stretch with strap',still,Q,I,2,3,25,true,67,
  frames([103,126],q=>downRest(leg(4,q,0,-q+4),rest,reach([.292,.017,-.16],[.73,-1,0]))),
  'Sit on the floor to loop a loose strap around the left ankle. Roll onto your front, holding both ends beside the left hip. Rest your forehead on the right forearm.',
  'Bend the knee gently. Take up just enough slack to feel a stretch along the front of that thigh while the hips stay heavy.',
  'Keep your nose and mouth clear. Release the tension at any knee or back pressure. Unloop the strap before getting up.',
  'Set the strap aside and work with a comfortable active knee bend.',
  {gear:['strap'],aliases:['Face down quadriceps strap stretch']})

faceDown('prone-curl','Prone heel curl mobility',mobile,Q,H,1,3,30,false,59,
  [downRest(leg(4,103,0,-104)),downRest(rest),downRest(rest,leg(4,103,0,-104))],
  'Lie face down with your forehead on your folded hands and your nose clear. Keep both thighs heavy.',
  'Bend one knee and ease that heel toward the seat. Lower fully with control, then change sides. Keep the movement smooth.',
  'Let the ankle stay loose. Avoid forcing the bend or lifting the front of the hip from the ground.',
  'Stop with the shin at a low angle. Choose a standing heel curl if lying face down is uncomfortable.',
  {aliases:['Alternating prone knee bends','Prone quad mobility']})

faceDown('prone-wiper','Prone hip windshield wiper',mobile,[O,G],A,1,4,30,true,164,
  frames([-11,0,15,29],a=>downRest([arc(4),[sin(a),-.062,-cos(a)],down])),
  'Lie face down with your head supported on your folded hands and nose clear. Bend one knee so the foot points toward the ceiling.',
  'Keep the thigh heavy. Turn at the hip so that the raised foot arcs a little outward and then a little inward.',
  'Make a smaller arc if the pelvis starts to roll or the knee feels twisted. Let the ankle relax.',
  'Start with very small motions to the outside only.',
  {aliases:['Prone hip internal and external rotation','Prone lower leg fan']})

faceDown('prone-frog-slide','Prone half-frog heel slide',mobile,[A,I],O,2,4,25,true,49,
  frames([0,.5,1],p=>downRest([[sin(52*p),-cos(52*p),.083],[-.13*p,-1,.026],toes(0,-76)])),
  'Lie on your front with legs long and forehead supported on folded hands. Keep the nose clear and both hip bones heavy.',
  'Let one knee bend and move out to the side, tracing the floor. Pause at a gentle inner-thigh stretch and slide it back to center.',
  'Keep the foot loose and the pelvis level. Do not drag a stuck knee across the surface or force it toward the elbow.',
  'Open the knee only a handspan. Use a smooth padded surface or do a bent-knee fallout on your back.',
  {aliases:['Spiderman slide','Prone hip opener']})

faceDown('prone-soles','Prone butterfly opening',still,[A,O],G,2,5,20,false,149,
  frames([8,20],q=>{
    const a=sin(q)*.45+.036
    const l:Leg=[[sin(q),-cos(q),.061],[-a/.44,0,-Math.sqrt(1-(a/.44)**2)],[-.09,-1,.03]]
    return downRest(l,flip(l))
  }),
  'Lie face down with your forehead on folded hands and nose clear. Bend both knees so the soles face up. Let the insides of your feet meet lightly.',
  'Allow your knees to separate just a little while the feet stay close. Keep the pelvis down and wait for a gentle stretch around the hips.',
  'Never squeeze the heels together or push the knees apart. Stop for any pressure in the knees or low back.',
  'Keep the thighs almost parallel and leave a small gap between the feet.',
  {aliases:['Prone diamond stretch','Prone frog feet together']})

const roll=catalog(side,'seated',['feet','hands','hips','thighs','shins'],['roller'])
const propHands=(h:number,z:number)=>reach(m=>[m.sign*.302,-h+.058,z],
  m=>[m.sign*.41,-.13,-1],[0,0,-1],.272)
const rollerSeat=(z:number)=>pose(target([0,-.017,.827],[0,1,0],toes(0,49)),target([0,-.017,.427-z]),-31,propHands(.107,-.514-z),{offset:[0,0,z]})

roll('roller-calf','Calf cradles on a roller',release,C,[F,S],1,3,35,true,45,
  frames([-18,0,18],q=>pose(target([0,.086,.884],[sin(q),1,0],[sin(q),cos(q),.13]),
    target([0,-.017,.393]),-32,propHands(.107,-.522))),
  'Sit with one calf resting across a soft, narrow foam roller. Bend the other knee and place both hands behind you. Leave the hips down.',
  'Allow the supported leg to feel heavy. Gently turn the thigh to rock the calf a little from side to side, letting the toes follow.',
  'Skip rolling for unexplained calf pain, swelling, warmth or redness and seek prompt medical care. Stay away from the knee crease and Achilles tendon. Stop for tingling or pain.',
  'Place a folded towel under the calf instead of a roller.',
  {support:'calf',aliases:['Foam roller calf release','Calf side rolls']})

roll('roller-hamstring','Seated hamstring roll',release,H,G,1,3,35,true,53,
  frames([-.043,0,.043],rollerSeat),
  'Sit with your hands behind you and one thigh on a short, soft roller. Bend the other knee and keep that foot flat.',
  'Use the planted foot and hands to ease your weight back and forth a few inches, keeping the roller under the middle of the thigh.',
  'Leave the hips light on the ground. Keep clear of the sitting bone and knee crease. Stop for any tingling or electric sensation.',
  'Leave the leg still on a softer roller, or use a folded blanket.',
  {support:'thigh',aliases:['Hamstring foam rolling']})

roll('roller-glutes','Supported glute roll',release,G,H,2,3,35,false,52,
  frames([-.043,0,.043],z=>both(target([.051,-.148,.523-z],[0,1,0],front),-46,propHands(.238,-.512-z),{offset:[0,0,z]})),
  'Sit across a short, soft roller with both feet flat and knees bent. Place your hands comfortably behind you for support.',
  'Share your weight between your feet and hands. Roll only a few inches over the fleshy lower portion of the buttocks.',
  'Keep pressure off your tailbone, sitting bones and lower back. Stop for wrist discomfort or any radiating symptoms.',
  'Practice a small seated weight shift on a cushioned chair instead.',
  {support:'hip',aliases:['Glute foam rolling']})

const forearms:ReturnType<typeof reach>=()=>[[.012,-1,-.078],[0,.009,1],[0,.028,1]]
const rollingSupport=['feet','hands','forearms','elbows','knees','shins','hips','thighs','abdomen'] as const
const longProne:Leg=[[0,-.114,-1],[0,.042,-1],[0,-.48,-1]]
const restingKnee:Leg=[[0,-.418,-1],restingShin,restingFoot]

roll('roller-quad','Forearm-supported quad roll',release,Q,I,2,2,30,true,57,
  frames([-.052,0,.052],z=>pose(longProne,restingKnee,77,()=>[[.012,-1,-.08-z/.315],[0,.009,1],[0,.028,1]],
    {offset:[0,-.078,z],neck:[0,.16,1]})),
  'Start on hands and knees with a short soft roller just in front of the left knee. Extend the left leg over it until the mid-thigh rests on the roller. Lower to your forearms.',
  'Press lightly through the forearms and supporting knee to shift forward and back over a small section of thigh. Keep the pressure gentle.',
  'Stay clear of the kneecap and hip crease. Stop if the back sags. Return to your hands and right knee to unload the thigh before moving the roller.',
  'Leave more weight on the opposite knee or choose a seated quad stretch.',
  {position:'prone',contacts:[...rollingSupport],support:'thigh',aliases:['Quadriceps foam rolling']})

roll('roller-adductor','Inner-thigh foam roll',release,A,I,2,4,30,true,34,
  frames([-.039,0,.039],x=>pose([[.881,.228,-.428],[0,-.125,-1],[0,-.34,-1]],
    [[-.074,-.134,-1],restingShin,restingFoot],65,forearms,
    {offset:[x,-.073,0],neck:[0,.23,1]})),
  'Rest on your forearms facing the floor. Keep one leg long and open the other bent knee out to the side. Place a soft roller lengthwise under the inner mid-thigh.',
  'Take most of your weight through your forearms and the opposite leg. Drift gently side to side a few inches over the roller.',
  'Stop well before the groin or inside of the knee. Avoid pressure on tender areas, and stop if you feel tingling or sharpness.',
  'Skip the rolling and rest the bent thigh on a folded blanket.',
  {position:'prone',contacts:[...rollingSupport,'chest'],support:'thigh',aliases:['Adductor release with foam roller']})
