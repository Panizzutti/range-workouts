import type {Exercise} from './types'
import {standing} from './lower-standing'
import {supported} from './lower-supported'
import {seatedChair} from './lower-chair'
import {floor} from './lower-floor'
import {supine} from './lower-supine'
import {kneelingMoves} from './lower-kneeling'
import {rare} from './lower-rare'
import {side} from './lower-side'
import {mobility} from './lower-mobility'

/** Curated, movement-specific lower-body stretches, mobility and releases. */
export const lower:Exercise[]=[
  ...standing, ...supported, ...seatedChair, ...floor,
  ...supine, ...kneelingMoves, ...rare, ...side, ...mobility
]
