import 'fake-indexeddb/auto'
import { JSDOM } from 'jsdom'
import { openDB } from 'idb'
import assert from 'node:assert/strict'
import { after, afterEach, test } from 'node:test'
const dom = new JSDOM('<!doctype html><html lang="en"><body></body></html>', {
  url: 'https://range.example/',
  pretendToBeVisual: true,
})
const w = dom.window
for (const key of [
  'window',
  'document',
  'navigator',
  'location',
  'history',
  'HTMLElement',
  'HTMLInputElement',
  'HTMLTextAreaElement',
  'Node',
  'Event',
  'CustomEvent',
  'MouseEvent',
  'MutationObserver',
  'DOMException',
  'localStorage',
  'requestAnimationFrame',
  'cancelAnimationFrame',
  'getComputedStyle',
]) {
  const value = (w as any)[key]
  Object.defineProperty(globalThis, key, {
    configurable: true,
    value: ['requestAnimationFrame', 'cancelAnimationFrame', 'getComputedStyle'].includes(key)
      ? value.bind(w)
      : value,
  })
}
Object.defineProperty(globalThis, 'matchMedia', { value: () => ({ matches: true }) })
Object.defineProperty(globalThis, 'IntersectionObserver', {
  value: class {
    observe() {}
    disconnect() {}
  },
})
w.scrollTo = () => {}
w.HTMLElement.prototype.scrollIntoView = () => {}
globalThis.fetch = async (input) => {
  if (String(input) === '/api/access')
    return Response.json({ owner: false, ready: false, signedIn: false })
  throw Error('Offline unit test')
}
const { render, cleanup, screen, fireEvent, within, waitFor, act } =
  await import('@testing-library/react')
const { Application, App } = await import('../src/App')
const { blank, day, uid, toItem } = await import('../src/model')
const { readData, writeData, pendingWrites } = await import('../src/persistence')
const { library } = await import('../src/data/catalog')
const { begin } = await import('../src/session')
const { daily } = await import('../src/builder')
const { Workout } = await import('../src/components/Workout')
const click = (el: Element) => fireEvent.click(el)
const button = (name: string) => screen.getByRole('button', { name })
const text = (name: string | RegExp) => screen.getByText(name)
const dialog = () => within(screen.getAllByRole('dialog').at(-1)!)
const input = (el: Element, value: string) => fireEvent.change(el, { target: { value } })
const open = () => {
  const d = blank()
  d.prefs.speech = false
  d.prefs.sounds = false
  render(<Application initial={d} />)
}
afterEach(async () => {
  cleanup()
  await pendingWrites()
  history.replaceState(null, '', '/')
})
after(() => w.close())
test('the rare routine link opens a preview, with no silent start or profile changes', async () => {
  history.replaceState(null, '', '/#routine=rare')
  open()
  assert.ok(dialog().getByText('Rare standing flow'))
  assert.ok(dialog().getByText('Shoes only'))
  assert.ok(dialog().getByText('Qigong archer weight shifts'))
  assert.ok(dialog().getByRole('button', { name: 'Start session' }))
  assert.equal(location.hash, '')
  click(dialog().getByLabelText('Back'))
  assert.ok(screen.getByRole('heading', { name: 'Today' }))
})
test('toggling dirty floor preserves earlier individual exclusions, including feet', async () => {
  open()
  click(button('Settings'))
  const body = dialog()
  const hands = body.getByRole('button', { name: 'Hands' })
  const feet = body.getByRole('button', { name: 'Feet' })
  const dirty = body.getByRole('switch', { name: /Dirty floor/ })
  click(hands)
  click(feet)
  click(dirty)
  assert.equal(feet.getAttribute('aria-pressed'), 'true')
  click(dirty)
  assert.equal(feet.getAttribute('aria-pressed'), 'true')
  assert.equal(hands.getAttribute('aria-pressed'), 'true')
  assert.equal(body.getByRole('button', { name: 'Head' }).getAttribute('aria-pressed'), 'false')
})
test('home can bookmark, schedule and review a complete routine', async () => {
  open()
  assert.ok(screen.getByRole('heading', { name: 'Today' }))
  assert.ok(screen.getAllByText('10 min').length)
  click(button('Save routine'))
  assert.ok(text('My routines'))
  click(text('Daily stretch'))
  assert.ok(dialog().getByText('Full body reset'))
  assert.ok(dialog().getByText('Standing hamstring stretch'))
  click(dialog().getByText('Schedule'))
  click(dialog().getByText('Schedule Full body reset'))
  await pendingWrites()
  const d = await readData()
  assert.equal(d.saved[0].id, 'daily')
  assert.equal(d.schedule[0].date, day())
  assert.equal(d.schedule[0].plan.id, 'daily')
})
test('Adjust all can change every stretch time with a single choice and save a separate copy', async () => {
  open()
  click(button('Save routine'))
  click(text('Daily stretch'))
  click(dialog().getByRole('button', { name: 'Adjust all' }))
  click(dialog().getByRole('button', { name: '20s' }))
  click(dialog().getByRole('button', { name: /Review copy/ }))
  click(dialog().getByLabelText('Save routine'))
  await pendingWrites()
  const { saved } = await readData()
  assert.equal(saved.length, 2)
  assert.ok(saved[0].items.every((i) => i.secs === 20))
  assert.ok(saved[1].items.every((i) => i.secs === 30))
  assert.notEqual(saved[0].id, saved[1].id)
})
test('library search, favorites, form guide and 3D controls remain usable offline', async () => {
  open()
  click(screen.getByRole('navigation').querySelectorAll('button')[1])
  input(screen.getByLabelText('Search exercises'), 'Lateral neck stretch')
  click(text('Lateral neck stretch'))
  assert.ok(dialog().getByText('Form check'))
  assert.ok(dialog().getByText('Make it easier'))
  click(dialog().getByLabelText('Add favorite'))
  click(dialog().getByLabelText('Mirror exercise'))
  assert.ok(dialog().getByText(/RIGHT/))
  click(dialog().getByLabelText('Change playback speed'))
  assert.ok(dialog().getByText('0.5×'))
  click(dialog().getByText('Muscles'))
  assert.ok(dialog().getByText('Primary'))
  click(dialog().getByLabelText('Back'))
  await pendingWrites()
  assert.ok((await readData()).stars.includes('up-neck-tilt'))
})
test('always-avoid settings lock the floor filter and a profile survives reload', async () => {
  open()
  click(button('Settings'))
  click(text('Dirty floor'))
  click(dialog().getByLabelText('Close'))
  click(screen.getByRole('navigation').querySelectorAll('button')[1])
  click(screen.getByLabelText('Filters'))
  const dirty = dialog().getByRole('switch', { name: /Dirty floor/ })
  assert.ok(dirty.hasAttribute('disabled'))
  assert.equal(dirty.getAttribute('aria-checked'), 'true')
  cleanup()
  await pendingWrites()
  render(<App />)
  await screen.findByLabelText('Settings')
  click(button('Settings'))
  assert.equal(
    dialog()
      .getByRole('switch', { name: /Dirty floor/ })
      .getAttribute('aria-checked'),
    'true',
  )
})
test('the device check runs with no network or graphics and describes the fallback', async () => {
  open()
  click(button('Settings'))
  click(dialog().getByText('Offline & iPhone setup'))
  click(dialog().getByText('Check this device'))
  assert.ok(await dialog().findByText(/A test write and read succeeded/))
  assert.ok(dialog().getByText(/joint animation can still play/))
  assert.ok(dialog().getByText(/Finish the download in the installed app/))
})
test('on-device coach builds a rare workout, imports JSON and rejects a floor move', async () => {
  open()
  click(text('Build with AI'))
  input(screen.getByPlaceholderText(/15 min hips/), '10 min rare hip stretches, dirty floor')
  click(button('Build workout'))
  assert.ok(text(/Only your shoes touch the ground/))
  click(text('Review & edit'))
  assert.ok(dialog().getByText('Shoes only'))
  click(dialog().getByLabelText('Back'))
  click(text('Import'))
  input(
    dialog().getByPlaceholderText(/Standing hamstring/),
    JSON.stringify({ name: 'Unsafe for this filter', items: [{ id: 'gym-push-up', sets: 1, reps: 5 }] }),
  )
  assert.ok(dialog().getByText(/Excluded floor contact/))
  assert.ok(dialog().getByText('Review workout').hasAttribute('disabled'))
})
test('safety message replaces a workout in response to a rehab request', async () => {
  open()
  click(text('Build with AI'))
  input(screen.getByPlaceholderText(/15 min hips/), 'I have a shoulder injury, build a rehab plan')
  click(button('Build workout'))
  assert.ok(text(/cannot assess an injury/))
  assert.equal(screen.queryByText('Review & edit'), null)
})
test('coach distinguishes a request for pain-free movement from a report of current symptoms', async () => {
  open()
  click(text('Build with AI'))
  input(screen.getByPlaceholderText(/15 min hips/), 'My knee is tingling, give me leg stretches')
  click(button('Build workout'))
  assert.ok(text(/cannot assess an injury/))
  assert.equal(screen.queryByText('Review & edit'), null)
  click(button('Start over'))
  input(screen.getByPlaceholderText(/15 min hips/), 'A gentle, pain-free stretch with no equipment')
  click(button('Build workout'))
  assert.ok(button('Review & edit'))
})
test('sharing the app only sends its public home URL, with no route or profile details', async () => {
  history.replaceState(null, '', '/?from=private#explore')
  const sent: ShareData[] = []
  const descriptor = Object.getOwnPropertyDescriptor(navigator, 'share')
  Object.defineProperty(navigator, 'share', {
    configurable: true,
    value: async (options: ShareData) => sent.push(options),
  })
  try {
    open()
    click(button('Settings'))
    click(dialog().getByText('Share Range'))
    assert.deepEqual(sent, [{ title: 'Range · Stretch & Strength', url: location.origin + '/' }])
  } finally {
    if (descriptor) Object.defineProperty(navigator, 'share', descriptor)
    else Reflect.deleteProperty(navigator, 'share')
  }
})
test('a favorites-only workout has a helpful empty state and respects contact filters', async () => {
  open()
  click(text('Build with AI'))
  input(screen.getByPlaceholderText(/15 min hips/), 'My favorites only, dirty floor')
  click(button('Build workout'))
  assert.ok(text(/No favorites yet/))
  assert.equal(screen.queryByText('Review & edit'), null)
  click(button('Include other moves'))
  assert.ok(text(/Only your shoes touch the ground/))
  click(button('Review & edit'))
  assert.ok(dialog().getByText('Shoes only'))
})
test('session can skip prep, pause, finish early, and retain only completed time', async () => {
  open()
  click(text('Start session'))
  click(screen.getByLabelText('Skip get ready'))
  assert.ok(text('Left side'))
  click(text('Pause'))
  assert.ok(text('Resume'))
  click(text('Resume'))
  click(text('Finish'))
  assert.ok(dialog().getByText('Save completed work').hasAttribute('disabled'))
  click(dialog().getByText('Discard session'))
  click(dialog().getByText('Discard'))
  assert.ok(text('Start session'))
  await pendingWrites()
  const device = await readData()
  assert.equal(device.session, null)
  assert.equal(device.history.length, 0)
})
test('gym logger saves the set and previous load with one tap', async () => {
  const d = blank()
  d.prefs.sounds = false
  d.prefs.speech = false
  const e = library.get('gym-bench-press')!
  const plan = { name: 'Bench day', items: [{ ...toItem(e), sets: 1, kg: 40, reps: 8 }], id: uid() }
  d.session = begin(plan, d.prefs)
  render(<Application initial={d} />)
  click(text(/Log set/))
  await screen.findByText('Session complete')
  await screen.findByText('Saved on this device')
  await pendingWrites()
  const saved = await readData()
  assert.equal(saved.session, null)
  assert.equal(saved.history[0].logs.length, 1)
  assert.equal(saved.history[0].logs[0].kg, 40)
  assert.equal(saved.history[0].logs[0].reps, 8)
  click(dialog().getByText('See progress'))
  assert.ok(text('Muscle coverage'))
  click(text('History'))
  click(dialog().getByText('Bench day'))
  assert.ok(dialog().getByText(/40 kg × 8 reps/))
  click(dialog().getByText('Repeat session'))
  assert.ok(text(/Log set · 40 kg/))
})
test('manual builder adds, reorders, customizes and saves', async () => {
  open()
  click(text('Create routine'))
  input(dialog().getByPlaceholderText('My workout'), 'Between calls')
  click(dialog().getByLabelText('Add Lateral neck stretch'))
  click(dialog().getByLabelText('Add Standing hamstring stretch'))
  click(dialog().getByLabelText('Edit Standing hamstring stretch'))
  click(dialog().getByLabelText('Move earlier'))
  click(dialog().getByLabelText('Increase Each side'))
  click(dialog().getByText('Save'))
  await pendingWrites()
  const saved = await readData()
  assert.equal(saved.saved[0].name, 'Between calls')
  assert.equal(saved.saved[0].items[0].ex, 'lo-standing-hamstring')
  assert.equal(saved.saved[0].items[0].secs, 35)
})
test('a workout with a save conflict offers a recoverable export and never reports a successful save', async () => {
  const existing = await readData()
  const store = await openDB('range-v1', 1)
  await store.put('profile', uid(), 'revision')
  store.close()
  const d = blank()
  d.prefs.sounds = false
  d.prefs.speech = false
  d.session = begin(
    {
      id: uid(),
      name: 'Unsaved test',
      items: [{ ...toItem(library.get('gym-bench-press')!), sets: 1 }],
    },
    d.prefs,
  )
  render(<Application initial={d} />)
  click(text(/Log set/))
  assert.ok(await screen.findByText('Workout not yet saved'))
  assert.equal(screen.queryByText('Saved on this device'), null)
  click(dialog().getByText('Back up unsaved changes'))
  assert.ok(dialog().getByText('Save full backup'))
  assert.ok(dialog().getByText('Retry local save'))
  assert.ok(dialog().getByText(/1 session ·/))
  assert.deepEqual((await readData()).history, existing.history)
})
test('file restore checks the stored revision before replacing the active profile', async () => {
  const existing = await readData()
  const data = { ...blank(), saved: [daily] }
  open()
  click(button('Settings'))
  click(dialog().getByText('Backup & restore'))
  fireEvent.change(dialog().getByLabelText('Choose Range backup'), {
    target: { files: [{ size: 1024, text: async () => JSON.stringify(data) }] },
  })
  click(await dialog().findByText('Restore backup'))
  const store = await openDB('range-v1', 1)
  await store.put('profile', uid(), 'revision')
  store.close()
  click(dialog().getByText('Replace data'))
  await screen.findByText(/Your backup was not applied/)
  assert.equal(screen.queryByText('Backup restored'), null)
  assert.deepEqual((await readData()).saved, existing.saved)
  click(dialog().getByText('Restore backup'))
  click(dialog().getByText('Replace data'))
  assert.ok(await screen.findByText('Backup restored'))
  assert.deepEqual((await readData()).saved, [daily])
  assert.ok(text('My routines'))
})
test('progress records a side-specific mobility measure on the device', async () => {
  open()
  click(screen.getByRole('navigation').querySelectorAll('button')[3])
  click(text('Knee to wall'))
  click(dialog().getByText('Right'))
  input(dialog().getByPlaceholderText('0.0'), '9.5')
  click(dialog().getByText('Save measurement'))
  await pendingWrites()
  const saved = await readData()
  assert.equal(saved.measures[0].side, 'right')
  assert.equal(saved.measures[0].value, 9.5)
})
test('shared routine opens for review only, respecting current exclusions', async () => {
  const { routineLink } = await import('../src/sharing')
  const link = routineLink(
    { name: 'Shared gym day', id: 'a', items: [toItem(library.get('gym-push-up')!)] },
    location.origin,
  )!
  const d = blank()
  d.prefs.avoid = ['hands']
  history.replaceState(null, '', link)
  render(<Application initial={d} />)
  assert.ok(dialog().getByText('Shared routine'))
  assert.ok(dialog().getByText('Start session').hasAttribute('disabled'))
  assert.equal(d.history.length, 0)
  assert.equal(d.session, null)
  assert.equal(location.hash, '')
})
test('dictated gym set, add set and append movement all preserve the active log', async () => {
  const d = blank()
  d.prefs.speech = false
  d.prefs.sounds = false
  const plan = {
    name: 'Bench',
    items: [{ ...toItem(library.get('gym-bench-press')!), sets: 1 }],
    id: uid(),
  }
  d.session = begin(plan, d.prefs)
  render(<Application initial={d} />)
  click(text('Add set'))
  input(screen.getByLabelText('Type or dictate a set'), '42.5 kg for 5 reps, RPE 7')
  click(text('Apply'))
  click(text(/Log set · 42.5 kg/))
  assert.ok(text('Rest'))
  click(text('Add move'))
  input(dialog().getByLabelText('Search exercises'), 'Lateral neck stretch')
  click(dialog().getByLabelText('Add Lateral neck stretch'))
  await pendingWrites()
  const active = (await readData()).session!
  assert.ok(active.pausedAt)
  assert.equal(active.plan.items[0].sets, 2)
  assert.equal(active.plan.items[1].ex, 'up-neck-tilt')
  assert.equal(active.logs[0].rpe, 7)
  assert.equal(active.logs[0].kg, 42.5)
  assert.equal(active.logs[0].reps, 5)
})
test('weekly schedules use local calendar days and skip existing sessions', async () => {
  const d = blank()
  d.schedule.push({ date: '2027-03-07', id: uid(), plan: daily })
  render(<Application initial={d} />)
  click(text('Daily stretch'))
  click(dialog().getByText('Schedule'))
  input(dialog().getByLabelText('Training date'), '2027-03-07')
  input(dialog().getByLabelText('Repeat'), '4')
  click(dialog().getByText('Schedule Full body reset'))
  await pendingWrites()
  const saved = await readData()
  assert.deepEqual(
    saved.schedule.map((x) => x.date),
    ['2027-03-07', '2027-03-14', '2027-03-21', '2027-03-28'],
  )
})
test('shared floor routine can be safely adapted and saved as a copy', async () => {
  const { routineLink } = await import('../src/sharing')
  const link = routineLink(
    { name: 'Stretch', id: 'a', items: [toItem(library.get('up-child')!)] },
    location.origin,
  )!
  const d = blank()
  d.prefs.avoid = ['knees']
  history.replaceState(null, '', link)
  render(<Application initial={d} />)
  assert.ok(dialog().getByText('Start session').hasAttribute('disabled'))
  click(dialog().getByText('Make shoes only'))
  click(dialog().getByText('Use copy'))
  assert.ok(!dialog().getByText('Start session').hasAttribute('disabled'))
  click(dialog().getByLabelText('Save routine'))
  await pendingWrites()
  const copy = (await readData()).saved[0]
  assert.ok(copy.filters!.avoid.includes('head'))
  assert.notEqual(copy.items[0].ex, 'up-child')
})
test('dictated past sets require review and save a single side only once', async () => {
  open()
  click(text('Log workout'))
  click(dialog().getByText('Log a past session'))
  input(
    dialog().getByLabelText('Describe completed movements'),
    'Yesterday I did bench press 2 sets of 8 at 45 kg, then calf stretch 30 seconds left only',
  )
  assert.ok(dialog().getByText('Confirm completed sets').hasAttribute('disabled'))
  click(dialog().getByText('Fill sets'))
  assert.equal((dialog().getByLabelText('Weight') as HTMLInputElement).value, '45')
  assert.ok(dialog().getByText('Left').getAttribute('aria-pressed'))
  click(dialog().getByText('Confirm completed sets'))
  await pendingWrites()
  const latest = (await readData()).history[0]
  assert.equal(latest.logs.length, 3)
  assert.equal(latest.logs.at(-1)?.side, 'left')
  assert.equal(latest.logs[0].kg, 45)
})
test('a direct movement link opens a guide even when a personal exclusion prevents starting', async () => {
  const data = blank()
  data.prefs.avoid = ['hands']
  history.replaceState(null, '', '/#exercise=gym-push-up')
  render(<Application initial={data} />)
  assert.ok(dialog().getByText('Push-up'))
  assert.ok(dialog().getByText('Start').hasAttribute('disabled'))
  assert.equal(location.hash, '#explore')
  click(dialog().getByLabelText('Full screen'))
  assert.ok(dialog().getByLabelText('Exit full screen'))
  fireEvent.keyDown(window, { key: 'Escape' })
  assert.ok(dialog().getByLabelText('Full screen'))
  assert.ok(!document.querySelector<HTMLElement>('.sheet-wrap')?.inert)
})
test('fullscreen session retains timer, pause, extra time and resume controls', async () => {
  open()
  click(text('Start session'))
  click(screen.getByLabelText('Full screen'))
  assert.ok(dialog().getByRole('timer'))
  click(dialog().getByText('Pause'))
  const before = dialog().getByRole('timer').textContent
  click(dialog().getByLabelText('Add ten seconds'))
  assert.notEqual(dialog().getByRole('timer').textContent, before)
  click(dialog().getByText('Resume'))
  click(dialog().getByLabelText('Exit full screen'))
  assert.equal(screen.queryAllByRole('dialog').length, 0)
  click(button('Pause'))
  await pendingWrites()
  const active = (await readData()).session
  assert.ok(active?.pausedAt)
  assert.equal(active.stageMs, 20000)
})
test('a complete rare routine advances hands-free, cues both sides and saves once to local storage', async (t) => {
  const spoken: string[] = []
  const voices: string[] = []
  const synthesis = {
    speak: ({ text, voice }: { text: string; voice?: { lang: string } }) => {
      if (text.trim()) voices.push(voice?.lang ?? '')
      spoken.push(text)
    },
    cancel: () => spoken.push('[cancel]'),
    getVoices: () => [
      { localService: false, lang: 'en-US' },
      { localService: true, lang: 'en-GB' },
    ],
  }
  const saved = new Map<string, PropertyDescriptor | undefined>()
  for (const [k, v] of Object.entries({
    speechSynthesis: synthesis,
    SpeechSynthesisUtterance: class {
      constructor(public text: string) {}
    },
  })) {
    saved.set(k, Object.getOwnPropertyDescriptor(globalThis, k))
    Object.defineProperty(globalThis, k, { configurable: true, value: v })
  }
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: synthesis })
  // Only virtualize the workout's clock and heartbeat. The React tree,
  // storage queue, side cues and save path all run as normal.
  t.mock.timers.enable({ apis: ['Date', 'setInterval'], now: Date.parse('2026-04-04T14:00:00Z') })
  try {
    const data = blank()
    data.prefs.sounds = false
    history.replaceState(null, '', '/#routine=rare')
    render(<Application initial={data} />)
    click(dialog().getByRole('button', { name: 'Start session' }))
    for (let second = 0; second < 362; second++) {
      await act(async () => {
        t.mock.timers.tick(1000)
      })
    }
    assert.ok(dialog().getByText('Session complete'))
    assert.equal(spoken.filter((v) => v.startsWith('Switch sides')).length, 2)
    assert.equal(spoken.filter((v) => v.startsWith('Get ready')).length, 7)
    assert.equal(spoken.filter((v) => v.startsWith('Session complete')).length, 1)
    assert.equal(spoken.at(-1), 'Session complete.')
    assert.ok(voices.length > 0 && voices.every((v) => v === 'en-GB'))
    await pendingWrites()
    const result = await readData()
    assert.equal(result.session, null)
    assert.equal(result.history.length, 1)
    assert.ok(result.history[0].seconds >= 360 && result.history[0].seconds <= 361)
    assert.equal(result.history[0].logs.length, 9)
    assert.equal(result.history[0].logs.filter((l) => l.side === 'left').length, 2)
    assert.equal(result.history[0].logs.filter((l) => l.side === 'right').length, 2)
  } finally {
    cleanup()
    t.mock.timers.reset()
    for (const [k, v] of saved) {
      if (v) Object.defineProperty(globalThis, k, v)
      else Reflect.deleteProperty(globalThis, k)
    }
    Reflect.deleteProperty(window, 'speechSynthesis')
  }
})
test('online coach only sends eligible moves and one opted-in summary, with private data left out', async (t) => {
  const sent: any[] = []
  t.mock.method(globalThis, 'fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
    if (String(input) === '/api/access')
      return Response.json({ owner: true, signedIn: true, ready: true })
    if (String(input) !== '/api/coach') throw Error('Unexpected request')
    const request = JSON.parse(String(init?.body))
    sent.push(request)
    return Response.json({
      plan: {
        name: 'Mock flow ' + sent.length,
        items: [{ id: request.candidates[0].id, sets: 1, reps: 1, seconds: 20, rest: 0 }],
      },
      usage: { input: 120, output: 40 },
    })
  })
  const d = blank()
  d.stars = ['lo-draw-bow', 'up-side-bend', 'up-child']
  d.prefs.hidden = ['up-side-bend']
  d.history = [
    {
      id: 'secret-session-id',
      name: 'personal title',
      note: 'private note',
      source: 'session',
      seconds: 120,
      start: Date.now() - 400000,
      plan: daily,
      logs: [
        {
          ex: 'up-neck-tilt',
          index: 0,
          round: 1,
          side: 'left',
          kg: 0,
          reps: 0,
          secs: 30,
          tag: 'Working',
          note: 'secret set note',
        },
      ],
    },
  ]
  render(<Application initial={d} />)
  click(text('Build with AI'))
  await screen.findByRole('switch', { name: /Use online coach/ })
  assert.equal(sent.length, 0)
  input(screen.getByPlaceholderText(/15 min hips/), 'Only my favorites, dirty floor')
  click(button('Build workout'))
  await screen.findByText('Mock flow 1')
  assert.deepEqual(
    sent[0].candidates.map((c: any) => c.id),
    ['lo-draw-bow'],
  )
  assert.ok(!('summary' in sent[0]))
  assert.ok(!('onlyFavorites' in sent[0].filters))
  assert.ok(!('exclude' in sent[0].filters))
  click(screen.getByRole('switch', { name: /Include recent training/ }))
  click(button('Update'))
  await screen.findByText('Mock flow 2')
  assert.equal(sent[1].summary.length, 1)
  assert.deepEqual(Object.keys(sent[1].summary[0]).sort(), ['date', 'duration', 'sets', 'targets'])
  click(button('Update'))
  await screen.findByText('Mock flow 3')
  assert.ok(!('summary' in sent[2]))
  assert.doesNotMatch(
    JSON.stringify(sent),
    /secret-session|personal title|secret set note|private note|up-neck-tilt|up-side-bend|up-child/,
  )
  await pendingWrites()
  assert.equal((await readData()).usage.length, 3)
})

test('ChatGPT sync waits for consent and restores a cloud profile after confirmation', async () => {
  const original = globalThis.fetch,
    confirm = w.confirm
  let uploads = 0
  const profile = blank()
  profile.prefs.goal = 6
  const cloud = { account: 'abc', email: 'test@example.com', rev: 'test1', when: Date.now(), profile }
  globalThis.fetch = async (input, init) => {
    if (input !== '/api/profile') return original(input, init)
    if (init?.method === 'PUT') uploads++
    return Response.json(
      (init?.headers as Record<string, string>)?.['X-Range-Version'] === cloud.rev
        ? { ...cloud, profile: null, unchanged: true }
        : cloud,
    )
  }
  try {
    await readData()
    history.replaceState(null, '', '/#account')
    render(<Application initial={blank()} />)
    await screen.findByText('Use cloud copy')
    assert.equal(localStorage.getItem('range-cloud-v1'), null)
    w.confirm = () => false
    click(text('Use cloud copy'))
    assert.equal(localStorage.getItem('range-cloud-v1'), null)
    w.confirm = () => true
    click(text('Use cloud copy'))
    await waitFor(() => assert.ok(localStorage.getItem('range-cloud-v1')), { timeout: 3500 })
    assert.equal((await readData()).prefs.goal, 6)
    assert.equal(uploads, 0)
  } finally {
    localStorage.removeItem('range-cloud-v1')
    globalThis.fetch = original
    w.confirm = confirm
  }
})
test('a linked phone uploads saved offline edits on reconnect and stops after unlink', async () => {
  const { renderHook } = await import('@testing-library/react')
  const { useSync } = await import('../src/sync')
  const original = globalThis.fetch
  let rev = '',
    writes = 0,
    goal = 0
  globalThis.fetch = async (_, init) => {
    if (init?.method === 'PUT') {
      const body = JSON.parse(String(init.body))
      if (body.rev !== rev) return Response.json({}, { status: 409 })
      rev = String(++writes)
      goal = body.profile.prefs.goal
    }
    return Response.json({ account: 'test', rev, when: Date.now(), profile: null, unchanged: !!rev })
  }
  try {
    const props = { data: blank(), online: true, ready: true }
    const hook = renderHook(({ data, online, ready }) => useSync(data, ready, online, true, () => {}), {
      initialProps: props,
    })
    await waitFor(() => assert.ok(hook.result.current.remote))
    assert.equal(writes, 0)
    await act(async () => hook.result.current.run('push'))
    assert.equal(writes, 1)
    const updated = blank()
    updated.prefs.goal = 7
    hook.rerender({ data: updated, online: false, ready: true })
    await act(async () => hook.result.current.run())
    assert.equal(writes, 1)
    hook.rerender({ data: updated, online: true, ready: false })
    await act(async () => hook.result.current.run())
    assert.equal(writes, 1)
    hook.rerender({ data: updated, online: true, ready: true })
    await waitFor(() => assert.equal(goal, 7))
    assert.equal(writes, 2)
    act(() => hook.result.current.off())
    assert.equal(localStorage.getItem('range-cloud-v1'), null)
    hook.unmount()
  } finally {
    globalThis.fetch = original
    localStorage.removeItem('range-cloud-v1')
  }
})

test('pinned Coach preferences and disliked families persist after relaunch', async () => {
  open()
  click(text('Build with AI'))
  input(
    screen.getByPlaceholderText(/15 min hips/),
    '12 min rare standing stretches, dirty floor, I hate lunges',
  )
  click(button('Build workout'))
  click(text(/Always avoid ·/))
  assert.ok(dialog().getAllByRole('switch').length > 1)
  click(dialog().getByRole('button', { name: /Always avoid .* exercises/ }))
  click(text('Remember preferences'))
  await pendingWrites()
  const d = await readData()
  assert.ok(d.prefs.hidden.includes('gym-reverse-lunge'))
  assert.equal(d.prefs.coachDefaults?.minutes, 12)
  cleanup()
  history.replaceState(null, '', '/#coach')
  render(<Application initial={d} />)
  assert.ok(screen.getByText('Update defaults'))
  assert.equal(screen.getByRole('switch', { name: /Dirty floor/ }).getAttribute('aria-checked'), 'true')
  click(text('Forget saved defaults'))
  await pendingWrites()
  const next = await readData()
  assert.equal(next.prefs.coachDefaults, undefined)
  assert.ok(next.prefs.hidden.includes('gym-reverse-lunge'))
})
test('swaps in a session are ranked, pause the timer and can permanently exclude the original', async () => {
  const d = blank()
  d.prefs.speech = false
  d.prefs.sounds = false
  const e = library.get('up-side-bend')!
  d.session = begin({ id: uid(), name: 'Test', items: [toItem(e)] }, d.prefs)
  render(<Application initial={d} />)
  click(text('Swap exercise'))
  assert.ok(dialog().getByText(/Best fit/))
  click(dialog().getByRole('switch', { name: /Avoid this exercise/ }))
  click(dialog().getAllByLabelText(/^Use /)[0])
  assert.ok(text('Resume'))
  await pendingWrites()
  const next = await readData()
  assert.ok(next.prefs.hidden.includes(e.id))
  const x = library.get(next.session!.plan.items[0].ex)!
  assert.notEqual(x.id, e.id)
  assert.ok(x.primary.some((m) => e.primary.includes(m)))
  assert.equal(next.session!.logs.length, 0)
})
test('gym setup is manual, prior weights and next set tips opt in separately', async () => {
  open()
  click(button('Settings'))
  click(text('Gym & weights'))
  const progression = dialog().getByRole('switch', { name: /Automatic progression/ })
  assert.equal(progression.getAttribute('aria-checked'), 'false')
  click(progression)
  assert.equal(
    dialog()
      .getByRole('switch', { name: /Next set tips/ })
      .getAttribute('aria-checked'),
    'false',
  )
  click(text('Add gym'))
  input(dialog().getByLabelText('Gym name'), 'Small gym')
  click(dialog().getByText('Dumbbells'))
  click(dialog().getByText('Bench'))
  click(dialog().getByText('Save & use gym'))
  await pendingWrites()
  const p = (await readData()).prefs
  assert.equal(p.gyms![0].id, p.activeGym)
  assert.deepEqual(p.gyms![0].gear, ['dumbbells', 'bench'])
  assert.equal(p.progression, true)
  assert.ok(!p.nextSet)
})
test('history can filter gyms and correct a forgotten gym switch without changing active equipment', async () => {
  const d = blank()
  const e = library.get('gym-bench-press')!
  d.prefs.gyms = [
    { id: 'a', name: 'Home', gear: [] },
    { id: 'b', name: 'Office', gear: ['bench'] },
  ]
  d.prefs.activeGym = 'a'
  d.history = ['a', 'b'].map((gymId) => ({
    id: uid(),
    name: 'Session ' + gymId,
    gymId,
    seconds: 120,
    note: '',
    start: Date.now() - 4000,
    source: 'session',
    plan: { name: 'Push', items: [toItem(e)], id: uid() },
    logs: [{ kg: 45, reps: 5, secs: 0, round: 1, index: 0, side: 'both', ex: e.id, tag: 'Working' }],
  }))
  history.replaceState(null, '', '/#progress')
  render(<Application initial={d} />)
  click(text('All history'))
  input(dialog().getByLabelText('Filter by gym'), 'a')
  assert.equal(dialog().queryByText('Session b'), null)
  click(dialog().getByText('Session a'))
  click(dialog().getByText('Edit'))
  input(dialog().getByLabelText('Session gym'), 'b')
  click(dialog().getByText('Save changes'))
  click(dialog().getByLabelText('Back'))
  assert.ok(dialog().getByText('No sessions found'))
  input(dialog().getByLabelText('Filter by gym'), 'b')
  assert.ok(dialog().getByText('Session a'))
  assert.ok(dialog().getByText('Session b'))
  await pendingWrites()
  const changed = await readData()
  assert.equal(changed.prefs.activeGym, 'a')
  assert.ok(changed.history.every((h) => h.gymId === 'b' && h.logs[0].kg === 45))
})
test('scheduling a four-week PPL block preserves existing entries and stops duplicates', async () => {
  history.replaceState(null, '', '/#programs')
  open()
  click(dialog().getByRole('button', { name: 'Push / pull / legs · 3 days' }))
  click(dialog().getByText('Schedule 12 sessions'))
  await pendingWrites()
  const d = await readData()
  assert.equal(d.schedule.length, 12)
  cleanup()
  history.replaceState(null, '', '/#programs')
  render(<Application initial={d} />)
  click(dialog().getByRole('button', { name: 'Push / pull / legs · 3 days' }))
  assert.ok(dialog().getByText(/Already scheduled on/))
  assert.ok(dialog().getByText('Schedule 12 sessions').hasAttribute('disabled'))
})
test('the 3D focus control and guide muscle map share state', async () => {
  const e = library.get('gym-goblet-squat')!
  history.replaceState(null, '', '/#exercise=' + e.id)
  open()
  const focus = dialog().getByLabelText('Highlighted muscles') as HTMLSelectElement
  input(focus, 'secondary')
  click(dialog().getByText('Muscles'))
  const secondary = dialog().getByRole('button', { name: /^Secondary / })
  assert.equal(secondary.getAttribute('aria-pressed'), 'true')
  click(secondary)
  assert.equal(focus.value, 'both')
  click(dialog().getByRole('button', { name: /^Primary / }))
  assert.equal(focus.value, 'primary')
})
test('one-time review stays local and muscle trends support role selection', async () => {
  const d = blank()
  const e = library.get('gym-bench-press')!
  d.history = [
    {
      id: uid(),
      name: 'Day',
      seconds: 120,
      note: 'personal data',
      start: Date.now() - 4000,
      source: 'session',
      plan: { name: 'Push', items: [toItem(e)], id: uid() },
      logs: [{ kg: 45, reps: 5, secs: 0, round: 1, index: 0, side: 'both', ex: e.id, tag: 'Working' }],
    },
  ]
  history.replaceState(null, '', '/#progress')
  const original = globalThis.fetch
  let requests = 0
  globalThis.fetch = async () => {
    requests++
    throw Error('offline')
  }
  try {
    render(<Application initial={d} />)
    click(text('Training review'))
    assert.equal(dialog().queryByText('What stands out'), null)
    click(dialog().getByText('Analyze my history once'))
    assert.ok(dialog().getByText('What stands out'))
    click(dialog().getByText('Clear this review'))
    assert.equal(dialog().queryByText('What stands out'), null)
    click(dialog().getByLabelText('Back'))
    input(screen.getByLabelText('Select muscle'), e.secondary[0])
    click(button('Secondary'))
    assert.ok(text(/225 kg volume/))
    assert.equal(requests, 0)
  } finally {
    globalThis.fetch = original
  }
})
test('a recommended load can be undone and a subsequent swap clears the prior weight field', async () => {
  const d = blank()
  d.prefs.progression = true
  d.prefs.speech = false
  d.prefs.sounds = false
  const e = library.get('gym-bench-press')!
  const item = { ...toItem(e), kg: 50, reps: 8, sets: 2 }
  const plan = { name: 'Bench', items: [item], id: uid() }
  d.history = [3, 7].map((n) => ({
    id: uid(),
    start: Date.now() - n * 86400000,
    plan,
    name: 'Bench',
    seconds: 120,
    source: 'session',
    note: '',
    logs: [1, 2].map((round) => ({
      kg: 50,
      reps: 8,
      tag: 'Working',
      rpe: 7,
      secs: 0,
      round,
      index: 0,
      side: 'both',
      ex: e.id,
    })),
  }))
  d.session = begin(plan, d.prefs)
  render(<Application initial={d} />)
  assert.ok(text(/Log set · 51.25 kg/))
  click(text('Undo'))
  assert.ok(text(/Log set · 50 kg/))
  click(text('Swap exercise'))
  click(dialog().getAllByLabelText(/^Use /)[0])
  assert.ok(text(/Log set ×/))
  assert.equal(screen.queryByText(/Log set · 50 kg/), null)
})
