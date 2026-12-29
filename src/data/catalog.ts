import type {Exercise} from './types'
import {upper} from './upper'
import {lower} from './lower'
import {gym} from './gym'

export const exercises:Exercise[]=[...upper,...lower,...gym]
export const library=new Map(exercises.map(x=>[x.id,x]))
export const isGym=(e:Exercise)=>e.kind==='strength'||e.kind==='conditioning'
export const isTimed=(e:Exercise)=>!!e.timed||!isGym(e)
