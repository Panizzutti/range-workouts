import {
  Check,
  ChevronRight,
  ClipboardPaste,
  Clock3,
  Cloud,
  Copy,
  Dumbbell,
  Footprints,
  MessageCircle,
  MonitorSmartphone,
  Play,
  Send,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  baseOptions,
  withGym,
  coachOptions,
  rememberOptions,
  eligible,
  generate,
  parsePrompt,
  previewOptions,
  requestFilters,
  safePlan,
  titleFor,
} from '../builder'
import { candidateList, chatPrompt, parseRoutine } from '../coach/import'
import { equipment, type Exercise } from '../data/types'
import {
  addDays,
  currentGym,
  gymHistory,
  day,
  levelLabel,
  minutes,
  noFloor,
  primaryOf,
  uid,
  unique,
  type History,
  type Options,
  type Routine,
} from '../model'
import { copyText } from '../persistence'
import { duration } from '../session'
import { applyTargets } from '../targets'
import { useRange } from '../store'
import {
  Counter,
  ExerciseRow,
  Icon,
  MenuRow,
  Message,
  PageTitle,
  PlanMeta,
  Section,
  Segment,
  Sheet,
  Toggle,
} from './Common'
import { Filters, useFloorMode } from './Filters'
type Access = { ready: boolean; owner: boolean; signedIn: boolean; setupId?: string }
function useAccess() {
  const { online } = useRange()
  const [info, setInfo] = useState<Access>()
  useEffect(() => {
    let active = true
    if (online)
      fetch('/api/access', { cache: 'no-store', signal: AbortSignal.timeout(6000) })
        .then((r) => r.json())
        .then((x) => {
          if (active) setInfo(x)
        })
        .catch(() => {})
    return () => {
      active = false
    }
  }, [online])
  return info
}
function AccessPanel({ info, close }: { info?: Access; close: () => void }) {
  const { d, online, toast } = useRange()
  const start = new Date()
  start.setDate(1)
  start.setHours(0, 0, 0, 0)
  const month = d.usage.filter((x) => x.when >= +start)
  const tokens = month.reduce((n, k) => n + k.input + k.output, 0)
  return (
    <Sheet title="Coach access" close={close}>
      <h2 className="big-heading">Choose how to build</h2>
      <div className="list">
        <MenuRow
          title="On this device"
          icon={MonitorSmartphone}
          copy="Works offline with saved filters, muscle names, time and equipment. No API cost."
          onClick={close}
        />
        <MenuRow
          title="ChatGPT copy & paste"
          icon={ClipboardPaste}
          copy="Use a prompt from Range in your own ChatGPT, then import the result."
          onClick={close}
        />
      </div>
      <Section name="OpenAI API" />
      <Message>
        {!online
          ? 'You’re offline. On-device building is available.'
          : info?.ready
            ? 'Online coach is enabled for your signed-in account.'
            : info?.owner
              ? 'Owner verified. Configure the API key as a server secret to activate.'
              : 'Online requests are restricted to the site owner. All other features are available to everyone.'}
      </Message>
      {!info?.signedIn && online && (
        <a className="secondary more" target="_top" href="/signin-with-chatgpt?returnTo=%2F%23coach">
          Sign in with ChatGPT
        </a>
      )}
      {info?.signedIn && (
        <a className="text-button" target="_top" href="/signout-with-chatgpt?returnTo=%2F">
          Sign out
        </a>
      )}
      {info?.setupId && (
        <details className="all-muscles">
          <summary>Owner setup</summary>
          <p>
            Set RANGE_OWNER_ID to your site-specific ID in the server configuration. Configure
            OPENAI_API_KEY as a server secret. Keep it out of the browser and source repository.
          </p>
          <button
            className="secondary"
            onClick={async () => {
              if (await copyText(info.setupId!)) toast('Your site ID was copied')
            }}
          >
            Copy my site ID
          </button>
        </details>
      )}
      {info?.ready && (
        <div className="callout">
          <h3>This month on this device</h3>
          <p>
            {month.length} successful requests · {tokens.toLocaleString()} tokens
          </p>
          <p>
            API usage is billed separately. Check the OpenAI platform for actual charges and credit
            balances.
          </p>
        </div>
      )}
      <p className="caption">
        An online request sends your prompt, selected filters, the current plan’s movement IDs and a list
        of eligible movements. Recent training is optional for each request. Your full history and
        measurements are excluded from AI requests.
      </p>
    </Sheet>
  )
}
export function AIImport({
  options,
  initial,
  prompt = '',
  embeddedClose,
}: {
  options: Options
  initial?: string
  prompt?: string
  embeddedClose?: () => void
}) {
  const { db, map, d, toast, replace, show, close } = useRange()
  const [text, change] = useState(initial ?? '')
  const [copyVisible, reveal] = useState(false)
  const [copyOk, setCopy] = useState(false)
  const example = useMemo(
    () => chatPrompt(options, db, prompt, d.prefs.prepare, d.prefs.switchTime),
    [options, db, prompt, d.prefs.prepare, d.prefs.switchTime],
  )
  const report = useMemo(
    () =>
      text.trim()
        ? parseRoutine(text, options, db, gymHistory(d), d.prefs.rest, d.prefs.unit)
        : undefined,
    [text, options, db, d.history, d.prefs],
  )
  function see() {
    if (!report?.plan) return
    if (embeddedClose) {
      embeddedClose()
      show({ kind: 'plan', plan: report.plan })
    } else replace({ kind: 'plan', plan: report.plan })
  }
  return (
    <Sheet
      title="ChatGPT & notes"
      close={embeddedClose ?? close}
      back
      foot={
        <button className="primary" disabled={!report?.plan} onClick={see}>
          Review {report?.plan ? report.plan.items.length + ' matched moves' : 'workout'}
        </button>
      }
    >
      <div className="callout">
        <h3>1. Take a prompt to ChatGPT</h3>
        <p>{previewOptions(options)}</p>
        <button
          className="secondary more"
          onClick={async () => {
            if (await copyText(example)) {
              setCopy(true)
              toast('Prompt copied')
            } else reveal(true)
          }}
        >
          {copyOk ? <Check size={17} /> : <Copy size={17} />}
          {copyOk ? 'Copied prompt' : 'Copy workout prompt'}
        </button>
        <button className="text-button" onClick={() => reveal(!copyVisible)}>
          {copyVisible ? 'Hide' : 'Show'} prompt
        </button>
        {copyVisible && <textarea value={example} readOnly rows={7} />}
        <p>
          Paste into{' '}
          <a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">
            ChatGPT
          </a>{' '}
          and copy the response.
        </p>
      </div>
      <label className="field">
        <span>2. Paste a routine</span>
        <textarea
          rows={7}
          placeholder={
            'Standing hamstring stretch — 30 sec each side\nLateral neck stretch — 20 sec each side'
          }
          value={text}
          onChange={(ev) => change(ev.target.value)}
        />
      </label>
      <p className="caption">
        You can also paste a Range workout link or notes, one movement per line. Include sets and reps
        like “Bench press 3 x 8 @ 50 kg”.
      </p>
      {report && (
        <>
          {report.plan && (
            <>
              <Section name={report.plan.name} />
              <PlanMeta plan={report.plan} />
              {report.plan.items.slice(0, 6).map((it, i) => (
                <ExerciseRow key={i} compact e={map.get(it.ex)!} />
              ))}
            </>
          )}
          {!!report.unmatched.length && (
            <Message warn>
              Unrecognized lines were left out. {report.unmatched.slice(0, 8).join(' · ')}
            </Message>
          )}
          {!!report.warnings.length && <Message warn>{report.warnings.slice(0, 8).join(' · ')}</Message>}
          {!report.plan && <p>No compatible movements yet. Check the names and active filters.</p>}
        </>
      )}
    </Sheet>
  )
}
interface Turn {
  question: string
  answer: string
  plan?: Routine
  source: 'On device' | 'OpenAI'
  id: string
}
const starterPrompts = [
  '10 min full body, dirty floor',
  'Rare hip and shoulder stretches with a chair',
  'Quick neck relief at my desk',
  '20 min strength with dumbbells',
]
function summaryFor(history: History[], map: Map<string, Exercise>) {
  return history
    .filter((h) => h.start >= +addDays(Date.now(), -7))
    .slice(0, 12)
    .map((h) => ({
      date: day(h.start),
      duration: h.seconds,
      targets: primaryOf(h.plan, map),
      sets: h.logs.length,
    }))
}
export function Trainer() {
  const { db, map, d, set, go, show, query, online, start, save, toast } = useRange()
  const [current, change] = useState<Options>(() => {
    const saved = coachOptions(d)
    return query.options ?? { ...saved, muscles: query.muscles ?? saved.muscles }
  })
  const gym = currentGym(d.prefs)
  const gymId = useRef(gym?.id)
  useEffect(() => {
    if (gymId.current === gym?.id) return
    gymId.current = gym?.id
    change((s) => (s.focus === 'gym' ? { ...s, gear: [...equipment] } : s))
  }, [gym?.id])
  const o = useMemo(
    () =>
      withGym(
        {
          ...current,
          avoid: unique([...current.avoid, ...d.prefs.avoid]),
          exclude: unique([...current.exclude, ...d.prefs.hidden]),
        },
        d.prefs,
      ),
    [current, d.prefs],
  )
  const [prompt, write] = useState(query.prompt ?? ''),
    [turns, setTurns] = useState<Turn[]>([])
  const [filters, filter] = useState(false),
    [dialog, setDialog] = useState<'access' | 'paste' | null>(null)
  const [shareHistory, allow] = useState(false),
    [local, chooseLocal] = useState(false),
    [busy, wait] = useState(false)
  const info = useAccess(),
    api = !local && info?.ready && online
  const [exclusions, review] = useState<string[]>()
  const pending = o.exclude.filter((id) => !d.prefs.hidden.includes(id) && map.has(id))
  const last = turns.at(-1),
    lastPlan = turns.findLast((x) => x.plan)?.plan
  const end = useRef<HTMLDivElement>(null)
  const [showAll, expand] = useState(false)
  const form = useRef<HTMLTextAreaElement>(null)
  const pool = useMemo(() => eligible(db, o), [db, o])
  useEffect(() => {
    if (turns.length) end.current?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' })
  }, [turns.length])
  const patch = (p: Partial<Options>) => change((s) => ({ ...s, ...p }))
  function finish(question: string, answer: string, source: Turn['source'], plan?: Routine) {
    setTurns((list) => [...list, { question, answer, source, plan, id: uid() }])
    expand(false)
    wait(false)
    allow(false)
  }
  async function ask(input: string, useAPI = api) {
    if (busy) return
    const question = input.trim() || 'Build my workout'
    const updated = withGym(parsePrompt(question, o, d), d.prefs)
    updated.avoid = unique([...updated.avoid, ...d.prefs.avoid, ...o.avoid])
    updated.exclude = unique([...updated.exclude, ...d.prefs.hidden])
    change(updated)
    write('')
    wait(true)
    const source = useAPI ? 'OpenAI' : 'On device'
    const symptoms = question.replace(
      /\bpain[- ]free\b|\b(?:without|no|avoid|avoiding) (?:any )?pain\b/gi,
      '',
    )
    if (
      /\b(?:injur(?:y|ies|ed)|surgery|post[- ]op|fractur(?:e|ed)|sprain(?:ed)?|torn|numb(?:ness)?|tingling|pain|rehab(?:ilitation)?|painful|dizzy|hurts?|dizziness|dislocat(?:ion|ed)|fainted|fainting)\b/i.test(
        symptoms,
      )
    ) {
      finish(
        question,
        'Stop any painful activity. Range cannot assess an injury or prescribe rehab. Ask a qualified clinician for guidance before continuing.',
        source,
      )
      return
    }
    const available = useAPI ? db.filter((e) => !e.base) : db
    // Shuffle away from the previous suggestion if there are enough substitutes.
    // Only the explicit repeat filter rules out past sessions.
    const previousIds = new Set(lastPlan?.items.map((it) => it.ex))
    const shuffle = /\b(?:different (?:moves|exercises)|shuffle|change the moves)\b/i.test(question)
    const unseen =
      shuffle && previousIds.size
        ? eligible(available, updated).filter((e) => !previousIds.has(e.id))
        : []
    const dbForTurn = unseen.length >= previousIds.size && previousIds.size ? unseen : available
    const candidates = useAPI
      ? candidateList(updated, dbForTurn, [], d.stars)
      : eligible(dbForTurn, updated)
    if (!candidates.length) {
      finish(
        question,
        updated.onlyFavorites && !updated.onlyFavorites.length
          ? 'No favorites yet. Tap the heart in an exercise guide, or switch off Favorites only in preferences.'
          : 'No exercises meet every filter. Try adjusting the target, available equipment or rarity. I kept all your exclusions.',
        source,
      )
      return
    }
    if (useAPI) {
      try {
        const res = await fetch('/api/coach', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: question,
            filters: {
              ...requestFilters(updated),
              setupSeconds: d.prefs.prepare,
              sideSwitchSeconds: d.prefs.switchTime,
            },
            candidates,
            previous: lastPlan?.items
              .filter((it) => !map.get(it.ex)?.base)
              .map((it) => ({
                id: it.ex,
                seconds: it.secs,
                reps: it.reps,
                sets: it.sets,
              })),
            summary: shareHistory ? summaryFor(d.history, map) : undefined,
          }),
          signal: AbortSignal.timeout(35000),
        })
        const data = await res.json()
        if (!res.ok) throw Error(data.error || 'The coach did not respond.')
        const result = parseRoutine(
          JSON.stringify(data.plan),
          updated,
          db,
          gymHistory(d),
          d.prefs.rest,
          d.prefs.unit,
        )
        if (
          !result.plan ||
          result.warnings.length ||
          result.unmatched.length ||
          safePlan(result.plan, d.prefs, map).length
        )
          throw Error('The plan conflicted with your filters.')
        // The user’s requested set targets also apply to an online suggestion.
        // A model can select exercises, but cannot override these local caps.
        if (updated.targets) {
          result.plan.items = result.plan.items
            .slice(0, updated.targets.moves)
            .map((it) => applyTargets(it, map.get(it.ex)!, updated.targets))
        }
        if (data.usage)
          set((d) => ({
            ...d,
            usage: [
              ...d.usage,
              { when: Date.now(), input: data.usage.input, output: data.usage.output },
            ],
          }))
        finish(
          question,
          'Review the matched exercises and make any swaps before you begin.',
          source,
          result.plan,
        )
      } catch (error) {
        finish(
          question,
          (error as Error).message + ' Try the on-device builder or import a plan from ChatGPT.',
          source,
        )
      }
      return
    }
    const plan = generate(updated, dbForTurn, d.history, d.prefs, Math.random, d.stars)
    if (!plan) {
      finish(
        question,
        'No movements matched every filter. Choose another focus or edit your preferences.',
        source,
      )
      return
    }
    const diff = Math.abs(duration(plan, d.prefs, map) - updated.minutes * 60)
    const tips = [
      noFloor.every((t) => updated.avoid.includes(t)) ? 'Only your shoes touch the ground.' : '',
      updated.rare >= 4 ? 'Every move is rated at least ' + updated.rare + '/5 for rarity.' : '',
      updated.targets?.moves && plan.items.length < updated.targets.moves
        ? 'Only ' + plan.items.length + ' matching movements were available.'
        : '',
      updated.targets?.seconds &&
      plan.items.some(
        (i) =>
          i.secs < updated.targets!.seconds! &&
          !['strength', 'conditioning'].includes(map.get(i.ex)!.kind),
      )
        ? 'Some intervals are shorter to stay within the movement guidance.'
        : '',
      updated.targets?.moves
        ? 'These targets take about ' +
          minutes(duration(plan, d.prefs, map)) +
          ' minutes with transitions.'
        : diff > 30
          ? 'The closest fit is ' +
            minutes(duration(plan, d.prefs, map)) +
            ' minutes with these filters.'
          : '',
    ]
    finish(
      question,
      tips.filter(Boolean).join(' ') ||
        'Here’s a routine from your on-device library. Review the moves before starting.',
      source,
      plan,
    )
  }
  const { dirty, toggleFloor, floorLocked } = useFloorMode(o.avoid, d.prefs.avoid)
  const clear = () => {
    change(baseOptions(d.prefs))
    write('')
    setTurns([])
    allow(false)
  }
  return (
    <main className="page trainer">
      <PageTitle title="Coach" subtitle="Workout builder">
        <button className="secondary" onClick={() => setDialog('access')}>
          {api ? <Cloud size={17} /> : <MonitorSmartphone size={17} />}
          {api ? 'OpenAI' : 'On device'}
        </button>
      </PageTitle>
      <div className="trainer-grid">
        <section className="conversation">
          {turns.length === 0 ? (
            <div className="coach-intro panel">
              <div className="orb">
                <Sparkles size={32} />
              </div>
              <h2>
                What would you like
                <br />
                to work on?
              </h2>
              <p>
                {api
                  ? 'Describe your session, goals and limits.'
                  : 'Try a duration, muscle group and any limits. Use iPhone dictation to keep your hands free.'}
              </p>
              <div className="prompt-grid">
                {starterPrompts.map((s, i) => (
                  <button
                    onClick={() => {
                      write(s)
                      form.current?.focus()
                    }}
                    key={s}
                  >
                    {[<Footprints />, <Sparkles />, <Clock3 />, <Dumbbell />][i]}
                    <span>{s}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="turns">
              {turns.map((t, i) => (
                <div className="turn" key={t.id}>
                  <div className="bubble">{t.question}</div>
                  <div className="reply">
                    <div className="source">
                      <Sparkles size={15} />
                      {t.source}
                    </div>
                    <p>{t.answer}</p>
                    {t.plan && (
                      <div className="panel chat-plan">
                        <button
                          className="chat-name"
                          onClick={() => show({ kind: 'plan', plan: t.plan! })}
                        >
                          <h3>{t.plan.name}</h3>
                          <ChevronRight size={17} />
                        </button>
                        <PlanMeta plan={t.plan} />
                        {i === turns.length - 1 && (
                          <>
                            <div className="list">
                              {t.plan.items.slice(0, showAll ? 100 : 3).map((it, k) => (
                                <ExerciseRow
                                  e={map.get(it.ex)!}
                                  key={k}
                                  compact
                                  action={
                                    <span className="caption">
                                      {map.get(it.ex)?.reps && map.get(it.ex)!.kind === 'strength'
                                        ? it.sets + ' × ' + it.reps
                                        : it.secs + 's'}
                                    </span>
                                  }
                                />
                              ))}
                            </div>
                            {t.plan.items.length > 3 && (
                              <button className="text-button" onClick={() => expand(!showAll)}>
                                {showAll ? 'Show fewer' : 'Show all ' + t.plan.items.length + ' moves'}
                              </button>
                            )}
                            <div className="row-fields">
                              <button
                                className="secondary"
                                onClick={() => show({ kind: 'plan', plan: t.plan! })}
                              >
                                Review & edit
                              </button>
                              <button className="primary" onClick={() => start(t.plan!)}>
                                <Play size={15} fill="currentColor" />
                                Start
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    )}
                    {!t.plan && t.source === 'OpenAI' && (
                      <button className="secondary" onClick={() => ask(t.question, false)}>
                        Build on device
                      </button>
                    )}
                  </div>
                </div>
              ))}
              <div className="chips">
                {pending.length > 0 && (
                  <button onClick={() => review(pending)}>Always avoid · {pending.length}</button>
                )}
                <button onClick={() => ask('Make it shorter')}>Shorter</button>
                <button onClick={() => ask('Different moves')}>Shuffle</button>
                <button onClick={() => ask('Make it rare')}>Rare version</button>
                {o.avoidUsed && <button onClick={() => ask('Allow repeats')}>Allow repeats</button>}
                {o.onlyFavorites && (
                  <button onClick={() => ask('Include non-favorites')}>Include other moves</button>
                )}
                {o.targets && (
                  <button onClick={() => ask('Use suggested targets')}>Suggested targets</button>
                )}
                <button onClick={clear}>Start over</button>
              </div>
              <div ref={end} />
            </div>
          )}
          <div className="composer panel">
            <button type="button" className="text-button prompt-rules" onClick={() => filter(true)}>
              {previewOptions(o)}
            </button>
            <textarea
              ref={form}
              rows={2}
              placeholder={
                turns.length
                  ? 'Change the time, focus or equipment…'
                  : 'Try “15 min hips and shoulders, no floor”'
              }
              maxLength={2400}
              value={prompt}
              onChange={(ev) => write(ev.target.value)}
              onKeyDown={(ev) => {
                if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) {
                  ev.preventDefault()
                  ask(prompt)
                }
              }}
            />
            <div className="composer-actions">
              <Icon label="Workout preferences" icon={SlidersHorizontal} onClick={() => filter(true)} />
              <button className="text-button" onClick={() => setDialog('paste')}>
                <ClipboardPaste size={16} /> Import
              </button>
              <button className="primary" disabled={busy} onClick={() => ask(prompt)}>
                {busy ? 'Building…' : turns.length ? 'Update' : 'Build workout'}
                <Send size={16} />
              </button>
            </div>
            {api && (
              <Toggle
                title="Include recent training"
                copy="Share a 7-day summary for this request."
                value={shareHistory}
                change={allow}
              />
            )}
          </div>
        </section>
        <aside>
          <div className="panel coach-settings">
            {o.focus !== 'stretch' && (
              <MenuRow
                title={gym?.name ?? 'Gym & equipment'}
                icon={Dumbbell}
                copy={gym ? 'Active gym · change equipment' : 'Use a saved equipment list'}
                onClick={() => show({ kind: 'gym' })}
              />
            )}
            <div className="topline">
              <h2>Preferences</h2>
              <button className="text-button" onClick={() => filter(true)}>
                Edit all
              </button>
            </div>
            <Segment
              label="Workout type"
              items={['stretch', 'gym', 'mixed'] as const}
              selected={o.focus}
              onPick={(x) =>
                patch({
                  focus: x,
                  kind: undefined,
                  targets: undefined,
                  gear: x === 'stretch' ? [] : [...equipment],
                  minutes: x === 'gym' && o.minutes === 10 ? 30 : o.minutes,
                })
              }
            />
            <Counter
              label="Duration"
              unit="min"
              value={o.minutes}
              change={(minutes) => patch({ minutes })}
              min={1}
              max={180}
              step={5}
            />
            <Toggle
              title="Dirty floor"
              copy="Shoes only, even during setup"
              value={dirty}
              disabled={floorLocked}
              change={(on) => patch({ avoid: toggleFloor(on) })}
            />
            <Toggle
              title="Rare movements"
              copy="Discover exercises rated 4 or 5"
              value={o.rare >= 4}
              change={(on) => patch({ rare: on ? 4 : 1 })}
            />
            <MenuRow
              title={titleFor(o.muscles)}
              copy={
                levelLabel[o.level] +
                ' · ' +
                (o.gear.length === 0
                  ? 'No equipment'
                  : o.gear.length === equipment.length
                    ? 'Full gym'
                    : o.gear.join(', '))
              }
              icon={Settings2}
              onClick={() => filter(true)}
            />
            <p className="caption">
              {pool.length} matches · {o.avoid.length} contact exclusions
              {o.exclude.length > 0 ? ' · ' + o.exclude.length + ' moves excluded' : ''}
            </p>
            <div className="preference-actions">
              <button
                className="text-button"
                onClick={() => {
                  set((s) => ({
                    ...s,
                    prefs: { ...s.prefs, coachDefaults: rememberOptions(o, s.prefs) },
                  }))
                  toast('Saved as your starting filters')
                }}
              >
                {d.prefs.coachDefaults ? 'Update defaults' : 'Remember preferences'}
              </button>
              <button className="text-button" onClick={clear}>
                Reset preferences
              </button>
            </div>
            {d.prefs.coachDefaults && (
              <button
                className="text-button"
                onClick={() => {
                  set((s) => ({ ...s, prefs: { ...s.prefs, coachDefaults: undefined } }))
                  clear()
                  toast('Defaults cleared · exclusions kept')
                }}
              >
                Forget saved defaults
              </button>
            )}
          </div>
          <div className="panel list">
            <MenuRow
              icon={MessageCircle}
              title="Use your ChatGPT"
              copy="Copy a prompt and paste a routine"
              onClick={() => setDialog('paste')}
            />
            {info?.ready && (
              <Toggle title="Use online coach" value={!local} change={(v) => chooseLocal(!v)} />
            )}
            <MenuRow
              icon={ShieldCheck}
              title="AI access & privacy"
              copy={api ? 'Connected to OpenAI' : 'Offline builder available'}
              onClick={() => setDialog('access')}
            />
          </div>
        </aside>
      </div>
      {exclusions && (
        <Sheet
          title="Remember exclusions"
          close={() => review(undefined)}
          back
          foot={
            <button
              disabled={!exclusions.length}
              className="primary"
              onClick={() => {
                set((s) => ({
                  ...s,
                  stars: s.stars.filter((x) => !exclusions.includes(x)),
                  prefs: { ...s.prefs, hidden: unique([...s.prefs.hidden, ...exclusions]) },
                }))
                review(undefined)
                toast('Excluded · undo in Settings')
              }}
            >
              Always avoid {exclusions.length} {exclusions.length === 1 ? 'exercise' : 'exercises'}
            </button>
          }
        >
          <p>
            These movements are already excluded for this request. Choose which ones to avoid in future
            workouts, including swaps and imports.
          </p>
          {pending.map((id) => (
            <Toggle
              key={id}
              title={map.get(id)!.name}
              value={exclusions.includes(id)}
              change={(on) => review(on ? [...exclusions, id] : exclusions.filter((x) => x !== id))}
            />
          ))}
        </Sheet>
      )}
      {filters && <Filters options={o} close={() => filter(false)} onDone={change} coach />}
      {dialog === 'paste' && (
        <AIImport
          options={withGym(parsePrompt(prompt, o, d), d.prefs)}
          prompt={prompt}
          embeddedClose={() => setDialog(null)}
        />
      )}
      {dialog === 'access' && <AccessPanel info={info} close={() => setDialog(null)} />}
    </main>
  )
}
