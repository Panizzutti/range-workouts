import { test } from 'node:test'
import assert from 'node:assert/strict'
import { blank } from '../src/model'
import { decide } from '../src/sync'
import { profileAPI, type StorageEnv } from '../worker/profile'

function storage() {
  const files = new Map<string, { text: () => Promise<string>; etag: string }>()
  const env: StorageEnv = {
    BUCKET: {
      async get(k) {
        return files.get(k) ?? null
      },
      async put(k, v, { onlyIf }) {
        const old = files.get(k)
        if ('etagMatches' in onlyIf ? old?.etag !== onlyIf.etagMatches : !!old) return null
        const item = { etag: crypto.randomUUID(), text: async () => v }
        files.set(k, item)
        return item
      },
    },
  }
  const origin = 'https://range.example'
  return (user: string, input?: unknown, rev = '', site = origin) =>
    profileAPI(
      new Request(origin + '/api/profile', {
        method: input ? 'PUT' : 'GET',
        headers: {
          Origin: site,
          'Content-Type': 'application/json',
          'X-Range-Version': rev,
          'oai-authenticated-user-id': user,
        },
        body: JSON.stringify(input),
      }),
      env,
    )
}
test('accounts are isolated and protect reads, writes and deletion', async () => {
  const call = storage(),
    profile = blank(),
    input = { account: 'a', profile, rev: '' }
  assert.equal((await call('')).status, 401)
  assert.equal((await call('b', input)).status, 403)
  assert.equal((await call('a', input, '', 'https://other.invalid')).status, 403)
  assert.equal((await call('a', { ...input, profile: {} })).status, 400)
  const saved = await call('a', input)
  assert.equal(saved.status, 200)
  assert.match(saved.headers.get('Cache-Control')!, /no-store/)
  const { rev } = await saved.json()
  assert.deepEqual((await (await call('a')).json()).profile, profile)
  assert.equal((await (await call('b')).json()).profile, null)
  assert.equal((await (await call('a', undefined, rev)).json()).unchanged, true)
  assert.equal((await call('b', { ...input, profile: null, rev })).status, 403)
})
test('competing phones cannot overwrite each other or recreate a deleted cloud copy', async () => {
  const call = storage(),
    input = { account: 'a', profile: blank(), rev: '' }
  const a = await (await call('a', input)).json()
  assert.equal((await call('a', input)).status, 409)
  const b = await (await call('a', { ...input, rev: a.rev })).json()
  assert.equal((await call('a', { ...input, rev: a.rev })).status, 409)
  const deleted = await (await call('a', { ...input, profile: null, rev: b.rev })).json()
  assert.ok(deleted.rev)
  assert.equal((await call('a', { ...input, rev: b.rev })).status, 409)
  assert.equal((await (await call('a')).json()).profile, null)
})
test('offline changes, remote updates, conflicts and account switches', () => {
  const base = { rev: 'v1', hash: 'baseline', when: 1, account: 'a' }
  const remote = { ...base, rev: 'v2', profile: blank() }
  assert.equal(decide(null, 'local', remote), 'choose')
  assert.equal(decide(base, 'local', { ...remote, rev: 'v1', unchanged: true }), 'push')
  assert.equal(decide(base, 'baseline', remote), 'pull')
  assert.equal(decide(base, 'local', remote), 'choose')
  assert.equal(decide(base, 'local', remote, 'local'), 'same')
  assert.equal(decide(base, 'baseline', { ...remote, profile: null }), 'choose')
  assert.equal(decide(base, 'local', { ...remote, account: 'b' }), 'different')
})
