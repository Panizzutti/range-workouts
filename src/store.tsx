import { createContext, useContext, type Dispatch, type SetStateAction } from 'react'
import type { Exercise, Muscle } from './data/types'
import type { Data, History, Options, Routine } from './model'
export type Page = 'today' | 'explore' | 'coach' | 'progress'
export type View =
  | { kind: 'exercise'; ex: string }
  | { kind: 'plan'; plan: Routine; shared?: boolean }
  | { kind: 'edit'; plan?: Routine; log?: boolean }
  | {
      kind:
        | 'account'
        | 'programs'
        | 'gym'
        | 'insights'
        | 'past'
        | 'settings'
        | 'routines'
        | 'import'
        | 'measures'
        | 'about'
        | 'plates'
        | 'history'
        | 'backups'
        | 'quick'
    }
  | { kind: 'swap'; plan: Routine; index: number; onPick: (e: Exercise) => void }
  | { kind: 'record'; h: History }
  | { kind: 'success'; h: History }
  | { kind: 'measure'; metric?: string }
  | { kind: 'custom'; ex?: string }
  | { kind: 'picker'; onPick: (e: Exercise) => void; allowed?: string[]; selected?: string[] }
  | { kind: 'date'; date: string; plan?: Routine }
  | { kind: 'template'; ex: string }
  | { kind: 'ai-import'; options: Options }
export type RangeContext = {
  sync: ReturnType<typeof import('./sync').useSync>
  d: Data
  set: Dispatch<SetStateAction<Data>>
  map: Map<string, Exercise>
  db: Exercise[]
  page: Page
  go: (p: Page, query?: { muscles?: Muscle[]; prompt?: string; options?: Options }) => void
  show: (v: View) => void
  close: () => void
  replace: (v: View) => void
  clear: () => void
  start: (plan: Routine) => void
  toast: (s: string) => void
  save: (plan: Routine) => void
  favorite: (e: string) => void
  online: boolean
  offlineReady: boolean
  offlineDetail: string
  retryCache: () => void
  saving: boolean
  saveError: string
  retrySave: () => void
  restoreProfile: (data: Data) => Promise<void>
  query: { muscles?: Muscle[]; prompt?: string; options?: Options }
}
export const AppContext = createContext<RangeContext | null>(null)
export function useRange() {
  const store = useContext(AppContext)
  if (!store) throw Error('Missing context')
  return store
}
