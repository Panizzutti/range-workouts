import {
  Check,
  ChevronDown,
  ChevronUp,
  History,
  Info,
  List,
  MoreHorizontal,
  Pause,
  Play,
  Repeat2,
  SkipForward,
  Undo2,
  Volume2,
  VolumeX,
  Weight,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { cueText, ping, prepareAudio, say, silence } from '../audio'
import { alternatives, baseOptions, eligible } from '../builder'
import { Coach } from '../coach/Coach'
import { sideGuide } from '../coach/cues'
import { equipment, type Exercise } from '../data/types'
import {
  amount,
  asKg,
  clock,
  displayWeight,
  lastSet,
  logTags,
  longTime,
  title,
  unique,
  type Active,
  type Logged,
  type Prefs,
  type History as RecordData,
  type Task,
} from '../model'
import {
  advance,
  confirmStep,
  elapsed,
  extra,
  finish,
  go,
  pause,
  remaining,
  shareStats,
  swapRemaining,
  undo,
} from '../session'
import { useRange } from '../store'
import { Confirm, Counter, ExerciseRow, Icon, MenuRow, Message, Sheet, Toggle } from './Common'
import { MuscleMap } from './Muscles'

const cueLabels = {
  prepare: 'Get ready',
  switch: 'Switch sides',
  rest: 'Rest',
  hold: 'Hold',
  set: 'Working set',
}
function SetEntry({
  a,
  t,
  e,
  onLog,
}: {
  a: Active
  t: Task
  e: Exercise
  onLog: (l: Partial<Logged>) => void
}) {
  const { d, show } = useRange(),
    item = a.plan.items[t.index],
    unit = d.prefs.unit
  const prev = lastSet(d.history, e.id, t.round)
  const last = a.logs.findLast((l) => l.ex === e.id && l.tag !== 'Warm-up')
  const [kg, weigh] = useState(last?.kg ?? item.kg)
  const [reps, count] = useState(last?.reps || item.reps)
  const [rpe, effort] = useState<number | undefined>()
  const [tag, mark] = useState<Logged['tag']>('Working')
  const [note, write] = useState(''),
    [options, toggle] = useState(false)
  return (
    <div className="set-form">
      <div className="topline">
        <b>
          Set {t.round} of {item.sets}
        </b>
        {prev ? (
          <button
            className="text-button"
            onClick={() => {
              weigh(prev.kg)
              count(prev.reps || 1)
            }}
          >
            <History size={15} />
            Last · {displayWeight(prev.kg, unit)} {unit} × {prev.reps}
          </button>
        ) : (
          <button className="text-button" onClick={() => show({ kind: 'plates' })}>
            <Weight size={15} />
            Plates
          </button>
        )}
      </div>
      <div className="set-fields">
        <Counter
          label={'Weight (' + unit + ')'}
          value={displayWeight(kg, unit)}
          step={unit === 'kg' ? 2.5 : 5}
          min={0}
          max={1500}
          change={(n) => weigh(asKg(n, unit))}
        />
        <Counter label="Reps" value={reps} min={1} max={500} change={count} />
      </div>
      <button className="text-button" onClick={() => toggle(!options)}>
        Set type, effort & notes {options ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
      </button>
      {options && (
        <div className="extra-options">
          <div className="chips">
            {logTags.map((k) => (
              <button key={k} aria-pressed={k === tag} onClick={() => mark(k)}>
                {k}
              </button>
            ))}
          </div>
          <div className="row-fields">
            <label className="field">
              <span>Effort out of 10</span>
              <select value={rpe ?? ''} onChange={(ev) => effort(+ev.target.value || undefined)}>
                <option value="">Optional</option>
                {Array.from({ length: 10 }, (_, i) => (
                  <option key={i} value={i + 1}>
                    {i + 1}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Note</span>
              <input
                value={note}
                onChange={(ev) => write(ev.target.value)}
                placeholder="How it felt"
                maxLength={512}
              />
            </label>
          </div>
          <button className="text-button" onClick={() => show({ kind: 'plates' })}>
            Plate & warm-up calculator
          </button>
        </div>
      )}
      <button
        className="primary complete-set"
        disabled={!!a.pausedAt}
        onClick={() => onLog({ kg, reps, rpe, tag, note })}
      >
        <Check size={19} />
        Log set{kg ? ' · ' + displayWeight(kg, unit) + ' ' + unit : ''} × {reps}
      </button>
    </div>
  )
}
function useWakeLock(active: boolean) {
  const [awake, setAwake] = useState(false)
  useEffect(() => {
    let lock: WakeLockSentinel | undefined,
      done = false
    async function request() {
      if (!active || !navigator.wakeLock || document.hidden || (lock && !lock.released)) return
      try {
        const fresh = await navigator.wakeLock.request('screen')
        if (done) {
          void fresh.release()
          return
        }
        lock = fresh
        setAwake(true)
        fresh.addEventListener('release', () => {
          if (!done) setAwake(false)
        })
      } catch {
        setAwake(false)
      }
    }
    if (active) {
      void request()
      document.addEventListener('visibilitychange', request)
    } else setAwake(false)
    return () => {
      done = true
      document.removeEventListener('visibilitychange', request)
      if (lock) void lock.release().catch(() => {})
    }
  }, [active])
  return awake
}
export function Workout({ session: a }: { session: Active }) {
  const { d, map, db, show, clear, set, toast } = useRange()
  const [now, tick] = useState(Date.now)
  const [panel, open] = useState<'list' | 'finish' | 'settings' | 'discard' | null>(null)
  const [preview, setPreview] = useState(false)
  const t = a.tasks[a.pos],
    it = t && a.plan.items[t.index],
    e = it && map.get(it.ex)!
  const next = a.tasks
    .slice(a.pos + 1)
    .find(
      (x) => (x.kind === 'hold' || x.kind === 'set') && (x.index !== t?.index || x.round !== t?.round),
    )
  const upcoming = next ? map.get(a.plan.items[next.index].ex) : undefined
  const paused = !!a.pausedAt,
    sec = Math.ceil(remaining(a, now) / 1000)
  const awake = useWakeLock(!paused && !!t && d.prefs.wake)
  const setA = (f: (s: Active) => Active) =>
    set((v) => (v.session?.id === a.id ? { ...v, session: f(v.session) } : v))
  const setPref = (patch: Partial<Prefs>) => set((v) => ({ ...v, prefs: { ...v.prefs, ...patch } }))
  const finished = useRef(false)
  function save(end: Active) {
    if (finished.current) return
    finished.current = true
    silence()
    const h = finish(end)
    set((v) => ({
      ...v,
      session: null,
      history: h.logs.length ? [h, ...v.history.filter((x) => x.id !== h.id)] : v.history,
    }))
    clear()
    if (h.logs.length) {
      show({ kind: 'success', h })
      if (d.prefs.speech) say('Session complete.')
    } else toast('No exercises were logged')
  }
  useEffect(() => {
    if (!t) {
      save(a)
      return
    }
    if (paused) return
    let prev = 0
    function beat() {
      const n = Date.now()
      tick(n)
      if (t.kind === 'set') return
      const left = Math.ceil(remaining(a, n) / 1000)
      if (!left) {
        setA((s) => (s.pos === a.pos ? advance(s, n) : s))
        return
      }
      if (left !== prev && left <= 3 && d.prefs.sounds) ping(left === 1 ? 950 : 650)
      prev = left
    }
    const id = setInterval(beat, t.kind === 'set' ? 500 : 120)
    beat()
    return () => clearInterval(id)
  }, [a.pos, a.end, paused, d.prefs.sounds])
  useEffect(() => {
    if (!t || paused) {
      silence()
      return
    }
    if (d.prefs.sounds) ping(900, 0.13)
    if (d.prefs.speech) say(cueText(t, e, upcoming))
    return silence
  }, [a.pos, paused, d.prefs.speech])
  useEffect(() => {
    // Hold progress at the point where iOS hides the app. A missed countdown
    // cannot transition into another exercise while the phone is locked.
    function hidden() {
      if (document.hidden && t?.kind !== 'rest') {
        silence()
        setA((s) => (s.pausedAt ? s : { ...pause(s), overrun: true }))
      } else if (!document.hidden) {
        tick(Date.now())
        setA((s) => advance(s))
      }
    }
    document.addEventListener('visibilitychange', hidden)
    return () => document.removeEventListener('visibilitychange', hidden)
  }, [a.pos])
  useEffect(() => {
    window.scrollTo?.(0, 0)
  }, [a.pos])
  if (!t || !e)
    return (
      <main className="page">
        <h2>Saving session…</h2>
      </main>
    )
  const guide = sideGuide(e, t.side === 'right')
  const resting = t.kind === 'rest',
    manual = t.kind === 'set',
    hold = t.kind === 'hold'
  const label = hold && e.kind !== 'static' ? 'Move' : cueLabels[t.kind]
  const headline = resting ? 'Take a breath' : e.name
  const pct = manual ? 0 : Math.max(0, Math.min(1, 1 - remaining(a, now) / Math.max(a.stageMs, 1)))
  const togglePause = () => {
    tick(Date.now())
    if (paused) prepareAudio(d.prefs)
    setA((s) => pause(s))
  }
  function showPanel(k: typeof panel) {
    if (!paused) setA((s) => pause(s))
    open(k)
  }
  function skip() {
    setA((s) => go(s, s.pos + 1, Date.now()))
  }
  function swap() {
    if (!paused) setA((s) => pause(s))
    const rules = a.plan.filters ?? {
      ...baseOptions(d.prefs),
      focus: 'mixed' as const,
      gear: [...equipment],
      level: 3,
    }
    const pool = eligible(db, rules).filter(
      (x) => !d.prefs.hidden.includes(x.id) && !d.prefs.avoid.some((c) => x.contacts.includes(c)),
    )
    const matches = alternatives(
      e,
      rules,
      pool,
      a.plan.items.map((i) => i.ex),
    )
    show({
      kind: 'picker',
      allowed: (matches.length ? matches : pool.filter((x) => x.id !== e.id)).map((x) => x.id),
      onPick: (n) => setA((s) => swapRemaining(s, t.index, n, d.prefs, map)),
    })
  }
  const nextLabel = resting
    ? a.tasks[a.pos + 1]
      ? map.get(a.plan.items[a.tasks[a.pos + 1].index].ex)?.name
      : 'Finish session'
    : t.side === 'left' && e.unilateral
      ? 'Right side'
      : upcoming?.name
  return (
    <main className="session-page">
      <div className="session-utility">
        <Icon icon={List} label="Session list" onClick={() => showPanel('list')} />
        <div>
          <b>{a.plan.name}</b>
          <small>
            {clock(elapsed(a, now))} elapsed {awake ? ' · Screen awake' : ''}
          </small>
        </div>
        <button className="text-button" onClick={() => showPanel('finish')}>
          Finish
        </button>
      </div>
      <div className="stage-track" aria-label="Session progress">
        {a.plan.items.map((item, k) => (
          <i
            key={k}
            className={k === t.index ? 'current' : a.logs.some((l) => l.index === k) ? 'logged' : ''}
          />
        ))}
      </div>
      <div className="work-layout">
        <section className="work-visual">
          <div className="topline stage-copy">
            <span>
              Exercise {t.index + 1} / {a.plan.items.length}
            </span>
            <div className="inline">
              <Icon
                label={d.prefs.speech ? 'Mute coach' : 'Enable spoken cues'}
                icon={d.prefs.speech ? Volume2 : VolumeX}
                onClick={() => {
                  prepareAudio({ ...d.prefs, speech: true })
                  setPref({ speech: !d.prefs.speech })
                }}
              />
              <Icon
                label="Session options"
                icon={MoreHorizontal}
                onClick={() => showPanel('settings')}
              />
            </div>
          </div>
          <h1 aria-live="polite">{headline}</h1>
          <Coach
            e={resting && upcoming ? upcoming : e}
            startMirrored={t.side === 'right'}
            interactive={false}
            className="work-coach"
          />
          <div className="work-caption">
            <p>
              {resting
                ? 'Take a sip of water and set up for your next set.'
                : it.note || (t.kind === 'prepare' || t.kind === 'switch' ? guide.setup : guide.move)}
            </p>
            {!resting && <p className="work-safety">{guide.avoid}</p>}
            <button
              className="text-button"
              onClick={() => {
                if (!paused) setA((s) => pause(s))
                show({ kind: 'exercise', ex: resting && upcoming ? upcoming.id : e.id })
              }}
            >
              <Info size={15} /> Form guide
            </button>
          </div>
        </section>
        <section className="work-controls">
          {paused && (
            <Message>
              {a.overrun
                ? 'The timer paused while you were away. Check your position before resuming.'
                : 'Session paused. Resume when you’re ready.'}
            </Message>
          )}
          <div className="phase-label">
            <span>{paused ? 'Paused' : label}</span>
            {t.side !== 'both' && <b>{title(t.side)} side</b>}
            {!manual && it.sets > 1 && (
              <b>
                Set {t.round}/{it.sets}
              </b>
            )}
          </div>
          {manual ? (
            <SetEntry
              key={a.pos}
              a={a}
              t={t}
              e={e}
              onLog={(l) => setA((s) => (s.pos === a.pos ? confirmStep(s, l) : s))}
            />
          ) : (
            <>
              <div role="timer" className="countdown">
                {clock(sec)}
              </div>
              <div className="time-track">
                <i style={{ width: pct * 100 + '%' }} />
              </div>
            </>
          )}
          <div className="work-actions">
            <Icon
              icon={Undo2}
              label="Undo last step"
              disabled={!a.pos}
              onClick={() => setA((s) => undo(s))}
            />
            {!manual && (
              <button className="extra-time" onClick={() => setA((s) => extra(s, 10))}>
                +10s
              </button>
            )}
            <button
              className={'main-pause ' + (!paused && manual ? 'secondary' : 'primary')}
              onClick={togglePause}
            >
              {paused ? <Play size={17} fill="currentColor" /> : <Pause size={17} fill="currentColor" />}
              {paused ? 'Resume' : 'Pause'}
            </button>
            <Icon icon={SkipForward} label={'Skip ' + label.toLowerCase()} onClick={skip} />
          </div>
          {nextLabel && (
            <div className="up-next">
              <span>Up next</span>
              <strong>{nextLabel}</strong>
            </div>
          )}
          {!resting && !a.logs.some((x) => x.index === t.index) && (
            <button className="text-button swap" onClick={swap}>
              <Repeat2 size={16} /> Swap exercise
            </button>
          )}
        </section>
      </div>
      {panel === 'list' && (
        <Sheet title="Session list" close={() => open(null)}>
          {a.plan.items.map((x, i) => (
            <ExerciseRow
              key={i}
              e={map.get(x.ex)!}
              index={i}
              compact
              description={
                i === t.index
                  ? 'Current · ' + amount(x, map.get(x.ex)!, d.prefs.unit)
                  : amount(x, map.get(x.ex)!, d.prefs.unit)
              }
              action={a.logs.some((l) => l.index === i) ? <Check size={18} /> : <span />}
            />
          ))}
        </Sheet>
      )}
      {panel === 'settings' && (
        <Sheet title="Session options" close={() => open(null)}>
          <Toggle title="Spoken cues" value={d.prefs.speech} change={(speech) => setPref({ speech })} />
          <Toggle
            title="Countdown sounds"
            value={d.prefs.sounds}
            change={(sounds) => setPref({ sounds })}
          />
          <Toggle title="Keep screen awake" value={d.prefs.wake} change={(wake) => setPref({ wake })} />
          <label className="field">
            <span>Workout notes</span>
            <textarea
              rows={3}
              value={a.note}
              maxLength={4096}
              onChange={(ev) => {
                const note = ev.target.value
                setA((s) => ({ ...s, note }))
              }}
            />
          </label>
          <MenuRow
            title="Plate & warm-up calculator"
            icon={Weight}
            onClick={() => show({ kind: 'plates' })}
          />
          <MenuRow title="Discard session" icon={X} destructive onClick={() => open('discard')} />
        </Sheet>
      )}
      {panel === 'finish' && (
        <Sheet
          title="Finish session"
          close={() => open(null)}
          foot={
            <button disabled={!a.logs.length} className="primary" onClick={() => save(a)}>
              <Check size={17} />
              Save completed work
            </button>
          }
        >
          <p>
            {a.logs.length
              ? a.logs.length +
                ' completed sets and holds will be saved. Any skipped or unfinished movements are excluded.'
              : 'You haven’t completed any sets or holds yet.'}
          </p>
          {hold && !!(a.stageMs - remaining(a, now)) && (
            <button
              className="secondary more"
              onClick={() =>
                save(
                  confirmStep(a, { secs: Math.max(1, Math.floor((a.stageMs - remaining(a)) / 1000)) }),
                )
              }
            >
              Include current partial hold & save
            </button>
          )}
          <label className="field">
            <span>Workout notes</span>
            <textarea
              rows={3}
              value={a.note}
              maxLength={4096}
              onChange={(ev) => {
                const note = ev.target.value
                setA((s) => ({ ...s, note }))
              }}
            />
          </label>
          <MenuRow
            title="Continue workout"
            icon={Play}
            onClick={() => {
              open(null)
              if (paused) togglePause()
            }}
          />
          <MenuRow title="Discard session" icon={X} destructive onClick={() => open('discard')} />
        </Sheet>
      )}
      {panel === 'discard' && (
        <Confirm
          title="Discard workout?"
          description="The current session and all its completed entries will be removed."
          action="Discard"
          onCancel={() => open(null)}
          onConfirm={() => {
            set((v) => ({ ...v, session: null }))
            clear()
          }}
        />
      )}
    </main>
  )
}
export function Success({ h }: { h: RecordData }) {
  const { d, go, save, map, clear, replace, set } = useRange()
  const stats = shareStats(h),
    saved = d.saved.some((p) => p.id === h.plan.id)
  const actual = unique(h.logs.flatMap((l) => map.get(l.ex)?.primary ?? []))
  const records = unique(
    h.logs
      .filter(
        (l) =>
          l.kg > 0 &&
          l.tag !== 'Warm-up' &&
          l.kg >
            Math.max(
              0,
              ...d.history
                .filter((v) => v.id !== h.id)
                .flatMap((v) => v.logs.filter((x) => x.ex === l.ex).map((x) => x.kg)),
            ),
      )
      .map((l) => map.get(l.ex)!.name),
  )
  return (
    <Sheet
      title="Session complete"
      foot={
        <>
          <button className="secondary" onClick={() => replace({ kind: 'record', h })}>
            View details
          </button>
          <button className="primary" onClick={() => go('progress')}>
            See progress
          </button>
        </>
      }
    >
      <div className="success">
        <div className="success-badge">
          <Check size={29} />
        </div>
        <h2>{h.name}</h2>
        <p>Saved on this device</p>
      </div>
      <div className="stats-strip">
        <div>
          <b>{longTime(h.seconds)}</b>
          <small>Duration</small>
        </div>
        <div>
          <b>{stats.moves}</b>
          <small>Moves</small>
        </div>
        <div>
          <b>{h.logs.length}</b>
          <small>Sets & holds</small>
        </div>
      </div>
      {records.length > 0 && <Message>New weight records · {records.join(', ')}</Message>}
      <MuscleMap primary={actual} compact />
      <label className="field">
        <span>Workout notes</span>
        <textarea
          rows={2}
          placeholder="How did it feel?"
          maxLength={4096}
          defaultValue={h.note}
          onChange={(ev) => {
            const note = ev.target.value
            set((v) => ({ ...v, history: v.history.map((x) => (x.id === h.id ? { ...x, note } : x)) }))
          }}
        />
      </label>
      <button className="secondary more" onClick={() => save(h.plan)}>
        {saved ? 'Remove saved routine' : 'Save as a routine'}
      </button>
    </Sheet>
  )
}
