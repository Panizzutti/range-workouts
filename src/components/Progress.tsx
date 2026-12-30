import {
  Activity,
  Bookmark,
  CalendarDays,
  ChartNoAxesCombined,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Dumbbell,
  Flame,
  Footprints,
  History as HistoryIcon,
  MoveVertical,
  Play,
  Plus,
  Ruler,
  Scale,
  Trash2,
  Trophy,
} from 'lucide-react'
import { useState } from 'react'
import { baseOptions } from '../builder'
import { parseRoutine } from '../coach/import'
import { isGym, isTimed } from '../data/catalog'
import type { Exercise, Muscle } from '../data/types'
import { equipment } from '../data/types'
import { plateLoad, records, streak, summary } from '../history'
import {
  addDays,
  gymHistory,
  asDate,
  asKg,
  day,
  displayWeight,
  formatDay,
  longTime,
  metrics,
  title,
  toItem,
  uid,
  unique,
  type History,
  type Item,
  type Logged,
  type Measure,
  type Routine,
} from '../model'
import { duration, queue, volume } from '../session'
import { useRange } from '../store'
import { measureSeries } from '../trend'
import {
  Confirm,
  Counter,
  Empty,
  Icon,
  MenuRow,
  Message,
  PageTitle,
  SearchBox,
  Section,
  Segment,
  Sheet,
  SideChoice,
} from './Common'
import { MuscleTrends } from './Insights'
import { MuscleMap } from './Muscles'
import { Trend as MeasurementTrend } from './Trends'

function LogRow({ h }: { h: History }) {
  const { show, map, d } = useRange()
  const gym = d.prefs.gyms?.find((g) => g.id === h.gymId)
  return (
    <MenuRow
      title={h.name}
      copy={
        formatDay(h.start, true) +
        ' · ' +
        (gym ? gym.name + ' · ' : '') +
        longTime(h.seconds) +
        ' · ' +
        new Set(h.logs.map((l) => l.ex)).size +
        ' moves'
      }
      icon={h.logs.some((l) => isGym(map.get(l.ex)!)) ? Dumbbell : Activity}
      onClick={() => show({ kind: 'record', h })}
    />
  )
}
function Trend({ days, data }: { days: number; data: History[] }) {
  const { map, d } = useRange()
  const [metric, select] = useState<'Time' | 'Stretch' | 'Volume'>('Stretch')
  const size = days <= 7 ? 1 : days <= 31 ? Math.ceil(days / 10) : Math.ceil(days / 12)
  const arr = Array.from({ length: Math.min(16, Math.ceil(days / size)) }, (_, i) => {
    const end = addDays(Date.now(), -i * size),
      start = addDays(end, -size + 1)
    const totals = summary(
      data.filter((h) => day(h.start) >= day(start) && day(h.start) <= day(end)),
      map,
    )
    const value =
      metric === 'Volume'
        ? displayWeight(totals.volume, d.prefs.unit, 1)
        : Math.round((metric === 'Time' ? totals.seconds : totals.stretch) / 6) / 10
    return {
      start,
      end,
      value,
      label:
        size === 1
          ? start.toLocaleDateString('en-US', { weekday: 'short' })
          : start.toLocaleDateString('en-US', { month: 'numeric', day: 'numeric' }),
    }
  }).reverse()
  const [idx, focus] = useState<number>()
  const max = Math.max(...arr.map((x) => x.value), 1),
    cur = arr[idx ?? -1]
  const unit = metric === 'Volume' ? d.prefs.unit : 'min'
  return (
    <section className="panel trend">
      <div className="topline">
        <h2>Training trend</h2>
        <Segment
          items={['Stretch', 'Time', 'Volume'] as const}
          selected={metric}
          onPick={(x) => {
            select(x)
            focus(undefined)
          }}
          label="Chart metric"
        />
      </div>
      <div className="trend-caption">
        {cur
          ? formatDay(cur.start) +
            (size > 1 ? ' – ' + formatDay(cur.end) : '') +
            ' · ' +
            cur.value +
            ' ' +
            unit
          : metric === 'Time'
            ? 'Total workout time in minutes'
            : metric === 'Volume'
              ? 'Total weight × reps in ' + unit
              : 'Stretching time in minutes'}
      </div>
      <div className="chart">
        {arr.map(({ value, label, start }, i) => (
          <button
            onClick={() => focus(i)}
            key={+start}
            aria-label={formatDay(start) + ' ' + value + ' ' + unit}
            aria-pressed={i === idx}
          >
            <div className="bar-col">
              <div style={{ height: (value / max) * 96 + '%' }} />
            </div>
            <small>{label}</small>
          </button>
        ))}
      </div>
    </section>
  )
}
export function Progress() {
  const { d, map, go, show } = useRange()
  const [period, choose] = useState<'7 days' | '30 days' | '90 days' | 'All time'>('7 days')
  const days =
    period === 'All time'
      ? Math.max(7, Math.ceil((Date.now() - (d.history.at(-1)?.start ?? Date.now())) / 86400000) + 1)
      : parseInt(period)
  const data = d.history.filter(
    (h) => day(h.start) >= day(addDays(Date.now(), 1 - days)) && day(h.start) <= day(),
  )
  const stats = summary(data, map),
    best = records(data, map)
  const [selected, select] = useState<Muscle>(),
    [allBests, setAll] = useState(false)
  const max = Math.max(1, stats.left + stats.right)
  const values = [
    { label: 'Stretch time', value: longTime(stats.stretch), icon: Clock3 },
    { label: 'Training days', value: String(stats.days.size), icon: CalendarDays },
    { label: 'Gym sets', value: stats.sets, icon: Dumbbell },
    { label: 'Current streak', value: streak(d.history) + 'd', icon: Flame },
  ]
  return (
    <main className="page progress-page">
      <PageTitle title="Progress" subtitle="Your training">
        <button className="secondary" onClick={() => show({ kind: 'history' })}>
          <HistoryIcon size={17} />
          History
        </button>
      </PageTitle>
      <div className="period-row">
        <Segment
          items={['7 days', '30 days', '90 days', 'All time'] as const}
          label="Time range"
          selected={period}
          onPick={choose}
        />
      </div>
      <div className="metrics-strip">
        {values.map(({ icon: Symbol, label, value }) => (
          <div key={label} className="metric panel">
            <div>
              <Symbol size={17} />
              {label}
            </div>
            <b>{value}</b>
          </div>
        ))}
      </div>
      <div className="progress-columns">
        <div>
          {d.history.length ? (
            <Trend data={data} days={days} />
          ) : (
            <div className="panel">
              <Empty
                icon={ChartNoAxesCombined}
                title="Your first session sets the baseline"
                copy="Complete a stretch or bring your gym history over from Strong. Your trends will appear here."
              >
                <div className="row-fields">
                  <button className="primary" onClick={() => go('today')}>
                    Start training
                  </button>
                  <button className="secondary" onClick={() => show({ kind: 'import' })}>
                    Import CSV
                  </button>
                </div>
              </Empty>
            </div>
          )}
          <section className="panel review-row">
            <MenuRow
              icon={ChartNoAxesCombined}
              title="Training review"
              copy="Compare four weeks and get a suggestion"
              onClick={() => show({ kind: 'insights' })}
            />
          </section>
          <section className="panel progress-card">
            <div className="topline">
              <h2>Mobility tests</h2>
              <button className="text-button" onClick={() => show({ kind: 'measures' })}>
                View all
              </button>
            </div>
            <p className="caption">
              Compare the same position over time. Stay within an easy, pain-free range.
            </p>
            {metrics.slice(0, 3).map((name, i) => {
              const latest = d.measures.find((m) => m.metric === name)
              return (
                <MenuRow
                  key={name}
                  title={name}
                  copy={
                    latest
                      ? latest.value + ' ' + latest.unit + ' · ' + formatDay(asDate(latest.date))
                      : 'Add a measurement'
                  }
                  icon={i === 0 ? Footprints : i === 1 ? MoveVertical : Ruler}
                  onClick={() => show({ kind: 'measure', metric: name })}
                >
                  <Plus size={18} />
                </MenuRow>
              )
            })}
          </section>
          <section className="panel progress-card">
            <div className="topline">
              <h2>Personal records</h2>
              {!!best.length && <Trophy size={20} />}
            </div>
            {best.length ? (
              <>
                {best.slice(0, allBests ? best.length : 4).map((b) => (
                  <MenuRow
                    key={b.id}
                    title={b.name}
                    copy={
                      b.kg
                        ? displayWeight(b.kg, d.prefs.unit) +
                          ' ' +
                          d.prefs.unit +
                          ' × ' +
                          b.reps +
                          (b.one
                            ? ' · Est. 1RM ' + displayWeight(b.one, d.prefs.unit, 1) + ' ' + d.prefs.unit
                            : '')
                        : b.repsBest
                          ? b.repsBest + ' reps'
                          : longTime(b.time)
                    }
                    onClick={() => show({ kind: 'exercise', ex: b.id })}
                  />
                ))}
                {best.length > 4 && (
                  <button className="text-button" onClick={() => setAll(!allBests)}>
                    {allBests ? 'Show less' : 'Show all records'}
                  </button>
                )}
                <p className="caption">
                  Estimated one-rep max uses working sets of 1–12 reps. Use it as a trend, never a
                  lifting target.
                </p>
              </>
            ) : (
              <p className="caption">Log a strength set to see your personal records.</p>
            )}
          </section>
        </div>
        <div>
          <section className="panel progress-card heatmap">
            <div className="topline">
              <h2>Muscle coverage</h2>
              <span className="caption">{Object.keys(stats.muscles).length} groups</span>
            </div>
            <MuscleMap
              compact
              weights={stats.muscles}
              onPick={(m) => select(m === selected ? undefined : m)}
            />
            <div className="coverage-scale">
              <span>Fewer</span>
              <i />
              <span>More</span>
            </div>
            <MuscleTrends muscle={selected} select={select} data={data} />
            {(stats.left > 0 || stats.right > 0) && (
              <>
                <h3>Time by side</h3>
                <div className="balance">
                  <i style={{ width: (100 * stats.left) / max + '%' }} />
                </div>
                <div className="topline caption">
                  Left · {longTime(stats.left)}
                  <span>Right · {longTime(stats.right)}</span>
                </div>
              </>
            )}
          </section>
          <section className="panel progress-card">
            <div className="topline">
              <h2>Sessions</h2>
              <button className="text-button" onClick={() => show({ kind: 'past' })}>
                <Plus size={16} />
                Log past
              </button>
            </div>
            {data.length ? (
              data.slice(0, 5).map((h) => <LogRow key={h.id} h={h} />)
            ) : (
              <p className="caption">No sessions in this period.</p>
            )}
            <button className="secondary more" onClick={() => show({ kind: 'history' })}>
              All history
            </button>
          </section>
        </div>
      </div>
    </main>
  )
}
export function HistoryView() {
  const { d, show, map } = useRange()
  const [q, setQ] = useState(''),
    [month, select] = useState(() => new Date()),
    [when, choose] = useState('')
  const [gymId, filterGym] = useState('')
  const gyms = d.prefs.gyms ?? []
  const sessions = !gymId
    ? d.history
    : d.history.filter((h) =>
        gymId === 'unassigned' ? !gyms.some((g) => g.id === h.gymId) : h.gymId === gymId,
      )
  const m = new Date(month.getFullYear(), month.getMonth(), 1),
    end = new Date(m.getFullYear(), m.getMonth() + 1, 0)
  const days = [...Array(end.getDate())].map((_, i) => day(addDays(m, i)))
  const data = sessions.filter(
    (h) =>
      (!when || day(h.start) === when) &&
      (!q ||
        [h.name, h.note, ...h.logs.map((l) => map.get(l.ex)?.name)]
          .join(' ')
          .toLowerCase()
          .includes(q.toLowerCase())),
  )
  const shift = (n: number) => {
    choose('')
    select(new Date(month.getFullYear(), month.getMonth() + n, 1))
  }
  const active = new Set(sessions.map((h) => day(h.start)))
  return (
    <Sheet
      title="History"
      back
      action={<Icon icon={Plus} label="Log past workout" onClick={() => show({ kind: 'past' })} />}
    >
      {gyms.length > 0 && (
        <label className="field">
          <span>Filter by gym</span>
          <select
            value={gymId}
            onChange={(ev) => {
              filterGym(ev.target.value)
              choose('')
            }}
          >
            <option value="">All sessions</option>
            {gyms.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
            <option value="unassigned">No current profile</option>
          </select>
        </label>
      )}
      <div className="calendar panel">
        <div className="topline">
          <Icon icon={ChevronLeft} label="Previous month" onClick={() => shift(-1)} />
          <b>{m.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</b>
          <Icon icon={ChevronRight} label="Next month" onClick={() => shift(1)} />
        </div>
        <div className="month-grid">
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((s, i) => (
            <span key={i}>{s}</span>
          ))}
          {Array.from({ length: (m.getDay() + 6) % 7 }, (_, i) => (
            <span key={i + 9} />
          ))}
          {days.map((t, i) => (
            <button
              aria-pressed={t === when}
              key={t}
              className={active.has(t) ? 'trained' : ''}
              onClick={() => choose(when === t ? '' : t)}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
      <SearchBox value={q} change={setQ} placeholder="Search workouts & movements" />
      <Section
        name={when ? formatDay(asDate(when), true) : 'All sessions'}
        action={when ? 'Clear date' : 'Import'}
        click={() => (when ? choose('') : show({ kind: 'import' }))}
      />
      {data.map((h) => (
        <LogRow key={h.id} h={h} />
      ))}
      {!data.length && (
        <Empty icon={HistoryIcon} title="No sessions found">
          <button className="secondary" onClick={() => show({ kind: 'past' })}>
            Log a past session
          </button>
        </Empty>
      )}
    </Sheet>
  )
}
export function RecordView({ initial }: { initial: History }) {
  const { d, show, map, close, set, start, toast, save } = useRange()
  const h = d.history.find((x) => x.id === initial.id) ?? initial
  const [remove, ask] = useState(false),
    [editing, edit] = useState(false),
    [draft, setDraft] = useState(h)
  const working = editing ? draft : h
  const gyms = d.prefs.gyms ?? []
  const gym = gyms.find((g) => g.id === working.gymId)
  const patch = (delta: Partial<History>) => setDraft((p) => ({ ...p, ...delta }))
  const adjust = (index: number, delta: Partial<Logged>) =>
    patch({ logs: draft.logs.map((l, i) => (i === index ? { ...l, ...delta } : l)) })
  const u = d.prefs.unit
  function commit() {
    if (!draft.logs.length || !draft.name.trim() || !Number.isFinite(draft.start)) return
    const next = { ...draft, plan: { ...draft.plan, name: draft.name } }
    set((d) => ({
      ...d,
      history: d.history.map((x) => (x.id === h.id ? next : x)).sort((a, b) => b.start - a.start),
    }))
    edit(false)
    toast('History updated')
  }
  return (
    <Sheet
      title={editing ? 'Edit session' : 'Workout history'}
      back
      action={
        <button
          className="text-button"
          onClick={() => {
            setDraft(h)
            edit(!editing)
          }}
        >
          {editing ? 'Cancel' : 'Edit'}
        </button>
      }
      foot={
        editing ? (
          <button
            className="primary"
            disabled={!draft.name.trim() || !draft.logs.length || !Number.isFinite(draft.start)}
            onClick={commit}
          >
            Save changes
          </button>
        ) : (
          <>
            <Icon
              label="Save template"
              active={d.saved.some((x) => x.id === h.plan.id)}
              icon={Bookmark}
              className="secondary bookmark"
              onClick={() => save(h.plan)}
            />
            <button className="primary" onClick={() => start(h.plan)}>
              <Play size={16} fill="currentColor" />
              Repeat session
            </button>
          </>
        )
      }
    >
      {editing ? (
        <>
          <label className="field">
            <span>Workout name</span>
            <input
              maxLength={70}
              value={draft.name}
              onChange={(ev) => patch({ name: ev.target.value })}
            />
          </label>
          <label className="field">
            <span>Date</span>
            <input
              type="date"
              max={day()}
              value={day(draft.start)}
              onChange={(ev) => {
                if (ev.target.value) patch({ start: +asDate(ev.target.value) })
              }}
            />
          </label>
          {(gyms.length > 0 || working.gymId) && (
            <label className="field">
              <span>Session gym</span>
              <select
                value={working.gymId ?? ''}
                onChange={(ev) => patch({ gymId: ev.target.value || undefined })}
              >
                <option value="">No gym selected</option>
                {working.gymId && !gym && <option value={working.gymId}>Removed profile</option>}
                {gyms.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <Counter
            label="Duration"
            unit="min"
            value={Math.round(draft.seconds / 60)}
            max={1440}
            change={(n) => patch({ seconds: n * 60 })}
          />
        </>
      ) : (
        <>
          <h2 className="big-heading">{h.name}</h2>
          <p>
            {formatDay(h.start, true)} · {longTime(h.seconds)}
            {gym ? ' · ' + gym.name : ''}
            {h.source === 'strong' ? ' · Strong import' : ''}
          </p>
        </>
      )}
      <div className="stats-strip">
        <div>
          <b>{new Set(working.logs.map((l) => l.ex)).size}</b>
          <small>Moves</small>
        </div>
        <div>
          <b>{working.logs.length}</b>
          <small>Sets & holds</small>
        </div>
        <div>
          <b>{displayWeight(volume(working.logs), u, 1)}</b>
          <small>Volume · {u}</small>
        </div>
      </div>
      {working.logs.map((l, i) => {
        const e = map.get(l.ex)!
        return (
          <div key={i} className="logged-row">
            {(i === 0 || working.logs[i - 1].ex !== l.ex) && (
              <button className="exercise-link" onClick={() => show({ kind: 'exercise', ex: l.ex })}>
                {e.name}
                <ChevronRight size={15} />
              </button>
            )}
            <div className="topline">
              <span>
                {l.tag === 'Working' ? 'Set' : l.tag} {l.round}{' '}
                {l.side !== 'both' ? '· ' + title(l.side) : ''}
              </span>
              {editing ? (
                <Icon
                  icon={Trash2}
                  label="Delete set"
                  onClick={() => patch({ logs: working.logs.filter((_, k) => k !== i) })}
                />
              ) : (
                <b>
                  {l.reps
                    ? (l.kg ? displayWeight(l.kg, u) + ' ' + u + ' × ' : '') + l.reps + ' reps'
                    : longTime(l.secs)}
                  {l.rpe ? ' · RPE ' + l.rpe : ''}
                </b>
              )}
            </div>
            {l.note && !editing && <p className="caption">{l.note}</p>}
            {editing && (
              <div className="edit-tools">
                {l.reps ? (
                  <>
                    <Counter
                      label="Weight"
                      unit={u}
                      step={2.5}
                      value={displayWeight(l.kg, u)}
                      change={(v) => adjust(i, { kg: asKg(v, u) })}
                    />
                    <Counter
                      label="Reps"
                      min={1}
                      value={l.reps}
                      change={(reps) => adjust(i, { reps })}
                    />
                  </>
                ) : (
                  <Counter
                    label="Time"
                    min={1}
                    unit="s"
                    value={l.secs}
                    change={(secs) => adjust(i, { secs })}
                    max={86400}
                  />
                )}
                <input
                  aria-label="Set notes"
                  value={l.note ?? ''}
                  maxLength={512}
                  placeholder="Set notes"
                  onChange={(ev) => adjust(i, { note: ev.target.value })}
                />
              </div>
            )}
          </div>
        )
      })}
      {editing ? (
        <>
          <label className="field">
            <span>Notes</span>
            <textarea
              rows={3}
              value={draft.note}
              maxLength={4096}
              onChange={(ev) => patch({ note: ev.target.value })}
            />
          </label>
          <MenuRow destructive title="Delete session" icon={Trash2} onClick={() => ask(true)} />
        </>
      ) : (
        h.note && <Message>{h.note}</Message>
      )}
      {remove && (
        <Confirm
          title="Delete session?"
          description="This removes the session from your history and recalculates your progress."
          action="Delete"
          onCancel={() => ask(false)}
          onConfirm={() => {
            set((v) => ({ ...v, history: v.history.filter((x) => x.id !== h.id) }))
            close()
            toast('Session deleted')
          }}
        />
      )}
    </Sheet>
  )
}
const testTips = [
  'Face a wall in a split stance. Keep the front heel down and gently bend that knee toward the wall over your toes. Measure the greatest comfortable big-toe distance that still lets your knee touch the wall.',
  'Stand with knees relaxed. Hinge at the hips and let your arms hang, without bouncing. Measure the gap from your longest fingertip to the floor. Use zero for comfortable contact.',
  'Bring one hand over your shoulder and the other up behind your back. Stop before any pinch. Record the comfortable fingertip gap with the top arm as the tested side. Do not pull your hands together.',
  'Sit with legs long and soft knees. Slowly hinge forward. Record the gap to your toes and use zero for contact. Never force your reach.',
  'Use the same scale under similar conditions.',
  'Measure at the same location each time, after an easy exhale.',
  'Use a consistent measurement method. Body fat readings are estimates.',
]
export function Measures({ initial, overview = false }: { initial?: string; overview?: boolean }) {
  const { d, set, show, toast, close } = useRange()
  const [metric, choose] = useState<Measure['metric']>(metrics.find((m) => m === initial) ?? metrics[0])
  const [side, pick] = useState<Measure['side']>('left'),
    [value, enter] = useState(''),
    [date, when] = useState(day())
  const [removing, remove] = useState<string>()
  const i = metrics.indexOf(metric),
    bilat = i === 0 || i === 2,
    unit = i === 4 ? d.prefs.unit : i === 6 ? '%' : d.prefs.unit === 'kg' ? 'cm' : 'in'
  const selected = d.measures.filter((x) => x.metric === metric && (!bilat || x.side === side))
  function add() {
    const n = Number(value.replace(',', '.'))
    if (!date || !value.trim() || !Number.isFinite(n) || n < 0 || n > (unit === '%' ? 100 : 1500)) {
      toast('Enter a valid measurement')
      return
    }
    const item: Measure = { id: uid(), metric, side: bilat ? side : 'both', date, unit, value: n }
    set((d) => ({ ...d, measures: [item, ...d.measures].sort((a, b) => b.date.localeCompare(a.date)) }))
    enter('')
    toast('Measurement saved')
  }
  const trend = measureSeries(selected, unit)
  const f = trend.points
  const change = f.length > 1 ? Number((f.at(-1)!.value - f[0].value).toFixed(2)) : null
  return (
    <Sheet
      title={overview ? 'Measurements' : 'Mobility & measurements'}
      back
      foot={
        !overview && (
          <button className="primary" disabled={!value.trim() || !date} onClick={add}>
            Save measurement
          </button>
        )
      }
    >
      {overview ? (
        metrics.map((m, i) => {
          const entry = d.measures.find((t) => t.metric === m)
          return (
            <MenuRow
              key={m}
              title={m}
              icon={i === 4 ? Scale : Ruler}
              copy={entry ? entry.value + ' ' + entry.unit + ' · ' + entry.date : 'No measurements yet'}
              onClick={() => show({ kind: 'measure', metric: m })}
            />
          )
        })
      ) : (
        <>
          <label className="field">
            <span>Measure</span>
            <select
              value={metric}
              onChange={(ev) => {
                choose(ev.target.value as Measure['metric'])
                enter('')
              }}
            >
              {metrics.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </label>
          <Message>{testTips[i]}</Message>
          {bilat && (
            <Segment
              label="Side"
              items={['left', 'right'] as const}
              selected={side === 'right' ? 'right' : 'left'}
              onPick={pick}
            />
          )}
          <div className="row-fields">
            <label className="field">
              <span>Value ({unit})</span>
              <input
                inputMode="decimal"
                placeholder="0.0"
                value={value}
                onChange={(ev) => enter(ev.target.value)}
              />
            </label>
            <label className="field">
              <span>Date</span>
              <input type="date" max={day()} value={date} onChange={(ev) => when(ev.target.value)} />
            </label>
          </div>
          {change !== null && (
            <>
              <MeasurementTrend series={trend} key={metric + side + unit + f.length} />
              <div className="callout">
                <h3>
                  {change > 0 ? '+' : ''}
                  {change} {unit}
                </h3>
                <small>Change since {formatDay(f[0].when, true)}</small>
              </div>
            </>
          )}
          <Section name="Measurements" />
          {selected.length ? (
            selected.map((m) => (
              <div key={m.id} className="measurement topline">
                <span>{formatDay(asDate(m.date), true)}</span>
                <b>
                  {m.value} {m.unit}
                </b>
                <Icon label="Delete measurement" icon={Trash2} onClick={() => remove(m.id)} />
              </div>
            ))
          ) : (
            <p className="caption">Record your first measurement to begin comparing.</p>
          )}
        </>
      )}
      {removing && (
        <Confirm
          title="Delete measurement?"
          description="This entry will be removed from your history."
          action="Delete"
          onCancel={() => remove(undefined)}
          onConfirm={() => {
            set((v) => ({ ...v, measures: v.measures.filter((m) => m.id !== removing) }))
            remove(undefined)
          }}
        />
      )}
    </Sheet>
  )
}
export function Past() {
  const { d, set, map, db, show, toast, close, replace } = useRange()
  const [draft, update] = useState<Routine>({ id: uid(), name: 'Past workout', items: [] })
  const [sentence, type] = useState('')
  const [issues, flag] = useState<string[]>([])
  const [date, when] = useState(day()),
    [time, timeChange] = useState(0)
  const add = (e: Exercise) => {
    if (draft.items.length >= 120) {
      toast('Maximum of 120 exercises per workout')
      return
    }
    update((s) => ({ ...s, items: [...s.items, toItem(e, gymHistory(d), d.prefs.rest)] }))
  }
  const patch = (i: number, part: Partial<Item>) =>
    update((v) => ({ ...v, items: v.items.map((x, k) => (k === i ? { ...x, ...part } : x)) }))
  const unit = d.prefs.unit
  function readLog() {
    const report = parseRoutine(
      sentence,
      { ...baseOptions(d.prefs), focus: 'mixed', level: 3, gear: [...equipment] },
      db,
      [],
      d.prefs.rest,
      unit,
      'history',
    )
    if (!report.plan) {
      flag([
        ...report.warnings,
        ...report.unmatched.map((x) => 'No match for ' + x),
        'Use a movement name followed by sets and reps or seconds.',
      ])
      return
    }
    if (report.plan.items.length + draft.items.length > 120) {
      flag(['Add fewer movements to stay under the 120 exercise limit.'])
      return
    }
    if (!draft.items.length && /^yesterday\b/i.test(sentence.trim())) when(day(addDays(Date.now(), -1)))
    const imported = report.plan
    update((s) => ({
      ...s,
      items: [...s.items, ...imported.items],
      name:
        !s.items.length && s.name === 'Past workout' && imported.name !== 'Imported workout'
          ? imported.name
          : s.name,
    }))
    const skipped = [...report.warnings, ...report.unmatched.map((x) => 'No match for ' + x)]
    flag(skipped)
    type(report.unmatched.join('\n'))
    toast('Check the sets, sides and timing before saving')
  }
  const save = () => {
    const start = date === day() ? Date.now() : +asDate(date)
    if (!date || !Number.isFinite(start) || date > day() || start < 0) {
      toast('Select today or an earlier date')
      return
    }
    const tasks = queue(draft, d.prefs, map).filter((t) => t.kind === 'hold' || t.kind === 'set')
    const h: History = {
      id: uid(),
      name: draft.name,
      start,
      seconds: time ? time * 60 : Math.min(604800, duration(draft, d.prefs, map)),
      source: 'quick',
      gymId: d.prefs.activeGym,
      note: '',
      plan: draft,
      logs: tasks.map((t) => {
        const x = draft.items[t.index]
        return {
          ex: x.ex,
          tag: 'Working',
          kg: x.kg,
          reps: t.kind === 'set' ? x.reps : 0,
          secs: t.kind === 'hold' ? x.secs : 0,
          side: t.side,
          index: t.index,
          round: t.round,
        }
      }),
    }
    set((v) => ({ ...v, history: [h, ...v.history].sort((a, b) => b.start - a.start) }))
    replace({ kind: 'record', h })
    toast('Workout saved')
  }
  return (
    <Sheet
      title="Log a past session"
      back
      foot={
        <button
          disabled={!draft.items.length || !draft.name.trim() || !date || !!sentence.trim()}
          className="primary"
          onClick={save}
        >
          Confirm completed sets
        </button>
      }
    >
      <label className="field">
        <span>Workout name</span>
        <input
          value={draft.name}
          maxLength={70}
          onChange={(ev) => update({ ...draft, name: ev.target.value })}
        />
      </label>
      <label className="field">
        <span>Date</span>
        <input type="date" max={day()} value={date} onChange={(ev) => when(ev.target.value)} />
      </label>
      <Counter label="Total time" unit="min" value={time} change={timeChange} max={1440} />
      <p className="caption">
        Leave at zero to estimate from sets and rests. Confirm only what you completed.
      </p>
      <div className="setup-card">
        <h3>Paste or dictate</h3>
        <p>Separate moves with “then” or a new line. Use the microphone on your iPhone keyboard.</p>
        <textarea
          rows={3}
          maxLength={5000}
          aria-label="Describe completed movements"
          placeholder="Bench press 3 sets of 8 at 45 kg, then calf stretch 30 seconds each side"
          value={sentence}
          onChange={(ev) => {
            type(ev.target.value)
            flag([])
          }}
        />
        {sentence.trim() && (
          <div className="row-fields">
            <button
              className="secondary"
              onClick={() => {
                type('')
                flag([])
              }}
            >
              Clear
            </button>
            <button className="secondary" onClick={readLog}>
              Fill sets
            </button>
          </div>
        )}
        {!!issues.length && <Message warn>{issues.slice(0, 5).join(' · ')}</Message>}
      </div>
      {!draft.items.length && (
        <>
          <label className="field">
            <span>Fill from routine</span>
            <select
              value=""
              onChange={(ev) => {
                const p = [...d.saved, ...d.history.map((h) => h.plan)].find(
                  (p) => p.id === ev.target.value,
                )
                if (p) update({ ...p, id: uid() })
              }}
            >
              <option value="">Choose a saved or recent workout</option>
              {[...d.saved, ...d.history.slice(0, 10).map((h) => h.plan)].map((s, i) => (
                <option key={i} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
        </>
      )}
      {draft.items.map((it, i) => {
        const e = map.get(it.ex)!
        return (
          <section className="callout" key={i}>
            <div className="topline">
              <h3>{e.name}</h3>
              <Icon
                label="Remove exercise"
                icon={Trash2}
                onClick={() => update((p) => ({ ...p, items: p.items.filter((_, k) => k !== i) }))}
              />
            </div>
            <Counter
              label="Sets"
              min={1}
              max={50}
              value={it.sets}
              change={(sets) => patch(i, { sets })}
            />
            {e.unilateral && (
              <SideChoice value={it.onlySide} onChange={(onlySide) => patch(i, { onlySide })} />
            )}
            {isTimed(e) ? (
              <Counter
                label={e.unilateral && !it.onlySide ? 'Each side' : 'Time'}
                unit="s"
                min={1}
                max={3600}
                value={it.secs}
                change={(secs) => patch(i, { secs })}
              />
            ) : (
              <>
                <Counter
                  label="Reps per set"
                  value={it.reps}
                  min={1}
                  change={(reps) => patch(i, { reps })}
                />
                <Counter
                  label="Weight"
                  unit={unit}
                  step={2.5}
                  value={displayWeight(it.kg, unit)}
                  change={(n) => patch(i, { kg: asKg(n, unit) })}
                />
              </>
            )}
          </section>
        )
      })}
      <button className="secondary more" onClick={() => show({ kind: 'picker', onPick: add })}>
        <Plus size={16} /> Add exercise
      </button>
    </Sheet>
  )
}
export function Plates() {
  const { d } = useRange(),
    unit = d.prefs.unit
  const [target, change] = useState(unit === 'kg' ? 60 : 135),
    [bar, barChange] = useState(unit === 'kg' ? 20 : 45)
  const { plates, actual, remaining } = plateLoad(target, bar, unit)
  const warm = unique([0.4, 0.6, 0.8].map((f) => plateLoad(target * f, bar, unit).actual)).filter(
    (n) => n < actual,
  )
  return (
    <Sheet title="Plate & warm-up calculator" back>
      <Counter
        label="Target"
        unit={unit}
        step={unit === 'kg' ? 2.5 : 5}
        value={target}
        change={change}
      />
      <Counter
        label="Bar weight"
        unit={unit}
        step={unit === 'kg' ? 2.5 : 5}
        value={bar}
        change={barChange}
      />
      <div className="callout">
        <h3>
          {actual} {unit} on the bar
        </h3>
        <p>Load each side equally</p>
        <div className="plate-graphic">
          <i />
          {plates.map(({ size, count }, i) => (
            <div
              className={'disc disc-' + (i % 4)}
              style={{ height: 44 + (size / (unit === 'kg' ? 25 : 45)) * 74 }}
              key={i}
            >
              {size}
            </div>
          ))}
        </div>
        <p>{plates.map((x) => x.count + ' × ' + x.size + ' ' + unit).join(' · ') || 'Empty bar'}</p>
      </div>
      {(remaining > 0 || target < bar) && (
        <Message warn>
          The selected plates cannot make that exact load. The nearest available load at or below your
          target, or the unloaded bar, is shown.
        </Message>
      )}
      <Section name="Warm-up sets" />
      {warm.map((n, i) => (
        <div className="logged-row" key={n}>
          <div className="topline">
            <b>
              {n} {unit}
            </b>
            <span>{[8, 5, 3][i]} reps</span>
          </div>
          <small>
            {plateLoad(n, bar, unit)
              .plates.map((x) => x.count + ' × ' + x.size + ' ' + unit)
              .join(' · ') || 'Empty bar'}{' '}
            per side
          </small>
        </div>
      ))}
      <p className="caption">
        Optional example based on 40%, 60% and 80% of your target. Adjust to the movement and your
        experience. Use safety stops or a spotter as appropriate.
      </p>
    </Sheet>
  )
}
