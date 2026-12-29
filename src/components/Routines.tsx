import {
  Bookmark,
  CalendarPlus,
  ChevronDown,
  ChevronUp,
  ClipboardPaste,
  Copy,
  Dumbbell,
  Footprints,
  Link2,
  ListPlus,
  NotebookPen,
  PenLine,
  Play,
  Plus,
  Repeat2,
  Share2,
  SlidersHorizontal,
  Trash2,
  Weight,
} from 'lucide-react'
import { useState } from 'react'
import { alternatives, baseOptions, eligible, reason, safePlan, shoeOnly, starters } from '../builder'
import { isGym, isTimed } from '../data/catalog'
import { equipment, type Exercise } from '../data/types'
import {
  amount,
  asKg,
  day,
  displayWeight,
  gearOf,
  minutes,
  primaryOf,
  title,
  toItem,
  uid,
  unique,
  type Item,
  type Options,
  type Routine,
} from '../model'
import { copyText, shareFile } from '../persistence'
import { duration } from '../session'
import { useRange } from '../store'
import {
  Counter,
  ExerciseRow,
  Icon,
  MenuRow,
  Message,
  PlanMeta,
  PlanRow,
  Section,
  Sheet,
  Toggle,
} from './Common'
import { Filters } from './Filters'
import { MuscleMap } from './Muscles'

function useRoutineActions(plan: Routine) {
  const { d, map, db, show, set, toast } = useRange()
  const saved = d.saved.find((x) => x.id === plan.id)
  const gear = gearOf(plan, map)
  const restricted = safePlan(plan, d.prefs, map)
  const rules = plan.filters ?? {
    ...baseOptions(d.prefs),
    focus: 'mixed' as const,
    gear: [...equipment],
    level: 3,
  }
  const allowed = eligible(db, {
    ...rules,
    exclude: unique([...rules.exclude, ...d.prefs.hidden]),
    avoid: unique([...rules.avoid, ...d.prefs.avoid]),
  })
  return { saved, gear, restricted, rules, allowed }
}
export function PlanDetails({ plan }: { plan: Routine }) {
  const { d, map, db, show, save, start, toast, set, replace } = useRange()
  const { saved, gear, restricted, rules, allowed } = useRoutineActions(plan)
  const [sharing, share] = useState(false)
  const primary = primaryOf(plan, map)
  const side = unique(plan.items.flatMap((x) => map.get(x.ex)!.secondary)).filter(
    (m) => !primary.includes(m),
  )
  const gym = plan.items.some((x) => isGym(map.get(x.ex)!)),
    stand = plan.items.every((x) => shoeOnly(map.get(x.ex)!))
  const text =
    plan.name +
    '\n' +
    plan.items
      .map((it, i) => {
        const e = map.get(it.ex)!
        return (
          i +
          1 +
          '. ' +
          e.name +
          ' — ' +
          (isTimed(e)
            ? (it.sets > 1 ? it.sets + ' x ' : '') +
              it.secs +
              ' sec' +
              (e.unilateral ? ' each side' : '')
            : it.sets + ' x ' + it.reps + ' reps')
        )
      })
      .join('\n')
  const secs = duration(plan, d.prefs, map)
  const swap = (i: number) => {
    const e = map.get(plan.items[i].ex)!
    const choices = alternatives(
      e,
      rules,
      allowed,
      plan.items.map((x) => x.ex),
    )
    show({
      kind: 'picker',
      allowed: (choices.length ? choices : allowed.filter((x) => x.id !== e.id)).map((x) => x.id),
      onPick: (choice) => {
        // Replace the underlying plan sheet after the picker is dismissed.
        const items = plan.items.map((it, k) =>
          k !== i
            ? it
            : {
                ...toItem(choice, d.history, d.prefs.rest),
                secs:
                  isTimed(choice) && !isGym(choice)
                    ? Math.min(it.secs, choice.seconds * 1.5)
                    : choice.seconds,
                group: it.group,
              },
        )
        queueMicrotask(() => replace({ kind: 'plan', plan: { ...plan, id: uid(), items } }))
      },
    })
  }
  return (
    <Sheet
      title="Session overview"
      back
      action={
        <Icon
          icon={Bookmark}
          label={saved ? 'Remove saved routine' : 'Save routine'}
          active={!!saved}
          className="bookmark"
          onClick={() => save(plan)}
        />
      }
      foot={
        <>
          <Icon
            className="secondary"
            icon={PenLine}
            label="Edit routine"
            onClick={() => show({ kind: 'edit', plan })}
          />
          <button className="primary" onClick={() => start(plan)} disabled={restricted.length > 0}>
            <Play size={16} fill="currentColor" />
            Start session
          </button>
        </>
      }
    >
      <h2 className="big-heading">{plan.name}</h2>
      <PlanMeta plan={plan} />
      <div className="plan-summary">
        <MuscleMap compact primary={primary} secondary={side} />
        <div>
          <h3>Muscle focus</h3>
          <p>{primary.map(title).join(', ')}</p>
          <h3>Equipment</h3>
          <p>{gear.length ? gear.map(title).join(', ') : 'None needed'}</p>
          {stand && (
            <span className="tiny-label">
              <Footprints size={15} /> Shoes only
            </span>
          )}
        </div>
      </div>
      {plan.filters && Math.abs(secs - plan.filters.minutes * 60) > 30 && (
        <Message>
          These filters fit about {minutes(secs)} min of movements. Edit the routine or choose different
          filters to adjust the length.
        </Message>
      )}
      {restricted.length > 0 && (
        <Message warn>
          {restricted.length} movements conflict with your exclusions. Swap or remove them to start.
        </Message>
      )}
      {plan.note && <Message>{plan.note}</Message>}
      <Section name="Exercises">
        <button className="text-button" onClick={() => show({ kind: 'edit', plan })}>
          Edit
        </button>
      </Section>
      <div className="list">
        {plan.items.map((it, i) => {
          const e = map.get(it.ex)!
          return (
            <div key={i} className={restricted.includes(it) ? 'blocked' : ''}>
              {it.group && it.group !== plan.items[i - 1]?.group && (
                <span className="tiny-label">
                  <Link2 size={15} /> Circuit · {it.sets} rounds
                </span>
              )}
              <ExerciseRow
                e={e}
                compact
                description={amount(it, e, d.prefs.unit)}
                action={<Icon icon={Repeat2} label={'Swap ' + e.name} onClick={() => swap(i)} />}
              />
            </div>
          )
        })}
      </div>
      <div className="row-fields">
        <button className="secondary" onClick={() => show({ kind: 'date', date: day(), plan })}>
          <CalendarPlus size={18} />
          Schedule
        </button>
        <button className="secondary" onClick={() => share(true)}>
          <Share2 size={17} /> Share
        </button>
      </div>
      <Message>
        {gym
          ? 'Warm up first and use a controllable load. Use a spotter or safety stops when needed.'
          : 'Warm up with light movement first. Aim for mild tension, breathe comfortably and never force a stretch.'}{' '}
        Stop if you feel pain, tingling or dizziness.
      </Message>
      {sharing && (
        <Sheet title="Share routine" close={() => share(false)}>
          <p>
            Share the exercise list and targets. Personal weights, notes and history stay on this device.
          </p>
          <textarea readOnly value={text} rows={7} />
          <div className="row-fields">
            <button
              className="secondary"
              onClick={async () => {
                if (await copyText(text)) {
                  toast('Routine copied')
                  share(false)
                }
              }}
            >
              <Copy size={17} /> Copy
            </button>
            <button
              className="primary"
              onClick={async () => {
                try {
                  if (navigator.share)
                    await navigator.share({
                      text:
                        title(plan.name) +
                        '\n' +
                        text.split('\n').slice(1).join('\n') +
                        '\n' +
                        location.origin,
                    })
                  else await shareFile(new File([text], 'Range routine.txt', { type: 'text/plain' }))
                  share(false)
                } catch {}
              }}
            >
              <Share2 size={17} /> Share
            </button>
          </div>
        </Sheet>
      )}
    </Sheet>
  )
}
export function EditPlan({ plan, log = false }: { plan?: Routine; log?: boolean }) {
  const { d, map, db, show, start, replace, set, toast, close } = useRange()
  const [draft, update] = useState<Routine>(
    () => plan ?? { id: uid(), items: [], name: log ? 'Quick workout' : '' },
  )
  const [open, expand] = useState(-1),
    [filters, filter] = useState(false)
  const { restricted, rules, allowed } = useRoutineActions(draft)
  const [search, term] = useState('')
  const available = allowed.filter((e) => !draft.items.some((i) => i.ex === e.id))
  const recent = unique([
    ...d.stars,
    ...d.history.slice(0, 5).flatMap((h) => h.logs.map((l) => l.ex)),
    ...[
      'gym-bodyweight-squat',
      'gym-bench-press',
      'gym-deadlift',
      'gym-push-up',
      'up-neck-tilt',
      'lo-standing-hamstring',
      'up-cross-body',
      'lo-standing-hip-flexor',
    ],
  ])
    .map((id) => map.get(id))
    .filter((e): e is Exercise => !!e && available.includes(e))
  const suggestions = search
    ? available.filter((e) =>
        (e.name + ' ' + e.primary.join(' ') + ' ' + (e.aliases ?? []).join(' '))
          .toLowerCase()
          .includes(search.toLowerCase()),
      )
    : recent
  const rows = draft.items
  function modify(index: number, patch: Partial<Item>) {
    update((p) => ({ ...p, items: p.items.map((it, i) => (i === index ? { ...it, ...patch } : it)) }))
  }
  function add(e: Exercise) {
    update((p) => ({ ...p, items: [...p.items, toItem(e, d.history, d.prefs.rest)] }))
    term('')
    expand(-1)
  }
  function remove(i: number) {
    update((p) => ({ ...p, items: p.items.filter((_, k) => k !== i) }))
    expand(-1)
  }
  function shift(i: number, n: number) {
    const items = rows.slice()
    items.splice(i + n, 0, ...items.splice(i, 1))
    update({ ...draft, items })
    expand(i + n)
  }
  function join(i: number) {
    const before = rows[i - 1]
    if (!before) return
    const same = before.group && before.group === rows[i].group
    const group = before.group ?? uid()
    const items = rows.map((it, k) =>
      k === i
        ? { ...it, group: same ? undefined : group, sets: !same ? before.sets : it.sets }
        : k === i - 1 && !same
          ? { ...it, group }
          : it,
    )
    update({ ...draft, items })
  }
  const preset = ['daily', ...starters.map((p) => p.id)].includes(draft.id)
  function finalPlan(): Routine {
    return { ...draft, name: draft.name.trim() || 'My workout', id: preset ? uid() : draft.id }
  }
  function store() {
    const p = finalPlan()
    set((v) => ({ ...v, saved: [p, ...v.saved.filter((x) => x.id !== p.id)] }))
    toast('Routine saved')
    replace({ kind: 'plan', plan: p })
  }
  const apply = (opts: Options) => {
    update((p) => ({ ...p, filters: opts }))
    filter(false)
  }
  const valid = !!rows.length && !restricted.length
  return (
    <Sheet
      title={log ? 'Log a workout' : plan ? 'Edit routine' : 'Create routine'}
      back
      action={<Icon icon={SlidersHorizontal} label="Routine filters" onClick={() => filter(true)} />}
      foot={
        <>
          <button className="secondary" disabled={!valid} onClick={store}>
            <Bookmark size={16} /> Save
          </button>
          <button disabled={!valid} className="primary" onClick={() => start(finalPlan())}>
            <Play size={15} fill="currentColor" />
            Start{rows.length ? ' · ' + minutes(duration(draft, d.prefs, map)) + ' min' : ''}
          </button>
        </>
      }
    >
      <label className="field">
        <span>Routine name</span>
        <input
          placeholder="My workout"
          maxLength={70}
          value={draft.name}
          onChange={(ev) => update({ ...draft, name: ev.target.value })}
        />
      </label>
      {!!restricted.length && (
        <Message warn>
          {restricted.length} movements conflict with your filters. Remove or replace the marked entries.
        </Message>
      )}
      {rows.map((it, i) => {
        const e = map.get(it.ex)!,
          active = i === open,
          joined = i > 0 && !!it.group && it.group === rows[i - 1]?.group
        const patch = (p: Partial<Item>) => modify(i, p)
        return (
          <div
            key={i + it.ex}
            className={'edit-block panel' + (restricted.includes(it) ? ' blocked' : '')}
          >
            {joined && (
              <small className="tiny-label">
                <Link2 size={14} /> Grouped with previous
              </small>
            )}
            <ExerciseRow
              e={e}
              compact
              click={() => expand(active ? -1 : i)}
              description={amount(it, e, d.prefs.unit)}
              action={
                <Icon
                  label={'Edit ' + e.name}
                  icon={active ? ChevronUp : ChevronDown}
                  onClick={() => expand(active ? -1 : i)}
                />
              }
            />
            {active && (
              <div className="edit-tools">
                <Counter
                  label="Sets"
                  min={1}
                  max={30}
                  value={it.sets}
                  change={(sets) => patch({ sets })}
                />
                {isTimed(e) ? (
                  <Counter
                    label={e.unilateral ? 'Each side' : 'Time'}
                    unit="s"
                    step={5}
                    value={it.secs}
                    min={5}
                    max={600}
                    change={(secs) => patch({ secs })}
                  />
                ) : (
                  <>
                    <Counter label="Reps" min={1} value={it.reps} change={(reps) => patch({ reps })} />
                    <Counter
                      label="Weight"
                      unit={d.prefs.unit}
                      step={d.prefs.unit === 'kg' ? 2.5 : 5}
                      min={0}
                      value={displayWeight(it.kg, d.prefs.unit)}
                      change={(n) => patch({ kg: asKg(n, d.prefs.unit) })}
                    />
                  </>
                )}
                <Counter
                  label="Rest"
                  unit="s"
                  step={5}
                  value={it.rest}
                  min={0}
                  max={600}
                  change={(rest) => patch({ rest })}
                />
                <input
                  placeholder="Exercise notes"
                  aria-label="Exercise notes"
                  maxLength={512}
                  value={it.note ?? ''}
                  onChange={(ev) => patch({ note: ev.target.value })}
                />
                {i > 0 && (
                  <Toggle
                    title="Group with previous"
                    copy="Alternate exercises before resting."
                    value={!!joined}
                    change={() => join(i)}
                  />
                )}
                <div className="arrange">
                  <Icon
                    icon={ChevronUp}
                    disabled={!i}
                    label="Move earlier"
                    onClick={() => shift(i, -1)}
                  />
                  <Icon
                    disabled={i === rows.length - 1}
                    icon={ChevronDown}
                    label="Move later"
                    onClick={() => shift(i, 1)}
                  />
                  <button
                    className="text-button"
                    onClick={() =>
                      show({
                        kind: 'picker',
                        allowed: allowed.map((x) => x.id),
                        onPick: (choice) =>
                          modify(i, { ...toItem(choice, d.history, d.prefs.rest), group: it.group }),
                      })
                    }
                  >
                    Swap
                  </button>
                  <button className="text-button" onClick={() => show({ kind: 'exercise', ex: it.ex })}>
                    Guide
                  </button>
                  <Icon
                    className="danger"
                    label="Remove exercise"
                    icon={Trash2}
                    onClick={() => remove(i)}
                  />
                </div>
              </div>
            )}
          </div>
        )
      })}
      <Section
        name={rows.length ? 'Add more' : 'Choose exercises'}
        action="Browse all"
        click={() =>
          show({
            kind: 'picker',
            allowed: allowed.map((e) => e.id),
            selected: rows.map((x) => x.ex),
            onPick: add,
          })
        }
      />
      <input
        aria-label="Find movement"
        placeholder="Search or dictate a movement"
        value={search}
        onChange={(ev) => term(ev.target.value)}
      />
      <div className="list">
        {suggestions.slice(0, 7).map((e) => (
          <ExerciseRow
            key={e.id}
            e={e}
            compact
            click={() => add(e)}
            action={
              <Icon icon={Plus} label={'Add ' + e.name} onClick={() => add(e)} className="add-btn" />
            }
          />
        ))}
      </div>
      {!suggestions.length && (
        <button
          className="secondary more"
          onClick={() => show({ kind: 'picker', allowed: allowed.map((e) => e.id), onPick: add })}
        >
          Browse {allowed.length} available exercises
        </button>
      )}
      {!!rows.length && (
        <label className="field">
          <span>Routine notes</span>
          <textarea
            rows={2}
            maxLength={512}
            value={draft.note ?? ''}
            onChange={(ev) => update({ ...draft, note: ev.target.value })}
          />
        </label>
      )}
      {filters && <Filters options={rules} onDone={apply} close={() => filter(false)} />}
    </Sheet>
  )
}
export function AddToRoutine({ ex }: { ex: string }) {
  const { map, d, show, replace, toast, close, set } = useRange()
  const e = map.get(ex)!,
    item = toItem(e, d.history, d.prefs.rest)
  return (
    <Sheet title="Add to routine" back>
      <ExerciseRow e={e} compact />
      <MenuRow
        title="Start a new routine"
        icon={Plus}
        onClick={() => replace({ kind: 'edit', plan: { name: '', id: uid(), items: [item] } })}
      />
      {d.saved.map((p) => (
        <MenuRow
          key={p.id}
          title={p.name}
          copy={p.items.length + ' moves'}
          icon={ListPlus}
          onClick={() => {
            if (p.filters && reason(e, p.filters)) {
              toast('Movement conflicts with this routine’s filters')
              return
            }
            const next = { ...p, items: [...p.items, item] }
            set((v) => ({ ...v, saved: v.saved.map((s) => (s.id === p.id ? next : s)) }))
            toast('Added to ' + p.name)
            close()
          }}
        />
      ))}
    </Sheet>
  )
}
export function QuickLog() {
  const { d, map, show, go, close, start, replace, set, toast } = useRange()
  return (
    <Sheet title="Log workout">
      <div className="list">
        <MenuRow
          icon={Dumbbell}
          title="Start an empty workout"
          copy="Add movements, then log each set."
          onClick={() => replace({ kind: 'edit', log: true })}
        />
        {d.history[0] && (
          <MenuRow
            icon={Repeat2}
            title="Repeat last workout"
            copy={d.history[0].name}
            onClick={() => start(d.history[0].plan)}
          />
        )}
        <MenuRow
          icon={NotebookPen}
          title="Log a past session"
          copy="Enter a date and confirm the sets you finished."
          onClick={() => replace({ kind: 'past' })}
        />
        <MenuRow
          icon={ClipboardPaste}
          title="Paste a workout"
          copy="Import from ChatGPT or your notes."
          onClick={() =>
            replace({
              kind: 'ai-import',
              options: { ...baseOptions(d.prefs), focus: 'mixed', level: 3, gear: [...equipment] },
            })
          }
        />
        <MenuRow
          icon={Weight}
          title="Plate & warm-up calculator"
          onClick={() => show({ kind: 'plates' })}
        />
      </div>
      {d.saved.length > 0 && <Section name="Your routines" />}
      {d.saved.slice(0, 6).map((p) => (
        <PlanRow key={p.id} plan={p} />
      ))}
    </Sheet>
  )
}
