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
import {
  adaptPlan,
  alternatives,
  baseOptions,
  eligible,
  reason,
  safePlan,
  shoeOnly,
  starters,
} from '../builder'
import { isGym, isTimed } from '../data/catalog'
import { equipment, type Exercise } from '../data/types'
import {
  amount,
  asKg,
  day,
  displayWeight,
  gearOf,
  labelGear,
  longTime,
  minutes,
  primaryOf,
  title,
  toItem,
  uid,
  unique,
  type Item,
  type Options,
  type Routine,
  type Targets,
} from '../model'
import { copyText, shareFile } from '../persistence'
import { duration } from '../session'
import { routineLink } from '../sharing'
import { useRange } from '../store'
import { tunePlan } from '../targets'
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
  SideChoice,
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
function AdjustAll({
  plan,
  close,
  apply,
}: {
  plan: Routine
  close: () => void
  apply: (v: Routine) => void
}) {
  const { d, map } = useRange()
  const [values, set] = useState<Targets>({})
  const moves = plan.items.map((i) => map.get(i.ex)!)
  const stretch = moves.some((e) => !isGym(e))
  const gym = moves.some(isGym)
  const sets = moves.some((e) => !isTimed(e))
  const adjusted = tunePlan(plan, values, d.prefs, map)
  const cost = (v: Routine) => longTime(duration(v, d.prefs, map))
  const changed = Object.values(values).some(Boolean)
  const input = (key: keyof Targets, title: string, list: number[], unit = '') => (
    <section>
      <h3>{title}</h3>
      <div className="chips">
        <button aria-pressed={!values[key]} onClick={() => set((x) => ({ ...x, [key]: undefined }))}>
          Keep
        </button>
        {list.map((v) => (
          <button
            key={v}
            aria-pressed={values[key] === v}
            onClick={() => set((x) => ({ ...x, [key]: v }))}
          >
            {v}
            {unit}
          </button>
        ))}
      </div>
    </section>
  )
  const capped = adjusted.items.filter(
    (it, k) => !isGym(moves[k]) && values.seconds && it.secs < values.seconds,
  ).length
  const resetLoad = adjusted.items.some((it, k) => it.kg === 0 && plan.items[k].kg > 0)
  return (
    <Sheet
      title="Adjust all exercises"
      close={close}
      back
      foot={
        <button className="primary" disabled={!changed} onClick={() => apply(adjusted)}>
          Review copy · {cost(adjusted)}
        </button>
      }
    >
      <div className="filter-stack">
        <div className="callout">
          <h3>
            {cost(plan)} → {cost(adjusted)}
          </h3>
          <p>Change several targets together. Your original stays unchanged.</p>
        </div>
        {stretch && input('seconds', 'Stretch time per side', [15, 20, 25, 30, 40, 45], 's')}
        {input('sets', 'Sets per exercise', gym ? [1, 2, 3, 4, 5] : [1, 2])}
        {sets && input('reps', 'Reps per strength set', [5, 6, 8, 10, 12, 15, 20])}
        {gym && input('rest', 'Gym rest between sets', [45, 60, 75, 90, 120, 180], 's')}
        {stretch && (
          <p className="caption">
            Stretching is capped at two sets. Shorter intervals still apply for exercises with a lower
            suggested maximum.
          </p>
        )}
        {!!capped && (
          <Message>
            {capped}{' '}
            {capped === 1 ? 'exercise keeps a shorter interval' : 'exercises keep shorter intervals'}.
          </Message>
        )}
        {resetLoad && (
          <Message>
            Higher rep targets clear the previous load. Choose a comfortable weight before you log each
            set.
          </Message>
        )}
      </div>
    </Sheet>
  )
}
export function PlanDetails({ plan, shared = false }: { plan: Routine; shared?: boolean }) {
  const { d, map, db, show, save, start, toast, set, replace } = useRange()
  const { saved, gear, restricted, rules, allowed } = useRoutineActions(plan)
  const [sharing, share] = useState(false)
  const [adjusting, adjust] = useState(false)
  const [preview, propose] = useState<ReturnType<typeof adaptPlan>>()
  const primary = primaryOf(plan, map)
  const contact = unique(plan.items.flatMap((it) => map.get(it.ex)!.contacts)).filter(
    (x) => x !== 'feet',
  )
  const side = unique(plan.items.flatMap((x) => map.get(x.ex)!.secondary)).filter(
    (m) => !primary.includes(m),
  )
  const gym = plan.items.some((x) => isGym(map.get(x.ex)!)),
    stand = plan.items.every((x) => shoeOnly(map.get(x.ex)!))
  const link = sharing ? routineLink(plan, location.origin) : null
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
              (e.unilateral ? (it.onlySide ? ' ' + it.onlySide + ' only' : ' each side') : '')
            : it.sets +
              ' x ' +
              it.reps +
              ' reps' +
              (e.unilateral ? (it.onlySide ? ' ' + it.onlySide + ' only' : ' each side') : ''))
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
                    ? Math.min(it.secs, Math.round(choice.seconds * 1.5))
                    : choice.seconds,
                group: it.group,
                onlySide: choice.unilateral ? it.onlySide : undefined,
              },
        )
        queueMicrotask(() => replace({ kind: 'plan', plan: { ...plan, id: uid(), items } }))
      },
    })
  }
  return (
    <Sheet
      title={shared ? 'Shared routine' : 'Session overview'}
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
      {plan.items.some((i) => map.get(i.ex)?.level === 3) && (
        <Message warn>
          Includes advanced movements. Check each setup and exit before starting. Swap exercises you
          haven’t learned with a qualified coach.
        </Message>
      )}
      {shared && (
        <Message>
          Review the equipment and form guides before you train. Your own exclusions apply. Bookmark this
          routine to keep a copy.
        </Message>
      )}
      <div className="plan-summary">
        <MuscleMap compact primary={primary} secondary={side} />
        <div>
          <h3>Muscle focus</h3>
          <p>{primary.map(title).join(', ')}</p>
          <h3>Equipment</h3>
          <p>{gear.length ? gear.map(labelGear).join(', ') : 'None needed'}</p>
          {stand ? (
            <span className="tiny-label">
              <Footprints size={15} /> Shoes only
            </span>
          ) : (
            <>
              <h3>Floor contact</h3>
              <p>{contact.map(title).join(', ')}</p>
            </>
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
          {restricted.length === 1
            ? 'One movement conflicts'
            : restricted.length + ' movements conflict'}{' '}
          with your exclusions. Swap or remove {restricted.length === 1 ? 'it' : 'them'} to start.
        </Message>
      )}
      {(!stand || !!restricted.length) && (
        <div className="chips">
          {!stand && (
            <button onClick={() => propose(adaptPlan(plan, d.prefs, map, true))}>
              <Footprints size={16} />
              Make shoes only
            </button>
          )}
          {!!restricted.length && (
            <button onClick={() => propose(adaptPlan(plan, d.prefs, map))}>
              <Repeat2 size={16} />
              Replace conflicts
            </button>
          )}
        </div>
      )}
      {preview && (
        <Sheet
          title="Review replacements"
          close={() => propose(undefined)}
          foot={
            <>
              <button className="secondary" onClick={() => propose(undefined)}>
                Cancel
              </button>
              {preview.swaps.length > 0 && (
                <button
                  className="primary"
                  onClick={() => {
                    const copy = preview.plan
                    propose(undefined)
                    if (preview.unresolved.length) show({ kind: 'edit', plan: copy })
                    else show({ kind: 'plan', plan: copy })
                  }}
                >
                  {preview.unresolved.length ? 'Edit copy' : 'Use copy'}
                </button>
              )}
            </>
          }
        >
          <p>
            Each swap targets a shared primary muscle at the same or a lower difficulty. Your original
            stays unchanged. Check new targets and equipment before starting.
          </p>
          {preview.swaps.map((s, i) => (
            <div className="callout" key={i}>
              <small>{s.from}</small>
              <h3>
                <Repeat2 size={16} />
                {s.to}
              </h3>
            </div>
          ))}
          {!!preview.unresolved.length && (
            <Message warn>
              No match with the available equipment and filters for {preview.unresolved.join(', ')}. Edit
              the routine to choose a replacement or remove the movement.
            </Message>
          )}
        </Sheet>
      )}
      {plan.note && <Message>{plan.note}</Message>}
      {adjusting && (
        <AdjustAll
          plan={plan}
          close={() => adjust(false)}
          apply={(copy) => {
            adjust(false)
            show({ kind: 'plan', plan: copy })
          }}
        />
      )}
      <Section name="Exercises">
        <div className="inline">
          <button className="text-button" onClick={() => adjust(true)}>
            Adjust all
          </button>
          <button className="text-button" onClick={() => show({ kind: 'edit', plan })}>
            Edit
          </button>
        </div>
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
          <textarea readOnly aria-label="Routine preview" value={text} rows={7} />
          {link ? (
            <p className="caption">
              Anyone with the link can preview and save this routine in Range. The link includes its
              name, exercise IDs, sets, reps, timing and circuit order.
            </p>
          ) : (
            <p className="caption">
              This routine contains custom movements or exceeds the size limit for a link. Share it as
              text.
            </p>
          )}
          <div className="row-fields">
            {link && (
              <button
                className="secondary"
                onClick={async () => {
                  if (await copyText(link)) toast('Workout link copied')
                }}
              >
                <Link2 size={17} />
                Copy link
              </button>
            )}
            <button
              className="primary"
              onClick={async () => {
                try {
                  if (navigator.share)
                    await navigator.share(
                      link ? { title: plan.name, text: plan.name, url: link } : { text },
                    )
                  else if (link) {
                    if (await copyText(link)) toast('Workout link copied')
                  } else await shareFile(new File([text], 'Range routine.txt', { type: 'text/plain' }))
                  share(false)
                } catch (e) {
                  if ((e as Error).name !== 'AbortError')
                    toast('Sharing is unavailable. Use copy instead.')
                }
              }}
            >
              <Share2 size={17} /> Share
            </button>
          </div>
          <button
            className="text-button"
            onClick={async () => {
              if (await copyText(text)) {
                toast('Routine text copied')
                share(false)
              }
            }}
          >
            <Copy size={17} />
            Copy as text
          </button>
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
    if (draft.items.length >= 120) {
      toast('Maximum of 120 exercises per routine')
      return
    }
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
                {e.unilateral && (
                  <SideChoice value={it.onlySide} onChange={(onlySide) => patch({ onlySide })} />
                )}
                <Counter
                  label="Sets"
                  min={1}
                  max={30}
                  value={it.sets}
                  change={(sets) => patch({ sets })}
                />
                {isTimed(e) ? (
                  <Counter
                    label={e.unilateral && !it.onlySide ? 'Each side' : 'Time'}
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
                      change={(n) => patch({ kg: asKg(n, d.prefs.unit), keepLoad: true })}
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
                          modify(i, {
                            ...toItem(choice, d.history, d.prefs.rest),
                            group: it.group,
                            onlySide: choice.unilateral ? it.onlySide : undefined,
                            keepLoad: false,
                            note: undefined,
                          }),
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
            if (p.items.length >= 120) {
              toast('Maximum of 120 exercises per routine')
              return
            }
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
          copy="Dictate, paste or select completed sets."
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
