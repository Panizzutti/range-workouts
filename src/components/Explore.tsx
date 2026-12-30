import {
  ArrowUpDown,
  Ban,
  Check,
  ChevronRight,
  Clock3,
  Footprints,
  Heart,
  NotebookPen,
  Play,
  Plus,
  Scan,
  Search,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Undo2,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import {
  baseOptions,
  clean,
  findMuscles,
  groupMap,
  normalizeSearch,
  reason,
  safePlan,
  shoeOnly,
} from '../builder'
import { Coach } from '../coach/Coach'
import { sideGuide } from '../coach/cues'
import { isTimed } from '../data/catalog'
import { equipment, type Contact, type Exercise, type Muscle } from '../data/types'
import {
  displayWeight,
  formatDay,
  kindLabel,
  labelGear,
  levelLabel,
  longTime,
  rarityLabel,
  title,
  toggle,
  toItem,
  gymHistory,
  currentGym,
  uid,
  unique,
  type Custom,
  type Options,
  type Routine,
} from '../model'
import { copyText } from '../persistence'
import { useRange } from '../store'
import {
  Counter,
  Empty,
  ExerciseRow,
  Icon,
  MenuRow,
  Message,
  PageTitle,
  SearchBox,
  Segment,
  Sheet,
} from './Common'
import { Filters, useFloorMode, type BrowseFilters } from './Filters'
import { MuscleMap, MuscleSelector } from './Muscles'
import { MovementTrends } from './Trends'
const popular = [
  'up-neck-tilt',
  'lo-standing-hamstring',
  'up-cross-body',
  'lo-standing-hip-flexor',
  'gym-bodyweight-squat',
  'up-side-bend',
  'lo-seated-figure-four',
  'gym-bench-press',
  'gym-deadlift',
  'lo-standing-quad',
  'up-wrist-flexors',
  'gym-push-up',
  'up-chest-opener',
  'lo-wall-calf',
]
export function Explore({
  picker,
}: {
  picker?: { onPick: (e: Exercise) => void; selected?: string[]; allowed?: string[] }
}) {
  const { d, show, close, map, db, query, go } = useRange()
  const init = (): BrowseFilters => ({
    o: {
      ...baseOptions(d.prefs),
      focus: 'mixed',
      level: 3,
      gear: [...equipment],
      muscles: picker ? [] : (query.muscles ?? []),
    },
    fav: false,
  })
  const [f, set] = useState(init),
    [q, setQ] = useState(''),
    [filters, open] = useState(false),
    [count, more] = useState(24),
    [byBody, toggleBody] = useState(false)
  const [sort, setSort] = useState('Suggested')
  const o = useMemo(
    () => ({
      ...f.o,
      gymGear: currentGym(d.prefs)?.gear,
      avoid: unique([...f.o.avoid, ...d.prefs.avoid]),
      exclude: unique([...f.o.exclude, ...d.prefs.hidden]),
    }),
    [f.o, d.prefs],
  )
  const patch = (p: Partial<Options>) => {
    set({ ...f, o: { ...f.o, ...p } })
    more(24)
  }
  const { dirty, toggleFloor, floorLocked } = useFloorMode(o.avoid, d.prefs.avoid)
  const valid = useMemo(() => {
    const s = clean(q),
      words = s.split(' '),
      group = findMuscles(s)
    return db
      .filter((e) => {
        if (picker?.allowed && !picker.allowed.includes(e.id)) return false
        if (
          (f.fav && !d.stars.includes(e.id)) ||
          (f.kind && f.kind !== e.kind) ||
          (f.position && f.position !== e.position) ||
          reason(e, o)
        )
          return false
        if (s) {
          const txt = normalizeSearch(e)
          if (
            !words.every((w) => txt.includes(w)) &&
            !(group.length && words.length < 3 && e.primary.some((m) => group.includes(m)))
          )
            return false
        }
        return true
      })
      .sort((a, b) => {
        if (sort === 'A–Z') return a.name.localeCompare(b.name)
        if (sort === 'Rarest') return b.rarity - a.rarity
        if (sort === 'Easiest') return a.level - b.level
        const rank = (e: Exercise) =>
          s && clean(e.name).startsWith(s)
            ? -1000
            : d.stars.includes(e.id)
              ? -500
              : e.id.startsWith('custom-')
                ? -400
                : popular.includes(e.id)
                  ? popular.indexOf(e.id)
                  : 20 + e.level + e.rarity
        return rank(a) - rank(b)
      })
  }, [q, db, f, picker, d.stars, sort, o])
  const reset = () => {
    set({ ...init(), o: { ...init().o, muscles: [] } })
    setQ('')
    more(24)
  }
  const body = (m: Muscle) => patch({ muscles: toggle(o.muscles, m) })
  const label = o.focus === 'mixed' ? 'All' : o.focus === 'stretch' ? 'Stretch' : 'Gym'
  const filterCount = [
    o.muscles.length > 0,
    o.avoid.length > 0,
    o.standing,
    o.level !== 3,
    o.rare !== 1,
    o.gear.length !== equipment.length,
    !!f.kind,
    !!f.position,
    o.skipMuscles.length > 0,
  ].filter(Boolean).length
  const content = (
    <>
      <div className="explore-search">
        <SearchBox
          value={q}
          change={(v) => {
            setQ(v)
            more(24)
          }}
          placeholder="Search moves, muscles or equipment"
        />
        <button
          className={'filter-button' + (filterCount ? ' selected' : '')}
          onClick={() => open(true)}
          aria-label="Filters"
        >
          <SlidersHorizontal size={19} />
          <span>Filters</span>
          {filterCount > 0 && <b>{filterCount}</b>}
        </button>
      </div>
      <div className="explore-toolbar">
        <Segment
          label="Exercise type"
          items={['All', 'Stretch', 'Gym'] as const}
          selected={label}
          onPick={(x) => {
            set({
              ...f,
              o: {
                ...o,
                kind: undefined,
                focus: x === 'All' ? 'mixed' : x === 'Stretch' ? 'stretch' : 'gym',
              },
              kind: undefined,
            })
            more(24)
          }}
        />
        <div className="chips scroller">
          <button
            aria-pressed={dirty}
            disabled={floorLocked}
            onClick={() => patch({ avoid: toggleFloor(!dirty) })}
          >
            <Footprints size={15} /> Dirty floor
          </button>
          <button aria-pressed={o.rare >= 4} onClick={() => patch({ rare: o.rare >= 4 ? 1 : 4 })}>
            <Sparkles size={15} /> Rare
          </button>
          <button aria-pressed={f.fav} onClick={() => set({ ...f, fav: !f.fav })}>
            <Heart size={15} /> Favorites
          </button>
          <button
            aria-pressed={o.gear.length === 0}
            onClick={() => patch({ gear: o.gear.length ? [] : [...equipment] })}
          >
            No equipment
          </button>
        </div>
      </div>
      {currentGym(d.prefs) && o.focus !== 'stretch' && !picker && (
        <button className="text-button" onClick={() => show({ kind: 'gym' })}>
          Gym · {currentGym(d.prefs)!.name} · Change
        </button>
      )}
      <div className="explore-layout">
        <aside className={'panel explore-body' + (byBody ? ' body-open' : '')}>
          <button className="topline" onClick={() => toggleBody(!byBody)}>
            <span>
              <Scan size={18} />
              {o.muscles.length ? 'Muscles · ' + o.muscles.length : 'Browse by muscle'}
            </span>
            <ChevronRight size={17} />
          </button>
          <div className="map-controls">
            <MuscleMap primary={o.muscles} onPick={body} />
            <div className="chips">
              {['Hips', 'Back', 'Shoulders', 'Legs', 'Core', 'Arms'].map((k) => (
                <button
                  key={k}
                  aria-pressed={groupMap[k].every((m) => o.muscles.includes(m))}
                  onClick={() =>
                    patch({
                      muscles: groupMap[k].every((m) => o.muscles.includes(m)) ? [] : groupMap[k],
                    })
                  }
                >
                  {k}
                </button>
              ))}
            </div>
            <button className="text-button" onClick={() => open(true)}>
              All muscle groups
            </button>
          </div>
        </aside>
        <div className="result-area">
          {o.muscles.length > 0 && (
            <div className="chips">
              {o.muscles.map((m) => (
                <button key={m} onClick={() => body(m)} aria-pressed="true">
                  {title(m)} ×
                </button>
              ))}
            </div>
          )}
          <div className="results-bar">
            <b>
              {valid.length} {valid.length === 1 ? 'exercise' : 'exercises'}
            </b>
            {(filterCount > 0 || f.fav || !!q) && (
              <button className="text-button" onClick={reset}>
                Reset
              </button>
            )}
            <label className="sort">
              <ArrowUpDown size={14} />
              <select
                aria-label="Sort exercises"
                value={sort}
                onChange={(ev) => setSort(ev.target.value)}
              >
                {['Suggested', 'A–Z', 'Rarest', 'Easiest'].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="results">
            {valid.slice(0, count).map((e) => (
              <ExerciseRow
                key={e.id}
                e={e}
                compact={!!picker}
                action={
                  picker ? (
                    <Icon
                      label={'Add ' + e.name}
                      icon={picker.selected?.includes(e.id) ? Check : Plus}
                      className="add-btn"
                      onClick={() => {
                        picker.onPick(e)
                        close()
                      }}
                    />
                  ) : undefined
                }
              />
            ))}
          </div>
          {count < valid.length && (
            <button className="secondary more" onClick={() => more((v) => v + 36)}>
              Show more exercises
            </button>
          )}
          {!valid.length && (
            <Empty
              icon={Search}
              title={f.fav && !d.stars.length ? 'No favorites yet' : 'No matching exercises'}
              copy={
                f.fav
                  ? 'Tap a heart in the library to save a movement.'
                  : 'Try a different search or edit the filters. Your saved exclusions will stay in place.'
              }
            >
              <button className="secondary" onClick={reset}>
                Clear filters
              </button>
            </Empty>
          )}
        </div>
      </div>
      {filters && (
        <Filters
          options={o}
          kind={f.kind}
          position={f.position}
          onDone={(o, position, kind) => {
            set({ ...f, o, position, kind })
            more(24)
          }}
          close={() => open(false)}
        />
      )}
    </>
  )
  return picker ? (
    <Sheet title="Choose exercise" back wide>
      {content}
    </Sheet>
  ) : (
    <main className="page explore">
      <PageTitle title="Explore" subtitle={db.length + ' exercises'}>
        <button className="secondary" onClick={() => show({ kind: 'custom' })}>
          <Plus size={18} /> Custom
        </button>
      </PageTitle>
      {content}
    </main>
  )
}
export function ExerciseDetail({ id }: { id: string }) {
  const { map, d, show, favorite, start, set, toast } = useRange(),
    e = map.get(id)!
  const [tab, pick] = useState<'Guide' | 'Muscles' | 'History'>('Guide')
  const [focus, highlight] = useState<'primary' | 'secondary' | 'both'>('both')
  const fav = d.stars.includes(id)
  const [mirrored, mirror] = useState(false)
  const guide = sideGuide(e, mirrored)
  const recent = d.history.filter((h) => h.logs.some((l) => l.ex === id))
  const hidden = d.prefs.hidden.includes(id)
  const tags = [
    levelLabel[e.level],
    title(e.position),
    ...(e.gear.length ? e.gear.map(labelGear) : ['Bodyweight']),
  ]
  const plan: Routine = { id: uid(), name: e.name, items: [toItem(e, gymHistory(d), d.prefs.rest)] }
  const blocked = safePlan(plan, d.prefs, map).length > 0
  return (
    <Sheet
      title={kindLabel[e.kind]}
      back
      action={
        <Icon
          icon={Heart}
          active={fav}
          label={fav ? 'Remove favorite' : 'Add favorite'}
          className="favor"
          onClick={() => favorite(id)}
        />
      }
      foot={
        d.session ? undefined : (
          <>
            <button
              className="secondary"
              disabled={blocked}
              onClick={() => show({ kind: 'template', ex: id })}
            >
              <Plus size={18} /> Add to routine
            </button>
            <button className="primary" disabled={blocked} onClick={() => start(plan)}>
              <Play size={16} fill="currentColor" /> Start
            </button>
          </>
        )
      }
    >
      <h2 className="big-heading">{e.name}</h2>
      {blocked && (
        <Message warn>
          This movement conflicts with your exclusions or available equipment
          {currentGym(d.prefs) ? ' at ' + currentGym(d.prefs)!.name : ''}. You can still review its form
          guide.
        </Message>
      )}
      {!blocked && e.level === 3 && (
        <Message warn>
          Advanced movement. Try it only with experience, a secure setup and qualified guidance if you’re
          unsure. Read the easier option first.
        </Message>
      )}
      <div className="chips passive">
        {tags.map((t) => (
          <span key={t}>{t}</span>
        ))}
        <span>
          <Footprints size={14} />
          {shoeOnly(e) ? 'Shoes only' : 'Floor · ' + e.contacts.filter((c) => c !== 'feet').join(', ')}
        </span>
        <span className={e.rarity >= 4 ? 'rare' : ''}>
          <Sparkles size={13} />
          {rarityLabel[e.rarity]} · {e.rarity}/5
        </span>
      </div>
      {e.base && (
        <Message>
          This custom exercise uses the demonstration of {map.get(e.base)?.name}. Follow your own notes
          for the variation.
        </Message>
      )}
      <Coach e={e} onMirror={mirror} focus={focus} onFocusChange={highlight} />
      <div className="detail-meta">
        <span>
          <Clock3 size={15} />
          {isTimed(e) ? longTime(e.seconds) : e.sets + ' × ' + e.reps + ' reps'}
          {e.unilateral ? ' per side' : ''}
        </span>
        <span>{e.primary.map(title).join(' · ')}</span>
      </div>
      <Segment
        label="Exercise details"
        items={['Guide', 'Muscles', 'History'] as const}
        selected={tab}
        onPick={pick}
      />
      {tab === 'Guide' && (
        <>
          <div className="guide">
            {[
              ['Set up', guide.setup],
              ['Movement', guide.move],
              ['Breathing', guide.breathe],
              ['Form check', guide.avoid],
              ['Make it easier', guide.easier],
            ].map(([k, v], i) => (
              <div className={'cue cue-' + i} key={k}>
                <i>{i + 1}</i>
                <span>
                  <b>{k}</b>
                  <p>{v}</p>
                </span>
              </div>
            ))}
          </div>
          <div className="callout">
            <h3>
              <Footprints size={17} />
              Floor contact
            </h3>
            <p>
              {shoeOnly(e)
                ? 'Only shoe soles may touch the ground.'
                : e.contacts.map(title).join(' · ') || 'No direct floor contact'}
            </p>
            <small>Includes setup and exit. Support surfaces are listed under equipment.</small>
          </div>
          <Message>
            Work within a comfortable range. Stop for pain, tingling, numbness, dizziness or loss of
            control.
          </Message>
          <details className="all-muscles">
            <summary>About the rarity rating</summary>
            <p>
              {rarityLabel[e.rarity]} ({e.rarity}/5) is an editorial estimate of how often the movement
              appears in typical training. It is separate from difficulty and safety.
            </p>
          </details>
          <MenuRow
            title={hidden ? 'Include in suggestions again' : 'Exclude this exercise'}
            copy="Remember this choice in future workouts and swaps."
            icon={hidden ? Undo2 : Ban}
            onClick={() => {
              set((v) => ({
                ...v,
                stars: hidden ? v.stars : v.stars.filter((s) => s !== id),
                prefs: { ...v.prefs, hidden: toggle(v.prefs.hidden, e.id) },
              }))
              toast(hidden ? 'Exercise included' : 'Excluded from suggestions')
            }}
          />
          <MenuRow
            title="Create a custom variation"
            icon={NotebookPen}
            onClick={() => show({ kind: 'custom', ex: e.id })}
          />
          {!e.base && (
            <MenuRow
              title="Share movement guide"
              icon={Share2}
              copy="Send the demonstration and coaching cues"
              onClick={async () => {
                const url = location.origin + '/#exercise=' + e.id
                try {
                  if (navigator.share) await navigator.share({ title: e.name, url })
                  else if (await copyText(url)) toast('Movement guide link copied')
                  else toast('Sharing is unavailable on this device')
                } catch (err) {
                  if ((err as Error).name !== 'AbortError' && (await copyText(url)))
                    toast('Movement guide link copied')
                }
              }}
            />
          )}
        </>
      )}
      {tab === 'Muscles' && (
        <div className="target-info">
          <MuscleMap
            primary={focus === 'secondary' ? [] : e.primary}
            secondary={focus === 'primary' ? [] : e.secondary}
          />
          <div className="focus-rows">
            {(['primary', 'secondary'] as const).map((role) => (
              <button
                key={role}
                aria-label={
                  title(role) + ' muscles · ' + (e[role].map(title).join(', ') || 'None listed')
                }
                aria-pressed={focus === role}
                disabled={!e[role].length}
                onClick={() => highlight(focus === role ? 'both' : role)}
              >
                <strong>{title(role)}</strong>
                <span>{e[role].map(title).join(', ') || 'None listed'}</span>
              </button>
            ))}
          </div>
          {e.secondary.length > 0 && (
            <p className="caption">Tap a group to isolate it on both models. Tap again to see both.</p>
          )}
        </div>
      )}
      {tab === 'History' &&
        (recent.length ? (
          <>
            <MovementTrends e={e} recent={recent} unit={d.prefs.unit} />
            {recent.map((h) => (
              <MenuRow
                key={h.id}
                title={formatDay(h.start, true)}
                copy={h.logs
                  .filter((x) => x.ex === e.id)
                  .map(
                    (x) =>
                      (x.side === 'both' ? '' : title(x.side) + ' · ') +
                      (x.reps
                        ? (x.kg ? displayWeight(x.kg, d.prefs.unit) + ' ' + d.prefs.unit + ' × ' : '') +
                          x.reps +
                          ' reps'
                        : longTime(x.secs)),
                  )
                  .join(' · ')}
                onClick={() => show({ kind: 'record', h })}
              />
            ))}
          </>
        ) : (
          <Empty title="No sessions yet" copy="Completed sets and holds will appear here." />
        ))}
    </Sheet>
  )
}
export function CustomExercise({ initial }: { initial?: string }) {
  const { map, d, set, show, replace, toast } = useRange()
  const [id, pick] = useState(initial ?? 'up-cross-body')
  const base = map.get(id)!
  const [name, rename] = useState(''),
    [instructions, move] = useState(''),
    [contacts, avoid] = useState<Contact[]>([])
  const [primary, targets] = useState<Muscle[]>(base.primary)
  const [secs, dose] = useState(base.seconds)
  function create() {
    if (!name.trim() || !primary.length) return
    const c: Custom = {
      id: 'custom-' + uid(),
      base: d.custom.find((x) => x.id === id)?.base ?? base.id,
      name: name.trim(),
      primary,
      seconds: secs,
      kind: base.kind,
      move: instructions.trim() || base.move,
      setup: base.setup,
      breathe: base.breathe,
      avoid: base.avoid,
      easier: base.easier,
      gear: base.gear,
      contacts: unique([...base.contacts, ...contacts]),
      position: base.position,
    }
    set((v) => ({ ...v, custom: [c, ...v.custom] }))
    replace({ kind: 'exercise', ex: c.id })
    toast('Custom variation saved')
  }
  return (
    <Sheet
      title="Custom exercise"
      back
      foot={
        <button className="primary" disabled={!name.trim() || !primary.length} onClick={create}>
          Create exercise
        </button>
      }
    >
      <p>
        Choose the closest movement for the 3D demo. Your variation keeps its equipment, form cues and
        contact rules.
      </p>
      <ExerciseRow
        e={base}
        click={() =>
          show({
            kind: 'picker',
            onPick: (e) => {
              pick(e.id)
              targets(e.primary)
              dose(e.seconds)
            },
          })
        }
        compact
        action={<ChevronRight size={16} />}
      />
      <label className="field">
        <span>Exercise name</span>
        <input
          placeholder="My variation"
          maxLength={70}
          value={name}
          onChange={(ev) => rename(ev.target.value)}
        />
      </label>
      <label className="field">
        <span>Your movement cue</span>
        <textarea
          rows={3}
          maxLength={512}
          placeholder={base.move}
          value={instructions}
          onChange={(ev) => move(ev.target.value)}
        />
      </label>
      {isTimed(base) && (
        <Counter label="Time" value={secs} unit="s" step={5} min={5} max={600} change={dose} />
      )}
      <MuscleSelector value={primary} onChange={targets} withMap={false} />
      <h3>Floor contact</h3>
      <p className="caption">Add any contact your variation requires.</p>
      <div className="chips">
        {(
          [
            'feet',
            'hands',
            'forearms',
            'elbows',
            'knees',
            'shins',
            'thighs',
            'hips',
            'back',
            'chest',
            'abdomen',
            'shoulders',
            'head',
          ] as Contact[]
        ).map((c) => (
          <button
            key={c}
            disabled={base.contacts.includes(c)}
            aria-pressed={base.contacts.includes(c) || contacts.includes(c)}
            onClick={() => avoid(toggle(contacts, c))}
          >
            {title(c)}
          </button>
        ))}
      </div>
    </Sheet>
  )
}
