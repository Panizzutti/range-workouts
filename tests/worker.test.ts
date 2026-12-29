import assert from 'node:assert/strict'
import { test } from 'node:test'
import { coachAPI } from '../worker/coach'
const owner = 'test-owner',
  site = 'https://range.example'
const env = { RANGE_OWNER_ID: owner, OPENAI_API_KEY: 'fake-for-tests' }
const payload = {
  prompt: '5 min gentle stretch',
  candidates: [{ id: 'up-neck-tilt' }],
  filters: { minutes: 5 },
}
const item = { id: 'up-neck-tilt', sets: 1, seconds: 20, reps: 1, rest: 0 }
function post(id = owner, request: object = payload, origin = site) {
  return new Request(site + '/api/coach', {
    method: 'POST',
    headers: { Origin: origin, 'Content-Type': 'application/json', 'oai-authenticated-user-id': id },
    body: JSON.stringify(request),
  })
}
const upstream = (plan: unknown) =>
  Response.json({
    status: 'completed',
    output: [{ type: 'message', content: [{ type: 'output_text', text: JSON.stringify(plan) }] }],
    usage: { input_tokens: 90, output_tokens: 55 },
  })
const fail: typeof fetch = async () => {
  throw new Error('unexpected network request')
}
test('online access is owner-only and fails closed before setup', async () => {
  for (const id of ['', 'not-owner', owner]) {
    const res = await coachAPI(
      new Request(site + '/api/access', { headers: { 'oai-authenticated-user-id': id } }),
      env,
      fail,
    )
    const result = await res.json()
    assert.equal(result.ready, id === owner)
    assert.equal(result.signedIn, !!id)
    assert.equal(result.owner, id === owner)
    assert.equal(result.setupId, undefined)
    assert.ok(!JSON.stringify(result).includes(env.OPENAI_API_KEY))
  }
  assert.equal((await coachAPI(post(''), env, fail)).status, 403)
  assert.equal((await coachAPI(post('stranger'), env, fail)).status, 403)
  assert.equal((await coachAPI(post(), {}, fail)).status, 403)
  assert.equal((await coachAPI(post(), { RANGE_OWNER_ID: owner }, fail)).status, 503)
  assert.equal(
    (await coachAPI(post(owner, payload, 'https://different.example'), env, fail)).status,
    403,
  )
  assert.equal((await coachAPI(post(owner, { prompt: 'test', candidates: [] }), env, fail)).status, 400)
  assert.equal(
    (await coachAPI(post(owner, { ...payload, prompt: 't'.repeat(65000) }), env, fail)).status,
    413,
  )
})
test('authorized response uses Responses structured output and no default training history', async () => {
  let called = false
  const fake: typeof fetch = async (url, options) => {
    called = true
    assert.equal(String(url), 'https://api.openai.com/v1/responses')
    assert.equal(new Headers(options?.headers).get('authorization'), 'Bearer ' + env.OPENAI_API_KEY)
    const body = JSON.parse(String(options?.body))
    assert.equal(body.store, false)
    assert.equal(body.text.format.strict, true)
    assert.equal(JSON.parse(body.input).summary, undefined)
    assert.ok(!body.input.includes(owner))
    return upstream({ name: 'Gentle neck stretch', items: [item] })
  }
  const res = await coachAPI(post(), env, fake)
  assert.ok(called)
  assert.equal(res.status, 200)
  const data = await res.json()
  assert.deepEqual(data.plan.items, [item])
  assert.deepEqual(data.usage, { input: 90, output: 55 })
  assert.ok(!JSON.stringify(data).includes(env.OPENAI_API_KEY))
})
test('untrusted plans with unknown IDs or unreasonable dosage are rejected', async () => {
  for (const items of [
    [],
    [{ ...item, id: 'out-of-list' }],
    [{ ...item, seconds: 5000 }],
    [{ ...item, sets: 80 }],
    [{ ...item, reps: -2 }],
    [{ ...item, kg: 400 }],
    [item, item],
    [{ ...item, seconds: 90 }],
  ]) {
    const res = await coachAPI(post(), env, async () => upstream({ name: 'Plan', items }))
    assert.equal(res.status, 422)
  }
  assert.equal(
    (await coachAPI(post(), env, async () => new Response('quota', { status: 429 }))).status,
    502,
  )
})
