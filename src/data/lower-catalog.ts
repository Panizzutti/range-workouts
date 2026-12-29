import type {Exercise, Contact, Gear, Pose, Position, Kind, Muscle} from './types'

export const H: Muscle='hamstrings', Q: Muscle='quads', G: Muscle='glutes', I:Muscle='hip flexors',
  A:Muscle='adductors', O:Muscle='abductors', C:Muscle='calves', S:Muscle='shins', F:Muscle='feet',
  B:Muscle='lower back', X:Muscle='obliques', W:Muscle='abs'
export const foot: Contact[]=['feet']
export const seated: Contact[]=['feet','hands','hips','thighs','shins']
export const kneeling: Contact[]=['feet','knees','shins','hands']
export const lying: Contact[]=['feet','hands','hips','back','shoulders','head','elbows','forearms','thighs']
export const sideways: Contact[]=['feet','knees','shins','thighs','hips','shoulders','head','hands','elbows','forearms']
export const facedown: Contact[]=[...sideways,'abdomen','chest']
export const still:Kind='static', mobile:Kind='mobility', flow:Kind='dynamic', release:Kind='release'

interface Extra {
  support?:Exercise['support']; gear?:Gear[]; position?:Position; contacts?:Contact[]; breathe?:string; aliases?:string[]
}
type Muscles=Muscle|Muscle[]
const asList=(body:Muscles)=>Array.isArray(body)?body:[body]
const breath:Partial<Record<Kind,string[]>>={
  static:[
    'Breathe into the sides of your ribs. Let your shoulders soften with each slow exhale.',
    'Take an easy breath in. Breathe out as you settle, then keep breathing at the same depth.',
    'Use a slow exhale to release tension. Stay at the same comfortable depth for several breaths.',
    'Breathe evenly through the hold. Ease off if your jaw tightens or you catch your breath.',
    'Inhale softly through your nose. Lengthen the exhale as you let the muscle relax.'
  ],
  dynamic:[
    'Breathe out on the reach and inhale as you return. Match your speed to your breathing.',
    'Exhale through the main movement, then take an easy breath in as you come back.',
    'Keep breathing in rhythm with the motion. Make the movement smaller if breathing gets rushed.'
  ],
  mobility:[
    'Slowly exhale as you explore the range. Inhale back to the start.',
    'Keep the breath flowing. Use the exhale for the more challenging part of the movement.',
    'Let each breath set the pace. Pause for a relaxed inhale before changing direction.'
  ],
  release:[
    'Let the limb feel heavy as you breathe out. Reduce pressure if you tighten or hold your breath.',
    'Take long, unforced breaths and keep the pressure light enough to relax the muscle.'
  ]
}
export function catalog(list:Exercise[],position:Position,contacts:Contact[],gear:Gear[]=[]) {
  return (slug:string,name:string,kind:Kind,prime:Muscles,other:Muscles,
    level:Exercise['level'],rarity:Exercise['rarity'],seconds:number,unilateral:boolean,angle:number,
    poses:Pose[],setup:string,move:string,avoid:string,easier:string,notes:Extra={})=>{
    const options=breath[kind]!
    list.push({
      id:'lo-'+slug,name,kind,primary:asList(prime),secondary:asList(other),level,rarity,seconds,unilateral,angle,
      poses,setup,move,avoid,easier,breathe:notes.breathe??options[list.length%options.length],
      support:notes.support,position:notes.position??position,gear:notes.gear??gear,contacts:notes.contacts??contacts,aliases:notes.aliases
    })
  }
}

