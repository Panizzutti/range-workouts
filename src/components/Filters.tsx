import { Check } from 'lucide-react'
import { useState } from 'react'
import { eligible } from '../builder'
import {
  equipment,
  kinds,
  muscles,
  positions,
  surfaces,
  type Contact,
  type Gear,
  type Kind,
  type Position,
} from '../data/types'
import {
  defaults,
  labelGear,
  levelLabel,
  noFloor,
  officeGear,
  rarityLabel,
  title,
  toggle,
  unique,
  type Options,
} from '../model'
import { useRange } from '../store'
import { Counter, Message, Sheet, Toggle } from './Common'
import { MuscleSelector } from './Muscles'
export function Contacts({
  value,
  change,
  locked = [],
}: {
  value: Contact[]
  change: (c: Contact[]) => void
  locked?: Contact[]
}) {
  const dirty = noFloor.every((c) => value.includes(c))
  const commit = (c: Contact[]) => change(unique([...locked, ...c]))
  return (
    <section className="contact-settings">
      <Toggle
        title="Dirty floor"
        copy="Only shoe soles on the ground, including setup and exit. Clean supports are allowed."
        value={dirty}
        disabled={noFloor.every((x) => locked.includes(x))}
        change={(on) => commit(on ? noFloor : [])}
      />
      <div className="sub-title">
        <h3>Avoid floor contact with</h3>
        {value.length > 0 && (
          <button className="text-button" onClick={() => commit([])}>
            Clear
          </button>
        )}
      </div>
      <div className="chips">
        {surfaces.map((c) => (
          <button
            key={c}
            aria-pressed={value.includes(c)}
            disabled={locked.includes(c)}
            onClick={() => commit(toggle(value, c))}
          >
            {value.includes(c) && <Check size={13} />}
            {title(c)}
          </button>
        ))}
      </div>
      {!!locked.length && <p className="caption">Locked exclusions come from Settings.</p>}
    </section>
  )
}
export function Equipment({ value, change }: { value: Gear[]; change: (x: Gear[]) => void }) {
  return (
    <section>
      <div className="sub-title">
        <h3>Available equipment</h3>
        <button
          className="text-button"
          onClick={() => change(value.length === equipment.length ? [] : [...equipment])}
        >
          {value.length === equipment.length ? 'Clear' : 'Select all'}
        </button>
      </div>
      <p className="caption">Bodyweight movements are always included.</p>
      <div className="chips">
        <button aria-pressed={value.length === 0} onClick={() => change([])}>
          None
        </button>
        {equipment.map((g) => (
          <button key={g} aria-pressed={value.includes(g)} onClick={() => change(toggle(value, g))}>
            {labelGear(g)}
          </button>
        ))}
      </div>
    </section>
  )
}
export type BrowseFilters = { o: Options; position?: Position; kind?: Kind; fav: boolean }
export function Filters({
  options,
  onDone,
  close,
  coach = false,
  position,
  kind,
}: {
  options: Options
  onDone: (o: Options, position?: Position, kind?: Kind) => void
  close: () => void
  coach?: boolean
  position?: Position
  kind?: Kind
}) {
  const { d, db } = useRange()
  const [o, change] = useState(options),
    [pos, setPos] = useState(position ?? options.position),
    [style, setStyle] = useState(kind ?? options.kind)
  const patch = (p: Partial<Options>) => change((s) => ({ ...s, ...p }))
  const reset = () => {
    change({
      ...defaults,
      focus: options.focus,
      level: coach ? 1 : 3,
      gear: coach ? [] : [...equipment],
      avoid: d.prefs.avoid,
      exclude: d.prefs.hidden,
    })
    setPos(undefined)
    setStyle(undefined)
  }
  const active = { ...o, position: coach ? o.position : pos, kind: style }
  const count = eligible(db, active).length
  const usePreset = (name: string) => {
    const avoid = unique([...o.avoid, ...noFloor, ...d.prefs.avoid])
    setPos(undefined)
    patch({ position: undefined })
    if (name === 'Standing only') patch({ avoid, standing: true, gear: [] })
    if (name === 'Office') patch({ avoid, gear: officeGear, standing: false })
    if (name === 'Hotel') patch({ gear: ['wall', 'chair', 'towel', 'doorway'], standing: false, avoid })
    if (name === 'Small space') patch({ gear: ['wall'], standing: true, avoid })
    if (name === 'No equipment') patch({ gear: [] })
  }
  return (
    <Sheet
      title={coach ? 'Workout preferences' : 'Exercise filters'}
      close={close}
      action={
        <button className="text-button" onClick={reset}>
          Reset
        </button>
      }
      foot={
        <button
          className="primary"
          onClick={() => {
            onDone(active, pos, style)
            close()
          }}
        >
          {coach ? 'Apply preferences' : 'Show ' + count + ' exercise' + (count === 1 ? '' : 's')}
        </button>
      }
    >
      <div className="filter-stack">
        <section>
          <h3>Quick presets</h3>
          <div className="chips">
            {['Standing only', 'No equipment', 'Office', 'Hotel', 'Small space'].map((k) => (
              <button key={k} onClick={() => usePreset(k)}>
                {k}
              </button>
            ))}
          </div>
        </section>
        {coach && (
          <section>
            <Counter
              label="Duration"
              unit="min"
              value={o.minutes}
              min={1}
              max={180}
              step={5}
              change={(minutes) => patch({ minutes })}
            />
          </section>
        )}
        <Contacts value={o.avoid} change={(avoid) => patch({ avoid })} locked={d.prefs.avoid} />
        <section>
          <Toggle
            title="Standing movements only"
            copy="Keep the whole session upright."
            value={o.standing}
            change={(standing) => {
              patch({ standing, position: undefined })
              setPos(undefined)
            }}
          />
          <div className="row-fields">
            {coach ? (
              <label className="field">
                <span>Position</span>
                <select
                  value={o.standing ? 'standing' : (o.position ?? '')}
                  onChange={(ev) => {
                    const v = ev.target.value
                    patch({
                      standing: v === 'standing',
                      position: v && v !== 'standing' ? (v as Position) : undefined,
                    })
                  }}
                >
                  <option value="">All positions</option>
                  {positions.map((x) => (
                    <option key={x} value={x}>
                      {title(x)}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <label className="field">
                <span>Position</span>
                <select
                  value={o.standing ? 'standing' : (pos ?? '')}
                  onChange={(ev) => {
                    setPos((ev.target.value as Position) || undefined)
                    patch({ standing: false, position: undefined })
                  }}
                >
                  <option value="">All positions</option>
                  {positions.map((x) => (
                    <option key={x} value={x}>
                      {title(x)}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label className="field">
              <span>Movement</span>
              <select
                value={style ?? ''}
                onChange={(ev) => setStyle((ev.target.value as Kind) || undefined)}
              >
                <option value="">All types</option>
                {kinds
                  .filter(
                    (x) =>
                      o.focus === 'mixed' ||
                      ['strength', 'conditioning'].includes(x) === (o.focus === 'gym'),
                  )
                  .map((x) => (
                    <option key={x} value={x}>
                      {title(x)}
                    </option>
                  ))}
              </select>
            </label>
          </div>
        </section>
        <MuscleSelector value={o.muscles} onChange={(muscles) => patch({ muscles })} />
        <section>
          <h3>Maximum difficulty</h3>
          <div className="chips">
            {[1, 2, 3].map((l) => (
              <button key={l} aria-pressed={o.level === l} onClick={() => patch({ level: l })}>
                {levelLabel[l]}
              </button>
            ))}
          </div>
          <h3>Minimum rarity</h3>
          <div className="chips">
            {[1, 2, 3, 4, 5].map((l) => (
              <button key={l} aria-pressed={o.rare === l} onClick={() => patch({ rare: l })}>
                {l === 1 ? 'Any' : rarityLabel[l] + (l < 5 ? ' +' : '')}
              </button>
            ))}
          </div>
          <p className="caption">
            Rarity estimates how often a movement appears in typical workouts. Difficulty is rated
            separately.
          </p>
        </section>
        <Equipment value={o.gear} change={(gear) => patch({ gear })} />
        <section>
          <details className="all-muscles">
            <summary>
              Exclude muscle groups{Boolean(o.skipMuscles.length) && ' (' + o.skipMuscles.length + ')'}
            </summary>
            <div className="chips">
              {muscles.map((m) => (
                <button
                  key={m}
                  aria-pressed={o.skipMuscles.includes(m)}
                  onClick={() => patch({ skipMuscles: toggle(o.skipMuscles, m) })}
                >
                  {title(m)}
                </button>
              ))}
            </div>
          </details>
        </section>
        {!count && (
          <Message warn>
            No matches. Try changing equipment, muscle selection or rarity. Your contact rules stay in
            place.
          </Message>
        )}
      </div>
    </Sheet>
  )
}
