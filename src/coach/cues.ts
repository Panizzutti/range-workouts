import type { Exercise } from '../data/types'

/** Poses and instructions are authored for the left side first. */
export function sideText(text: string, right: boolean) {
  if (!right) return text
  return text.replace(/\b(left|right)\b(?![ -]angles?\b)/gi, (word) => {
    const swapped = word.toLowerCase() === 'left' ? 'right' : 'left'
    return word[0] === word[0].toUpperCase() ? swapped[0].toUpperCase() + swapped.slice(1) : swapped
  })
}
export function sideGuide(e: Exercise, right: boolean) {
  const cue = (s: string) => sideText(s, e.unilateral && right)
  return {
    setup: cue(e.setup),
    move: cue(e.move),
    breathe: cue(e.breathe),
    avoid: cue(e.avoid),
    easier: cue(e.easier),
  }
}
