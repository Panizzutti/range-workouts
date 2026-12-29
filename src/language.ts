import { equipment, type Contact, type Gear, type Muscle } from './data/types'
import { defaults, noFloor, unique, type Options } from './model'

// Parse the hard exclusions first. Remove them from the target phrase so
// “no hands on the floor” cannot accidentally become a hand workout.
const contacts: Record<string, Contact[]> = {
  'body parts': noFloor,
  body: noFloor,
  skin: noFloor,
  torso: ['chest', 'abdomen', 'back', 'shoulders'],
  hands: ['hands'],
  hand: ['hands'],
  palms: ['hands'],
  palm: ['hands'],
  fingers: ['hands'],
  fingertips: ['hands'],
  knuckles: ['hands'],
  wrist: ['hands', 'forearms'],
  wrists: ['hands', 'forearms'],
  arms: ['hands', 'forearms', 'elbows'],
  arm: ['hands', 'forearms', 'elbows'],
  forearms: ['forearms'],
  forearm: ['forearms'],
  elbows: ['elbows'],
  elbow: ['elbows'],
  knees: ['knees'],
  knee: ['knees'],
  kneeling: ['knees', 'shins'],
  shins: ['shins'],
  shin: ['shins'],
  thighs: ['thighs'],
  legs: ['thighs', 'knees', 'shins'],
  hips: ['hips'],
  hip: ['hips'],
  bottom: ['hips'],
  butt: ['hips'],
  back: ['back'],
  chest: ['chest'],
  belly: ['abdomen'],
  abdomen: ['abdomen'],
  shoulders: ['shoulders'],
  shoulder: ['shoulders'],
  head: ['head'],
  face: ['head'],
  feet: ['feet'],
  foot: ['feet'],
  lying: ['back', 'chest', 'hips', 'abdomen', 'head', 'shoulders'],
}
const numbers: Record<string, number> = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  twelve: 12,
  fifteen: 15,
  twenty: 20,
  thirty: 30,
  forty: 40,
  'forty five': 45,
  fifty: 50,
  sixty: 60,
  ninety: 90,
}
const byLength = (a: string, b: string) => b.length - a.length
const part = '(?:' + Object.keys(contacts).sort(byLength).join('|') + ')'
const determiner = '(?:(?:my|your|any|the|our|both|either|a|an) )*'
const series = (word: string) =>
  determiner + word + '(?: (?:(?:or|and|nor|and or) )?' + determiner + word + ')*'
const negative =
  '(?:no|never|avoid|avoiding|except|without|exclude|excluding|skip|can t|cannot|don t|do not|must not|don t want to|do not want to|not using|not on|keep|can t have|i hate)'
const ground =
  '(?:(?:the|a|any|this|my|gym|dirty|cold|wet|yoga|exercise) )*(?:floor|ground|carpet|pavement|mat)'
const dirt =
  '(?:dirty|filthy|unclean|dusty|gross|wet|cold|sticky|muddy|nasty|unsanitary|disgusting|unhygienic)'
const floorTerms = [
  '(?:' + dirt + '.{0,14}' + ground + '|' + ground + '.{0,17}' + dirt + ')',
  '(?:(?:only|just) (?:my |your )?(?:shoes|shoe soles|soles|feet)|(?:shoes|shoe soles|feet) only)(?: (?:can |may |should |to )?(?:touch|touching|on|contact) ' +
    ground +
    ')?',
  '(?:(?:no |avoid |without )?(?:floor|ground) (?:contact |touching )?(?:other than|except for|except|apart from|besides|but) (?:my |the )?(?:shoes|feet|shoe soles))',
  'no mat',
  'nothing (?:but (?:my )?(?:feet|shoes) )?(?:(?:can|should|may|to) )?(?:touch|touching|on|against) ' +
    ground,
  '(?:without|no|avoid|avoiding) (?:any )?(?:part of (?:my|the) body |body parts? )?(?:touching|contact with|going near|getting onto) ' +
    ground +
    '(?! (?:with|on|using|by|for|from))',
  '(?:stay|keep me) off ' + ground,
  negative +
    ' (?:(?:any |ever )?(?:get|getting|go|going|lie|lying|sit|sitting|lay|laying|come|coming|kneel|kneeling) (?:down )?(?:on|to|onto|on to|near|against) )' +
    ground,
  '(?:avoid|avoiding|no|without) (?:having to )?(?:get|go|getting|going) down(?: (?:on|to|onto) ' +
    ground +
    ')?',
  '(?:stand|stay) off ' + ground,
  '(?:no|without|avoid|avoiding) (?:any )?(?:movement|moves?|exercises?|work|poses?|stretches?) (?:that (?:require|need) )?(?:(?:touching|on|contact with|lying on|sitting on) )?' +
    ground,
]
function parseContact(s: string, prev: Contact[]) {
  const list = [...prev]
  const avoid = (words: string) => {
    for (const m of words.matchAll(new RegExp('\\b' + part + '\\b', 'g'))) list.push(...contacts[m[0]])
    return ' '
  }
  const removeFloor = (m: string) => {
    list.push(...noFloor)
    return ' '
  }
  const replace = (p: string, f: (m: string) => string) => {
    s = s
      .replace(new RegExp('\\b' + p + '\\b', 'g'), f)
      .replace(/ +/g, ' ')
      .trim()
  }
  for (const phrase of floorTerms) replace(phrase, removeFloor)
  if (noFloor.every((c) => list.includes(c)))
    replace(
      '(?:apart from|except for|except|other than|besides) (?:the soles of )?(?:my |the )?(?:feet|shoes|shoe soles)',
      () => ' ',
    )
  // Handle either word order, including “avoid touching the floor with my hands or knees”.
  replace(
    negative + ' (?:any )?contact (?:of|between) ' + series(part) + ' (?:with|and|on|against) ' + ground,
    avoid,
  )
  replace(
    '(?:' +
      negative +
      ' )?(?:(?:putting|laying|using|touching|letting|let|put|having|have|with) )?' +
      series(part) +
      ' (?:(?:should|can|must|do|to|be|not|never|don t|are|shouldn t|can t) )*(?:on|against|down on|off|to|touch|touching|rest on|resting on|contact|contact with|in contact with|hit|touching down on) ' +
      ground,
    avoid,
  )
  replace(
    '(?:' +
      negative +
      ' )?(?:(?:touching|contact with|touch|rest on|put|lie on|lying on|sit on|sitting on|on) )?' +
      ground +
      ' (?:(?:contact|touching|touch|exercises) )?(?:with|on|using|by|for|from) ' +
      series(part),
    avoid,
  )
  replace(
    '(?:' +
      negative +
      '|off) (?:(?:touching|touch|to touch|any contact with|contact with|lying on|getting on|kneeling on|sitting on|using|going on|the|on|anything on|to lie on|move on|exercises on|getting down on) )*' +
      ground +
      '(?: (?:contact|touching|work|exercises|stretches))?',
    removeFloor,
  )
  replace(
    '(?:floor free|ground free|off the floor|off the ground|no going down|no getting down|don t get down|standing only|only standing)',
    (m) => {
      list.push(...noFloor)
      return m.includes('standing') ? 'standing only' : ' '
    },
  )
  replace(
    negative +
      ' (?:(?:using|putting|any|the|your|my|a|leaning on|weight on|pressure on|resting on|supporting myself on|loading|bearing weight on|weight bearing on) )*' +
      series('(?:kneeling|knees?|elbows?|forearms?|hands?|wrists?|palms?|head|lying|shins?|body)') +
      '(?: (?:floor |ground )?contact)?',
    avoid,
  )
  return { rest: s, avoid: unique(list) }
}
const gearAliases: Record<string, Gear> = {}
for (const g of equipment) {
  const word = g.toLowerCase().replace(/-/g, ' ')
  gearAliases[word] = g
  if (word.endsWith('s')) gearAliases[word.slice(0, -1)] = g
  else gearAliases[word + 's'] = g
}
Object.assign(gearAliases, {
  'massage ball': 'ball',
  'lacrosse ball': 'ball',
  'tennis ball': 'ball',
  'swiss ball': 'stability ball',
  'yoga ball': 'stability ball',
  'exercise ball': 'stability ball',
  'gym ball': 'stability ball',
  'foam roller': 'roller',
  'resistance band': 'band',
  'resistance bands': 'band',
  'yoga block': 'block',
  'pullup bar': 'pull-up bar',
  'dumb bells': 'dumbbells',
  'dumb bell': 'dumbbells',
  db: 'dumbbells',
  dbs: 'dumbbells',
  kb: 'kettlebell',
  'door frame': 'doorway',
  door: 'doorway',
  'seated in a chair': 'chair',
})
const gearName = '(?:' + Object.keys(gearAliases).sort(byLength).join('|') + ')'
const loadedGear = new Set<Gear>([
  'barbell',
  'rack',
  'dumbbells',
  'kettlebell',
  'cable',
  'machine',
  'plates',
  'landmine',
  'medicine ball',
  'trap bar',
  'EZ bar',
  'sled',
])
const findEquipment = (s: string) =>
  unique(Array.from(s.matchAll(new RegExp('\\b' + gearName + '\\b', 'g')), (m) => gearAliases[m[0]]))
function parseGear(s: string, next: Options) {
  const excluded: Gear[] = []
  const noWeights =
    /\b(?:no|avoid|skip|without|excluding|exclude|don t have|do not have|can t use) (?:any )?(?:added |heavy |free |external )?weights?\b/.test(
      s,
    )
  s = s.replace(
    /\b(?:no|without|avoid|skip) (?:any )?(?:added |heavy |free |external )?weights? (?:or|and) /g,
    'no ',
  )
  const positives = s.replace(
    new RegExp(
      '\\b(?:no|avoid|without|skip|exclude|don t have|do not have|except|can t use|cannot use|don t use|do not use|no access to) (?:using )?' +
        series(gearName) +
        '\\b',
      'g',
    ),
    (m) => {
      if (
        /(?:no equipment|bodyweight) (?:except|besides|but|other than)/.test(s) &&
        m.startsWith('except')
      )
        return m
      excluded.push(...findEquipment(m))
      return ' '
    },
  )
  const gear = findEquipment(positives)
  if (
    /\b(?:gym|weights room)\b/.test(s) &&
    next.focus !== 'stretch' &&
    !/(?:no|without|avoid) (?:a )?gym/.test(s)
  )
    next.gear = [...equipment]
  if (gear.length) next.gear = gear
  if (
    /\b(?:no|without|don t have|do not have|avoid) (?:any )?(?:equipment|props?|supports?|gear|gym)|bodyweight only|body weight only|just bodyweight/.test(
      s,
    )
  )
    next.gear = []
  if (/(?:no equipment|bodyweight) (?:except|besides|but|other than)/.test(s)) next.gear = gear
  next.gear = next.gear.filter((g) => !excluded.includes(g) && !(noWeights && loadedGear.has(g)))
}
export function interpret(
  input: string,
  o: Options = defaults,
  clean: (s: string) => string,
  findMuscles: (s: string) => Muscle[],
): Options {
  const s = clean(input).slice(0, 2400)
  const intent = s
    .replace(/\bgym (?:floor|mat|ball|ground|equipment|shoes)\b/g, '')
    .replace(/\b(?:no|avoid|without) (?:a |the )?gym\b/g, '')
  const next: Options = structuredClone(o)
  const mins = s.match(
    new RegExp(
      '\\b(\\d{1,3}|' +
        Object.keys(numbers).sort(byLength).join('|') +
        ')\\s*(minutes?|min(?:s)?|m|h(?:ours?)?|hrs?)\\b',
    ),
  )
  if (mins)
    next.minutes = Math.max(
      1,
      Math.min(180, (numbers[mins[1]] ?? +mins[1]) * (mins[2].startsWith('h') ? 60 : 1)),
    )
  else if (/\bhalf an hour\b/.test(s)) next.minutes = 30
  else if (/\bshorter\b/.test(s)) next.minutes = Math.max(1, Math.round(o.minutes * 0.65))
  else if (/\blonger\b/.test(s)) next.minutes = Math.min(180, o.minutes + 5)
  else if (/quick|brief/.test(s)) next.minutes = 5
  if (/mixed|strength and (stretch|mobility)|stretch.*and (strength|gym)/.test(s)) next.focus = 'mixed'
  else if (/stretch|mobility|flexibility|cool down|warm up|loosen/.test(s)) next.focus = 'stretch'
  else if (
    /\bgym\b|strength|weightlifting|bodybuilding|lift(s|ing)?\b|resistance workout|\b(?:push ups?|squats?|deadlifts?|bench press)\b/.test(
      intent,
    )
  )
    next.focus = 'gym'
  if (next.focus !== o.focus || /\b(all types|any type|any movement)\b/.test(s)) next.kind = undefined
  if (/\b(dynamic (?:warm up|warmup|stretches|stretching)|dynamic only|only dynamic)\b/.test(s)) {
    next.focus = 'stretch'
    next.kind = 'dynamic'
  } else if (/\b(static (?:stretches|stretching)|static only|only static)\b/.test(s)) {
    next.focus = 'stretch'
    next.kind = 'static'
  } else if (/\b(mobility only|only mobility)\b/.test(s)) {
    next.focus = 'stretch'
    next.kind = 'mobility'
  } else if (/\b(?:conditioning only|only conditioning|cardio only)\b/.test(s)) {
    next.focus = 'gym'
    next.kind = 'conditioning'
  }
  if (
    /\b(seated|sitting down|sitting only|just sitting|in my chair|(?:sitting|sit) (?:in|on) (?:my |a |the )?chair|chair only|seated only)\b/.test(
      s,
    )
  ) {
    next.standing = false
    next.position = 'seated'
  } else if (/\b(standing|on my feet|stay upright|upright only)\b/.test(s)) {
    next.standing = true
    next.position = undefined
  } else if (/any position|all positions/.test(s)) {
    next.standing = false
    next.position = undefined
  }
  if (/more common|familiar|any rarity|less rare|ordinary|not rare/.test(s)) next.rare = 1
  else if (/rare|niche|unusual|obscure|surprise|hidden gem|less common|uncommon|unfamiliar/.test(s))
    next.rare = /hidden gems? only|rarest only/.test(s) ? 5 : 4
  if (/gentle|beginner|easy|light|low intensity|not (too )?intense|easier/.test(s)) next.level = 1
  else if (/intermediate|moderate/.test(s)) next.level = 2
  else if (/\badvanced\b/.test(s)) next.level = 3
  const { avoid, rest } = parseContact(s, o.avoid)
  next.avoid = avoid
  const skip: Muscle[] = []
  const raw = rest.replace(
    /\b(avoid|avoiding|without|exclude|excluding|skip|no|except)\s+([a-z ]{1,48}?)(?=\b(?:but|please|with|for|focus|target|on|touching|using|contact|do|include|just|only|and do|and work|and target|and focus|instead|no|exclude|avoid)\b|$)/g,
    (m, _, x) => {
      if (!/\b(?:equipment|gear|floor|ground|gym|props|support)\b/.test(x)) skip.push(...findMuscles(x))
      return ' '
    },
  )
  next.skipMuscles = unique([...next.skipMuscles, ...skip])
  const focus = findMuscles(raw).filter((m) => !next.skipMuscles.includes(m))
  if (/full body|whole body|all muscles/.test(s)) next.muscles = []
  else if (focus.length)
    next.muscles = unique([...(/\b(?:add|also|include|more)\b/.test(s) ? o.muscles : []), ...focus])
  else next.muscles = o.muscles.filter((m) => !next.skipMuscles.includes(m))
  parseGear(s.replace(/\bgym (floor|ground|mat|shoes)\b/g, '$1'), next)
  if (
    next.position === 'seated' &&
    /\b(chair|desk)\b/.test(s) &&
    !next.gear.length &&
    !/\bno (?:equipment|chair)\b/.test(s)
  )
    next.gear = ['chair']
  if (
    next.position === 'seated' &&
    /\b(?:chair|desk)\b/.test(s) &&
    !/\b(?:no|without) (?:a )?chair\b/.test(s)
  ) {
    next.avoid = unique([...next.avoid, ...noFloor])
  }
  return next
}
