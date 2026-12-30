import { openDB } from 'idb'
import { blank, uid, validateData, type Data } from './model'
const dbName = 'range-v1',
  storeName = 'profile',
  key = 'device'
const primaryMarker = dbName + '-primary'
let fallbackSource: string | null = null
function markPrimary() {
  // Only a marker, never a second copy of the user's training history.
  try {
    localStorage.setItem(primaryMarker, '1')
  } catch {}
}
let queue = Promise.resolve()
let fallback = false,
  revision: string | undefined,
  recovery: unknown
export function storageLabel() {
  return fallback ? 'Browser storage' : 'On device'
}
const db = () =>
  openDB(dbName, 1, {
    upgrade(db) {
      db.createObjectStore(storeName)
    },
  })
export class StorageConflict extends Error {}
export function rawSnapshot() {
  return recovery
}
export async function readData(): Promise<Data> {
  let raw
  recovery = undefined
  fallbackSource = null
  try {
    const c = await db()
    try {
      const tx = c.transaction(storeName)
      ;[raw, revision] = await Promise.all([tx.store.get(key), tx.store.get('revision')])
      await tx.done
      fallback = false
      if (raw) markPrimary()
    } finally {
      c.close()
    }
  } catch {
    fallback = true
    // A transient IndexedDB failure must not look like a brand-new account.
    // If we know an existing profile is there, retry or recover it first.
    if (localStorage.getItem(primaryMarker)) throw Error('Saved profile temporarily unavailable')
  }
  if (!raw) {
    try {
      fallbackSource = localStorage.getItem(dbName)
    } catch (error) {
      if (fallback) throw error
    }
    recovery = fallbackSource
    raw = fallbackSource ? JSON.parse(fallbackSource) : null
  }
  recovery = raw
  // If the device lost its local database, never upload an empty profile
  // under the previous sync link. Require a new explicit choice.
  if (!raw) {
    try {
      if (localStorage.getItem(primaryMarker)) localStorage.removeItem('range-cloud-v1')
    } catch {}
  }
  const d = raw ? validateData(raw) : blank()
  // A restored timer always waits for the user. A sudden process kill must
  // never count time away from the screen as completed exercise.
  if (d.session && !d.session.pausedAt) {
    const a = d.session
    let last = a.end - a.stageMs
    try {
      const [id, pos, when] = (localStorage.getItem('range-clock') ?? '').split('/')
      if (id === a.id && +pos === a.pos && +when > last) last = +when
    } catch {}
    a.pausedAt = Math.min(Date.now(), Math.max(a.started, last))
    a.overrun = true
  }
  return d
}
export function writeData(data: Data) {
  // Serialize quick taps and reject a stale writer from another window.
  const next = queue.then(async () => {
    if (fallback) {
      if (localStorage.getItem(primaryMarker)) throw Error('Reopen the saved profile first')
      if (localStorage.getItem(dbName) !== fallbackSource)
        throw new StorageConflict('Another window changed this profile')
      const next = JSON.stringify(data)
      localStorage.setItem(dbName, next)
      fallbackSource = next
      return
    }
    const c = await db()
    try {
      const tx = c.transaction(storeName, 'readwrite')
      const old = await tx.store.get('revision')
      if (revision !== old) {
        await tx.done
        throw new StorageConflict('Another window changed this profile')
      }
      const next = uid()
      await Promise.all([tx.store.put(data, key), tx.store.put(next, 'revision'), tx.done])
      revision = next
      markPrimary()
    } finally {
      c.close()
    }
  })
  queue = next.catch(() => {})
  return next
}
export const pendingWrites = () => queue
// Only write a disposable diagnostic key. A probe cannot claim a profile
// revision or affect another tab's unfinished workout.
export async function testStorage() {
  const id = 'diagnostic-' + uid()
  try {
    if (fallback) {
      try {
        localStorage.setItem(id, id)
        return localStorage.getItem(id) === id
      } finally {
        localStorage.removeItem(id)
      }
    }
    const c = await db()
    try {
      const tx = c.transaction(storeName, 'readwrite')
      const [, value] = await Promise.all([
        tx.store.put(id, id),
        tx.store.get(id),
        tx.store.delete(id),
        tx.done,
      ])
      return value === id
    } finally {
      c.close()
    }
  } catch {
    return false
  }
}
export function readBackup(source: string, now = Date.now()) {
  const data = validateData(JSON.parse(source.replace(/^\uFEFF/, '')))
  const session = data.session
  if (session && !session.pausedAt) {
    // Restoring an active timer after several days must not count that gap.
    const latest = session.end - session.stageMs
    session.pausedAt = Math.min(now, Math.max(session.started, latest, data.lastBackup || latest))
    session.overrun = true
  }
  return data
}
export async function shareFile(file: File) {
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: file.name })
      return true
    } catch (e) {
      if ((e as Error).name === 'AbortError') return false
    }
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(file)
  a.download = file.name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 60000)
  return true
}
export async function copyText(s: string) {
  try {
    await navigator.clipboard.writeText(s)
    return true
  } catch {
    const t = document.createElement('textarea')
    t.style.position = 'fixed'
    t.style.opacity = '0'
    document.body.append(t)
    t.value = s
    t.select()
    try {
      return document.execCommand('copy')
    } catch {
      return false
    } finally {
      t.remove()
    }
  }
}
