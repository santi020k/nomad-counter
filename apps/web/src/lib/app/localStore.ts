import { isValidIsoDate } from '../isoDate'
import { DEFAULT_THRESHOLD_DAYS, DEFAULT_WARNING_DAYS } from './dateMath'
import type { HomeCountry, TravelRecords, Trip } from './types'

export const stateKey = 'nomad-counter:state'
/** The original app kept its guest records under these keys. They are read, never changed. */
export const originalTripsKey = 'nomad-counter:trips'
export const originalCountriesKey = 'nomad-counter:home-countries'
/** Receives the saved text before a later save would drop records that cannot be read. */
export const backupKey = 'nomad-counter:backup'

const MAX_DAYS = 366

type Fields = Record<string, unknown>

const isFields = (value: unknown): value is Fields => typeof value === 'object' && value !== null

const readText = (value: unknown): string => (typeof value === 'string' ? value.trim() : '')

const readDays = (value: unknown, fallback: number, minimum: number): number => {
  const days = typeof value === 'number' || readText(value) ? Math.round(Number(value)) : Number.NaN

  return Number.isFinite(days) && days >= minimum && days <= MAX_DAYS ? days : fallback
}

// A stable id for records without one, so the same record keeps it on every read.
const readId = (fields: Fields, index: number): string => readText(fields.id) || `saved_${String(index)}`

const readTrip = (value: unknown, index: number): Trip | undefined => {
  if (!isFields(value)) return undefined

  const entryDate = readText(value.entryDate)
  const exitDate = readText(value.exitDate) || null

  if (!isValidIsoDate(entryDate)) return undefined

  if (exitDate !== null && (!isValidIsoDate(exitDate) || exitDate < entryDate)) return undefined

  return {
    id: readId(value, index),
    countryCode: readText(value.countryCode).toUpperCase(),
    countryName: readText(value.countryName),
    entryDate,
    exitDate,
    note: typeof value.note === 'string' && value.note ? value.note : null
  }
}

const readCountry = (value: unknown, index: number): HomeCountry | undefined => {
  if (!isFields(value)) return undefined

  const countryCode = readText(value.countryCode).toUpperCase()

  // Earlier versions could save a threshold without a country. It never applied to anything.
  if (!countryCode) return undefined

  return {
    id: readId(value, index),
    countryCode,
    countryName: readText(value.countryName) || countryCode,
    thresholdDays: readDays(value.thresholdDays, DEFAULT_THRESHOLD_DAYS, 1),
    warningDays: readDays(value.warningDays, DEFAULT_WARNING_DAYS, 0)
  }
}

const isRead = <T>(record: T | undefined): record is T => record !== undefined

const parseJson = (text: string | null): unknown => {
  if (!text) return undefined

  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}

const readList = (value: unknown): unknown[] => (Array.isArray(value) ? value : [])

interface SavedText {
  state: string | null
  trips: string | null
  countries: string | null
}

export interface LoadedRecords extends TravelRecords {
  /** Trips that were saved with unusable dates. They stay in the browser's storage. */
  unreadableTrips: number
}

/** Turns whatever is in storage into records the counter can trust. Kept apart from storage for tests. */
const parseRecords = (saved: SavedText): LoadedRecords => {
  const state = parseJson(saved.state)
  const hasState = isFields(state) && Array.isArray(state.trips)
  const savedTrips = readList(hasState ? state.trips : parseJson(saved.trips))
  const savedCountries = readList(hasState ? state.countries : parseJson(saved.countries))
  const trips = savedTrips.map(readTrip).filter(isRead)
  const countries = savedCountries.map(readCountry).filter(isRead)

  return { countries, trips, unreadableTrips: savedTrips.length - trips.length }
}

const emptyRecords: LoadedRecords = { countries: [], trips: [], unreadableTrips: 0 }

export const readLocalState = (): LoadedRecords => {
  try {
    const state = localStorage.getItem(stateKey)
    const records = parseRecords({
      countries: localStorage.getItem(originalCountriesKey),
      state,
      trips: localStorage.getItem(originalTripsKey)
    })

    if (state && parseJson(state) === undefined) localStorage.setItem(backupKey, state)

    if (state && records.unreadableTrips > 0) localStorage.setItem(backupKey, state)

    return records
  } catch {
    // Storage can be blocked. The counter still works until the page closes.
    return emptyRecords
  }
}

/** Returns false when the browser refuses to save, for example with site data blocked or storage full. */
export const saveLocalState = ({ countries, trips }: TravelRecords): boolean => {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ trips, countries }))

    return true
  } catch {
    return false
  }
}
