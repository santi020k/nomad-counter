import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'

import { downloadCsv, parseTripsCsv, withoutKnownTrips } from '../../lib/app/csv'
import { otherTripYears, summarizeLocal, tripDays } from '../../lib/app/dateMath'
import { getMessages } from '../../lib/app/i18n'
import type { HomeCountryInput, PendingRemoval, Trip, TripInput } from '../../lib/app/types'
import { countryName } from '../../lib/countries'
import { formatIsoDisplayDate } from '../../lib/isoDate'
import type { Locale } from '../../lib/locale'
import { getServerSnapshot, getSnapshot, startCounter, subscribe, updateRecords } from '../../lib/store'

export const tripLogHeadingId = 'trip-log-heading'
export const summaryHeadingId = 'summary-heading'
export const thresholdHeadingId = 'threshold-heading'
export const editButtonId = (tripId: string): string => `edit-${tripId}`

const newId = (): string => `local_${crypto.randomUUID()}`

export interface PanelStatus {
  text: string
  tone: 'error' | 'ok'
}

const nothing: PanelStatus = { text: '', tone: 'ok' }

/** Moves focus once the next render has put the element on the page. */
const useFocusRequest = (): ((id: string) => void) => {
  const [request, setRequest] = useState({ id: '' })

  useEffect(() => {
    if (request.id) document.getElementById(request.id)?.focus()
  }, [request])

  return id => {
    setRequest({ id })
  }
}

export const useCounter = (locale: Locale) => {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  const messages = getMessages(locale)
  const [editingTrip, setEditingTrip] = useState<Trip>()
  const [removal, setRemoval] = useState<PendingRemoval>()
  const [formStatus, setFormStatus] = useState(nothing)
  const [logStatus, setLogStatus] = useState(nothing)
  const [thresholdStatus, setThresholdStatus] = useState(nothing)
  const focusOn = useFocusRequest()

  useEffect(startCounter, [])

  const { countries, today, trips, windowMode } = state
  const summary = useMemo(
    () => (today ? summarizeLocal(trips, countries, windowMode, today) : []),
    [countries, today, trips, windowMode]
  )
  const years = useMemo(() => (today ? otherTripYears(trips, today) : []), [today, trips])

  const nameOf = (code: string, savedName: string): string => countryName(code, locale, savedName)

  const datesOf = (trip: TripInput): string =>
    messages.tripDates(
      formatIsoDisplayDate(trip.entryDate, locale),
      trip.exitDate ? formatIsoDisplayDate(trip.exitDate, locale) : messages.present
    )

  const saveTrip = (input: TripInput, startsLater: boolean): void => {
    const id = editingTrip?.id ?? newId()
    const trip: Trip = { ...input, id }
    const saved = editingTrip ? messages.tripSaved : messages.tripAdded
    const text = saved(nameOf(trip.countryCode, trip.countryName), messages.days(tripDays(trip, today)))

    updateRecords(records => ({
      ...records,
      trips: records.trips.some(({ id: savedId }) => savedId === id)
        ? records.trips.map(current => (current.id === id ? trip : current))
        : [...records.trips, trip]
    }))

    setFormStatus({ text: startsLater ? `${text} ${messages.startsLater}` : text, tone: 'ok' })

    if (editingTrip) {
      setEditingTrip(undefined)
      focusOn(editButtonId(id))
    }
  }

  const startEditing = (trip: Trip): void => {
    setFormStatus(nothing)
    setEditingTrip(trip)
  }

  const cancelEditing = (): void => {
    if (editingTrip) focusOn(editButtonId(editingTrip.id))

    setEditingTrip(undefined)
  }

  const saveThreshold = (input: HomeCountryInput): void => {
    updateRecords(records => ({
      ...records,
      countries: records.countries.some(country => country.countryCode === input.countryCode)
        ? records.countries.map(country =>
            country.countryCode === input.countryCode ? { ...input, id: country.id } : country
          )
        : [...records.countries, { ...input, id: newId() }]
    }))

    setThresholdStatus({ text: messages.thresholdSaved(nameOf(input.countryCode, input.countryName)), tone: 'ok' })
  }

  const confirmRemoval = (): void => {
    if (!removal) return

    if (removal.kind === 'trip') {
      updateRecords(records => ({ ...records, trips: records.trips.filter(trip => trip.id !== removal.tripId) }))
      setLogStatus({ text: messages.removed, tone: 'ok' })
      focusOn(tripLogHeadingId)
    } else if (removal.kind === 'tracked-country') {
      updateRecords(records => ({
        ...records,
        countries: records.countries.filter(country => country.id !== removal.countryId)
      }))
      setThresholdStatus({ text: messages.removed, tone: 'ok' })
      focusOn(thresholdHeadingId)
    } else {
      updateRecords(records => ({
        countries: records.countries.filter(country => country.countryCode !== removal.countryCode),
        trips: records.trips.filter(trip => trip.countryCode !== removal.countryCode)
      }))
      focusOn(summaryHeadingId)
    }

    const isEditingRemoved =
      editingTrip &&
      ((removal.kind === 'trip' && removal.tripId === editingTrip.id) ||
        (removal.kind === 'summary-country' && removal.countryCode === editingTrip.countryCode))

    if (isEditingRemoved) setEditingTrip(undefined)

    setRemoval(undefined)
  }

  /** What the confirmation says. It stays readable while the dialog closes. */
  const describeRemoval = (): { body: string; title: string } => {
    if (removal?.kind === 'trip') {
      const trip = trips.find(({ id }) => id === removal.tripId)

      return {
        body: trip
          ? messages.removeTripBody(
              datesOf(trip),
              nameOf(trip.countryCode, trip.countryName) || messages.countryMissing
            )
          : '',
        title: messages.removeTripQuestion
      }
    }

    if (removal?.kind === 'tracked-country') {
      const country = countries.find(({ id }) => id === removal.countryId)
      const name = country ? nameOf(country.countryCode, country.countryName) : ''

      return { body: messages.stopTrackingBody(name), title: messages.stopTrackingQuestion(name) }
    }

    if (removal?.kind === 'summary-country') {
      const { countryCode } = removal
      const savedName = summary.find(country => country.countryCode === countryCode)?.countryName ?? ''
      const tripCount = trips.filter(trip => trip.countryCode === countryCode).length
      const isTracked = countries.some(country => country.countryCode === countryCode)

      return {
        body: messages.removeCountryBody(tripCount, isTracked),
        title: messages.removeCountryQuestion(nameOf(countryCode, savedName))
      }
    }

    return { body: '', title: '' }
  }

  const exportTrips = (): void => {
    downloadCsv(trips, today)
  }

  const importTrips = async (file: File): Promise<void> => {
    try {
      const parsed = parseTripsCsv(await file.text())
      let added = 0

      updateRecords(records => {
        const fresh = withoutKnownTrips(parsed.trips, records.trips)

        added = fresh.length

        return { ...records, trips: [...records.trips, ...fresh.map(trip => ({ ...trip, id: newId() }))] }
      })

      setLogStatus({
        text: messages.importResult({
          added,
          known: parsed.trips.length - added,
          skippedLines: parsed.skippedLines
        }),
        tone: parsed.trips.length === 0 ? 'error' : 'ok'
      })
    } catch {
      setLogStatus({ text: messages.importFailed, tone: 'error' })
    }
  }

  return {
    cancelEditing,
    confirmRemoval,
    datesOf,
    describeRemoval,
    editingTrip,
    exportTrips,
    formStatus,
    importTrips,
    logStatus,
    messages,
    nameOf,
    removal,
    saveThreshold,
    saveTrip,
    setRemoval,
    startEditing,
    state,
    summary,
    thresholdStatus,
    years
  }
}
