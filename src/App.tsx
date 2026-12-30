import { useSync } from './sync'
import { Account } from './components/Account'
import {
  ChartNoAxesCombined,
  Settings as Cog,
  Compass,
  Flame,
  House,
  Sparkles,
  TriangleAlert,
  WifiOff,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { prepareAudio } from './audio'
import { daily, safePlan, starters } from './builder'
import { Brand, Icon } from './components/Common'
import { CustomExercise, ExerciseDetail, Explore } from './components/Explore'
import { HistoryView, Measures, Past, Plates, Progress, RecordView } from './components/Progress'
import { AddToRoutine, EditPlan, PlanDetails, QuickLog } from './components/Routines'
import { About, Backups, ImportStrong, Settings, handleText } from './components/Settings'
import { Routines, Schedule, Today } from './components/Today'
import { AIImport, Trainer } from './components/Trainer'
import { Success, Workout } from './components/Workout'
import { startingItem } from './load'
import { library } from './data/catalog'
import { streak } from './history'
import { Insights } from './components/Insights'
import { Programs } from './components/Programs'
import { GymSettings } from './components/Gym'
import { Swap } from './components/Swap'
import { day, gymHistory, toggle, withCustom, type Data, type Routine } from './model'
import { useOffline } from './offline'
import { StorageConflict, rawSnapshot, readBackup, readData, shareFile, writeData } from './persistence'
import { begin, pause } from './session'
import { prefix, readRoutineLink } from './sharing'
import { AppContext, type Page, type RangeContext, type View } from './store'

function Overlay({ v }: { v: View }) {
  switch (v.kind) {
    case 'insights':
      return <Insights />
    case 'programs':
      return <Programs />
    case 'gym':
      return <GymSettings />
    case 'swap':
      return <Swap {...v} />
    case 'account':
      return <Account />
    case 'exercise':
      return <ExerciseDetail id={v.ex} />
    case 'custom':
      return <CustomExercise initial={v.ex} />
    case 'template':
      return <AddToRoutine ex={v.ex} />
    case 'picker':
      return <Explore picker={v} />
    case 'plan':
      return <PlanDetails plan={v.plan} shared={v.shared} />
    case 'edit':
      return <EditPlan plan={v.plan} log={v.log} />
    case 'routines':
      return <Routines />
    case 'date':
      return <Schedule date={v.date} plan={v.plan} />
    case 'record':
      return <RecordView initial={v.h} />
    case 'history':
      return <HistoryView />
    case 'success':
      return <Success h={v.h} />
    case 'measures':
      return <Measures overview />
    case 'measure':
      return <Measures initial={v.metric} />
    case 'settings':
      return <Settings />
    case 'backups':
      return <Backups />
    case 'import':
      return <ImportStrong />
    case 'about':
      return <About />
    case 'past':
      return <Past />
    case 'plates':
      return <Plates />
    case 'quick':
      return <QuickLog />
    case 'ai-import':
      return <AIImport options={v.options} />
  }
}
const tabs = [
  { id: 'today', label: 'Today', icon: House },
  { id: 'explore', label: 'Explore', icon: Compass },
  { id: 'coach', label: 'Coach', icon: Sparkles },
  { id: 'progress', label: 'Progress', icon: ChartNoAxesCombined },
] as const
const fromHash = (): Page => tabs.find((t) => t.id === location.hash.slice(1))?.id ?? 'today'
export function Application({ initial }: { initial: Data }) {
  const [d, set] = useState(initial)
  const [persisted, confirmed] = useState(initial)
  const [page, navigate] = useState<Page>(fromHash)
  const [query, filter] = useState<RangeContext['query']>({})
  const [views, stack] = useState<View[]>([])
  const [error, warn] = useState('')
  const [notice, announce] = useState('')
  const [refresh, bump] = useState(0)
  const [today, setToday] = useState(day())
  const offline = useOffline()
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const map = useMemo(() => withCustom(d.custom), [d.custom])
  const db = useMemo(() => [...map.values()], [map])
  const days = useMemo(() => streak(d.history), [d.history, today])
  const show = useCallback((v: View) => stack((x) => [...x, v]), [])
  const close = useCallback(() => stack((x) => x.slice(0, -1)), [])
  const replace = useCallback((v: View) => stack((x) => [...x.slice(0, -1), v]), [])
  const clear = useCallback(() => stack([]), [])
  const go: RangeContext['go'] = useCallback((p, q) => {
    const hash = p === 'today' ? '' : '#' + p
    if (location.hash !== hash) history.pushState(null, '', location.pathname + location.search + hash)
    stack([])
    filter(q ?? {})
    navigate(p)
    bump((n) => n + 1)
    window.scrollTo(0, 0)
  }, [])
  const toast = useCallback((s: string) => {
    clearTimeout(timeout.current)
    announce(s)
    timeout.current = setTimeout(() => announce(''), 2900)
  }, [])
  useEffect(() => {
    function receive() {
      if (d.session) return
      if (location.hash === '#programs' || location.hash === '#gym' || location.hash === '#insights') {
        const kind = location.hash.slice(1) as 'programs' | 'gym' | 'insights'
        history.replaceState(null, '', location.pathname)
        stack([{ kind }])
        return
      }
      if (location.hash === '#account') {
        history.replaceState(null, '', location.pathname)
        stack([{ kind: 'settings' }, { kind: 'account' }])
        return
      }
      if (location.hash.startsWith('#routine=')) {
        const id = location.hash.slice('#routine='.length)
        const plan = [daily, ...starters].find((r) => r.id === id)
        history.replaceState(null, '', location.pathname)
        navigate('today')
        if (plan) stack([{ kind: 'plan', plan }])
        else toast('Routine unavailable. Check for an update or choose another routine.')
        return
      }
      if (location.hash.startsWith('#exercise=')) {
        const ex = location.hash.slice('#exercise='.length)
        history.replaceState(null, '', location.pathname + '#explore')
        navigate('explore')
        if (library.has(ex)) stack([{ kind: 'exercise', ex }])
        else toast('Movement unavailable. Check for an update or search the library.')
        return
      }
      if (!location.hash.startsWith(prefix)) return
      const plan = readRoutineLink(location.hash)
      history.replaceState(null, '', location.pathname)
      if (!plan) {
        toast('That workout link is incomplete or unsupported.')
        return
      }
      stack([{ kind: 'plan', plan, shared: true }])
    }
    receive()
    window.addEventListener('hashchange', receive)
    return () => window.removeEventListener('hashchange', receive)
  }, [d.session?.id, toast])
  useEffect(() => {
    // Safari can move the visual viewport without resizing the page layout
    // when the keyboard opens. Keep sheet actions and focused fields in view.
    const vp = window.visualViewport
    if (!vp) return
    const root = document.documentElement
    function adjust() {
      const keyboard = vp!.scale === 1 && window.innerHeight - vp!.height > 110
      root.toggleAttribute('data-keyboard', keyboard)
      root.style.setProperty('--keyboard-height', vp!.height + 'px')
      root.style.setProperty('--keyboard-top', vp!.offsetTop + 'px')
    }
    adjust()
    vp.addEventListener('resize', adjust)
    vp.addEventListener('scroll', adjust)
    return () => {
      vp.removeEventListener('resize', adjust)
      vp.removeEventListener('scroll', adjust)
      root.removeAttribute('data-keyboard')
    }
  }, [])
  const seen = useRef(initial)
  useEffect(() => {
    if (d === seen.current) return
    seen.current = d
    let live = true
    writeData(d)
      .then(() => {
        if (live) {
          confirmed(d)
          warn('')
        }
      })
      .catch((e) => {
        if (live) {
          announce('')
          warn(
            e instanceof StorageConflict
              ? 'Changes in another window. Export this copy, then reload to see the latest saved data.'
              : 'Storage unavailable. Save a backup now to keep your changes.',
          )
        }
      })
    return () => {
      live = false
    }
  }, [d])
  // Keep the current profile visible if restoring fails. The revision check
  // must succeed before a replacement becomes the active in-memory profile.
  const restoreProfile = async (data: Data) => {
    await writeData(data)
    seen.current = data
    confirmed(data)
    warn('')
    set(data)
  }
  useEffect(() => {
    const checkDay = () => setToday(day())
    const handle = () => {
      clear()
      navigate(fromHash())
      filter({})
      bump((n) => n + 1)
      window.scrollTo(0, 0)
    }
    window.addEventListener('popstate', handle)
    document.addEventListener('visibilitychange', checkDay)
    const id = setInterval(checkDay, 30000)
    return () => {
      clearTimeout(timeout.current)
      clearInterval(id)
      window.removeEventListener('popstate', handle)
      document.removeEventListener('visibilitychange', checkDay)
    }
  }, [clear])
  useEffect(() => {
    if (!d.session || d.session.pausedAt) return
    const a = d.session
    const beat = () => {
      if (!document.hidden)
        try {
          localStorage.setItem('range-clock', a.id + '/' + a.pos + '/' + Date.now())
        } catch {}
    }
    beat()
    const id = setInterval(beat, 2000)
    return () => clearInterval(id)
  }, [d.session?.id, d.session?.pos, d.session?.pausedAt])
  const start = (plan: Routine) => {
    if (d.session) {
      toast('Finish the current workout first')
      return
    }
    const conflicts = safePlan(plan, d.prefs, map)
    if (conflicts.length) {
      if (views.at(-1)?.kind !== 'plan') show({ kind: 'plan', plan })
      toast('Review the highlighted exercises and available equipment')
      return
    }
    const previous = gymHistory(d)
    const items = plan.items.map((x) => startingItem(d, x, map.get(x.ex)!, previous))
    prepareAudio(d.prefs)
    const session = begin({ ...plan, items }, d.prefs, map)
    clear()
    navigate('today')
    filter({})
    history.replaceState(null, '', location.pathname)
    window.scrollTo(0, 0)
    set((s) => ({ ...s, session }))
  }
  const save = (plan: Routine) => {
    const saved = d.saved.some((p) => p.id === plan.id)
    set((s) => ({ ...s, saved: saved ? s.saved.filter((p) => p.id !== plan.id) : [plan, ...s.saved] }))
    toast(saved ? 'Removed from saved routines' : 'Routine saved')
  }
  const favorite = (id: string) => set((s) => ({ ...s, stars: toggle(s.stars, id) }))
  const sync = useSync(
    d,
    persisted === d && !error,
    offline.online,
    views.at(-1)?.kind === 'account',
    set,
  )
  const needsReview =
    !!sync.link && (!!sync.remote || sync.guest || sync.label.startsWith('Different ChatGPT'))
  useEffect(() => {
    if (needsReview && !d.session) toast('Sync paused. Open Settings → Account & sync.')
  }, [needsReview, !!d.session, toast])
  const value: RangeContext = {
    sync,
    d,
    set,
    map,
    db,
    page,
    go,
    show,
    close,
    clear,
    replace,
    start,
    save,
    favorite,
    toast,
    query,
    saving: persisted !== d && !error,
    saveError: error,
    retrySave: () => {
      warn('')
      set((current) => ({ ...current }))
    },
    restoreProfile,
    ...offline,
  }
  return (
    <AppContext.Provider value={value}>
      {error && (
        <button
          className="unsaved"
          onClick={() => {
            if (d.session && !d.session.pausedAt)
              set((s) => (s.session && !s.session.pausedAt ? { ...s, session: pause(s.session) } : s))
            show({ kind: 'backups' })
          }}
        >
          <TriangleAlert size={18} />
          {error}
        </button>
      )}
      {d.session ? (
        <Workout session={d.session} />
      ) : (
        <>
          <header className="top">
            <div className="top-inner">
              <button className="wordmark" aria-label="Range home" onClick={() => go('today')}>
                <Brand />
              </button>
              <nav aria-label="Main">
                {tabs.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => go(t.id)}
                    aria-current={page === t.id ? 'page' : undefined}
                  >
                    <t.icon size={19} />
                    <span>{t.label}</span>
                  </button>
                ))}
              </nav>
              <div className="head-tools">
                {!offline.online && (
                  <Icon icon={WifiOff} label="Offline" onClick={() => show({ kind: 'about' })} />
                )}
                <button
                  className="streak"
                  aria-label={days + ' day streak. See progress'}
                  onClick={() => go('progress')}
                >
                  <Flame size={18} />
                  <b>{days}</b>
                  <span>day{days === 1 ? '' : 's'}</span>
                </button>
                <Icon icon={Cog} label="Settings" onClick={() => show({ kind: 'settings' })} />
              </div>
            </div>
          </header>
          <div key={page + refresh + today}>
            {page === 'today' ? (
              <Today />
            ) : page === 'explore' ? (
              <Explore />
            ) : page === 'coach' ? (
              <Trainer />
            ) : (
              <Progress />
            )}
          </div>
        </>
      )}
      {views.map((v, i) => (
        <Overlay key={i + v.kind} v={v} />
      ))}
      {notice &&
        createPortal(
          <div role="status" className="toast">
            {notice}
          </div>,
          document.body,
        )}
    </AppContext.Provider>
  )
}
export function App() {
  const [initial, load] = useState<Data>()
  const [error, fail] = useState(false)
  const [backup, preview] = useState<Data>()
  const [problem, report] = useState('')
  const [busy, wait] = useState(false)
  useEffect(() => {
    let active = true
    readData()
      .then((d) => {
        if (active) load(d)
      })
      .catch(() => {
        if (active) fail(true)
      })
    return () => {
      active = false
    }
  }, [])
  if (initial) return <Application initial={initial} />
  if (error)
    return (
      <main className="page recovery">
        <Brand />
        <h1>Local data unavailable</h1>
        <p>
          Range couldn’t read your saved profile. Your existing data has been left in place. Reopen this
          app or check device storage.
        </p>
        <button className="primary" onClick={() => location.reload()}>
          Retry
        </button>
        {!!rawSnapshot() && (
          <button
            className="secondary"
            onClick={() =>
              void shareFile(
                new File(
                  [
                    typeof rawSnapshot() === 'string'
                      ? (rawSnapshot() as string)
                      : JSON.stringify(rawSnapshot()),
                  ],
                  'Range-recovery.json',
                  { type: 'application/json' },
                ),
              )
            }
          >
            Export recovery copy
          </button>
        )}
        <p>
          To recover from Files or iCloud Drive, export a copy first. Choosing a backup only previews its
          contents.
        </p>
        <label className="secondary file-pick">
          Choose a backup
          <input
            type="file"
            accept=".json,application/json"
            disabled={busy}
            onChange={async (ev) => {
              preview(undefined)
              report('')
              try {
                const text = await handleText(ev)
                if (text !== undefined) preview(readBackup(text))
              } catch {
                report(
                  'The backup could not be read. Choose an intact Range JSON file. Your data is unchanged.',
                )
              }
            }}
          />
        </label>
        {backup && (
          <div className="setup-card">
            <h2>Replace local data?</h2>
            <p>
              Replace this profile with {backup.history.length} sessions, {backup.saved.length} routines
              and {backup.measures.length} measurements from this backup. The old profile will be
              overwritten.
            </p>
            <div className="row-fields">
              <button className="secondary" disabled={busy} onClick={() => preview(undefined)}>
                Cancel
              </button>
              <button
                className="primary destructive"
                disabled={busy}
                onClick={async () => {
                  wait(true)
                  try {
                    await writeData(backup)
                    load(backup)
                  } catch (e) {
                    report(
                      e instanceof StorageConflict
                        ? 'Another window changed the data. Reload before continuing.'
                        : 'Unable to save. Check device storage and try again.',
                    )
                  } finally {
                    wait(false)
                  }
                }}
              >
                Replace data
              </button>
            </div>
          </div>
        )}
        {problem && <p role="alert">{problem}</p>}
      </main>
    )
  return (
    <main className="loading" aria-label="Loading Range">
      <Brand />
    </main>
  )
}
