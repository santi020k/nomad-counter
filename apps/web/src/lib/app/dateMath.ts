import { endOfYear, format, parseISO, startOfYear, subDays } from 'date-fns'
import { formatIsoDisplayDate, inclusiveCalendarDays, todayIsoDate } from '../isoDate'
import type { CountrySummary, ExposureLevel, HomeCountry, Trip } from './types'

const currentWindow = (mode = 'calendar-year') => {
  const today = todayIsoDate()
  const todayDate = parseISO(today)
  const startDate = mode === 'rolling-365' ? subDays(todayDate, 364) : startOfYear(todayDate)
  const endDate = mode === 'rolling-365' ? today : endOfYear(todayDate)

  return {
    mode,
    startDate: todayIsoDateFromDate(startDate),
    endDate: todayIsoDateFromDate(endDate)
  }
}

const todayIsoDateFromDate = (date: Date | string) => (typeof date === 'string' ? date : format(date, 'yyyy-MM-dd'))

export const todayIso = todayIsoDate

export const inclusiveDays = inclusiveCalendarDays

export const formatDisplayDate = formatIsoDisplayDate

const clippedRange = (trip: Trip, startDate: string, endDate: string) => {
  const exitDate = trip.exitDate ?? todayIso()
  const start = trip.entryDate > startDate ? trip.entryDate : startDate
  const end = exitDate < endDate ? exitDate : endDate

  return start <= end ? { start, end } : undefined
}

export const summarizeLocal = (
  trips: Trip[],
  countries: HomeCountry[],
  windowMode?: string
): {
  summary: CountrySummary[]
  windowLabel: string
} => {
  const window = currentWindow(windowMode)
  const thresholds = new Map(countries.map(country => [country.countryCode, country]))
  const countryNames = new Map<string, string>()
  const ranges = new Map<string, { start: string; end: string }[]>()

  for (const trip of trips) {
    countryNames.set(trip.countryCode, trip.countryName)

    const range = clippedRange(trip, window.startDate, window.endDate)
    if (!range) continue
    const countryRanges = ranges.get(trip.countryCode) ?? []
    countryRanges.push(range)
    ranges.set(trip.countryCode, countryRanges)
  }

  for (const country of countries) {
    countryNames.set(country.countryCode, country.countryName)
  }

  const summary = [...countryNames.entries()]
    .map(([countryCode, countryName]) => {
      const countryRanges = ranges.get(countryCode) ?? []
      let daysPresent = 0
      let lastEnd = ''

      for (const { start, end } of countryRanges.sort((a, b) => a.start.localeCompare(b.start))) {
        if (end <= lastEnd) continue
        daysPresent += start <= lastEnd ? inclusiveDays(lastEnd, end) - 1 : inclusiveDays(start, end)
        lastEnd = end
      }

      const config = thresholds.get(countryCode)
      const thresholdDays = config?.thresholdDays ?? 183
      const warningDays = config?.warningDays ?? 14
      const daysRemaining = thresholdDays - daysPresent
      const exposureLevel: ExposureLevel =
        daysRemaining <= 0 ? 'exceeded' : daysRemaining <= warningDays ? 'warning' : 'ok'

      return {
        countryCode,
        countryName,
        daysPresent,
        daysRemaining,
        exposureLevel,
        thresholdDays,
        warningDays
      }
    })
    .sort((a, b) => b.daysPresent - a.daysPresent || a.countryName.localeCompare(b.countryName))

  return {
    summary,
    windowLabel: `${formatDisplayDate(window.startDate)} to ${formatDisplayDate(window.endDate)}`
  }
}
