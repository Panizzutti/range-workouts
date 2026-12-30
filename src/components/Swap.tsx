import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { alternatives, baseOptions, withGym, shoeOnly } from '../builder'
import { equipment, type Exercise } from '../data/types'
import { title, unique, levelLabel, labelGear, type Routine } from '../model'
import { useRange } from '../store'
import { ExerciseRow, Sheet, Icon, Toggle, Message } from './Common'

export function Swap({
  plan,
  index,
  onPick,
}: {
  plan: Routine
  index: number
  onPick: (e: Exercise) => void
}) {
  const { d, map, db, close, set, toast } = useRange()
  const item = plan.items[index],
    original = map.get(item.ex)!
  const [avoid, exclude] = useState(false),
    [count, more] = useState(5),
    [clean, shoes] = useState(false),
    [bare, bodyweight] = useState(false)
  const rules = plan.filters ?? {
    ...baseOptions(d.prefs),
    focus: 'mixed' as const,
    gear: [...equipment],
    level: 3,
  }
  const allowed = withGym(
    {
      ...rules,
      avoid: unique([...rules.avoid, ...d.prefs.avoid]),
      exclude: unique([...rules.exclude, ...d.prefs.hidden]),
    },
    d.prefs,
  )
  const omitted = plan.items.flatMap((x) => [x.ex, map.get(x.ex)?.base ?? x.ex])
  const choices = alternatives(original, allowed, db, omitted, d.stars, !!item.onlySide)
  const matches = choices.filter((e) => (!clean || shoeOnly(e)) && (!bare || !e.gear.length))
  const swap = (e: Exercise) => {
    if (avoid)
      set((s) => ({
        ...s,
        stars: s.stars.filter((x) => x !== original.id),
        prefs: { ...s.prefs, hidden: unique([...s.prefs.hidden, original.id]) },
      }))
    close()
    onPick(e)
    toast(avoid ? 'Swapped and excluded · undo in Settings' : 'Swapped for ' + e.name)
  }
  return (
    <Sheet title="Swap exercise" back>
      <h2 className="big-heading">{original.name}</h2>
      <p className="caption">
        Same primary target, same or easier level. Ranked by movement, setup and favorites. A swap clears
        the weight.
      </p>
      <div className="chips">
        <button aria-pressed={clean} onClick={() => shoes(!clean)}>
          Shoes only
        </button>
        <button aria-pressed={bare} onClick={() => bodyweight(!bare)}>
          No equipment
        </button>
      </div>
      {matches.length > 0 ? (
        <>
          <div className="list">
            {matches.slice(0, count).map((e, i) => (
              <ExerciseRow
                key={e.id}
                e={e}
                compact
                description={[
                  i === 0 ? 'Best fit' : '',
                  d.stars.includes(e.id) ? 'Favorite' : '',
                  title(e.primary.find((m) => original.primary.includes(m))!),
                  levelLabel[e.level],
                  e.gear.map(labelGear).join(', ') || 'Bodyweight',
                ]
                  .filter(Boolean)
                  .join(' · ')}
                action={<Icon icon={ArrowRight} label={'Use ' + e.name} onClick={() => swap(e)} />}
              />
            ))}
          </div>
          {matches.length > count && (
            <button className="text-button" onClick={() => more(count + 10)}>
              More matches ({matches.length - count})
            </button>
          )}
          {!d.prefs.hidden.includes(original.id) &&
            !plan.items.some(
              (x, k) => k !== index && (x.ex === item.ex || map.get(x.ex)?.base === item.ex),
            ) && (
              <Toggle
                title="Avoid this exercise from now on"
                copy={'Exclude ' + original.name + ' when you swap. Change this in Settings.'}
                value={avoid}
                change={exclude}
              />
            )}
        </>
      ) : (
        <Message>
          No close match fits your equipment and filters.{' '}
          {clean || bare
            ? 'Try removing a filter.'
            : 'Keep the original, edit your routine or skip this movement.'}
        </Message>
      )}
    </Sheet>
  )
}
