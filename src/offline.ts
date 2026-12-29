import { useCallback, useEffect, useRef, useState } from 'react'
const supported = () =>
  typeof navigator !== 'undefined' && 'serviceWorker' in navigator && window.isSecureContext
export function useOffline() {
  const [online, setOnline] = useState(navigator.onLine)
  const [offlineReady, mark] = useState(false)
  const [offlineDetail, note] = useState('Preparing your offline library…')
  const [updateReady, pending] = useState(false)
  const reg = useRef<ServiceWorkerRegistration | undefined>(undefined)
  const check = useCallback(async (force = false) => {
    if (!supported()) {
      note('Offline installation requires a secure browser connection.')
      return
    }
    if (!import.meta.env.PROD) {
      note('Offline installation is available in production builds.')
      return
    }
    if (force) note('Checking for updates…')
    try {
      if (!reg.current) {
        const existing = await navigator.serviceWorker.getRegistration('/')
        if (existing?.active?.scriptURL === location.origin + '/sw.js') reg.current = existing
      }
      if (!reg.current)
        reg.current = await navigator.serviceWorker.register('/sw.js', {
          scope: '/',
          updateViaCache: 'none',
        })
      const r = reg.current
      const watch = (sw: ServiceWorker | null) => {
        if (!sw) return
        const update = () => {
          if (sw.state === 'installed' && r.active) pending(true)
          if (sw.state === 'activated') {
            pending(false)
            sw.postMessage({ type: 'CHECK' })
          }
          if (sw.state === 'redundant' && !r.active && (!r.installing || r.installing === sw)) {
            reg.current = undefined
            mark(false)
            note('Download incomplete. Check your connection and free space.')
          }
        }
        sw.addEventListener('statechange', update)
        update()
      }
      r.onupdatefound = () => watch(r.installing)
      watch(r.installing ?? r.waiting)
      if (r.active) {
        // Ask the current worker first. Slow Wi-Fi or a captive portal must not
        // block access to an already complete library.
        r.active.postMessage({ type: force && !r.waiting ? 'REPAIR' : 'CHECK' })
        if (navigator.onLine && !r.installing && !r.waiting)
          void r.update().catch(() => {
            // An update failure does not invalidate the active cache.
          })
      } else if (!r.installing && !r.waiting) {
        reg.current = undefined
        mark(false)
        note('Download incomplete. Check your connection and free space.')
      }
      if (!r.active && !navigator.onLine) note('Connect to download all movements and demos.')
    } catch {
      if (!reg.current?.active) reg.current = undefined
      mark(false)
      note('Offline download unavailable. Reconnect in Safari to try again.')
    }
  }, [])
  useEffect(() => {
    const network = () => {
      setOnline(navigator.onLine)
      if (navigator.onLine) void check()
    }
    const message = (ev: MessageEvent) => {
      if (ev.data?.type !== 'RANGE_CACHE') return
      mark(!!ev.data.ready)
      note(
        ev.data.ready
          ? 'Workouts and 3D demos are saved on this device.'
          : 'Download incomplete. Retry while online.',
      )
    }
    window.addEventListener('online', network)
    window.addEventListener('offline', network)
    if (supported()) navigator.serviceWorker.addEventListener('message', message)
    void check()
    return () => {
      if (supported()) navigator.serviceWorker.removeEventListener('message', message)
      window.removeEventListener('online', network)
      window.removeEventListener('offline', network)
    }
  }, [check])
  return {
    online,
    offlineReady,
    offlineDetail: updateReady
      ? 'An update is ready. Close every Range window and reopen after training to apply it.'
      : offlineDetail,
    retryCache: () => void check(true),
  }
}
