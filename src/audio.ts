import { sideGuide } from './coach/cues'
import type { Exercise } from './data/types'
import type { Prefs, Task } from './model'
let audio: AudioContext | undefined
export function prepareAudio(prefs: Prefs) {
  try {
    if (prefs.sounds) {
      if (!audio || audio.state === 'closed') audio = new AudioContext()
      void audio.resume().catch(() => {})
    }
    if (prefs.speech && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(' ')
      utterance.volume = 0
      speechSynthesis.speak(utterance)
    }
  } catch {
    /* Visual countdown remains available when inter-app audio is restricted. */
  }
}
export function silence() {
  if ('speechSynthesis' in window) speechSynthesis.cancel()
}
export function say(text: string) {
  if (!('speechSynthesis' in window) || document.hidden) return false
  try {
    silence()
    const msg = new SpeechSynthesisUtterance(text)
    msg.lang = 'en-US'
    msg.rate = 1
    // Prefer a downloaded voice, including iPhones that only have a local
    // British, Australian or other English variant.
    const voices = speechSynthesis
      .getVoices()
      .filter((v) => v.localService && /^en(?:[-_]|$)/i.test(v.lang))
    const voice = voices.find((v) => /^en[-_]US$/i.test(v.lang)) ?? voices[0]
    if (voice) {
      msg.voice = voice
      msg.lang = voice.lang.replace('_', '-')
    }
    if (speechSynthesis.paused) speechSynthesis.resume()
    speechSynthesis.speak(msg)
    return true
  } catch {
    return false
  }
}
export function ping(frequency = 780, duration = 0.08) {
  try {
    if (!audio || document.hidden) return
    if (audio.state === 'suspended') void audio.resume().catch(() => {})
    const gain = audio.createGain(),
      o = audio.createOscillator(),
      t = audio.currentTime
    o.frequency.value = frequency
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(0.1, t + 0.008)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    o.connect(gain)
    gain.connect(audio.destination)
    o.start()
    o.stop(t + duration + 0.01)
  } catch {}
}
export function cueText(t: Task, e: Exercise, next?: Exercise) {
  const guide = sideGuide(e, t.side === 'right')
  const side = t.side === 'both' ? '' : '. ' + t.side + ' side'
  // Keep the final countdown clear. Only speak complete sentences, so a
  // shortened cue can never lose the end of a caution or instruction.
  const fit = (lead: string, ...cues: string[]) => {
    let text = lead
    for (const sentence of cues) {
      const next = text + ' ' + sentence.trim()
      if (sentence.trim() && next.split(/\s+/).length <= Math.max(0, (t.seconds - 3) * 2.1)) text = next
    }
    return text
  }
  const first = (s: string) => s.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? s
  switch (t.kind) {
    case 'prepare':
      return fit('Get ready. ' + e.name + side + '.', first(guide.setup))
    case 'switch':
      return t.seconds >= 5 ? 'Switch sides. Right side.' : 'Switch sides.'
    case 'rest':
      return fit('Rest.', next ? 'Up next, ' + next.name + '.' : '')
    case 'hold':
      return fit(
        (e.kind === 'static' ? 'Hold' : 'Begin') + side + '.',
        first(guide.move),
        first(guide.breathe),
      )
    case 'set':
      return e.name + side + '. Set ' + t.round
  }
}
