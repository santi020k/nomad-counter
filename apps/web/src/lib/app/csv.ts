// tilde: ignore countrycode countryname entrydate exitdate
import { countryName, findCountryCode, isCountryCode } from '../countries'
import { validateTripForm } from '../tripForm'
import { getMessages } from './i18n'
import type { Trip, TripInput } from './types'

const columns = ['countryCode', 'countryName', 'entryDate', 'exitDate', 'note'] as const

type Column = (typeof columns)[number]

/** Tells Excel that the file is UTF-8. The import skips it. */
const BYTE_ORDER_MARK = '\uFEFF'

const quote = (cell: string): string => `"${cell.replaceAll('"', '""')}"`

export const tripsToCsv = (trips: readonly Trip[]): string => {
  const rows = trips.map(trip => columns.map(column => trip[column] ?? ''))

  return [columns, ...rows].map(row => row.map(quote).join(',')).join('\r\n')
}

interface CsvRow {
  cells: string[]
  /** The line in the file where the row starts, for messages. */
  line: number
}

/** Spreadsheets in many languages export semicolons or tabs instead of commas. */
const findDelimiter = (text: string): string => {
  const [firstLine = ''] = text.replaceAll(/"[^"]*"/g, '').split(/[\r\n]/, 1)

  return [',', ';', '\t'].reduce((best, candidate) =>
    firstLine.split(candidate).length > firstLine.split(best).length ? candidate : best
  )
}

/** Reads RFC 4180 text: quoted cells can hold delimiters, doubled quotes and line breaks. */
export const readCsvRows = (source: string): CsvRow[] => {
  const text = source.replace(BYTE_ORDER_MARK, '').replaceAll(/\r\n?/g, '\n')
  const delimiter = findDelimiter(text)
  const rows: CsvRow[] = []
  let cells: string[] = []
  let cell = ''
  let quoted = false
  let line = 1
  let rowLine = 1

  const endRow = (): void => {
    cells.push(cell)

    if (cells.some(value => value.trim())) rows.push({ cells, line: rowLine })

    cells = []
    cell = ''
  }

  for (let index = 0; index < text.length; index++) {
    const character = text.charAt(index)

    if (character === '\n') line++

    if (quoted) {
      if (character !== '"') cell += character
      else if (text.charAt(index + 1) === '"') {
        cell += '"'
        index++
      } else quoted = false
    } else if (character === '"' && !cell.trim()) {
      cell = ''
      quoted = true
    } else if (character === delimiter) {
      cells.push(cell)
      cell = ''
    } else if (character === '\n') {
      endRow()
      rowLine = line
    } else cell += character
  }

  endRow()

  return rows
}

const headerNames: Readonly<Record<string, Column>> = {
  countrycode: 'countryCode',
  countryname: 'countryName',
  country: 'countryName',
  entrydate: 'entryDate',
  exitdate: 'exitDate',
  note: 'note',
  notes: 'note'
}

const readHeader = (cells: readonly string[]): (Column | undefined)[] | undefined => {
  const header = cells.map(cell => headerNames[cell.toLowerCase().replaceAll(/[^a-z]/g, '')])

  return header.includes('entryDate') ? header : undefined
}

const readTripRow = (cells: readonly string[], header: readonly (Column | undefined)[]): TripInput | undefined => {
  const cellFor = (column: Column): string => cells[header.indexOf(column)] ?? ''
  const savedCode = cellFor('countryCode').trim().toUpperCase()
  const savedName = cellFor('countryName').trim()
  const countryCode = isCountryCode(savedCode) ? savedCode : (findCountryCode(savedName || savedCode) ?? '')
  const entryDate = cellFor('entryDate').trim()
  const exitDate = cellFor('exitDate').trim()
  const result = validateTripForm({ countryCode, entryDate, exitDate, openEnded: !exitDate }, getMessages('en'))

  if (!result.ok) return undefined

  return {
    countryCode,
    countryName: savedName || countryName(countryCode, 'en'),
    entryDate,
    exitDate: result.exitDate,
    note: cellFor('note') || null
  }
}

interface ParsedTrips {
  trips: TripInput[]
  /** Lines that hold no usable trip. */
  skippedLines: number[]
}

export const parseTripsCsv = (text: string): ParsedTrips => {
  const rows = readCsvRows(text)
  const header = readHeader(rows[0]?.cells ?? [])
  const trips: TripInput[] = []
  const skippedLines: number[] = []

  for (const { cells, line } of header ? rows.slice(1) : rows) {
    const trip = readTripRow(cells, header ?? columns)

    if (trip) trips.push(trip)
    else skippedLines.push(line)
  }

  return { skippedLines, trips }
}

const tripKey = ({ countryCode, entryDate, exitDate, note }: TripInput): string =>
  JSON.stringify([countryCode, entryDate, exitDate, note])

/** Leaves out trips that are already in the log, so importing the same file twice changes nothing. */
export const withoutKnownTrips = (imported: readonly TripInput[], known: readonly TripInput[]): TripInput[] => {
  const seen = new Set(known.map(tripKey))

  return imported.filter(trip => {
    const key = tripKey(trip)
    const isNew = !seen.has(key)

    seen.add(key)

    return isNew
  })
}

export const downloadCsv = (trips: readonly Trip[], today: string): void => {
  const link = document.createElement('a')
  const url = URL.createObjectURL(new Blob([BYTE_ORDER_MARK, tripsToCsv(trips)], { type: 'text/csv;charset=utf-8' }))

  link.href = url
  link.download = `nomad-counter-trips-${today}.csv`
  link.click()

  // Safari reads the file after the click returns.
  setTimeout(() => {
    URL.revokeObjectURL(url)
  }, 1000)
}
