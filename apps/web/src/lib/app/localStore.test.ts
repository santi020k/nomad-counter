import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  backupKey,
  originalCountriesKey,
  originalTripsKey,
  readLocalState,
  saveLocalState,
  stateKey
} from './localStore'
import type { Trip } from './types'

const trip: Trip = {
  id: 'local_1',
  countryCode: 'CO',
  countryName: 'Colombia',
  entryDate: '2026-01-05',
  exitDate: '2026-06-20',
  note: 'Family visit'
}

const country = { id: 'local_2', countryCode: 'CO', countryName: 'Colombia', thresholdDays: 90, warningDays: 20 }

const saved = new Map<string, string>()

const storage = {
  getItem: (key: string) => saved.get(key) ?? null,
  setItem: (key: string, value: string) => void saved.set(key, value)
}

beforeEach(() => {
  saved.clear()
  vi.stubGlobal('localStorage', storage)
})

describe('readLocalState', () => {
  it('starts empty', () => {
    expect(readLocalState()).toEqual({ countries: [], trips: [], unreadableTrips: 0 })
  })

  it('reads the records of the live version', () => {
    saved.set(stateKey, JSON.stringify({ trips: [trip], countries: [country] }))

    expect(readLocalState()).toEqual({ countries: [country], trips: [trip], unreadableTrips: 0 })
  })

  it('reads guest records of the original app and leaves them unchanged', () => {
    const trips = JSON.stringify([trip])
    const countries = JSON.stringify([country])

    saved.set(originalTripsKey, trips).set(originalCountriesKey, countries)

    const records = readLocalState()

    expect(records).toMatchObject({ countries: [country], trips: [trip] })
    expect(saveLocalState({ countries: [], trips: [] })).toBe(true)
    expect(saved.get(originalTripsKey)).toBe(trips)
    expect(saved.get(originalCountriesKey)).toBe(countries)
  })

  it('does not bring back original records after they were removed', () => {
    saved.set(originalTripsKey, JSON.stringify([trip]))
    saveLocalState({ countries: [], trips: [] })

    expect(readLocalState().trips).toEqual([])
  })

  it('keeps a trip that was saved without a country', () => {
    const blank = { ...trip, countryCode: '', countryName: '' }

    saved.set(stateKey, JSON.stringify({ trips: [blank], countries: [] }))

    expect(readLocalState()).toMatchObject({ trips: [blank], unreadableTrips: 0 })
  })

  it('fills in fields that older records may lack', () => {
    const { countryCode, countryName, entryDate } = trip

    saved.set(
      stateKey,
      JSON.stringify({
        trips: [{ countryCode, countryName, entryDate }],
        countries: [
          { countryCode: 'es', countryName: 'Spain', thresholdDays: '0', warningDays: null },
          { countryCode: '', countryName: '', thresholdDays: 183, warningDays: 14 }
        ]
      })
    )

    expect(readLocalState()).toEqual({
      countries: [{ id: 'saved_0', countryCode: 'ES', countryName: 'Spain', thresholdDays: 183, warningDays: 14 }],
      trips: [{ id: 'saved_0', countryCode, countryName, entryDate, exitDate: null, note: null }],
      unreadableTrips: 0
    })
  })

  it('backs up trips with unusable dates and shows the rest', () => {
    const state = JSON.stringify({
      trips: [trip, { ...trip, entryDate: 'soon' }, { ...trip, exitDate: '2025-01-01' }, null],
      countries: []
    })

    saved.set(stateKey, state)

    expect(readLocalState()).toMatchObject({ trips: [trip], unreadableTrips: 3 })
    expect(saved.get(backupKey)).toBe(state)
  })

  it('backs up text that is not JSON', () => {
    saved.set(stateKey, '{"trips":[')

    expect(readLocalState().trips).toEqual([])
    expect(saved.get(backupKey)).toBe('{"trips":[')
  })

  it('survives blocked storage', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new DOMException('Blocked', 'SecurityError')
      }
    })

    expect(readLocalState()).toEqual({ countries: [], trips: [], unreadableTrips: 0 })
  })
})

describe('saveLocalState', () => {
  it('writes the shape that the live version reads', () => {
    expect(saveLocalState({ countries: [country], trips: [trip] })).toBe(true)
    expect(JSON.parse(saved.get(stateKey) ?? '')).toEqual({ trips: [trip], countries: [country] })
  })

  it('reports a full storage', () => {
    vi.stubGlobal('localStorage', {
      setItem: () => {
        throw new DOMException('Full', 'QuotaExceededError')
      }
    })

    expect(saveLocalState({ countries: [], trips: [] })).toBe(false)
  })
})
