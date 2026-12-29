import { CheckCircle2, CircleHelp, Smartphone } from 'lucide-react'
import { useState } from 'react'
import { storageLabel, testStorage } from '../persistence'
import { useRange } from '../store'

type Audit = { valid: number; total: number; ready: boolean }
async function checkLibrary(): Promise<Audit | null> {
  try {
    if (!navigator.serviceWorker || !window.isSecureContext) return null
    const worker =
      navigator.serviceWorker.controller ?? (await navigator.serviceWorker.getRegistration('/'))?.active
    if (!worker || worker.scriptURL !== location.origin + '/sw.js') return null
    return await new Promise<Audit | null>((resolve) => {
      const { port1, port2 } = new MessageChannel()
      const timer = setTimeout(() => finish(null), 12000)
      function finish(result: Audit | null) {
        clearTimeout(timer)
        port1.close()
        resolve(result)
      }
      port1.onmessage = ({ data }) =>
        finish(data?.type === 'RANGE_CACHE' && data.total > 0 ? data : null)
      port1.onmessageerror = () => finish(null)
      try {
        worker.postMessage({ type: 'AUDIT' }, [port2])
      } catch {
        finish(null)
      }
    })
  } catch {
    return null
  }
}
function graphicSupport() {
  try {
    if (!('WebGL2RenderingContext' in window)) return false
    const surface = document.createElement('canvas')
    surface.width = surface.height = 2
    const ctx = surface.getContext('webgl2', { powerPreference: 'low-power' })
    if (!ctx) return false
    const ok = !ctx.isContextLost()
    ctx.getExtension('WEBGL_lose_context')?.loseContext()
    return ok
  } catch {
    return false
  }
}
function voiceSupport() {
  try {
    return (
      'speechSynthesis' in window &&
      speechSynthesis.getVoices().some((v) => v.localService && /^en(?:[-_]|$)/i.test(v.lang))
    )
  } catch {
    return false
  }
}
async function inspectDevice() {
  const graphics = graphicSupport()
  const voice = voiceSupport()
  const [files, storage] = await Promise.all([checkLibrary(), testStorage()])
  let persistent: boolean | undefined
  try {
    persistent = await navigator.storage?.persisted?.()
  } catch {}
  return { files, storage, persistent, graphics, voice }
}

type Result = Awaited<ReturnType<typeof inspectDevice>>
function ResultRow({ ok, label, description }: { ok: boolean; label: string; description: string }) {
  const Status = ok ? CheckCircle2 : CircleHelp
  return (
    <li>
      <Status className={ok ? 'ok' : ''} aria-label={ok ? 'Available' : 'Check this'} size={18} />
      <div>
        <strong>{label}</strong>
        <span>{description}</span>
      </div>
    </li>
  )
}

export function DeviceCheck({ home }: { home: boolean }) {
  const { toast } = useRange()
  const wake = typeof navigator.wakeLock?.request === 'function'
  const [result, report] = useState<Result>()
  const [busy, checking] = useState(false)
  const [requested, mark] = useState(false)
  async function check() {
    checking(true)
    try {
      report(await inspectDevice())
    } catch {
      toast('Could not finish the check. Close other windows and try again.')
    } finally {
      checking(false)
    }
  }
  async function protect() {
    mark(true)
    try {
      if (await navigator.storage.persist()) {
        report((x) => (x ? { ...x, persistent: true } : x))
        return
      }
    } catch {}
    toast('Storage protection depends on your browser. Keep a backup in Files.')
  }
  return (
    <section className="device-check">
      <button className="secondary more" disabled={busy} onClick={check}>
        <Smartphone size={17} />
        {busy ? 'Checking this device…' : result ? 'Check again' : 'Check this device'}
      </button>
      <p className="caption">
        Checks saved files, storage and device features locally. Works in Airplane Mode.
      </p>
      <div aria-live="polite">
        {result && !busy && (
          <>
            <ul className="device-check-list">
              <ResultRow
                ok={home}
                label="Home Screen"
                description={
                  home
                    ? 'Running as a web app.'
                    : 'To check the installed app, reopen from its Home Screen icon.'
                }
              />
              <ResultRow
                ok={!!result.files?.ready}
                label="Offline library"
                description={
                  !result.files
                    ? 'Finish the download in the installed app, then check again.'
                    : result.files.ready
                      ? result.files.valid + ' of ' + result.files.total + ' saved files verified.'
                      : result.files.valid +
                        ' of ' +
                        result.files.total +
                        ' files verified. Retry the download while online.'
                }
              />
              <ResultRow
                ok={result.storage}
                label="Local saves"
                description={
                  result.storage
                    ? storageLabel() +
                      ' · A test write and read succeeded.' +
                      (result.persistent ? ' Persistent storage granted.' : '')
                    : 'Could not save. Export a backup and check available space.'
                }
              />
              <ResultRow
                ok={result.graphics}
                label="3D demonstrations"
                description={
                  result.graphics
                    ? 'WebGL 2 is available. Open a guide to try the controls.'
                    : 'The joint animation can still play in pose view.'
                }
              />
              <ResultRow
                ok={result.voice}
                label="Spoken cues"
                description={
                  result.voice
                    ? 'A local English voice is available. Use Test sound in Settings to listen.'
                    : 'No local English voice was detected. Try Test sound offline. Download a voice in iPhone settings if needed.'
                }
              />
              <ResultRow
                ok={wake}
                label="Keep screen awake"
                description={
                  wake
                    ? 'Supported. Low Power Mode can still lock the screen.'
                    : 'Keep an eye on Auto-Lock. Your session pauses if you leave the app.'
                }
              />
            </ul>
            {result.storage &&
              result.persistent === false &&
              typeof navigator.storage?.persist === 'function' && (
                <>
                  <button className="secondary more" onClick={protect} disabled={requested}>
                    {requested ? 'Storage protection requested' : 'Request persistent storage'}
                  </button>
                  <p className="caption">
                    Your browser decides whether to protect saved data when space runs low. Keep a backup
                    in Files either way.
                  </p>
                </>
              )}
          </>
        )}
      </div>
    </section>
  )
}
