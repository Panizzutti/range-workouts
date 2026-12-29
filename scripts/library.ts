/** Review JSON exercise packs without executing contributor-supplied code. */
import { mkdir, readFile, writeFile, rename, stat, readdir } from 'node:fs/promises'
import { resolve, join } from 'node:path'
import Papa from 'papaparse'
import { exercises, isGym, isTimed } from '../src/data/catalog'
import { additions } from '../src/data/additions'
import { demo } from '../src/data/demo'
import { surfaces, type Exercise } from '../src/data/types'
import { readPack, packProblems, movementSchema } from '../src/coach/authoring'
import { shoeOnly } from '../src/builder'
import { levelLabel, rarityLabel, kindLabel } from '../src/model'
import { z } from 'zod'
const [action = 'check', ...args] = process.argv.slice(2)
const output = resolve('.cache/reference')
const publicURL = 'https://range-workouts.placidwoodpecker5.chatgpt.site/'
function report(items: Exercise[]) {
  const gym = items.filter(isGym).length
  const rare = items.filter((e) => e.rarity >= 4).length
  const shoes = items.filter(shoeOnly).length
  console.log(
    items.length +
      ' movements · ' +
      (items.length - gym) +
      ' stretch and mobility · ' +
      gym +
      ' gym · ' +
      rare +
      ' rare or hidden gems · ' +
      shoes +
      ' shoes only',
  )
}
async function catalog() {
  await mkdir(output, { recursive: true })
  const csv = Papa.unparse(
    exercises.map((e) => ({
      Exercise: e.name,
      Guide: publicURL + '#exercise=' + e.id,
      Type: kindLabel[e.kind],
      Primary: e.primary.join(', '),
      Secondary: e.secondary.join(', '),
      Level: levelLabel[e.level],
      Rarity: e.rarity,
      Familiarity: rarityLabel[e.rarity],
      Position: e.position,
      'Shoes only': shoeOnly(e) ? 'Yes' : 'No',
      Equipment: e.gear.join(', ') || 'None',
      'Floor contact including setup and exit': e.contacts.join(', '),
      ...Object.fromEntries(
        surfaces.map((part) => ['Touches floor · ' + part, e.contacts.includes(part) ? 'Yes' : 'No']),
      ),
      Sides: e.unilateral ? 'Each side' : 'Together',
      Sets: e.sets ?? 1,
      Reps: isTimed(e) ? '' : e.reps,
      'Seconds per interval': isTimed(e) ? e.seconds : '',
      Setup: e.setup,
      Movement: e.move,
      Breathing: e.breathe,
      'Form check': e.avoid,
      'Make it easier': e.easier,
      'Search names': e.aliases?.join(', ') ?? '',
      Keyframes: e.poses.length,
      ID: e.id,
    })),
    { escapeFormulae: true, newline: '\n' },
  )
  await writeFile(join(output, 'Range-exercises.csv'), '\uFEFF' + csv)
  await writeFile(join(output, 'example-movement.json'), JSON.stringify(demo[0], null, 2) + '\n')
  await writeFile(
    join(output, 'movement.schema.json'),
    JSON.stringify(z.toJSONSchema(movementSchema, { unrepresentable: 'any' }), null, 2) + '\n',
  )
  console.log('Prepared the filterable CSV, sample movement and schema in ' + output)
}
async function readFiles() {
  const files: string[] = []
  for (const file of args) {
    const path = resolve(file)
    if ((await stat(path)).isDirectory()) {
      for (const entry of (await readdir(path, { withFileTypes: true })).sort((a, b) =>
        a.name.localeCompare(b.name),
      )) {
        if (entry.isFile() && entry.name.endsWith('.json')) files.push(join(path, entry.name))
      }
    } else files.push(path)
  }
  const incoming: Exercise[] = []
  for (const f of files) {
    if (!f.endsWith('.json') || (await stat(f)).size > 5 * 1024 * 1024)
      throw Error('Use exercise JSON files up to 5 MB each')
    try {
      incoming.push(...readPack(JSON.parse((await readFile(f, 'utf8')).replace(/^\uFEFF/, ''))))
    } catch (error) {
      throw Error(f + ' · ' + String(error).slice(0, 2000))
    }
  }
  if (args.length && !incoming.length) throw Error('No JSON files found')
  return incoming
}
async function main() {
  if (!['check', 'add', 'catalog'].includes(action)) throw Error('Choose check, add or catalog')
  if (action === 'catalog') {
    await catalog()
    report(exercises)
    return
  }
  const current = exercises.map((e) => movementSchema.parse(e))
  const incoming = await readFiles()
  if (!incoming.length && action === 'add') throw Error('Specify one or more files or directories')
  const problems = packProblems([], [...current, ...incoming])
  if (problems.length) throw Error('Review these movements before adding them.\n' + problems.join('\n'))
  report([...current, ...incoming])
  if (action === 'add') {
    const dest = resolve('src/data/additions.json')
    await writeFile(dest + '.tmp', JSON.stringify([...additions, ...incoming], null, 2) + '\n')
    await rename(dest + '.tmp', dest)
    console.log(
      'Added ' +
        incoming.length +
        ' exercises. Regenerate posters, review the atlas and run npm run validate.',
    )
  } else console.log('Checks passed. Review form and safety before training.')
}
main().catch((e) => {
  console.error(e.message)
  process.exitCode = 1
})
