import type {Exercise} from './types'
import {gymLegs} from './gym-legs'
import {gymHinge} from './gym-hinge'
import {gymAssistance} from './gym-assistance'
import {gymPress} from './gym-press'
import {gymShoulders} from './gym-shoulders'
import {gymPull} from './gym-pull'
import {gymArms} from './gym-arms'
import {gymCore} from './gym-core'
import {gymConditioning} from './gym-conditioning'
import {gymSpecialty} from './gym-specialty'

export const gym:Exercise[]=[
  ...gymLegs, ...gymHinge, ...gymAssistance, ...gymPress, ...gymShoulders, ...gymPull, ...gymArms, ...gymCore, ...gymConditioning, ...gymSpecialty
]
