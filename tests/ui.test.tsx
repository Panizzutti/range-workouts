import 'fake-indexeddb/auto'
import { JSDOM } from 'jsdom'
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
