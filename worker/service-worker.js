/* VERSION, DIGESTS and PRECACHE come from scripts/package.mjs. */
const CACHE = 'range-static-' + VERSION
const allowed = new Set(PRECACHE)
let filling
async function matchesRelease(file, response) {
  if (!response?.ok || response.redirected) return false
  const buffer = await response.arrayBuffer()
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', buffer))
  const hex = Array.from(hash, (v) => v.toString(16).padStart(2, '0')).join('')
  return hex === DIGESTS[file]
}

async function download(cache, file) {
  const response = await fetch(file, { cache: 'reload', credentials: 'same-origin' })
  if (!response.ok || response.redirected) throw new Error('Failed to download ' + file)
  const type = response.headers.get('Content-Type') || ''
  if (type.includes('text/html') && !file.endsWith('.html'))
    throw new Error('Unexpected page for ' + file)
  if (file.endsWith('.js') && !type.includes('javascript'))
    throw new Error('Unsupported script response')
  // During a rolling release an edge can briefly serve yesterday's shell
  // alongside today's JavaScript. Never persist that mix for offline startup.
  if (!(await matchesRelease(file, response.clone()))) throw new Error('Different release for ' + file)
  await cache.put(file, response)
}

async function inspect(cache) {
  const invalid = []
  for (const path of PRECACHE) {
    try {
      if (await matchesRelease(path, await cache.match(path))) continue
    } catch {}
    invalid.push(path)
  }
  return invalid
}
async function ensureComplete(deep = false) {
  if (filling) return filling
  filling = (async () => {
    const cache = await caches.open(CACHE)
    const saved = new Set((await cache.keys()).map((req) => new URL(req.url).pathname))
    const missing = deep ? await inspect(cache) : PRECACHE.filter((path) => !saved.has(path))
    // Limit outstanding transfers on cellular connections.
    const jobs = await Promise.allSettled(
      Array.from({ length: Math.min(4, missing.length) }, async () => {
        while (missing.length) {
          const path = missing.shift()
          if (path) await download(cache, path)
        }
      }),
    )
    const error = jobs.find((x) => x.status === 'rejected')
    if (error) throw error.reason
  })().finally(() => {
    filling = undefined
  })
  return filling
}
async function status(target, repair, auditPort) {
  let ready = false
  let valid = 0
  try {
    if (repair) await ensureComplete(true)
    const cache = await caches.open(CACHE)
    if (auditPort) valid = PRECACHE.length - (await inspect(cache)).length
    else {
      const saved = new Set((await cache.keys()).map((req) => new URL(req.url).pathname))
      valid = PRECACHE.filter((path) => saved.has(path)).length
    }
    ready = valid === PRECACHE.length
  } catch {}
  const result = { type: 'RANGE_CACHE', version: VERSION, ready, valid, total: PRECACHE.length }
  target?.postMessage(result)
  auditPort?.postMessage(result)
}
self.addEventListener('install', (event) => event.waitUntil(ensureComplete()))
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        if (name.startsWith('range-static-') && name !== CACHE) await caches.delete(name)
      }
      await self.clients.claim()
      const clients = await self.clients.matchAll()
      await Promise.all(clients.map((client) => status(client, false)))
    })(),
  ),
)
self.addEventListener('message', (event) => {
  const type = event.data?.type
  if (type === 'CHECK' || type === 'REPAIR') event.waitUntil(status(event.source, type === 'REPAIR'))
  if (type === 'AUDIT' && event.ports?.[0]) event.waitUntil(status(event.source, false, event.ports[0]))
})
self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  const path = url.pathname === '/' ? '/index.html' : url.pathname
  // Only serve the exact manifest. Identity, API calls and user files bypass the cache.
  if (!allowed.has(path)) return
  event.respondWith(
    (async () => {
      try {
        const cache = await caches.open(CACHE)
        const saved = await cache.match(path)
        if (saved) return saved
        await download(cache, path)
        const repaired = await cache.match(path)
        if (repaired) return repaired
      } catch {}
      return fetch(request)
    })(),
  )
})
