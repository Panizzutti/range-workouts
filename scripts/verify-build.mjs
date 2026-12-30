import { readFile, readdir, stat } from 'node:fs/promises'
import { strict as assert } from 'node:assert'
import { runInNewContext } from 'node:vm'
import worker from '../dist/server/index.js'
import sharp from 'sharp'

// Exercise the exact production handler and the generated offline script. This
// is an in-memory integration test, with no browser and no live network calls.
const root = 'https://range.example/'
const request = (path, init) => new Request(new URL(path, root), init)
const serve = (path, init) => worker.fetch(request(path, init), {})
const files = (await readdir('dist/client', { recursive: true })).sort()
const served = new Set()
for (const path of files) {
  const file = 'dist/client/' + path
  if (!(await stat(file)).isFile()) continue
  const response = await serve(path)
  assert.equal(response.status, 200, path)
  const bytes = new Uint8Array(await response.arrayBuffer())
  assert.deepEqual(bytes, new Uint8Array(await readFile(file)), path + ' differs from static build')
  assert.equal(
    (await serve(path, { headers: { 'if-none-match': response.headers.get('etag') } })).status,
    304,
  )
  assert.ok(response.headers.has('content-type'), path)
  served.add('/' + path)
}
const html = await (await serve('/')).text()
assert.match(html, /<title>Range/)
for (const m of html.matchAll(/(?:href|src)="(\/[^"]+)"/g)) assert.ok(served.has(m[1]), m[1])
const manifest = await (await serve('/manifest.webmanifest')).json()
assert.equal(manifest.display, 'standalone')
assert.equal(manifest.start_url, '/')
for (const icon of [...manifest.icons, { src: '/apple-touch-icon.png', sizes: '180x180' }]) {
  const { width, height } = await sharp('dist/client' + icon.src).metadata()
  assert.equal(icon.sizes, width + 'x' + height)
}
assert.equal((await serve('/sw.js')).headers.get('service-worker-allowed'), '/')
assert.equal((await serve('/.openai/hosting.json')).status, 404)
assert.equal((await serve('/lab.html')).status, 200)
assert.equal((await serve('/api/profile')).status, 401)
assert.equal((await serve('/api/access')).headers.get('cache-control'), 'private, no-store')
assert.equal((await serve('/api/coach', { method: 'POST' })).status, 403)
assert.equal(
  (await serve('/coach.mesh', { method: 'HEAD' })).headers.get('content-type'),
  'application/octet-stream',
)
assert.equal((await serve('/coach.mesh', { method: 'POST' })).status, 405)

const stores = new Map(),
  events = {},
  messages = []
const box = new Map()
const makeCache = () => ({
  async put(path, response) {
    box.set(path, response)
  },
  async match(path) {
    return box.get(path)?.clone()
  },
  async keys() {
    return Array.from(box.keys()).map((path) => request(path))
  },
})
const caches = {
  async open(name) {
    if (!stores.has(name)) stores.set(name, makeCache())
    return stores.get(name)
  },
  async keys() {
    return [...stores.keys()]
  },
  async delete(name) {
    stores.delete(name)
  },
}
const client = { postMessage: (m) => messages.push(m) }
const self = {
  location: new URL(root),
  addEventListener: (name, fn) => {
    events[name] = fn
  },
  clients: {
    claim() {},
    matchAll() {
      return [client]
    },
  },
}
let online = true,
  fail = '/coach.mesh'
let stale = ''
const calls = []
async function network(path) {
  assert.ok(online, 'attempted to reach network while offline')
  const p = typeof path === 'string' ? path : new URL(path.url).pathname
  calls.push(p)
  if (p === fail) return new Response('Temporary failure', { status: 503 })
  if (p === stale)
    return new Response('<title>Previous build</title>', { headers: { 'Content-Type': 'text/html' } })
  return serve(p)
}
const sw = await readFile('dist/client/sw.js', 'utf8')
runInNewContext(sw, {
  self,
  caches,
  URL,
  fetch: network,
  Response,
  Request,
  console,
  crypto: globalThis.crypto,
})
function event(type, extra = {}) {
  let promise
  events[type]({ ...extra, waitUntil: (x) => (promise = x), respondWith: (x) => (promise = x) })
  return promise
}
await assert.rejects(event('install'), /Failed to download/)
await event('message', { source: client, data: { type: 'CHECK' } })
assert.equal(messages.at(-1).ready, false, 'a broken install must not claim offline readiness')
fail = ''
stale = '/index.html'
box.delete(stale)
await assert.rejects(event('install'), /Different release/)
assert.equal(box.has(stale), false, 'a partially propagated release cannot enter the offline cache')
await event('message', { source: client, data: { type: 'CHECK' } })
assert.equal(messages.at(-1).ready, false)
stale = ''
await event('install')
stores.set('range-static-old', {})
stores.set('unrelated-app', {})
await event('activate')
assert.equal(stores.has('range-static-old'), false)
assert.equal(stores.has('unrelated-app'), true)
assert.equal(messages.at(-1).ready, true)
assert.equal(box.size, served.size - 1)
online = false
for (const path of [...served, '/', '/?from=icon']) {
  if (path === '/sw.js') continue
  const res = await event('fetch', { request: request(path) })
  assert.ok(res?.ok, path)
  assert.ok((await res.arrayBuffer()).byteLength > 0, path)
}
for (const path of [
  '/api/access',
  '/api/profile',
  '/signout-with-chatgpt',
  '/api/coach',
  '/signin-with-chatgpt',
  '/callback',
  'https://outside.example/index.html',
])
  assert.equal(event('fetch', { request: request(path) }), undefined)
assert.equal(event('fetch', { request: request('/', { method: 'POST' }) }), undefined)
const results = []
const scan = () =>
  event('message', {
    source: client,
    data: { type: 'AUDIT' },
    ports: [{ postMessage: (m) => results.push(m) }],
  })
const countBeforeScan = calls.length
await scan()
assert.equal(results.at(-1).valid, served.size - 1)
assert.equal(results.at(-1).ready, true)
box.set('/coach.mesh', new Response('corrupt but present'))
await scan()
assert.equal(results.at(-1).valid, served.size - 2)
assert.equal(results.at(-1).ready, false)
assert.equal(calls.length, countBeforeScan, 'on-device integrity check must never access the network')
online = true
await event('message', { source: client, data: { type: 'REPAIR' } })
await scan()
assert.equal(results.at(-1).ready, true)
assert.equal(calls.length, countBeforeScan + 1, 'only damaged files need a new download')
assert.equal(calls.at(-1), '/coach.mesh')
box.delete('/coach.mesh')
await event('message', { source: client, data: { type: 'CHECK' } })
assert.equal(messages.at(-1).ready, false)
online = true
await event('message', { source: client, data: { type: 'REPAIR' } })
assert.equal(messages.at(-1).ready, true)
assert.equal(calls.at(-1), '/coach.mesh')
console.log(
  'Verified ' +
    served.size +
    ' production files byte-for-byte, home icons, offline boot, interrupted and mixed-version installs, offline digest checks, corrupt-file repair and API isolation.',
)
