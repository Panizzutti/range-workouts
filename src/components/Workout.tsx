import {
  Check,
  ChevronDown,
  ChevronUp,
  History,
  Info,
  List,
  ListPlus,
  Mic,
  MoreHorizontal,
  Pause,
  Play,
  Plus,
  Repeat2,
  SkipForward,
  Undo2,
  Volume2,
  VolumeX,
  Weight,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { cueText, ping, prepareAudio, say, silence } from '../audio'
import { withGym, baseOptions, eligible } from '../builder'
import { Coach } from '../coach/Coach'
import { sideGuide } from '../coach/cues'
import { equipment, type Exercise } from '../data/types'
import {
  amount,
  asKg,
  clock,
  displayWeight,
  labelGear,
  gymHistory,
  lastSet,
  logTags,
  longTime,
  title,
  toItem,
  unique,
  type Active,
  type Logged,
  type Prefs,
  type History as RecordData,
  type Task,
} from '../model'
import { progression, setTip, stepSize } from '../load'
import { quickSet } from '../quickSet'
import {
  addMovement,
  addRound,
  advance,
  confirmStep,
  elapsed,
  extra,
  finish,
  go,
  pause,
  remaining,
  shareStats,
  skipMovement,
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
  const prev = useMemo(() => lastSet(gymHistory(d), e.id, t.round), [d.history, d.prefs, e.id, t.round])
  const last = a.logs.findLast((l) => l.index === t.index && l.ex === e.id && l.tag !== 'Warm-up')
  const [quick, typeQuick] = useState('')
  const parsed = quickSet(quick, unit)
  const increased = useMemo(
    () =>
      !last && t.round === 1 && t.side !== 'right' ? progression(d, item, e, a.started) : undefined,
    [d.history, d.prefs, item, e, a.started, last, t.round, t.side],
  )
  const tip = setTip(
    d.prefs,
    e,
    a.logs.findLast((l) => l.index === t.index),
    item,
  )
  const [kg, weigh] = useState(last?.kg ?? increased?.next ?? item.kg)
  const [reps, count] = useState(last?.reps || item.reps)
  const [rpe, effort] = useState<number | undefined>()
  const [tag, setTag] = useState<Logged['tag']>('Working')
  function mark(next: Logged['tag']) {
    if (next !== 'Working' && increased && kg === increased.next) weigh(increased.kg)
    setTag(next)
  }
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
      {increased && kg === increased.next && tag === 'Working' && (
        <div className="load-note">
          <span>
            Progression · {displayWeight(increased.kg, unit)} → {displayWeight(kg, unit)} {unit}. Check
            before lifting.
          </span>
          <button className="text-button" onClick={() => weigh(increased.kg)}>
            Undo
          </button>
        </div>
      )}
      {tip && tag === 'Working' && (
        <div className="load-note">
          <span>{tip.message}</span>
          {tip.kg !== undefined && (
            <button className="text-button" onClick={() => weigh(tip.kg!)}>
              {kg === tip.kg ? '' : 'Use '}
              {displayWeight(tip.kg, unit)} {unit}
            </button>
          )}
        </div>
      )}
      <div className="set-fields">
        <Counter
          label={'Weight (' + unit + ')'}
          value={displayWeight(kg, unit)}
          step={d.prefs.progression || d.prefs.nextSet ? stepSize(d.prefs) : unit === 'kg' ? 2.5 : 5}
          min={0}
          max={1500}
          change={(n) => weigh(asKg(n, unit))}
        />
        <Counter label="Reps" value={reps} min={1} max={500} change={count} />
      </div>
      <div className="quick-set">
        <Mic size={17} aria-hidden="true" />
        <input
          aria-label="Type or dictate a set"
          maxLength={150}
          value={quick}
          onChange={(ev) => typeQuick(ev.target.value)}
          placeholder={'Type or dictate “40 ' + unit + ' for 8”'}
        />
        {quick && (
          <button
            className="text-button"
            disabled={!parsed}
            onClick={() => {
              if (!parsed) return
              if (parsed.tag) mark(parsed.tag)
              if (parsed.kg !== undefined) weigh(parsed.kg)
              if (parsed.reps !== undefined) count(parsed.reps)
              if (parsed.rpe !== undefined) effort(parsed.rpe)
              typeQuick('')
            }}
          >
            Apply
          </button>
        )}
      </div>
      {quick && (
        <p className="caption">
          {parsed
            ? [
                parsed.kg !== undefined ? displayWeight(parsed.kg, unit) + ' ' + unit : '',
                parsed.reps ? parsed.reps + ' reps' : '',
                parsed.rpe ? 'RPE ' + parsed.rpe : '',
                parsed.tag,
              ]
                .filter(Boolean)
                .join(' · ')
            : 'Use weight × reps, such as 40 × 8, or a number followed by reps.'}
        </p>
      )}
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
        disabled={!!a.pausedAt || !!quick.trim()}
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
    } else toast('No exercises were logged')
  }
  useEffect(() => {
    if (!t) {
      save(a)
      return
    }
    if (paused) return
    let prev = 0,
      observed = Date.now()
    function beat() {
      const n = Date.now()
      if (document.hidden) return
      if (n - observed > 4000 && t.kind === 'hold') {
        setA((s) => (s.pausedAt || s.pos !== a.pos ? s : { ...pause(s, observed), overrun: true }))
        return
      }
      tick(n)
      if (t.kind === 'set') return
      const left = Math.ceil(remaining(a, n) / 1000)
      if (!left) {
        setA((s) => (s.pos === a.pos ? advance(s, n, observed) : s))
        return
      }
      if (left !== prev && left <= 3 && d.prefs.sounds) ping(left === 1 ? 950 : 650)
      prev = left
      observed = n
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
      if (document.hidden) {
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
  const display = resting && upcoming ? upcoming : e
  // Ease into a static stretch once, then keep the model at the target
  // instead of showing the user repeated entries into a sustained hold.
  const ease = (v: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, v)))
  const position =
    hold && e.kind === 'static' ? ease((Math.min(pct, 1 - pct) * a.stageMs) / 1700) : undefined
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
  function chooseMovement(append = false) {
    if (!paused) setA((s) => pause(s))
    const rules = a.plan.filters ?? {
      ...baseOptions(d.prefs),
      focus: 'mixed' as const,
      gear: [...equipment],
      level: 3,
    }
    const pool = eligible(
      db,
      withGym(
        {
          ...rules,
          exclude: unique([...rules.exclude, ...d.prefs.hidden]),
          avoid: unique([...rules.avoid, ...d.prefs.avoid]),
        },
        d.prefs,
      ),
    )
    if (append) {
      show({
        kind: 'picker',
        allowed: pool.map((e) => e.id),
        onPick: (n) => {
          setA((s) => addMovement(s, toItem(n, gymHistory(d), d.prefs.rest), d.prefs, map))
          toast(n.name + ' added at the end')
        },
      })
      return
    }
    show({
      kind: 'swap',
      plan: a.plan,
      index: t.index,
      onPick: (n) => setA((s) => swapRemaining(s, t.index, n, d.prefs, map)),
    })
  }
  const nextLabel = resting
    ? a.tasks[a.pos + 1]
      ? map.get(a.plan.items[a.tasks[a.pos + 1].index].ex)?.name
      : 'Finish session'
    : t.side === 'left' && e.unilateral && !it.onlySide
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
            e={display}
            frame={position}
            frozen={paused}
            startMirrored={resting ? next?.side === 'right' : t.side === 'right'}
            interactive={false}
            className="work-coach"
            expandedPanel={(exit) => (
              <div className="focus-timer">
                <span>
                  {paused ? 'Paused' : label}
                  {t.side !== 'both' ? ' · ' + title(t.side) : ''}
                </span>
                <strong>{resting && upcoming ? 'Next · ' + upcoming.name : headline}</strong>
                {manual ? (
                  <button onClick={exit}>Back to set log</button>
                ) : (
                  <>
                    <div role="timer">{clock(sec)}</div>
                    <div className="focus-actions">
                      <button aria-label="Add ten seconds" onClick={() => setA((s) => extra(s, 10))}>
                        +10s
                      </button>
                      <button onClick={togglePause}>
                        {paused ? <Play /> : <Pause />}
                        {paused ? 'Resume' : 'Pause'}
                      </button>
                      <button aria-label="Skip stage" onClick={skip}>
                        <SkipForward />
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          />
          <div className="work-caption">
            {display.gear.length > 0 && (
              <b className="gear-cue">{display.gear.map(labelGear).join(' · ')}</b>
            )}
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
              key={a.pos + '-' + e.id}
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
          <div className="work-secondary">
            {(manual || resting || it.sets > 1) && it.sets < 50 && (
              <button
                className="text-button"
                onClick={() => {
                  setA((s) => addRound(s, d.prefs, map))
                  toast(it.group ? 'Circuit round added' : 'Set added')
                }}
              >
                <Plus size={16} /> {it.group ? 'Add round' : 'Add set'}
              </button>
            )}
            {!resting && !a.logs.some((x) => x.index === t.index) && (
              <button className="text-button swap" onClick={() => chooseMovement()}>
                <Repeat2 size={16} /> Swap exercise
              </button>
            )}
            {a.plan.items.length < 120 && (
              <button className="text-button" onClick={() => chooseMovement(true)}>
                <ListPlus size={16} /> Add move
              </button>
            )}
          </div>
        </section>
      </div>
      {panel === 'list' && (
        <Sheet
          title="Session list"
          close={() => open(null)}
          foot={
            <button
              disabled={a.plan.items.length >= 120}
              className="primary"
              onClick={() => chooseMovement(true)}
            >
              <Plus size={17} /> Add exercise
            </button>
          }
        >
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
          {!resting && (
            <MenuRow
              title={it.group ? 'Skip this turn' : 'Skip this exercise'}
              copy="Keep completed sets and move ahead"
              icon={SkipForward}
              onClick={() => {
                open(null)
                setA((s) => skipMovement(s))
              }}
            />
          )}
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
  const { d, go, save, map, clear, replace, set, show, saveError, saving } = useRange()
  // Let the final timer clean up its outgoing speech before announcing the
  // result. Otherwise Safari can immediately cancel the completion cue.
  useEffect(() => {
    if (d.prefs.speech) say('Session complete.')
    return silence
  }, [h.id])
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
        <p role="status">
          {saveError
            ? 'Workout not yet saved'
            : saving
              ? 'Saving on this device…'
              : 'Saved on this device'}
        </p>
      </div>
      {saveError && (
        <>
          <Message warn>{saveError}</Message>
          <button className="primary more" onClick={() => show({ kind: 'backups' })}>
            Back up unsaved changes
          </button>
        </>
      )}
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
