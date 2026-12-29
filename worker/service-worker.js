/* VERSION and PRECACHE come from scripts/package.mjs and include every local asset. */
const CACHE = 'range-static-' + VERSION
const allowed = new Set(PRECACHE)
let filling

async function download(cache, file) {
  const response = await fetch(file, { cache: 'reload', credentials: 'same-origin' })
  if (!response.ok || response.redirected) throw new Error('Failed to download ' + file)
  const type = response.headers.get('Content-Type') || ''
  if (type.includes('text/html') && !file.endsWith('.html'))
    throw new Error('Unexpected page for ' + file)
  if (file.endsWith('.js') && !type.includes('javascript'))
    throw new Error('Unsupported script response')
  await cache.put(file, response)
}

async function ensureComplete() {
  if (filling) return filling
  filling = (async () => {
    const cache = await caches.open(CACHE)
    const saved = new Set((await cache.keys()).map((req) => new URL(req.url).pathname))
    const missing = PRECACHE.filter((path) => !saved.has(path))
    // Limit outstanding transfers on cellular connections.
    await Promise.all(
      Array.from({ length: Math.min(4, missing.length) }, async () => {
        while (missing.length) {
          const path = missing.shift()
          if (path) await download(cache, path)
        }
      }),
    )
  })().finally(() => {
    filling = undefined
  })
  return filling
}
async function status(target, repair) {
  let ready = false
  try {
    if (repair) await ensureComplete()
    const cache = await caches.open(CACHE)
    const saved = new Set((await cache.keys()).map((req) => new URL(req.url).pathname))
    ready = PRECACHE.every((path) => saved.has(path))
  } catch {}
  target?.postMessage({ type: 'RANGE_CACHE', version: VERSION, ready })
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
