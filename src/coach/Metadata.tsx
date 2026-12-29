import { useState } from 'react'
import { equipment, kinds, muscles, positions, surfaces, type Exercise } from '../data/types'
import { title, toggle } from '../model'
import { describeProblems, supports } from './authoring'
function Picks<T extends string>({
  choices,
  selected,
  change,
  label,
}: {
  choices: readonly T[]
  selected: T[]
  change: (a: T[]) => void
  label: string
}) {
  return (
    <details>
      <summary>
        {label} · {selected.join(', ') || 'None'}
      </summary>
      <div className="lab-tags">
        {choices.map((x) => (
          <button
            key={x}
            aria-pressed={selected.includes(x)}
            onClick={() => change(toggle(selected, x))}
          >
            {title(x)}
          </button>
        ))}
      </div>
    </details>
  )
}
export function Metadata({ e, apply }: { e: Exercise; apply: (v: Exercise) => void }) {
  const [draft, set] = useState(e)
  const patch = (fields: Partial<Exercise>) => set((v) => ({ ...v, ...fields }))
  const gym = draft.kind === 'conditioning' || draft.kind === 'strength'
  const movement = { ...draft, poses: e.poses }
  const issues = describeProblems(movement)
  const fields = [
    ['setup', 'Setup'],
    ['move', 'Movement'],
    ['breathe', 'Breathing'],
    ['avoid', 'Form check and stop signs'],
    ['easier', 'Easier option'],
  ] as const
  return (
    <details className="lab-meta">
      <summary>Exercise details and safety tags</summary>
      <p>
        To make a new exercise, give it a unique ID and name. Include the start and exit in your contact
        tags. Use a gentle default and explain how to reduce the range.
      </p>
      <label>
        ID
        <input type="text" value={draft.id} onChange={(ev) => patch({ id: ev.target.value })} />
      </label>
      <label>
        Name
        <input
          type="text"
          maxLength={100}
          value={draft.name}
          onChange={(ev) => patch({ name: ev.target.value })}
        />
      </label>
      <label>
        Type
        <select
          value={draft.kind}
          onChange={(ev) => {
            const kind = ev.target.value as Exercise['kind']
            const lifted = ['strength', 'conditioning'].includes(kind)
            patch({
              kind,
              sets: lifted ? (draft.sets ?? 2) : undefined,
              reps: lifted ? (draft.reps ?? 8) : undefined,
              timed: lifted ? draft.timed : undefined,
            })
          }}
        >
          {kinds.map((t) => (
            <option key={t} value={t}>
              {title(t)}
            </option>
          ))}
        </select>
      </label>
      <label>
        Position
        <select
          value={draft.position}
          onChange={(ev) => patch({ position: ev.target.value as Exercise['position'] })}
        >
          {positions.map((t) => (
            <option key={t} value={t}>
              {title(t)}
            </option>
          ))}
        </select>
      </label>
      <label>
        Support point
        <select
          value={draft.support ?? ''}
          onChange={(ev) => patch({ support: (ev.target.value || undefined) as Exercise['support'] })}
        >
          <option value="">Automatic</option>
          {supports.map((s) => (
            <option value={s} key={s}>
              {title(s)}
            </option>
          ))}
        </select>
      </label>
      <div className="row">
        <button aria-pressed={draft.unilateral} onClick={() => patch({ unilateral: !draft.unilateral })}>
          {draft.unilateral ? 'Each side separately' : 'Both sides together'}
        </button>
        <button aria-pressed={!!draft.loop} onClick={() => patch({ loop: !draft.loop })}>
          {draft.loop ? 'Cycle' : 'Out and back'}
        </button>
        {gym && (
          <button aria-pressed={!!draft.timed} onClick={() => patch({ timed: !draft.timed })}>
            {draft.timed ? 'Timed' : 'Count reps'}
          </button>
        )}
      </div>
      {(
        [
          ['level', 'Difficulty', 1, 3],
          ['rarity', 'Rarity', 1, 5],
          ['seconds', 'Seconds', 5, gym ? 600 : 60],
          ['angle', 'Camera angle', -180, 180],
          ['sets', 'Sets', 1, 10],
          ['reps', 'Reps', 1, 50],
        ] as const
      ).map(([field, label, min, max]) =>
        !gym && (field === 'sets' || field === 'reps') ? null : (
          <label key={field}>
            {label}
            <input
              type="number"
              value={draft[field] ?? (field === 'angle' ? 27 : 1)}
              min={min}
              max={max}
              onChange={(ev) => patch({ [field]: Number(ev.target.value) })}
            />
          </label>
        ),
      )}
      <Picks
        label="Primary"
        choices={muscles}
        selected={draft.primary}
        change={(primary) =>
          patch({ primary, secondary: draft.secondary.filter((x) => !primary.includes(x)) })
        }
      />
      <Picks
        label="Secondary"
        choices={muscles.filter((x) => !draft.primary.includes(x))}
        selected={draft.secondary}
        change={(secondary) => patch({ secondary })}
      />
      <Picks
        label="Floor contact"
        choices={surfaces}
        selected={draft.contacts}
        change={(contacts) => patch({ contacts })}
      />
      <Picks
        label="Equipment"
        choices={equipment}
        selected={draft.gear}
        change={(gear) => patch({ gear })}
      />
      {fields.map(([field, label]) => (
        <label key={field} className="cue-field">
          {label}
          <textarea
            maxLength={512}
            value={draft[field]}
            onChange={(ev) => patch({ [field]: ev.target.value })}
          />
        </label>
      ))}
      {issues.map((s, i) => (
        <p key={i} className="note">
          {s}
        </p>
      ))}
      <div className="row">
        <button className="fill" disabled={!!issues.length} onClick={() => apply(movement)}>
          Apply details
        </button>
        <button onClick={() => set(e)}>Revert details</button>
      </div>
    </details>
  )
}
