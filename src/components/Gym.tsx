import { useState } from 'react'
import { Check, Dumbbell, Pencil, Plus, CalendarRange } from 'lucide-react'
import { currentGym, uid, type Gym, type Prefs } from '../model'
import { useRange } from '../store'
import { Equipment } from './Filters'
import { Section, Sheet, MenuRow, Icon, Toggle, Segment, Message } from './Common'
import { stepSize } from '../load'

export function GymSettings() {
  const { d, set, show, toast } = useRange()
  const p = d.prefs,
    gyms = p.gyms ?? [],
    gym = currentGym(p)
  const [draft, edit] = useState<Gym>()
  const patch = (delta: Partial<Prefs>) => set((s) => ({ ...s, prefs: { ...s.prefs, ...delta } }))
  const valid =
    draft?.name.trim() &&
    !gyms.some((g) => g.id !== draft.id && g.name.toLowerCase() === draft.name.trim().toLowerCase())
  function save() {
    if (!draft || !valid) return
    const item = { ...draft, name: draft.name.trim() }
    patch({
      gyms: gyms.some((g) => g.id === draft.id)
        ? gyms.map((g) => (g.id === draft.id ? item : g))
        : [...gyms, item],
      activeGym: item.id,
    })
    edit(undefined)
    toast(item.name + ' selected')
  }
  return (
    <Sheet title="Gym & weights" back>
      <Section name="Equipment profiles" />
      <p className="caption">
        Choose a gym manually. Gym exercises use its equipment list. Previous loads stay separate for
        each gym. No location tracking.
      </p>
      {gyms.length > 0 && (
        <div className="list">
          <MenuRow
            title="No gym selected"
            copy="Use workout filters"
            icon={Dumbbell}
            onClick={() => patch({ activeGym: undefined })}
          >
            {!gym ? <Check size={18} /> : undefined}
          </MenuRow>
          {gyms.map((g) => (
            <div className="gym-row" key={g.id}>
              <MenuRow
                title={g.name}
                copy={
                  (g.id === gym?.id ? 'Active · ' : '') +
                  (g.gear.length ? g.gear.length + ' equipment types' : 'Bodyweight only')
                }
                onClick={() => patch({ activeGym: g.id })}
              >
                {g.id === gym?.id ? <Check size={18} /> : undefined}
              </MenuRow>
              <Icon icon={Pencil} label={'Edit ' + g.name} onClick={() => edit(g)} />
            </div>
          ))}
        </div>
      )}
      {gyms.length < 30 && (
        <button className="text-button" onClick={() => edit({ id: uid(), name: '', gear: [] })}>
          <Plus size={16} />
          Add gym
        </button>
      )}
      <Section name="Weight guidance" />
      <Toggle
        title="Automatic progression"
        value={!!p.progression}
        change={(progression) => patch({ progression })}
        copy="Prefill a small increase after two qualifying workouts. Review before lifting."
      />
      {p.progression && (
        <Message>
          For supported lifts, log effort at 7/10 or below for every working set on two recent training
          days at the same load. After at least 48 hours Range can suggest up to 5% more. Manual weight
          targets stay fixed.
        </Message>
      )}
      <Toggle
        title="Next set tips"
        value={!!p.nextSet}
        change={(nextSet) => patch({ nextSet })}
        copy="Suggest a repeat, a lighter weight or a break. You decide what to log."
      />
      {(p.progression || p.nextSet) && (
        <>
          <div className="preference">
            <b>Weight step</b>
            <Segment
              label="Weight increment"
              items={['small', 'standard'] as const}
              selected={p.increment ?? 'small'}
              onPick={(increment) => patch({ increment })}
            />
          </div>
          <p className="caption">
            {stepSize(p)} {p.unit} in your logged units. Check the available increments and count weights
            consistently. Stop if form breaks or you feel pain.
          </p>
        </>
      )}
      <MenuRow
        title="Strength programs"
        copy="Full body, upper/lower or push/pull/legs"
        icon={CalendarRange}
        onClick={() => show({ kind: 'programs' })}
      />
      {draft && (
        <Sheet
          title={gyms.some((g) => g.id === draft.id) ? 'Edit gym' : 'Add gym'}
          close={() => edit(undefined)}
          back
          foot={
            <button disabled={!valid} className="primary" onClick={save}>
              Save & use gym
            </button>
          }
        >
          <label className="field">
            <span>Gym name</span>
            <input
              value={draft.name}
              maxLength={40}
              placeholder="Home, office or gym"
              onChange={(ev) => edit({ ...draft, name: ev.target.value })}
            />
          </label>
          {!valid && !!draft.name.trim() && <Message warn>Choose a different gym name.</Message>}
          <Equipment value={draft.gear} change={(gear) => edit({ ...draft, gear })} />
          {gyms.some((g) => g.id === draft.id) && (
            <button
              className="text-button danger"
              onClick={() => {
                if (window.confirm('Remove this gym profile? Logged workouts will stay in History.')) {
                  patch({
                    gyms: gyms.filter((g) => g.id !== draft.id),
                    activeGym: gym?.id === draft.id ? undefined : p.activeGym,
                  })
                  edit(undefined)
                }
              }}
            >
              Remove gym
            </button>
          )}
        </Sheet>
      )}
    </Sheet>
  )
}
