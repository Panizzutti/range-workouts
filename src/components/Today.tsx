import {
  Bookmark,
  CalendarDays,
  CalendarPlus,
  CalendarRange,
  Check,
  ChevronLeft,
  ChevronRight,
  Database,
  Dumbbell,
  Flame,
  History as HistoryIcon,
  ListPlus,
  Play,
  Plus,
  Repeat2,
  Smartphone,
  Sparkles,
} from 'lucide-react'
import { useState } from 'react'
import { daily, starters } from '../builder'
import type { Muscle } from '../data/types'
import {
  addDays,
  asDate,
  day,
  formatDay,
  monday,
  primaryOf,
  title,
  uid,
  unique,
  type Routine,
} from '../model'
import { useRange } from '../store'
import { Artwork, Icon, MenuRow, PlanMeta, PlanRow, Section, Sheet } from './Common'
import { MuscleMap } from './Muscles'

function CalendarStrip({ value, onChange }: { value: string; onChange: (d: string) => void }) {
  const { d, show } = useRange()
  const now = day(),
    date = asDate(value),
    start = monday(date)
  const logDays = new Set(d.history.map((h) => day(h.start)))
  const today = now === value
  const header = today
    ? 'Today'
    : day(addDays(asDate(now), 1)) === value
      ? 'Tomorrow'
      : day(addDays(asDate(now), -1)) === value
        ? 'Yesterday'
        : date.toLocaleDateString('en-US', { weekday: 'long' })
  const past = value < now
  const shift = (n: number) => onChange(day(addDays(date, n)))
  return (
    <div className="week-heading">
      <div className="today-title">
        <h1>{header}</h1>
        <button className="date-text" onClick={() => show({ kind: 'date', date: value })}>
          <CalendarDays size={16} />
          {date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
        </button>
      </div>
      <div className="week">
        <Icon label="Previous week" icon={ChevronLeft} onClick={() => shift(-7)} />
        {Array.from({ length: 7 }, (_, i) => {
          const date = addDays(start, i),
            s = day(date),
            selected = s === value,
            done = logDays.has(s),
            planned = d.schedule.some((t) => t.date === s)
          return (
            <button
              aria-pressed={selected}
              aria-label={
                date.toLocaleDateString('en-US', { dateStyle: 'full' }) +
                (done ? ', workout completed' : '') +
                (planned ? ', planned' : '')
              }
              key={s}
              onClick={() => onChange(s)}
              className={
                'week-day' +
                (done ? ' done' : '') +
                (planned ? ' planned' : '') +
                (s === now ? ' today' : '')
              }
            >
              <span>{date.toLocaleDateString('en-US', { weekday: 'short' })}</span>
              <b>{date.getDate()}</b>
              <i />
            </button>
          )
        })}
        <Icon label="Next week" icon={ChevronRight} onClick={() => shift(7)} />
      </div>
    </div>
  )
}
export function Today() {
  const { d, map, db, show, start, save, go } = useRange()
  const [date, setDate] = useState(day())
  const today = day(),
    isToday = today === date,
    past = date < today
  const scheduled = d.schedule.filter((x) => x.date === date)
  const logs = d.history.filter((x) => day(x.start) === date)
  const ios =
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  const needsInstall =
    ios &&
    !matchMedia('(display-mode: standalone)').matches &&
    !(navigator as Navigator & { standalone?: boolean }).standalone
  const backupDue =
    d.history.length >= 3 &&
    d.history.some((h) => h.start > d.lastBackup) &&
    Date.now() - d.lastBackup > 14 * 86400000
  const plan = scheduled[0]?.plan ?? (past ? logs[0]?.plan : undefined) ?? daily
  const highlighted = primaryOf(plan, map)
  const secondary = unique(plan.items.flatMap((x) => map.get(x.ex)!.secondary)).filter(
    (m) => !highlighted.includes(m),
  )
  const [role, selectRole] = useState<'both' | 'primary' | 'secondary'>('both')
  const [body, setBody] = useState<Muscle | undefined>()
  const saved = d.saved.some((p) => p.id === plan.id)
  const other = [
    ...d.saved.filter((p) => p.id !== plan.id),
    ...starters.filter((p) => !d.saved.some((x) => x.id === p.id) && p.id !== plan.id),
  ]
  const completed = new Set(
    d.history
      .filter((h) => day(h.start) >= day(monday(Date.now())) && day(h.start) <= today)
      .map((h) => day(h.start)),
  ).size
  const pick = () => show({ kind: 'plan', plan })
  const doStart = () => start(plan)
  const chooseMuscle = (m: Muscle) => {
    setBody(body === m ? undefined : m)
  }
  const actionList = [
    {
      id: 'ai',
      label: 'Build with AI',
      icon: Sparkles,
      copy: 'Describe a workout',
      onClick: () => go('coach'),
    },
    {
      id: 'manual',
      label: 'Create routine',
      icon: ListPlus,
      copy: 'Choose your moves',
      onClick: () => show({ kind: 'edit' }),
    },
    {
      id: 'log',
      label: 'Log workout',
      icon: Dumbbell,
      copy: 'Start with a blank log',
      onClick: () => show({ kind: 'quick' }),
    },
  ]
  return (
    <main className="page home">
      <CalendarStrip
        value={date}
        onChange={(v) => {
          setDate(v)
          selectRole('both')
          setBody(undefined)
        }}
      />
      {!isToday && (
        <div className="day-actions">
          <button className="text-button" onClick={() => setDate(today)}>
            Back to today
          </button>
          {!past && (
            <button className="text-button" onClick={() => show({ kind: 'date', date })}>
              <CalendarPlus size={16} /> Schedule a routine
            </button>
          )}
        </div>
      )}
      {!isToday && !scheduled.length && !logs.length && (
        <p className="quiet">{past ? 'No sessions recorded that day.' : 'No sessions scheduled yet.'}</p>
      )}
      <div className="hero-grid">
        <section className={'hero' + (plan.art && plan.art > 0 ? ' alt-hero' : '')}>
          <Artwork art={plan.art} />
          <div className="hero-shade" />
          <button className="hero-copy" onClick={pick}>
            <span className="eyebrow">
              <span className="pulse-dot" />
              {scheduled.length ? 'Scheduled' : past && logs.length ? 'Completed' : 'Daily stretch'}
            </span>
            <h2 className={plan.name.length > 26 ? 'long-name' : ''}>
              {plan.id === 'daily' ? (
                <>
                  Full body
                  <br />
                  reset
                </>
              ) : (
                plan.name
              )}
            </h2>
            <PlanMeta plan={plan} compact />
          </button>
          <div className="hero-buttons">
            <button className="primary" onClick={doStart}>
              <Play size={17} fill="currentColor" />
              {past && logs.length ? 'Repeat session' : 'Start session'}
            </button>
            <Icon
              icon={Bookmark}
              label={saved ? 'Remove saved routine' : 'Save routine'}
              active={saved}
              onClick={() => save(plan)}
              className="bookmark"
            />
          </div>
        </section>
        <section className="muscle-card panel">
          <div className="topline">
            <h2>Muscle focus</h2>
            <button
              className="text-button"
              onClick={() =>
                go('explore', {
                  muscles: body
                    ? [body]
                    : role === 'secondary' && secondary.length
                      ? secondary
                      : highlighted,
                })
              }
            >
              Explore
            </button>
          </div>
          <MuscleMap
            primary={body ? [body] : role === 'secondary' && secondary.length ? [] : highlighted}
            secondary={body || role === 'primary' ? [] : secondary}
            onPick={chooseMuscle}
            compact
          />
          {body ? (
            <div className="body-selection">
              <button onClick={() => go('explore', { muscles: [body] })}>
                {title(body)} · {db.filter((e) => e.primary.includes(body)).length} exercises{' '}
                <ChevronRight size={15} />
              </button>
              <button className="text-button" onClick={() => setBody(undefined)}>
                Reset
              </button>
            </div>
          ) : (
            <div className="legend" role="group" aria-label="Show muscle groups">
              {(['primary', 'secondary', 'both'] as const).map((x) => (
                <button
                  key={x}
                  aria-pressed={x === role}
                  disabled={x === 'secondary' && !secondary.length}
                  onClick={() => selectRole(role === x ? 'both' : x)}
                >
                  <i />
                  {title(x)}
                </button>
              ))}
            </div>
          )}
        </section>
        <div className="action-grid">
          {actionList.map((a) => (
            <button key={a.id} onClick={a.onClick} className={'quick-action ' + a.id}>
              <span className="action-icon">
                <a.icon />
              </span>
              <span>
                <strong>{a.label}</strong>
                <small>{a.copy}</small>
              </span>
              <ChevronRight size={16} />
            </button>
          ))}
        </div>
        <section className="routines-block">
          <Section
            name={d.saved.length ? 'My routines' : 'Quick start'}
            action="View all"
            click={() => show({ kind: 'routines' })}
          />
          <div className="routine-cards">
            {other.slice(0, 3).map((p) => (
              <article key={p.id} className="routine-card">
                <Artwork art={p.art ?? 4} />
                <button className="routine-copy" onClick={() => show({ kind: 'plan', plan: p })}>
                  <h3>{p.name}</h3>
                  <PlanMeta plan={p} compact />
                </button>
                <Icon
                  icon={Play}
                  className="play-circ"
                  label={'Start ' + p.name}
                  onClick={() => start(p)}
                />
              </article>
            ))}
          </div>
        </section>
      </div>
      {!!scheduled.length && (
        <section>
          <Section name="On your calendar" action="Manage" click={() => show({ kind: 'date', date })} />
          <div className="panel list">
            {scheduled.map((t) => (
              <PlanRow key={t.id} plan={t.plan} />
            ))}
          </div>
        </section>
      )}
      {logs.length > 0 ? (
        <section>
          <Section name="Completed" action="History" click={() => show({ kind: 'history' })} />
          <div className="panel list">
            {logs.map((h) => (
              <MenuRow
                key={h.id}
                icon={Check}
                title={h.name}
                copy={h.logs.length + ' entries · ' + Math.round(h.seconds / 60) + ' min'}
                onClick={() => show({ kind: 'record', h })}
              />
            ))}
          </div>
        </section>
      ) : null}
      <section className="lower-home">
        <div className="panel mini-week">
          <div className="topline">
            <h2>This week</h2>
            <button className="text-button" onClick={() => go('progress')}>
              Progress
            </button>
          </div>
          <div className="goal-line">
            <Flame size={22} />
            <b>
              {completed} of {d.prefs.goal} days
            </b>
          </div>
          <div className="goal-bars" aria-label="Weekly training goal">
            {Array.from({ length: d.prefs.goal }, (_, i) => (
              <i key={i} className={i < completed ? 'hit' : ''} />
            ))}
          </div>
        </div>
        <div className="panel list">
          {needsInstall && (
            <MenuRow
              icon={Smartphone}
              title="Add to Home Screen"
              copy="Install in Safari and check offline access"
              onClick={() => show({ kind: 'about' })}
            />
          )}
          {backupDue && (
            <MenuRow
              icon={Database}
              title="Back up your workouts"
              copy="Keep a private copy in Files or iCloud Drive"
              onClick={() => show({ kind: 'backups' })}
            />
          )}
          {d.history.length > 0 ? (
            <MenuRow
              icon={Repeat2}
              title="Repeat last workout"
              copy={d.history[0].name}
              onClick={() => show({ kind: 'plan', plan: d.history[0].plan })}
            />
          ) : (
            <MenuRow
              icon={HistoryIcon}
              title="Moving from Strong?"
              copy="Import your workout history"
              onClick={() => show({ kind: 'import' })}
            />
          )}
          <MenuRow
            icon={CalendarPlus}
            title="Plan ahead"
            copy="Schedule a routine"
            onClick={() => show({ kind: 'date', date: today })}
          />
        </div>
      </section>
    </main>
  )
}
export function Routines() {
  const { d, show, go, close } = useRange()
  const list = [daily, ...starters].filter((p) => !d.saved.some((s) => s.id === p.id))
  const recent = d.history
    .filter((h, i) => d.history.findIndex((t) => t.plan.id === h.plan.id) === i)
    .slice(0, 8)
  return (
    <Sheet
      title="Routines"
      action={<Icon label="Create routine" icon={Plus} onClick={() => show({ kind: 'edit' })} />}
    >
      {d.saved.length > 0 && (
        <>
          <Section name="Saved" />
          <div className="list">
            {d.saved.map((p) => (
              <PlanRow key={p.id} plan={p} />
            ))}
          </div>
        </>
      )}
      <MenuRow
        title="Strength programs"
        copy="Full body, upper/lower or push/pull/legs"
        icon={CalendarRange}
        onClick={() => show({ kind: 'programs' })}
      />
      <Section name="Ready to start" />
      <div className="list">
        {list.map((p) => (
          <PlanRow key={p.id} plan={p} />
        ))}
      </div>
      {recent.length > 0 && (
        <>
          <Section name="Repeat a session" />
          <div className="list">
            {recent.map((h) => (
              <PlanRow key={h.id} plan={h.plan} copy={formatDay(h.start)} />
            ))}
          </div>
        </>
      )}
      <Section name="Make your own" />
      <div className="list">
        <MenuRow icon={Sparkles} title="Build with Coach" onClick={() => go('coach')} />
        <MenuRow icon={Plus} title="Create routine" onClick={() => show({ kind: 'edit' })} />
      </div>
    </Sheet>
  )
}
export function Schedule({ date, plan }: { date: string; plan?: Routine }) {
  const { d, close, show, set, toast } = useRange()
  const [selected, pick] = useState(date)
  const [weeks, repeat] = useState(1)
  const cur = d.schedule.filter((t) => t.date === selected)
  const all = [...d.saved, ...[daily, ...starters].filter((p) => !d.saved.some((x) => x.id === p.id))]
  const add = (p: Routine) => {
    if (!selected) return
    const dates = Array.from({ length: weeks }, (_, i) => day(addDays(asDate(selected), 7 * i)))
    if (dates.some((x) => !/^\d{4}-\d{2}-\d{2}$/.test(x))) {
      toast('Choose a valid date')
      return
    }
    const add = dates.filter((date) => !d.schedule.some((t) => t.date === date && t.plan.id === p.id))
    if (!add.length) {
      toast(weeks === 1 ? 'Already scheduled for this date' : 'Already scheduled on these dates')
      return
    }
    const entries = add.map((date) => ({ id: uid(), date, plan: p }))
    set((d) => ({ ...d, schedule: [...d.schedule, ...entries] }))
    toast(
      weeks === 1
        ? 'Scheduled for ' + formatDay(asDate(selected))
        : 'Scheduled ' + entries.length + ' new sessions',
    )
    close()
  }
  return (
    <Sheet
      title={plan ? 'Schedule routine' : 'Training calendar'}
      foot={
        plan ? (
          <button className="primary" disabled={!selected} onClick={() => add(plan)}>
            Schedule {plan.name}
          </button>
        ) : null
      }
    >
      <label className="field">
        <span>Training date</span>
        <input
          type="date"
          value={selected}
          min="1900-01-01"
          max="9998-12-31"
          onChange={(ev) => pick(ev.target.value)}
        />
      </label>
      <label className="field">
        <span>Repeat</span>
        <select value={weeks} onChange={(ev) => repeat(+ev.target.value)}>
          <option value="1">Once</option>
          {[2, 4, 8, 12].map((n) => (
            <option key={n} value={n}>
              Weekly for {n} weeks
            </option>
          ))}
        </select>
      </label>
      {weeks > 1 && selected && (
        <p className="caption">
          Every {asDate(selected).toLocaleDateString('en-US', { weekday: 'long' })} through{' '}
          {formatDay(addDays(asDate(selected), 7 * (weeks - 1)), true)}. Dates already scheduled are
          skipped.
        </p>
      )}
      {cur.length > 0 && (
        <>
          <Section name="Scheduled" />
          {cur.map((t) => (
            <PlanRow
              key={t.id}
              plan={t.plan}
              action={
                <button
                  className="text-button"
                  onClick={() =>
                    set((v) => ({ ...v, schedule: v.schedule.filter((x) => x.id !== t.id) }))
                  }
                >
                  Remove
                </button>
              }
            />
          ))}
        </>
      )}
      {d.history
        .filter((x) => day(x.start) === selected)
        .map((h) => (
          <MenuRow
            key={h.id}
            icon={Check}
            title={h.name}
            copy="Completed"
            onClick={() => show({ kind: 'record', h })}
          />
        ))}
      {!plan && (
        <>
          <Section name="Add to this day" />
          <div className="list">
            {all.map((p) => (
              <PlanRow
                plan={p}
                key={p.id}
                action={<Icon label={'Schedule ' + p.name} icon={Plus} onClick={() => add(p)} />}
              />
            ))}
          </div>
        </>
      )}
    </Sheet>
  )
}
