import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react'
import { validateData, type Data } from './model'

const key = 'range-cloud-v1'
type Link = { account: string; rev: string; hash: string; when: number }
type Cloud = {
  account: string
  email?: string
  rev: string
  when: number
  profile: Data | null
  unchanged?: boolean
}
type Action = 'push' | 'pull' | 'erase'
function load(): Link | null {
  try {
    const item = JSON.parse(localStorage.getItem(key) || 'null')
    return item?.account && item.rev && item.hash ? item : null
  } catch {
    return null
  }
}
function snapshot(d: Data) {
  return validateData({ ...d, session: null, lastBackup: 0, usage: [] })
}
async function fingerprint(data: Data) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(data)))
  return Array.from(new Uint8Array(digest), (n) => n.toString(16).padStart(2, '0')).join('')
}
export function decide(link: Link | null, hash: string, remote: Cloud, remoteHash?: string) {
  if (link && link.account !== remote.account) return 'different'
  if (remoteHash === hash || (remote.unchanged && link?.hash === hash)) return 'same'
  if (!link || (!remote.unchanged && !remote.profile)) return 'choose'
  if (remote.rev === link.rev) return 'push'
  return link.hash === hash ? 'pull' : 'choose'
}
async function request(payload?: object, version?: string): Promise<Cloud> {
  const res = await fetch('/api/profile', {
    method: payload ? 'PUT' : 'GET',
    credentials: 'same-origin',
    cache: 'no-store',
    headers: payload
      ? { 'Content-Type': 'application/json' }
      : version
        ? { 'X-Range-Version': version }
        : {},
    body: payload ? JSON.stringify(payload) : undefined,
    signal: AbortSignal.timeout(18000),
  })
  if (res.status === 401) throw Error('Sign in with ChatGPT to continue.')
  if (res.status === 409) throw Error('The cloud copy changed. Check again before choosing.')
  if (res.status === 413) throw Error('This profile exceeds 5 MB. Save a Files backup.')
  if (!res.ok) throw Error('Cloud unavailable. Your local copy stays here.')
  const result = await res.json()
  if (!result.account || typeof result.rev !== 'string') throw Error('Unexpected cloud response.')
  if (result.profile) result.profile = snapshot(result.profile)
  return result
}
export function useSync(
  d: Data,
  ready: boolean,
  online: boolean,
  open: boolean,
  set: Dispatch<SetStateAction<Data>>,
) {
  const [link, linkTo] = useState(load)
  const [remote, preview] = useState<Cloud | null>(null)
  const [status, note] = useState('')
  const [busy, working] = useState(false)
  const [guest, signIn] = useState(false)
  const running = useRef(false)
  const pending = useRef<{ next: Data; meta: Link } | null>(null)
  const current = useRef({ d, ready, link })
  current.current = { d, ready, link }
  const [tick, pulse] = useState(0)
  const blocked = !ready || !!d.session
  function remember(next: Link | null) {
    if (next) localStorage.setItem(key, JSON.stringify(next))
    else localStorage.removeItem(key)
    linkTo(next)
  }
  function off() {
    if (running.current) return
    try {
      remember(null)
      preview(null)
      note('Sync is off. This phone keeps its data.')
    } catch {
      note('Unable to change device storage.')
    }
  }
  async function run(choice?: Action) {
    if (running.current || !online || blocked) return
    running.current = true
    working(true)
    note('')
    const check = () => {
      if (current.current.d !== d || !current.current.ready || current.current.link !== link)
        throw Error('Local changes pending. Check again.')
      if (JSON.stringify(load()) !== JSON.stringify(link))
        throw Error('Another window changed sync. Reload this window.')
    }
    try {
      check()
      const local = snapshot(d)
      const hash = await fingerprint(local)
      const cloud = choice
        ? (remote ?? (choice === 'erase' && link ? { ...link, profile: null, unchanged: true } : null))
        : await request(undefined, link?.rev)
      if (!cloud) return
      signIn(false)
      const other = cloud.profile ? await fingerprint(cloud.profile) : undefined
      check()
      const action = choice || decide(link, hash, cloud, other)
      if (link && link.account !== cloud.account) {
        preview(null)
        note('Different ChatGPT account. Sign back in to the linked account.')
        return
      }
      if (action === 'choose' || (!link && !choice)) {
        preview(cloud)
        note(link ? 'Review both copies before continuing.' : 'Choose a copy to enable sync.')
        return
      }
      if (action === 'pull') {
        if (choice) {
          const latest = await request(undefined, cloud.rev)
          check()
          if (latest.account !== cloud.account || !latest.unchanged)
            throw Error('The cloud copy changed. Check again before choosing.')
        }
        if (!cloud.profile || !other) throw Error('Cloud copy missing.')
        // Only apply to the exact profile compared above. A concurrent edit must
        // never be overwritten by a slow download.
        const next = { ...cloud.profile, lastBackup: d.lastBackup, usage: d.usage }
        set((old) => (old === d ? next : old))
        // The next check acknowledges the download only after local persistence.
        pending.current = {
          next,
          meta: { account: cloud.account, rev: cloud.rev, hash: other, when: cloud.when },
        }
      } else if (action === 'push' || action === 'erase') {
        const saved = await request({
          account: cloud.account,
          rev: cloud.rev,
          profile: action === 'erase' ? null : local,
        })
        check()
        remember(
          action === 'erase' ? null : { account: cloud.account, hash, rev: saved.rev, when: saved.when },
        )
      } else if (action === 'same' && cloud.rev !== link?.rev) {
        remember({ account: cloud.account, hash, rev: cloud.rev, when: cloud.when })
      }
      preview(null)
      note(
        action === 'erase'
          ? 'Cloud copy removed. Local data kept.'
          : action === 'pull'
            ? 'Saving on device…'
            : 'Up to date',
      )
    } catch (e) {
      const msg = e instanceof Error ? e.message : ''
      signIn(msg.startsWith('Sign in'))
      preview(null)
      note(
        /^(Sign in|Cloud unavailable|The cloud|Another window|Local changes|This profile)/.test(msg)
          ? msg
          : 'Could not sync. Check your connection and try again.',
      )
    } finally {
      running.current = false
      working(false)
    }
  }
  useEffect(() => {
    if (!link) return
    const wake = () => {
      if (document.visibilityState !== 'hidden') pulse((x) => x + 1)
    }
    const timer = setInterval(wake, 90000)
    window.addEventListener('focus', wake)
    document.addEventListener('visibilitychange', wake)
    return () => {
      clearInterval(timer)
      window.removeEventListener('focus', wake)
      document.removeEventListener('visibilitychange', wake)
    }
  }, [link])
  useEffect(() => {
    if (pending.current && ready) {
      const saved = pending.current
      pending.current = null
      if (saved.next === d) {
        try {
          remember(saved.meta)
          note('Up to date')
        } catch {
          note('Unable to store sync settings.')
        }
        return
      }
    }
    if (!online || blocked || (!link && !open) || (remote && !open)) return
    const timer = setTimeout(() => void run(), open ? 80 : 750)
    return () => clearTimeout(timer)
  }, [link, d, blocked, online, open, tick])
  const label = blocked
    ? 'Waiting for the local save or workout to finish'
    : !online
      ? link
        ? 'Offline · sync resumes when connected'
        : 'Offline · on this device only'
      : busy
        ? 'Checking your account…'
        : status || (link ? 'Sync enabled' : 'On this device only')
  return { label, link, remote, guest, busy, disabled: busy || blocked || !online, run, off }
}
