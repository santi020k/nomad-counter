import type { HomeCountry, Trip } from './types'

const stateKey = 'nomad-counter:state'
const tripsKey = 'nomad-counter:trips'
const countriesKey = 'nomad-counter:home-countries'

const readLocal = <T>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key)
    const value: unknown = raw ? JSON.parse(raw) : null
    return Array.isArray(value) ? (value as T) : fallback
  } catch {
    return fallback
  }
}

interface LocalState {
  trips: Trip[]
  countries: HomeCountry[]
}

export const readLocalState = (): LocalState => {
  try {
    const saved = localStorage.getItem(stateKey)
    const state = saved ? (JSON.parse(saved) as Partial<LocalState>) : null

    if (Array.isArray(state?.trips) && Array.isArray(state.countries)) {
      return { trips: state.trips, countries: state.countries }
    }
  } catch {
    // Fall back to the original guest storage keys.
  }

  return {
    trips: readLocal<Trip[]>(tripsKey, []),
    countries: readLocal<HomeCountry[]>(countriesKey, [])
  }
}

export const saveLocalState = (trips: Trip[], countries: HomeCountry[]) => {
  localStorage.setItem(stateKey, JSON.stringify({ trips, countries }))
}
