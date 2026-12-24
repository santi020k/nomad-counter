const DAY_MS = 86_400_000
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

/**
 * Days since 1970-01-01. The count uses UTC, where every day has 24 hours, so clock changes and
 * the visitor's time zone cannot add or drop a day.
 */
export const toDayNumber = (date: string): number => Date.parse(`${date}T00:00:00Z`) / DAY_MS

export const fromDayNumber = (day: number): string => new Date(day * DAY_MS).toISOString().slice(0, 10)

/** Today on the visitor's own calendar, the only place where the local time zone matters. */
export const todayIsoDate = (now = new Date()): string => {
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')

  return `${String(now.getFullYear())}-${month}-${day}`
}

export const isValidIsoDate = (value: string): boolean => {
  if (!ISO_DATE.test(value)) return false

  const day = toDayNumber(value)

  // February 30 either fails to parse or rolls over to March, depending on the browser.
  return Number.isFinite(day) && fromDayNumber(day) === value
}

/** Both dates count, so a same-day visit is one day. */
export const inclusiveCalendarDays = (startDate: string, endDate: string): number =>
  toDayNumber(endDate) - toDayNumber(startDate) + 1

export const formatIsoDisplayDate = (date: string, locale: string): string =>
  new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`))
