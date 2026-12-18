import { summarizeLocal } from './app/dateMath'
import { readLocale } from './app/i18n'
import { readLocalState } from './app/localStore'
import type { State } from './app/types'

const initial: State = {
  countries: [],
  locale: 'en',
  trips: [],
  summary: [],
  windowLabel: 'Current calendar year',
  windowMode: 'calendar-year'
}

let _state: State = { ...initial }
const _listeners = new Set<() => void>()

export const getSnapshot = (): State => _state

export const subscribe = (fn: () => void): (() => void) => {
  _listeners.add(fn)
  return () => void _listeners.delete(fn)
}

export const setState = (updater: (prev: State) => State): void => {
  _state = updater(_state)
  _listeners.forEach(fn => {
    fn()
  })
}

export const initStoreFromLocal = (): void => {
  const { trips, countries } = readLocalState()
  const local = summarizeLocal(trips, countries, _state.windowMode)
  setState(() => ({
    ..._state,
    countries,
    locale: readLocale(),
    trips,
    summary: local.summary,
    windowLabel: local.windowLabel
  }))
}
