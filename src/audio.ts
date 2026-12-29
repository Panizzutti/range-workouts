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
    const voice = speechSynthesis.getVoices().find((v) => v.localService && v.lang === 'en-US')
    if (voice) msg.voice = voice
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
  switch (t.kind) {
    case 'prepare':
      return 'Get ready. ' + e.name + side + '. ' + (t.seconds >= 8 ? guide.setup.split(/[.!?]/)[0] : '')
    case 'switch':
      return 'Switch sides.'
    case 'rest':
      return 'Rest. ' + (next ? 'Up next, ' + next.name : '')
    case 'hold':
      return (
        (e.kind === 'static' ? 'Hold' : 'Begin') +
        side +
        '. ' +
        (t.seconds >= 15 ? guide.breathe.split(/[.!?]/)[0] : '')
      )
    case 'set':
      return e.name + side + '. Set ' + t.round
  }
}
