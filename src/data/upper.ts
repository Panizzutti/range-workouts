import type {Exercise} from './types'
import {shoulderExercises,shoulderSupport} from './upper-shoulder'
import {chestExercises,assistedExercises} from './upper-chest'
import {spineExercises} from './upper-back'
import {latExercises} from './upper-lats'
import {trunkExercises} from './upper-core'
import {neckExercises} from './upper-neck'
import {armExercises, wristExercises} from './upper-arms'

export const upper: Exercise[] = [
  ...neckExercises, ...wristExercises, ...armExercises,
  ...shoulderExercises, ...shoulderSupport,
  ...chestExercises, ...assistedExercises,
  ...spineExercises,
  ...latExercises,
  ...trunkExercises,
]
