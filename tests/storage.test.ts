import 'fake-indexeddb/auto'
import { openDB } from 'idb'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { daily } from '../src/builder'
import { blank, validateData } from '../src/model'
import {
  pendingWrites,
  rawSnapshot,
  readBackup,
  readData,
  StorageConflict,
  testStorage,
  writeData,
} from '../src/persistence'
import { begin } from '../src/session'
const storage = new Map<string, string>()
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    setItem: (k: string, v: string) => storage.set(k, v),
    getItem: (k: string) => storage.get(k) ?? null,
    removeItem: (k: string) => storage.delete(k),
  },
})
test('device writes remain ordered across rapid changes, including empty saves', async () => {
  const initial = await readData()
  assert.deepEqual(initial, blank())
  await Promise.all([
    writeData({ ...initial, saved: [daily] }),
    writeData({ ...initial, stars: ['up-cross-body'] }),
  ])
  await pendingWrites()
  const latest = await readData()
  assert.deepEqual(latest.saved, [])
  assert.deepEqual(latest.stars, ['up-cross-body'])
})
test('older half-second swaps restore without accepting invalid intervals', () => {
  const saved = (secs: number) => ({
    ...blank(),
    saved: [{ ...daily, items: [{ ...daily.items[0], secs }] }],
  })
  assert.equal(readBackup(JSON.stringify(saved(22.5))).saved[0].items[0].secs, 23)
  assert.throws(() => readBackup(JSON.stringify(saved(10.3))))
  assert.throws(() => readBackup(JSON.stringify(saved(-1))))
  assert.throws(() => readBackup(JSON.stringify(saved(3600.5))))
})
test('reopened in-flight workout is paused at last known activity and serializable', async () => {
  const d = await readData()
  const a = begin(daily, d.prefs, undefined, Date.now() - 40000)
  localStorage.setItem('range-clock', a.id + '/0/' + (a.started + 5000))
  await writeData({ ...d, session: a })
  const restored = await readData()
  assert.equal(restored.session?.pausedAt, a.started + 5000)
  assert.equal(restored.session?.overrun, true)
  assert.equal(restored.session?.logs.length, 0)
  const roundTrip = validateData(JSON.parse(JSON.stringify(restored)))
  assert.equal(roundTrip.session?.started, a.started)
})
test('stale tab cannot overwrite a more recent training profile', async () => {
  const db = await openDB('range-v1', 1)
  await db.put('profile', 'other-window', 'revision')
  db.close()
  await assert.rejects(writeData(blank()), StorageConflict)
  assert.ok((await readData()).session)
})
test('a device storage test leaves the profile, revision and keys untouched', async () => {
  const db = await openDB('range-v1', 1)
  const before = await db.getAll('profile')
  const keys = await db.getAllKeys('profile')
  assert.equal(await testStorage(), true)
  assert.deepEqual(await db.getAll('profile'), before)
  assert.deepEqual(await db.getAllKeys('profile'), keys)
  db.close()
})
test('a damaged stored profile can be recovered only after a valid backup is selected', async () => {
  const db = await openDB('range-v1', 1)
  await db.put('profile', { version: -1 }, 'device')
  db.close()
  await assert.rejects(readData())
  assert.deepEqual(rawSnapshot(), { version: -1 })
  const broken = { ...blank(), saved: [{ ...daily, items: [{ ...daily.items[0], ex: 'unknown' }] }] }
  assert.throws(() => readBackup(JSON.stringify(broken)))
  assert.throws(() => readBackup('invalid data'))
  await assert.rejects(readData())
  const workout = begin(daily, blank().prefs, undefined, 9000)
  const valid = { ...blank(), saved: [daily], session: workout, lastBackup: 12000 }
  const backup = readBackup('\uFEFF' + JSON.stringify(valid), 90000)
  assert.equal(backup.session?.pausedAt, 12000)
  assert.equal(backup.session?.overrun, true)
  await writeData(backup)
  assert.deepEqual((await readData()).saved[0], daily)
})
test('a temporary IndexedDB failure cannot replace a known profile with a blank fallback', async (t) => {
  const saved = await readData()
  await writeData(saved)
  const mock = t.mock.method(indexedDB, 'open', () => {
    throw Error('Temporarily unavailable')
  })
  try {
    await assert.rejects(readData(), /temporarily unavailable/)
    await assert.rejects(writeData(blank()), /Reopen/)
    assert.ok(!storage.has('range-v1'))
  } finally {
    mock.mock.restore()
  }
  assert.deepEqual(await readData(), saved)
})
test('a new fallback profile rejects stale writes and removes its diagnostic key', async (t) => {
  const previous = new Map(storage)
  storage.clear()
  const mock = t.mock.method(indexedDB, 'open', () => {
    throw Error('IndexedDB unavailable')
  })
  try {
    const data = await readData()
    assert.deepEqual(data, blank())
    await writeData({ ...data, saved: [daily] })
    assert.equal((await readData()).saved[0].id, 'daily')
    assert.equal(await testStorage(), true)
    assert.deepEqual([...storage.keys()], ['range-v1'])
    const newer = JSON.stringify({ ...blank(), stars: ['up-cross-body'] })
    storage.set('range-v1', newer)
    await assert.rejects(writeData(blank()), StorageConflict)
    assert.equal(storage.get('range-v1'), newer)
  } finally {
    storage.clear()
    for (const [k, v] of previous) storage.set(k, v)
    mock.mock.restore()
    await readData()
  }
})
