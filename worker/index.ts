import { profileAPI, type StorageEnv } from './profile'
import { coachAPI, type Env } from './coach'
type Asset = { type: string; bytes: string; gzip: boolean; etag: string }
declare const ASSETS: Record<string, Asset>

const security = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), screen-wake-lock=(self)',
  'Content-Security-Policy':
    "default-src 'self'; base-uri 'self'; object-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; connect-src 'self'; worker-src 'self'; manifest-src 'self'; form-action 'self'",
}
function decode(s: string) {
  const binary = atob(s)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}
export default {
  async fetch(req: Request, env: Env & StorageEnv) {
    const url = new URL(req.url)
    if (url.pathname === '/api/profile') return profileAPI(req, env)
    if (url.pathname.startsWith('/api/')) return coachAPI(req, env)
    const path = url.pathname === '/' ? '/index.html' : url.pathname
    if (!Object.prototype.hasOwnProperty.call(ASSETS, path))
      return new Response('Not found', { status: 404, headers: security })
    if (!['GET', 'HEAD'].includes(req.method))
      return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } })
    const asset = ASSETS[path]
    const headers = new Headers({
      ...security,
      'Content-Type': asset.type,
      'Cache-Control': path.startsWith('/assets/')
        ? 'public, max-age=31536000, immutable'
        : 'public, max-age=0, must-revalidate',
      ETag: asset.etag,
    })
    if (path === '/sw.js') headers.set('Service-Worker-Allowed', '/')
    if (req.headers.get('If-None-Match') === asset.etag)
      return new Response(null, { status: 304, headers })
    if (req.method === 'HEAD') return new Response(null, { headers })
    const data = decode(asset.bytes)
    if (asset.gzip) {
      // Store the worker bundle compactly. Decompress in a stream, leaving
      // transport compression to the edge for each requesting browser.
      const stream = new Response(data).body!.pipeThrough(new DecompressionStream('gzip'))
      return new Response(stream, { headers })
    }
    return new Response(data, { headers })
  },
}
