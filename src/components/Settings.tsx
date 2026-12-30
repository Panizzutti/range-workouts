import {
  CloudDownload,
  Database,
  Dumbbell,
  FileDown,
  FileInput,
  FolderOpen,
  HardDrive,
  Headphones,
  HeartPulse,
  RefreshCcw,
  Share,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Undo2,
  Weight,
} from 'lucide-react'
import { useMemo, useState, type ChangeEvent } from 'react'
import { ping, prepareAudio, say } from '../audio'
import { strongCSV, toCSV } from '../history'
import {
  currentGym,
  day,
  formatDay,
  validateData,
  weightUnits,
  type Data,
  type Prefs,
  type Unit,
} from '../model'
import { copyText, readBackup, shareFile, storageLabel, StorageConflict } from '../persistence'
import { useRange } from '../store'
import {
  Confirm,
  Counter,
  ExerciseRow,
  Icon,
  MenuRow,
  Message,
  Section,
  Segment,
  Sheet,
  Toggle,
} from './Common'
import { Contacts } from './Filters'
import { DeviceCheck } from './DeviceCheck'

export function Settings() {
  const { sync, d, show, set, map, offlineReady, offlineDetail, go, toast } = useRange()
  const p = d.prefs
  const patch = (patch: Partial<Prefs>) => set((v) => ({ ...v, prefs: { ...v.prefs, ...patch } }))
  function testAudio() {
    prepareAudio(p)
    if (p.sounds) ping()
    if (p.speech && !say('Get ready. Left side.')) toast('Speech is unavailable on this device')
  }
  return (
    <Sheet title="Settings">
      <div className="list">
        <MenuRow
          title="Account & sync"
          icon={CloudDownload}
          copy={sync.label}
          onClick={() => show({ kind: 'account' })}
        />
        <MenuRow
          title={offlineReady ? 'Ready offline' : 'Offline & iPhone setup'}
          icon={offlineReady ? ShieldCheck : Smartphone}
          copy={offlineDetail}
          onClick={() => show({ kind: 'about' })}
        />
        <MenuRow
          title="Backup & restore"
          icon={HardDrive}
          copy={
            d.lastBackup
              ? 'Last export · ' + formatDay(d.lastBackup, true)
              : 'Keep a copy in Files or iCloud Drive'
          }
          onClick={() => show({ kind: 'backups' })}
        />
        <MenuRow
          title="Import from Strong"
          icon={FileInput}
          copy="Review your CSV before adding sessions"
          onClick={() => show({ kind: 'import' })}
        />
      </div>
      <Section name="Training" />
      <MenuRow
        title="Gym & weights"
        icon={Dumbbell}
        copy={currentGym(p)?.name ?? 'Equipment, progression & set tips'}
        onClick={() => show({ kind: 'gym' })}
      />
      <div className="preference">
        <b>Weight unit</b>
        <Segment
          label="Weight unit"
          items={weightUnits}
          selected={p.unit}
          onPick={(unit) => patch({ unit })}
        />
      </div>
      <Counter
        label="Weekly goal"
        unit="days"
        value={p.goal}
        min={1}
        max={7}
        change={(goal) => patch({ goal })}
      />
      <Counter
        label="Preparation"
        unit="s"
        value={p.prepare}
        min={3}
        max={30}
        change={(prepare) => patch({ prepare })}
      />
      <Counter
        label="Switch sides"
        unit="s"
        value={p.switchTime}
        min={3}
        max={30}
        change={(switchTime) => patch({ switchTime })}
      />
      <Counter
        label="Rest between sets"
        unit="s"
        value={p.rest}
        step={15}
        max={600}
        change={(rest) => patch({ rest })}
      />
      <Toggle
        title="Spoken cues"
        copy="Announce movements, breathing and side changes."
        value={p.speech}
        change={(speech) => patch({ speech })}
      />
      <Toggle title="Countdown sounds" value={p.sounds} change={(sounds) => patch({ sounds })} />
      {(p.speech || p.sounds) && (
        <button className="text-button" onClick={testAudio}>
          <Headphones size={17} />
          Test sound
        </button>
      )}
      <Toggle
        title="Keep screen awake"
        value={p.wake}
        copy="During workouts, where supported. Range pauses holds if you leave the app."
        change={(wake) => patch({ wake })}
      />
      <Section name="Always avoid" />
      <p className="caption">
        Applies to suggestions, searches and starting a routine. Saved workouts and history are kept.
      </p>
      <Contacts value={p.avoid} change={(avoid) => patch({ avoid })} />
      {p.hidden.length > 0 && (
        <>
          <details className="all-muscles">
            <summary>Excluded exercises ({p.hidden.length})</summary>
            {p.hidden.length > 1 && (
              <button
                className="text-button"
                onClick={() => {
                  if (
                    window.confirm(
                      'Include all excluded exercises again? Your floor exclusions stay active.',
                    )
                  )
                    patch({ hidden: [] })
                }}
              >
                Include all again
              </button>
            )}
            {p.hidden.map((id) => {
              const e = map.get(id)
              return e ? (
                <ExerciseRow
                  e={e}
                  key={id}
                  compact
                  action={
                    <Icon
                      icon={Undo2}
                      label={'Include ' + e.name}
                      onClick={() => patch({ hidden: p.hidden.filter((x) => x !== id) })}
                    />
                  }
                />
              ) : null
            })}
          </details>
        </>
      )}
      <Section name="More" />
      <div className="list">
        <MenuRow
          icon={Weight}
          title="Plate & warm-up calculator"
          onClick={() => show({ kind: 'plates' })}
        />
        <MenuRow
          icon={Sparkles}
          title="Workout builder"
          copy="Offline, ChatGPT and OpenAI"
          onClick={() => go('coach')}
        />
        <MenuRow
          icon={HeartPulse}
          title="Training tips & privacy"
          copy={storageLabel() + ' · Range 1.2.2'}
          onClick={() => show({ kind: 'about' })}
        />
        <MenuRow
          title="Share Range"
          icon={Share}
          copy="Send the app link without your workouts or profile"
          onClick={async () => {
            const url = location.origin + '/'
            if (navigator.share) {
              try {
                await navigator.share({ title: 'Range · Stretch & Strength', url })
                return
              } catch (error) {
                if ((error as Error).name === 'AbortError') return
              }
            }
            toast((await copyText(url)) ? 'App link copied' : 'Could not copy the app link')
          }}
        />
      </div>
    </Sheet>
  )
}
export function About() {
  const { offlineReady, offlineDetail, online, retryCache, db, show } = useRange()
  const home =
    matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone
  return (
    <Sheet title="Range on iPhone" back>
      <div className="setup-card">
        <div className="inline">
          {offlineReady ? <ShieldCheck /> : <CloudDownload />}
          <h3>{offlineReady ? 'Ready offline' : 'Offline download'}</h3>
        </div>
        <p>{offlineDetail}</p>
        <button className="secondary more" disabled={!online} onClick={retryCache}>
          <RefreshCcw size={17} />
          {offlineReady ? 'Check for updates' : 'Retry download'}
        </button>
      </div>
      <DeviceCheck home={!!home} />
      {!home && (
        <>
          <Section name="Add to your Home Screen" />
          <ol className="tips-list">
            <li>
              Open this page in Safari. Tap <Share size={15} /> Share, then Add to Home Screen. Scroll
              down or use Edit Actions if needed.
            </li>
            <li>Turn on Open as Web App if offered, then tap Add.</li>
            <li>
              Open Range from the new icon while online. Wait for “Ready offline” in Settings before
              disconnecting.
            </li>
          </ol>
          <Message>
            Safari and the Home Screen app can have separate storage. Export a backup from the one you
            use before switching.
          </Message>
        </>
      )}
      <Section name="Train comfortably" />
      <ul className="tips-list">
        <li>
          Warm up with a few minutes of easy movement. Choose a stable surface and check that supports,
          cables and weights are secure.
        </li>
        <li>
          Move slowly, breathe freely and stop at gentle tension. Avoid bouncing, forcing your range or
          trying to match the model exactly.
        </li>
        <li>
          For strength work, start light. Leave a few reps in reserve. Use safety stops or a spotter as
          appropriate.
        </li>
        <li>
          Stop for pain, dizziness, numbness, tingling or loss of control. If you have an injury, medical
          condition or uncertainty about a movement, get individual guidance from a qualified
          professional.
        </li>
      </ul>
      <p>
        The demos show approximate positions. Read the setup and form notes first, particularly with
        equipment. Rarity and difficulty have separate ratings.
      </p>
      <Section name="Your privacy" />
      <p>
        Range saves locally. Optional account sync also stores a copy on ChatGPT Sites. Removing the app,
        clearing site data or running low on storage can erase them.
      </p>
      <MenuRow icon={Database} title="Keep a backup" onClick={() => show({ kind: 'backups' })} />
      <p>
        The offline builder runs on your device. The ChatGPT option copies a prompt for you to share.
        When you request an online plan, Range sends your request and eligible exercises to OpenAI.
        Sharing the weekly summary is optional each time. Avoid including private health information.
      </p>
      <Section name="Exercise library" />
      <p>
        {db.length} exercises on this device. Open Pose Lab to inspect, rotate or refine a demonstration
        with its coaching notes.
      </p>
      <div className="resource-links">
        <a href="/lab.html" target="_blank" rel="noopener">
          Pose Lab
        </a>
        <a href="https://github.com/Panizzutti/range-workouts" target="_blank" rel="noopener noreferrer">
          Source on GitHub
        </a>
        <a href="/credits.html" target="_blank" rel="noopener">
          Credits
        </a>
      </div>
    </Sheet>
  )
}
export const handleText = async (ev: ChangeEvent<HTMLInputElement>) => {
  const file = ev.currentTarget.files?.[0]
  ev.currentTarget.value = ''
  if (!file) return
  if (file.size > 35 * 1024 * 1024) throw Error('Choose a file smaller than 35 MB.')
  return file.text()
}
export function Backups() {
  const { d, map, show, set, toast, go, saveError, retrySave, restoreProfile } = useRange()
  const [restoring, lock] = useState(false)
  const [review, load] = useState<Data | null>(null),
    [error, fail] = useState('')
  const [confirm, ask] = useState(false)
  const count = (n: number, label: string) => n + ' ' + label + (n === 1 ? '' : 's')
  async function save(json: boolean) {
    fail('')
    const when = Date.now()
    try {
      const content = json
        ? JSON.stringify({ ...d, lastBackup: when })
        : '\uFEFF' + toCSV(d.history, d.prefs.unit, map)
      const file = new File(
        [content],
        'Range-' + (json ? 'backup-' : 'history-') + day() + (json ? '.json' : '.csv'),
        { type: json ? 'application/json' : 'text/csv' },
      )
      if (await shareFile(file)) {
        if (json) set((v) => ({ ...v, lastBackup: when }))
        toast('Export prepared. Keep your file in a safe place.')
      }
    } catch {
      fail('Could not export. Check device storage and try again.')
    }
  }
  async function pick(ev: ChangeEvent<HTMLInputElement>) {
    fail('')
    load(null)
    try {
      const source = await handleText(ev)
      if (source === undefined) return
      const data = readBackup(source)
      load(data)
    } catch {
      fail(
        'This file cannot be restored. Choose an intact Range JSON backup created by a compatible version. Your data is unchanged.',
      )
    }
  }
  return (
    <Sheet title="Backup & restore" back>
      {saveError && (
        <>
          <Message warn>{saveError}</Message>
          <button className="secondary more" onClick={retrySave}>
            Retry local save
          </button>
        </>
      )}
      <Message>
        Your data lives on this device. Save a copy to Files or iCloud Drive, especially before clearing
        the app or changing phones.
      </Message>
      <Section name="Export" />
      <div className="list">
        <MenuRow
          icon={FileDown}
          title="Save full backup"
          copy={[
            count(d.history.length, 'session'),
            count(d.saved.length, 'routine'),
            count(d.measures.length, 'measurement'),
          ].join(' · ')}
          onClick={() => void save(true)}
        />
        {d.history.length > 0 && (
          <MenuRow
            icon={Database}
            title="Export workout CSV"
            copy="For spreadsheets and other trackers"
            onClick={() => void save(false)}
          />
        )}
      </div>
      <p className="caption">
        The JSON backup includes preferences, notes and measurements. It is unencrypted and contains no
        API keys. Only share it with people you trust.
      </p>
      <Section name="Restore from Files" />
      <label className="secondary file-pick">
        <FolderOpen size={18} />
        Choose Range backup
        <input type="file" accept=".json,application/json" onChange={pick} />
      </label>
      {error && <Message warn>{error}</Message>}
      {review && (
        <div className="setup-card">
          <h3>
            {review.lastBackup ? 'Backup from ' + formatDay(review.lastBackup, true) : 'Range backup'}
          </h3>
          <p>
            {count(review.history.length, 'session')}, {count(review.saved.length, 'routine')},{' '}
            {count(review.custom.length, 'custom exercise')} and{' '}
            {count(review.measures.length, 'measurement')}.
          </p>
          <button className="primary more" onClick={() => ask(true)}>
            Restore backup
          </button>
        </div>
      )}
      <MenuRow
        title="Import from Strong"
        icon={FileInput}
        copy="Adds workouts without replacing your history"
        onClick={() => show({ kind: 'import' })}
      />
      {review && confirm && (
        <Confirm
          title="Replace local data?"
          description="This replaces your workouts, routines, measurements and settings on this device. If sync is on, this also updates the cloud profile. Save a backup first."
          action={restoring ? 'Restoring…' : 'Replace data'}
          busy={restoring}
          onCancel={() => {
            if (!restoring) ask(false)
          }}
          onConfirm={async () => {
            if (restoring) return
            lock(true)
            try {
              await restoreProfile(review)
              go('today')
              toast('Backup restored')
            } catch (err) {
              fail(
                err instanceof StorageConflict
                  ? 'A different window changed this profile. Your backup was not applied. Export any unsaved changes and reload before restoring.'
                  : 'Could not save this backup. Your profile is unchanged. Check available storage and try again.',
              )
            } finally {
              lock(false)
              ask(false)
            }
          }}
        />
      )}
    </Sheet>
  )
}
export function ImportStrong() {
  const { d, map, set, show, toast, go } = useRange()
  const [raw, read] = useState(''),
    [name, label] = useState(''),
    [error, fail] = useState('')
  const [unit, change] = useState<Unit>(d.prefs.unit),
    [remap, link] = useState<Record<string, string>>({})
  async function pick(ev: ChangeEvent<HTMLInputElement>) {
    const filename = ev.target.files?.[0]?.name
    fail('')
    read('')
    link({})
    try {
      const source = await handleText(ev)
      if (source === undefined) return
      if (!source.trim()) throw Error('That CSV is empty.')
      read(source)
      label(filename || 'Strong CSV')
    } catch (e) {
      fail((e as Error).message)
    }
  }
  const parsed = useMemo(() => {
    if (!raw) return {}
    try {
      return { data: strongCSV(raw, unit, d.history, map, remap) }
    } catch (e) {
      return { error: (e as Error).message }
    }
  }, [raw, unit, map, d.history, remap])
  const r = parsed.data
  const commit = () => {
    if (!r?.sessions.length) return
    try {
      const next = validateData({
        ...d,
        history: [...d.history, ...r.sessions].sort((a, b) => b.start - a.start),
      })
      set(next)
      go('progress')
      toast('Imported ' + r.sessions.length + ' workouts')
    } catch {
      fail('Some records are outside the allowed range. Check the original file and try again.')
    }
  }
  return (
    <Sheet
      title="Import from Strong"
      back
      foot={
        r ? (
          <button className="primary" disabled={!r.sessions.length} onClick={commit}>
            Import {r.sessions.length} {r.sessions.length === 1 ? 'workout' : 'workouts'}
          </button>
        ) : undefined
      }
    >
      <p>
        In Strong, open Settings and export your data as a CSV. Save the file to Files, then select it
        here. The file is processed on this device.
      </p>
      <label className="secondary file-pick">
        <FolderOpen size={17} />
        {name || 'Choose Strong CSV'}
        <input type="file" accept=".csv,text/csv,text/plain" onChange={pick} />
      </label>
      <div className="preference">
        <b>Unit if unspecified</b>
        <Segment label="Imported weight unit" items={weightUnits} selected={unit} onPick={change} />
      </div>
      {(error || parsed.error) && <Message warn>{error || parsed.error}</Message>}
      {r && (
        <>
          <div className="stats-strip">
            <div>
              <b>{r.sessions.length}</b>
              <small>Workouts</small>
            </div>
            <div>
              <b>{r.sessions.reduce((n, h) => n + h.logs.length, 0)}</b>
              <small>Sets</small>
            </div>
            <div>
              <b>{r.duplicates}</b>
              <small>Duplicates</small>
            </div>
          </div>
          <p className="caption">
            Using {r.sourceUnit} for weights. {r.skipped} empty or invalid rows skipped. Existing
            workouts with the same date, time and title are kept.
          </p>
          {!!r.malformed && (
            <Message warn>
              Found {r.malformed} CSV formatting issues. Review the sessions below or repair the file
              first.
            </Message>
          )}
          {r.unknown.length > 0 && (
            <>
              <Section name="Match exercises" />
              <Message warn>
                Unmatched rows will be skipped. Choose a movement for each name to keep those sets.
              </Message>
              <div className="list">
                {r.unknown.map(([ex, n]) => (
                  <MenuRow
                    key={ex}
                    title={ex || 'Unnamed exercise'}
                    copy={n + ' rows'}
                    onClick={() =>
                      show({ kind: 'picker', onPick: (e) => link((v) => ({ ...v, [ex]: e.id })) })
                    }
                  />
                ))}
              </div>
            </>
          )}
          {Object.entries(remap).map(([k, v]) => (
            <MenuRow
              key={k}
              icon={Undo2}
              title={k + ' · ' + map.get(v)?.name}
              copy="Remove match"
              onClick={() =>
                link((cur) => Object.fromEntries(Object.entries(cur).filter(([x]) => x !== k)))
              }
            />
          ))}
          {r.sessions.length > 0 && (
            <>
              <Section name="Preview" />
              <div className="list">
                {r.sessions.slice(0, 20).map((h) => (
                  <details className="all-muscles" key={h.id}>
                    <summary>
                      {h.name} · {formatDay(h.start, true)}
                    </summary>
                    {h.plan.items.map((i) => (
                      <p key={i.ex}>
                        {map.get(i.ex)?.name} · {i.sets} {i.sets === 1 ? 'set' : 'sets'}
                      </p>
                    ))}
                  </details>
                ))}
              </div>
              {r.sessions.length > 20 && <p className="caption">Showing your latest 20 workouts.</p>}
            </>
          )}
        </>
      )}
    </Sheet>
  )
}
