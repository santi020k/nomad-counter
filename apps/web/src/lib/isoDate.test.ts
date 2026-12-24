import { afterEach, describe, expect, it, vi } from 'vitest'

import { formatIsoDisplayDate, inclusiveCalendarDays, isValidIsoDate, todayIsoDate } from './isoDate'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('inclusiveCalendarDays', () => {
  it.each([
    ['a same-day visit', '2026-03-06', '2026-03-06', 1],
    ['an overnight stay', '2026-03-06', '2026-03-07', 2],
    ['a new year stay', '2025-12-31', '2026-01-01', 2],
    ['a leap day', '2024-02-28', '2024-03-01', 3],
    ['the same dates in a common year', '2025-02-28', '2025-03-01', 2],
    ['a full common year', '2025-01-01', '2025-12-31', 365],
    ['a full leap year', '2024-01-01', '2024-12-31', 366],
    ['a century year that is not a leap year', '2100-02-28', '2100-03-01', 2]
  ])('counts %s', (_, start, end, days) => {
    expect(inclusiveCalendarDays(start, end)).toBe(days)
  })

  // Clocks change between these dates in each zone, which makes one local day 23 or 25 hours long.
  it.each(['America/New_York', 'Europe/Madrid', 'Pacific/Auckland', 'Pacific/Apia', 'America/Bogota'])(
    'ignores clock changes in %s',
    zone => {
      vi.stubEnv('TZ', zone)

      expect(inclusiveCalendarDays('2026-03-01', '2026-04-30')).toBe(61)
      expect(inclusiveCalendarDays('2026-09-15', '2026-11-15')).toBe(62)
    }
  )
})

describe('todayIsoDate', () => {
  const instant = new Date('2026-12-31T23:30:00Z')

  it.each([
    ['America/Bogota', '2026-12-31'],
    ['UTC', '2026-12-31'],
    ['Asia/Tokyo', '2027-01-01'],
    ['Pacific/Kiritimati', '2027-01-01']
  ])('reads the calendar of a visitor in %s', (zone, date) => {
    vi.stubEnv('TZ', zone)

    expect(todayIsoDate(instant)).toBe(date)
  })
})

describe('isValidIsoDate', () => {
  it.each(['2024-02-29', '2000-02-29', '2026-12-31'])('accepts %s', date => {
    expect(isValidIsoDate(date)).toBe(true)
  })

  it.each(['2025-02-29', '2026-02-30', '2026-04-31', '2026-13-01', '2026-00-10', '2026-1-5', '05/01/2026', ''])(
    'rejects "%s"',
    date => {
      expect(isValidIsoDate(date)).toBe(false)
    }
  )
})

describe('formatIsoDisplayDate', () => {
  it('shows the stored date in every time zone', () => {
    for (const zone of ['Pacific/Kiritimati', 'America/Los_Angeles']) {
      vi.stubEnv('TZ', zone)

      expect(formatIsoDisplayDate('2026-01-01', 'en')).toBe('Jan 1, 2026')
      expect(formatIsoDisplayDate('2026-01-01', 'es')).toBe('1 ene 2026')
    }
  })
})
