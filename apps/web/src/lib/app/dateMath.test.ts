import { describe, expect, it } from 'vitest'

import { countingWindow, otherTripYears, summarizeLocal, tripDays } from './dateMath'
import type { CountrySummary, HomeCountry, Trip, WindowMode } from './types'

const today = '2026-12-24'

const trip = (entryDate: string, exitDate: string | null, countryCode = 'ES'): Trip => ({
  id: `${countryCode}-${entryDate}`,
  countryCode,
  countryName: countryCode === 'ES' ? 'Spain' : 'Portugal',
  entryDate,
  exitDate,
  note: null
})

const threshold = (thresholdDays: number, warningDays: number, countryCode = 'ES'): HomeCountry => ({
  id: countryCode,
  countryCode,
  countryName: 'Spain',
  thresholdDays,
  warningDays
})

const summaryFor = (
  trips: Trip[],
  {
    countries = [],
    date = today,
    mode = 'calendar-year' as WindowMode
  }: {
    countries?: HomeCountry[]
    date?: string
    mode?: WindowMode
  } = {}
): CountrySummary | undefined =>
  summarizeLocal(trips, countries, mode, date).find(({ countryCode }) => countryCode === 'ES')

const daysFor = (...parameters: Parameters<typeof summaryFor>): number | undefined =>
  summaryFor(...parameters)?.daysPresent

describe('countingWindow', () => {
  it('covers the whole current year', () => {
    expect(countingWindow('calendar-year', today)).toEqual({ startDate: '2026-01-01', endDate: '2026-12-31' })
  })

  it('covers a chosen year', () => {
    expect(countingWindow('year-2024', today)).toEqual({ startDate: '2024-01-01', endDate: '2024-12-31' })
  })

  it.each([
    ['2026-12-24', '2025-12-25'],
    ['2024-02-29', '2023-03-02'],
    ['2025-02-28', '2024-03-01']
  ])('covers 365 days that end on %s', (date, startDate) => {
    expect(countingWindow('rolling-365', date)).toEqual({ startDate, endDate: date })
  })
})

describe('summarizeLocal', () => {
  it('counts the entry and the exit day', () => {
    expect(daysFor([trip('2026-03-06', '2026-03-09')])).toBe(4)
    expect(daysFor([trip('2026-03-06', '2026-03-06')])).toBe(1)
  })

  it('counts a shared day once in the same country', () => {
    expect(daysFor([trip('2026-03-01', '2026-03-05'), trip('2026-03-05', '2026-03-08')])).toBe(8)
  })

  it('counts a travel day in both countries', () => {
    const summary = summarizeLocal(
      [trip('2026-03-03', '2026-03-06', 'PT'), trip('2026-03-06', '2026-03-09')],
      [],
      'calendar-year',
      today
    )

    expect(summary.map(({ countryCode, daysPresent }) => [countryCode, daysPresent])).toEqual([
      ['PT', 4],
      ['ES', 4]
    ])
  })

  it.each([
    ['partly overlapping trips', [trip('2026-05-01', '2026-05-10'), trip('2026-05-08', '2026-05-15')], 15],
    ['a trip inside another', [trip('2026-05-01', '2026-05-31'), trip('2026-05-10', '2026-05-12')], 31],
    [
      'a short trip that hides a later overlap',
      [trip('2026-05-01', '2026-05-31'), trip('2026-05-02', '2026-05-03'), trip('2026-05-20', '2026-06-02')],
      33
    ],
    ['the same trip twice', [trip('2026-05-01', '2026-05-10'), trip('2026-05-01', '2026-05-10')], 10],
    ['trips saved out of order', [trip('2026-07-01', '2026-07-05'), trip('2026-02-01', '2026-02-05')], 10]
  ])('counts %s', (_, trips, days) => {
    expect(daysFor(trips)).toBe(days)
  })

  it('cuts a trip at the edges of the year', () => {
    const newYear = [trip('2025-12-20', '2026-01-10')]

    expect(daysFor(newYear)).toBe(10)
    expect(daysFor(newYear, { mode: 'year-2025' })).toBe(12)
  })

  it('counts a trip that covers more than the whole year', () => {
    const long = [trip('2023-06-01', '2025-06-01')]

    expect(daysFor(long, { mode: 'year-2024' })).toBe(366)
    expect(daysFor(long, { mode: 'year-2025' })).toBe(152)
    expect(daysFor(long)).toBe(0)
  })

  it('counts the leap day', () => {
    expect(daysFor([trip('2024-02-01', '2024-03-01')], { mode: 'year-2024' })).toBe(30)
    expect(daysFor([trip('2025-02-01', '2025-03-01')], { mode: 'year-2025' })).toBe(29)
  })

  it('moves the 365-day window with today', () => {
    const lastWinter = [trip('2025-12-20', '2025-12-31')]

    expect(daysFor(lastWinter, { mode: 'rolling-365' })).toBe(7)
    expect(daysFor(lastWinter, { date: '2026-12-31', mode: 'rolling-365' })).toBe(0)
    expect(daysFor(lastWinter, { date: '2026-12-30', mode: 'rolling-365' })).toBe(1)
  })

  it('never counts more than 365 days in the 365-day window', () => {
    expect(daysFor([trip('2020-01-01', null)], { mode: 'rolling-365' })).toBe(365)
  })

  it('counts an open stay through today', () => {
    expect(daysFor([trip('2026-12-01', null)])).toBe(24)
    expect(daysFor([trip('2025-12-01', null)])).toBe(358)
    expect(daysFor([trip(today, null)])).toBe(1)
  })

  it('does not count an open stay that has not started', () => {
    expect(daysFor([trip('2026-12-30', null)])).toBe(0)
  })

  it('separates planned days from past days', () => {
    expect(summaryFor([trip('2026-12-20', '2026-12-28')])).toMatchObject({ daysPlanned: 4, daysPresent: 9 })
    expect(summaryFor([trip('2026-12-20', today)])).toMatchObject({ daysPlanned: 0, daysPresent: 5 })
    expect(summaryFor([trip('2026-12-25', '2026-12-28'), trip('2026-12-27', '2026-12-31')])).toMatchObject({
      daysPlanned: 7,
      daysPresent: 7
    })
  })

  it.each([
    [168, 'ok', 15],
    [169, 'warning', 14],
    [182, 'warning', 1],
    [183, 'reached', 0],
    [184, 'exceeded', -1]
  ])('describes %i days against the default threshold', (days, exposureLevel, daysRemaining) => {
    const exitDate = new Date(Date.UTC(2026, 0, days)).toISOString().slice(0, 10)

    expect(summaryFor([trip('2026-01-01', exitDate)])).toMatchObject({
      daysPresent: days,
      daysRemaining,
      exposureLevel,
      thresholdDays: 183,
      warningDays: 14
    })
  })

  it('uses the threshold of a tracked country', () => {
    const stay = [trip('2026-01-01', '2026-03-31')]

    expect(summaryFor(stay, { countries: [threshold(90, 0)] })).toMatchObject({ exposureLevel: 'reached' })
    expect(summaryFor(stay, { countries: [threshold(91, 0)] })).toMatchObject({ exposureLevel: 'ok' })
    expect(summaryFor(stay, { countries: [threshold(91, 1)] })).toMatchObject({ exposureLevel: 'warning' })
    expect(summaryFor(stay, { countries: [threshold(89, 0)] })).toMatchObject({ exposureLevel: 'exceeded' })
  })

  it('lists a tracked country without trips', () => {
    expect(summaryFor([], { countries: [threshold(90, 10)] })).toMatchObject({ daysPresent: 0, exposureLevel: 'ok' })
  })

  it('leaves out trips that have no country', () => {
    expect(summarizeLocal([trip('2026-03-01', '2026-03-05', '')], [], 'calendar-year', today)).toEqual([])
  })
})

describe('tripDays', () => {
  it('counts the whole trip, outside the chosen period too', () => {
    expect(tripDays(trip('2025-12-20', '2026-01-10'), today)).toBe(22)
    expect(tripDays(trip('2026-12-01', null), today)).toBe(24)
    expect(tripDays(trip('2026-12-30', null), today)).toBe(0)
  })
})

describe('otherTripYears', () => {
  it('lists each year with travel days, newest first', () => {
    expect(otherTripYears([trip('2023-12-30', '2025-01-02'), trip('2026-02-01', null)], today)).toEqual([
      2025, 2024, 2023
    ])
    expect(otherTripYears([trip('2026-12-30', '2027-01-04')], today)).toEqual([2027])
    expect(otherTripYears([], today)).toEqual([])
  })
})
