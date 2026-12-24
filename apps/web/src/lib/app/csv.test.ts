// tilde: ignore Plurinational Tiếng Việt
import { describe, expect, it } from 'vitest'

import { parseTripsCsv, readCsvRows, tripsToCsv, withoutKnownTrips } from './csv'
import type { Trip, TripInput } from './types'

const lisbon: Trip = {
  id: 'a',
  countryCode: 'PT',
  countryName: 'Portugal',
  entryDate: '2026-03-03',
  exitDate: '2026-03-06',
  note: null
}

const withoutId = ({ countryCode, countryName, entryDate, exitDate, note }: Trip): TripInput => ({
  countryCode,
  countryName,
  entryDate,
  exitDate,
  note
})

const roundTrip = (trips: Trip[]): TripInput[] => parseTripsCsv(tripsToCsv(trips)).trips

describe('CSV round trip', () => {
  it.each([
    ['a plain trip', lisbon],
    ['an open stay', { ...lisbon, exitDate: null }],
    ['a note with quotes and commas', { ...lisbon, note: 'Hotel "Sol", 3 nights; paid' }],
    ['a note with several lines', { ...lisbon, note: 'First line\nSecond line\n\nLast line' }],
    ['a note that starts and ends with quotes', { ...lisbon, note: '"quoted"' }],
    ['a country name with a comma', { ...lisbon, countryCode: 'BO', countryName: 'Bolivia, Plurinational State of' }],
    ['a note in another alphabet', { ...lisbon, note: 'Tiếng Việt · 日本語 · ñandú' }]
  ])('keeps %s', (_, trip) => {
    expect(roundTrip([trip])).toEqual([withoutId(trip)])
  })

  it('keeps the order and number of trips', () => {
    const trips = Array.from({ length: 40 }, (_, index) => ({
      ...lisbon,
      entryDate: `2026-01-${String((index % 28) + 1).padStart(2, '0')}`,
      note: `Trip ${String(index)}`
    }))

    expect(roundTrip(trips)).toEqual(trips.map(withoutId))
  })
})

describe('parseTripsCsv', () => {
  // The format of the original app, which returning visitors may have saved.
  it('reads a file exported by the original app', () => {
    const file = [
      'countryCode,countryName,entryDate,exitDate,note',
      'CO,Colombia,2026-01-05,2026-06-20,Family visit',
      'ES,Spain,2026-12-01,,"Long, quoted"'
    ].join('\n')

    expect(parseTripsCsv(file)).toEqual({
      skippedLines: [],
      trips: [
        {
          countryCode: 'CO',
          countryName: 'Colombia',
          entryDate: '2026-01-05',
          exitDate: '2026-06-20',
          note: 'Family visit'
        },
        { countryCode: 'ES', countryName: 'Spain', entryDate: '2026-12-01', exitDate: null, note: 'Long, quoted' }
      ]
    })
  })

  it.each([
    [
      'Windows line breaks',
      'countryCode,countryName,entryDate,exitDate,note\r\nPT,Portugal,2026-03-03,2026-03-06,\r\n'
    ],
    ['a byte order mark', '\uFEFFcountryCode,countryName,entryDate,exitDate,note\nPT,Portugal,2026-03-03,2026-03-06,'],
    ['semicolons', 'countryCode;countryName;entryDate;exitDate;note\nPT;Portugal;2026-03-03;2026-03-06;'],
    ['tabs', 'countryCode\tcountryName\tentryDate\texitDate\tnote\nPT\tPortugal\t2026-03-03\t2026-03-06\t'],
    ['reordered columns', 'Entry date,Exit date,Country name,Country code\n2026-03-03,2026-03-06,Portugal,pt'],
    ['no header', 'PT,Portugal,2026-03-03,2026-03-06,'],
    ['blank lines', '\ncountryCode,countryName,entryDate,exitDate,note\n\nPT,Portugal,2026-03-03,2026-03-06,\n\n'],
    ['a country name alone', 'Country,Entry date,Exit date\nPortugal,2026-03-03,2026-03-06']
  ])('reads a file with %s', (_, file) => {
    expect(parseTripsCsv(file)).toEqual({ skippedLines: [], trips: [withoutId(lisbon)] })
  })

  it('reports the lines it cannot use and keeps the rest', () => {
    const file = [
      'countryCode,countryName,entryDate,exitDate,note',
      'PT,Portugal,2026-03-03,2026-03-06,"two',
      'lines"',
      'PT,Portugal,2026-03-06,2026-03-03,exit before entry',
      'PT,Portugal,2026-02-30,2026-03-03,not a date',
      'PT,Portugal,03/03/2026,06/03/2026,another format',
      ',,2026-03-03,2026-03-06,no country',
      'ES,Spain,2026-04-01,2026-04-02,'
    ].join('\n')
    const { skippedLines, trips } = parseTripsCsv(file)

    expect(skippedLines).toEqual([4, 5, 6, 7])
    expect(trips.map(({ countryCode }) => countryCode)).toEqual(['PT', 'ES'])
  })

  it('finds nothing in other files', () => {
    expect(parseTripsCsv('')).toEqual({ skippedLines: [], trips: [] })
    expect(parseTripsCsv('{"trips":[]}').trips).toEqual([])
  })
})

describe('readCsvRows', () => {
  it('keeps the line where each row starts', () => {
    expect(readCsvRows('a,"b\nc"\nd,e')).toEqual([
      { cells: ['a', 'b\nc'], line: 1 },
      { cells: ['d', 'e'], line: 3 }
    ])
  })
})

describe('withoutKnownTrips', () => {
  const trip = withoutId(lisbon)

  it('imports the same file only once', () => {
    expect(withoutKnownTrips([trip], [lisbon])).toEqual([])
    expect(withoutKnownTrips([trip, trip], [])).toEqual([trip])
  })

  it('keeps trips that differ in any field', () => {
    const others = [
      { ...trip, countryCode: 'ES' },
      { ...trip, entryDate: '2026-03-02' },
      { ...trip, exitDate: null },
      { ...trip, note: 'Work' }
    ]

    expect(withoutKnownTrips(others, [lisbon])).toEqual(others)
  })
})
