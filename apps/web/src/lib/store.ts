import { readLocalState, saveLocalState, stateKey } from './app/localStore'
import type { TravelRecords, WindowMode } from './app/types'
import { todayIsoDate } from './isoDate'

export interface CounterState extends TravelRecords {
  /** False on the server and until the browser's records have been read. */
  loaded: boolean
  /** False after the browser refused to save. The records then live only in this page. */
  saved: boolean
  today: string
  unreadableTrips: number
  windowMode: WindowMode
}

const initialState: CounterState = {
  countries: [],
  loaded: false,
  saved: true,
  today: '',
  trips: [],
  unreadableTrips: 0,
  windowMode: 'calendar-year'
}

let state = initialState
const listeners = new Set<() => void>()

export const getSnapshot = (): CounterState => state

export const getServerSnapshot = (): CounterState => initialState

const setState = (change: Partial<CounterState>): void => {
  state = { ...state, ...change }

  for (const listener of listeners) listener()
}

const readRecords = (): void => {
  setState({ ...readLocalState(), loaded: true, today: todayIsoDate() })
}

// Another tab saved. A null key means that the whole storage was cleared.
const handleStorage = (event: StorageEvent): void => {
  if (event.key === stateKey || event.key === null) readRecords()
}

// An open stay gains a day at midnight, so check the date whenever the visitor comes back.
const handleReturn = (): void => {
  const today = todayIsoDate()

  if (document.visibilityState === 'visible' && today !== state.today) setState({ today })
}

export const startCounter = (): (() => void) => {
  readRecords()

  window.addEventListener('storage', handleStorage)
  document.addEventListener('visibilitychange', handleReturn)
  window.addEventListener('focus', handleReturn)

  return () => {
    window.removeEventListener('storage', handleStorage)
    document.removeEventListener('visibilitychange', handleReturn)
    window.removeEventListener('focus', handleReturn)
  }
}

export const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener)

  return () => void listeners.delete(listener)
}

/** Applies a change to the newest saved records, so two open tabs do not overwrite each other. */
export const updateRecords = (change: (records: TravelRecords) => TravelRecords): void => {
  const current = state.saved ? readLocalState() : state
  const records = change({ countries: current.countries, trips: current.trips })

  setState({ ...records, saved: saveLocalState(records), today: todayIsoDate() })
}

export const setWindowMode = (windowMode: WindowMode): void => {
  setState({ windowMode })
}
