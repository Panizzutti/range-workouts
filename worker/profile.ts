// One account-scoped backup file. Conditional writes serialize competing devices.
type Bucket = {
  get(key: string): Promise<{ etag: string; text(): Promise<string> } | null>
  put(
    key: string,
    value: string,
    options: { onlyIf: { etagMatches: string } | { etagDoesNotMatch: string } },
  ): Promise<{ etag: string } | null>
}
export type StorageEnv = { BUCKET?: Bucket }
const reply = (status: number, data: object = {}) =>
  Response.json(data, {
    status,
    headers: {
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })
export async function profileAPI(req: Request, env: StorageEnv) {
  const account = req.headers.get('oai-authenticated-user-id')
  if (!account) return reply(401, { available: !!env.BUCKET })
  const bucket = env.BUCKET
  if (!bucket) return reply(503)
  const key = 'profiles/v1/' + encodeURIComponent(account) + '.json'
  try {
    if (req.method === 'GET') {
      const obj = await bucket.get(key)
      const info = {
        account,
        email: req.headers.get('oai-authenticated-user-email'),
        rev: obj?.etag ?? '',
      }
      if (obj && req.headers.get('X-Range-Version') === obj.etag)
        return reply(200, { ...info, unchanged: true })
      const file = obj ? JSON.parse(await obj.text()) : null
      return reply(200, { ...info, profile: file?.profile ?? null, when: file?.when ?? 0 })
    }
    if (req.method !== 'PUT') return reply(405)
    if (
      req.headers.get('Origin') !== new URL(req.url).origin ||
      req.headers.get('Content-Type') !== 'application/json'
    )
      return reply(403)
    if (Number(req.headers.get('Content-Length')) > 5000000) return reply(413)
    const body = await req.text()
    if (new TextEncoder().encode(body).length > 5000000) return reply(413)
    let input
    try {
      input = JSON.parse(body)
    } catch {
      return reply(400)
    }
    if (input?.account !== account) return reply(403)
    const { rev, profile } = input
    if (typeof rev !== 'string' || (rev && !/^[a-zA-Z0-9-]{1,128}$/.test(rev))) return reply(400)
    if (
      profile !== null &&
      (profile?.version !== 1 ||
        !profile.prefs ||
        profile.session !== null ||
        !['saved', 'stars', 'history', 'custom', 'measures', 'schedule'].every((k) =>
          Array.isArray(profile[k]),
        ))
    )
      return reply(400)
    // A tombstone prevents another phone silently recreating a removed backup.
    const when = Date.now()
    const file = JSON.stringify({ profile, when, nonce: crypto.randomUUID() })
    const result = await bucket.put(key, file, {
      onlyIf: rev ? { etagMatches: rev } : { etagDoesNotMatch: '*' },
    })
    return result ? reply(200, { account, rev: result.etag, when }) : reply(409)
  } catch {
    return reply(503)
  }
}
