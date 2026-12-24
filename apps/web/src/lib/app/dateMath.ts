import { fromDayNumber, inclusiveCalendarDays, toDayNumber } from '../isoDate'
import type { CountrySummary, ExposureLevel, HomeCountry, Trip, WindowMode } from './types'

export const DEFAULT_THRESHOLD_DAYS = 183
export const DEFAULT_WARNING_DAYS = 14

const FIRST_LISTED_YEAR = 1900

interface CountingWindow {
  startDate: string
  endDate: string
}

const yearOf = (date: string): number => Number(date.slice(0, 4))

export const countingWindow = (mode: WindowMode, today: string): CountingWindow => {
  if (mode === 'rolling-365') return { startDate: fromDayNumber(toDayNumber(today) - 364), endDate: today }

  const year = mode === 'calendar-year' ? today.slice(0, 4) : mode.slice('year-'.length)

  return { startDate: `${year}-01-01`, endDate: `${year}-12-31` }
}

/** The years other than the current one that hold at least one travel day, newest first. */
export const otherTripYears = (trips: readonly Trip[], today: string): number[] => {
  const years = new Set<number>()

  for (const trip of trips) {
    const lastYear = yearOf(trip.exitDate ?? today)

    for (let year = Math.max(yearOf(trip.entryDate), FIRST_LISTED_YEAR); year <= lastYear; year++) years.add(year)
  }

  years.delete(yearOf(today))

  return [...years].sort((a, b) => b - a)
}

/** Calendar days in one trip. An open stay runs through today and has no days before it starts. */
export const tripDays = (trip: Trip, today: string): number =>
  Math.max(0, inclusiveCalendarDays(trip.entryDate, trip.exitDate ?? today))

interface DayRange {
  start: number
  end: number
}

const clippedRange = (trip: Trip, window: CountingWindow, today: string): DayRange | undefined => {
  const start = Math.max(toDayNumber(trip.entryDate), toDayNumber(window.startDate))
  const end = Math.min(toDayNumber(trip.exitDate ?? today), toDayNumber(window.endDate))

  return start <= end ? { start, end } : undefined
}

/** Counts each calendar day once, however many trips cover it. */
const countDays = (ranges: readonly DayRange[], today: number): { days: number; planned: number } => {
  let days = 0
  let planned = 0
  let lastCounted = Number.NEGATIVE_INFINITY

  for (const range of [...ranges].sort((a, b) => a.start - b.start)) {
    const start = Math.max(range.start, lastCounted + 1)

    if (start > range.end) continue

    days += range.end - start + 1
    planned += Math.max(0, range.end - Math.max(start, today + 1) + 1)
    lastCounted = range.end
  }

  return { days, planned }
}

const exposureFor = (daysRemaining: number, warningDays: number): ExposureLevel => {
  if (daysRemaining < 0) return 'exceeded'

  if (daysRemaining === 0) return 'reached'

  return daysRemaining <= warningDays ? 'warning' : 'ok'
}

/** Country totals for one window. Trips saved without a country cannot be counted, so they are left out. */
export const summarizeLocal = (
  trips: readonly Trip[],
  countries: readonly HomeCountry[],
  mode: WindowMode,
  today: string
): CountrySummary[] => {
  const window = countingWindow(mode, today)
  const tracked = new Map(countries.map(country => [country.countryCode, country]))
  const names = new Map<string, string>()
  const ranges = new Map<string, DayRange[]>()

  for (const trip of trips) {
    if (!trip.countryCode) continue

    names.set(trip.countryCode, trip.countryName)

    const range = clippedRange(trip, window, today)

    if (range) ranges.set(trip.countryCode, [...(ranges.get(trip.countryCode) ?? []), range])
  }

  for (const country of countries) names.set(country.countryCode, country.countryName)

  return [...names]
    .map(([countryCode, countryName]) => {
      const { days, planned } = countDays(ranges.get(countryCode) ?? [], toDayNumber(today))
      const thresholdDays = tracked.get(countryCode)?.thresholdDays ?? DEFAULT_THRESHOLD_DAYS
      const warningDays = tracked.get(countryCode)?.warningDays ?? DEFAULT_WARNING_DAYS
      const daysRemaining = thresholdDays - days

      return {
        countryCode,
        countryName,
        daysPlanned: planned,
        daysPresent: days,
        daysRemaining,
        exposureLevel: exposureFor(daysRemaining, warningDays),
        thresholdDays,
        warningDays
      }
    })
    .sort((a, b) => b.daysPresent - a.daysPresent || a.countryName.localeCompare(b.countryName))
}
