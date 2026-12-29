import { useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { audit } from './coach/audit'
import { describeProblems, poseSchema, readPack } from './coach/authoring'
import { Coach } from './coach/Coach'
import './coach/coach.css'
import { Figure } from './coach/Figure'
import { Metadata } from './coach/Metadata'
import { mirrored, resolve, sample } from './coach/pose'
import { exercises } from './data/catalog'
import { demo } from './data/demo'
import type { Exercise, Pair, Pose, V } from './data/types'
import './lab.css'
import { copyText, shareFile } from './persistence'
const builtin = [...demo, ...exercises]
const fields = [
  'spine',
  'pelvis',
  'shoulders',
  'neck',
  'gaze',
  'thigh',
  'shin',
  'foot',
  'arm',
  'elbow',
  'hand',
  'offset',
  'scapula',
] as const
const labels = [
  'Spine',
  'Pelvis',
  'Shoulder line',
  'Neck',
  'Gaze',
  'Thigh',
  'Shin',
  'Foot',
  'Upper arm',
  'Forearm',
  'Hand',
  'Translation',
  'Shoulder glide',
]
function Lab() {
  const [imports, load] = useState<Exercise[]>([])
  const all = useMemo(
    () => [...imports, ...builtin.filter((x) => !imports.some((e) => e.id === x.id))],
    [imports],
  )
  const [orig, pick] = useState(() => all.find((e) => e.id === location.hash.substring(1)) ?? demo[0])
  const [e, setE] = useState(orig)
  const [filter, setFilter] = useState('')
  const [playing, setPlaying] = useState(true)
  const [frame, setFrame] = useState(0)
  const [side, setSide] = useState(0)
  const [part, setPart] = useState<(typeof fields)[number]>('arm')
  const [message, setMessage] = useState('')
  const [raw, setRaw] = useState('')
  const report = useMemo(() => audit(e), [e])
  const issues = useMemo(() => describeProblems(e), [e])
  const [version, revise] = useState(0)
  const options = useMemo(
    () =>
      all.filter(
        (x) =>
          x === orig ||
          (x.name + ' ' + x.id + ' ' + x.primary.join(' ')).toLowerCase().includes(filter.toLowerCase()),
      ),
    [orig, filter],
  )
  const dose = (i: number) => {
    setFrame(i)
    setPlaying(false)
  }
  const selected = resolve(e.poses[frame] ?? e.poses[0])
  const paired = Array.isArray(selected[part][0])
  const vector = (paired ? selected[part][side] : selected[part]) as V
  const update = (p: Pose) => setE({ ...e, poses: e.poses.map((q, i) => (frame === i ? p : q)) })
  function change(i: number, n: number) {
    const val = vector.slice() as V
    val[i] = n
    const copy = structuredClone(selected)
    if (paired) (copy[part] as Pair)[side] = val
    else (copy[part] as V) = val
    update(copy)
    setPlaying(false)
  }
  function select(x: Exercise) {
    pick(x)
    setE(x)
    setFrame(0)
    setPlaying(true)
    setRaw('')
    setMessage('')
    revise((v) => v + 1)
    history.replaceState(null, '', '#' + x.id)
  }
  async function openFile(input: HTMLInputElement) {
    const file = input.files?.[0]
    input.value = ''
    if (!file) return
    try {
      if (file.size > 5 * 1024 * 1024) throw Error('Use an exercise file under 5 MB.')
      const pack = readPack(JSON.parse((await file.text()).replace(/^\uFEFF/, '')))
      if (new Set(pack.map((x) => x.id)).size !== pack.length) throw Error('Duplicate movement ID')
      load(pack)
      select(pack[0])
      setFilter('')
      setMessage('Loaded ' + pack.length + ' movements in this tab. The main library is unchanged.')
    } catch (error) {
      setMessage('Check the exercise file. ' + (error as Error).message.slice(0, 240))
    }
  }
  const numeric = JSON.stringify(
    e.poses,
    (_, x) => (typeof x === 'number' ? Math.round(x * 1e4) / 1e4 : x),
    2,
  )
  const next = (i: number) =>
    select(options[(options.indexOf(orig) + i + options.length) % options.length])
  return (
    <main className="lab">
      <header>
        <a href="/">Range</a>
        <h1>Pose Lab</h1>
        <label className="open-pack">
          Load JSON
          <input
            type="file"
            accept=".json,application/json"
            onChange={(ev) => openFile(ev.currentTarget)}
          />
        </label>
        <span>{all.length} clips</span>
      </header>
      <p>
        Start from a library movement or load a draft. Apply details and export your changes before
        switching clips.
      </p>
      <p role="status">{message}</p>
      <section className="finder">
        <input
          placeholder="Filter by name, ID, muscle"
          value={filter}
          onChange={(ev) => setFilter(ev.target.value)}
        />
        <button onClick={() => next(-1)}>Previous</button>
        <select
          aria-label="Exercise"
          value={orig.id}
          onChange={(ev) => select(all.find((x) => x.id === ev.target.value)!)}
        >
          {options.map((x) => (
            <option key={x.id} value={x.id}>
              {x.name}
            </option>
          ))}
        </select>
        <button onClick={() => next(1)}>Next</button>
      </section>
      <div className="labgrid">
        <section>
          <Coach
            e={e}
            frame={playing ? undefined : frame / (e.poses.length - 1)}
            interactive={playing}
            key={orig.id + Number(playing)}
          />
          <div className="keyframes">
            {e.poses.map((p, i) => (
              <button
                key={i}
                className={!playing && i === frame ? 'chosen' : ''}
                onClick={() => dose(i)}
              >
                <Figure e={e} t={i / (e.poses.length - 1)} />
                <small>{i + 1}</small>
              </button>
            ))}
          </div>
          <div className="row">
            <button className="fill" onClick={() => setPlaying(!playing)}>
              {playing ? 'Edit pose' : 'Preview clip'}
            </button>
            <button
              disabled={e.poses.length >= 64}
              onClick={() => {
                const poses = [...e.poses]
                poses.splice(
                  frame + 1,
                  0,
                  sample(poses, Math.min(1, (frame + 0.5) / (poses.length - 1))),
                )
                setE({ ...e, poses })
                dose(frame + 1)
              }}
            >
              Insert pose
            </button>
            <button
              onClick={() => {
                update(mirrored(selected))
                setPlaying(false)
              }}
            >
              Mirror
            </button>
            <button
              disabled={e.poses.length < 3}
              onClick={() => {
                setE({ ...e, poses: e.poses.filter((_, i) => frame !== i) })
                dose(Math.max(0, frame - 1))
              }}
            >
              Remove
            </button>
          </div>
        </section>
        <section className="labform">
          <div className="row">
            <h2>{e.name}</h2>
            <button onClick={() => select(orig)}>Reset</button>
          </div>
          <p>
            {e.setup} {e.move}
          </p>
          <p className="note">{e.avoid}</p>
          <Metadata
            key={version}
            e={e}
            apply={(next) => {
              setE(next)
              setMessage('Details applied to this preview. Export to keep changes.')
            }}
          />
          <div className="row">
            <strong>Pose {frame + 1}</strong>
            <select value={part} onChange={(ev) => setPart(ev.target.value as typeof part)}>
              {fields.map((f, i) => (
                <option key={f} value={f}>
                  {labels[i]}
                </option>
              ))}
            </select>
            {paired && (
              <>
                <button aria-pressed={side === 0} onClick={() => setSide(0)}>
                  L
                </button>
                <button aria-pressed={side === 1} onClick={() => setSide(1)}>
                  R
                </button>
              </>
            )}
          </div>
          {vector.map((n, i) => (
            <label key={i}>
              {['X', 'Y', 'Z'][i]}
              <input
                type="range"
                min={-1}
                max={1}
                step=".01"
                value={n}
                onChange={(ev) => change(i, +ev.target.value)}
              />
              <output>{n.toFixed(2)}</output>
            </label>
          ))}
          <label>
            Lift
            <input
              type="range"
              min={0}
              max={1}
              step=".01"
              value={selected.lift}
              onChange={(ev) => {
                setPlaying(false)
                update({ ...selected, lift: +ev.target.value })
              }}
            />
            <output>{selected.lift.toFixed(2)}</output>
          </label>
          <div className="report">
            <b>
              {report.errors.length + report.warnings.length + issues.length
                ? 'Review movement'
                : 'Checks passed'}
            </b>
            <p>
              Tagged contact · {e.contacts.join(', ') || 'None'}
              <br />
              Near floor in preview · {report.touches.join(', ') || 'None'}
            </p>
            {[...report.warnings, ...report.errors, ...issues].map((x, i) => (
              <p key={i}>{x}</p>
            ))}
            <small>Heuristic checks. Review the full setup and exit by hand.</small>
          </div>
          <div className="row">
            <button
              onClick={async () =>
                setMessage((await copyText(numeric)) ? 'Copied' : 'Copy the text below')
              }
            >
              Copy poses
            </button>
            <button
              className="fill"
              disabled={!!(issues.length || report.errors.length)}
              onClick={async () => {
                try {
                  const saved = await shareFile(
                    new File([JSON.stringify(e, null, 2)], e.id + '.json', { type: 'application/json' }),
                  )
                  if (saved) setMessage('Exercise JSON prepared.')
                } catch {
                  setMessage('Could not export. Check storage and try again.')
                }
              }}
            >
              Export exercise
            </button>
          </div>
          <details>
            <summary>Edit pose JSON</summary>
            <textarea
              aria-label="Pose data"
              value={raw || numeric}
              onChange={(ev) => setRaw(ev.target.value)}
            />
            <button
              onClick={() => {
                try {
                  const poses = poseSchema
                    .array()
                    .min(2)
                    .max(64)
                    .parse(JSON.parse(raw || numeric))
                  if (audit({ ...e, poses }).errors.length) throw Error()
                  setE({ ...e, poses })
                  dose(0)
                  setRaw('')
                  setMessage('Poses applied')
                } catch {
                  setMessage('Check the pose data')
                }
              }}
            >
              Apply
            </button>
          </details>
          <p>{message}</p>
        </section>
      </div>
    </main>
  )
}
createRoot(document.getElementById('root')!).render(<Lab />)
