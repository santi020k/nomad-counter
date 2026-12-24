export type ExposureLevel = 'ok' | 'warning' | 'reached' | 'exceeded'

/** `calendar-year` follows the current year. `year-2025` stays on that year. */
export type WindowMode = 'calendar-year' | 'rolling-365' | `year-${number}`

/** The shape saved in the browser since the original app. Keep it readable for returning visitors. */
export interface Trip {
  id: string
  countryCode: string
  countryName: string
  entryDate: string
  exitDate: string | null
  note: string | null
}

export type TripInput = Omit<Trip, 'id'>

export interface HomeCountry {
  id: string
  countryCode: string
  countryName: string
  thresholdDays: number
  warningDays: number
}

export type HomeCountryInput = Omit<HomeCountry, 'id'>

export interface TravelRecords {
  trips: Trip[]
  countries: HomeCountry[]
}

export interface CountrySummary {
  countryCode: string
  countryName: string
  /** Every counted day in the window, planned days included. */
  daysPresent: number
  /** The part of `daysPresent` that is still in the future. */
  daysPlanned: number
  daysRemaining: number
  exposureLevel: ExposureLevel
  thresholdDays: number
  warningDays: number
}

export type PendingRemoval =
  | { kind: 'summary-country'; countryCode: string }
  | { kind: 'trip'; tripId: string }
  | { kind: 'tracked-country'; countryId: string }
