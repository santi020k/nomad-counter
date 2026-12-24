import type { Messages } from './app/i18n'
import type { HomeCountryInput } from './app/types'
import { isValidIsoDate, todayIsoDate } from './isoDate'

const EARLIEST_DATE = '1900-01-01'
const LATEST_DATE = '2100-12-31'

export interface TripFormValues {
  countryCode: string
  entryDate: string
  exitDate: string
  openEnded: boolean
}

export type TripField = 'country' | 'entryDate' | 'exitDate'

type TripFormResult =
  { ok: true; exitDate: string | null; startsLater: boolean } | { ok: false; error: string; field: TripField }

const isSupportedDate = (value: string): boolean =>
  isValidIsoDate(value) && value >= EARLIEST_DATE && value <= LATEST_DATE

/** The rules shared by the trip form and CSV rows: real dates, in order, with an exit unless the stay is open. */
export const validateTripForm = (
  values: TripFormValues,
  messages: Messages,
  today = todayIsoDate()
): TripFormResult => {
  const entryDate = values.entryDate.trim()
  const exitDate = values.exitDate.trim()

  if (!values.countryCode) return { ok: false, error: messages.countryRequired, field: 'country' }

  if (!entryDate) return { ok: false, error: messages.entryDateRequired, field: 'entryDate' }

  if (!isSupportedDate(entryDate)) return { ok: false, error: messages.entryDateInvalid, field: 'entryDate' }

  const startsLater = entryDate > today

  if (values.openEnded) return { ok: true, exitDate: null, startsLater }

  if (!exitDate) return { ok: false, error: messages.exitDateRequired, field: 'exitDate' }

  if (!isSupportedDate(exitDate)) return { ok: false, error: messages.exitDateInvalid, field: 'exitDate' }

  if (exitDate < entryDate) return { ok: false, error: messages.exitDateBeforeEntry, field: 'exitDate' }

  return { ok: true, exitDate, startsLater }
}

export const MAX_THRESHOLD_DAYS = 366
export const MAX_WARNING_DAYS = 90

export type ThresholdField = 'country' | 'threshold' | 'warning'

interface ThresholdFormValues {
  countryCode: string
  thresholdDays: string
  warningDays: string
}

type ThresholdFormResult =
  | { ok: true; days: Pick<HomeCountryInput, 'thresholdDays' | 'warningDays'> }
  | { ok: false; error: string; field: ThresholdField }

const readWholeDays = (value: string, minimum: number, maximum: number): number | undefined => {
  const days = /^\d+$/.test(value.trim()) ? Number(value) : Number.NaN

  return days >= minimum && days <= maximum ? days : undefined
}

export const validateThresholdForm = (values: ThresholdFormValues, messages: Messages): ThresholdFormResult => {
  if (!values.countryCode) return { ok: false, error: messages.countryRequired, field: 'country' }

  const thresholdDays = readWholeDays(values.thresholdDays, 1, MAX_THRESHOLD_DAYS)

  if (thresholdDays === undefined) return { ok: false, error: messages.thresholdInvalid, field: 'threshold' }

  const warningDays = readWholeDays(values.warningDays, 0, MAX_WARNING_DAYS)

  if (warningDays === undefined) return { ok: false, error: messages.warningInvalid, field: 'warning' }

  return { ok: true, days: { thresholdDays, warningDays } }
}
