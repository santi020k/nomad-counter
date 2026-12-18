import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'

import { exportCsv, importCsv } from '../../lib/app/csv'
import { summarizeLocal } from '../../lib/app/dateMath'
import { getMessages, type Locale } from '../../lib/app/i18n'
import { saveLocalState } from '../../lib/app/localStore'
import type { HomeCountry, PendingConfirmAction, State, Trip } from '../../lib/app/types'
import { getSnapshot, initStoreFromLocal, setState, subscribe } from '../../lib/store'

interface ConfirmState {
  open: boolean
  title: string
  description: string
  action: PendingConfirmAction | null
}

interface TripInput {
  countryCode: string
  countryName: string
  entryDate: string
  exitDate: string | null
  note: string | null
}

type CountryInput = Omit<HomeCountry, 'id'>

const closedConfirm: ConfirmState = { open: false, title: '', description: '', action: null }

function refreshLocalSummary(
  state: State,
  trips = state.trips,
  countries = state.countries,
  windowMode = state.windowMode
) {
  const local = summarizeLocal(trips, countries, windowMode)
  setState(prev => ({ ...prev, summary: local.summary, windowLabel: local.windowLabel }))
}

function persistLocalState(trips: Trip[], countries: HomeCountry[], windowMode: State['windowMode']) {
  saveLocalState(trips, countries)
  const local = summarizeLocal(trips, countries, windowMode)
  setState(prev => ({ ...prev, trips, countries, summary: local.summary, windowLabel: local.windowLabel }))
}

function useScrollReveal() {
  useEffect(() => {
    document.documentElement.setAttribute('data-scroll-reveal', 'ready')
    const observer = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const el = entry.target as HTMLElement
          if (el.hasAttribute('data-stagger')) {
            const step = Number(el.dataset.stagger) || 60
            ;(Array.from(el.children) as HTMLElement[]).forEach((child, i) => {
              child.style.transitionDelay = `${String(i * step)}ms`
              child.classList.add('is-visible')
            })
          } else {
            el.classList.add('is-visible')
          }
          observer.unobserve(el)
        }
      },
      { threshold: 0, rootMargin: '0px 0px -80px 0px' }
    )
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.querySelectorAll<HTMLElement>('[data-animate], [data-stagger]').forEach(el => {
          observer.observe(el)
        })
      })
    })
    return () => {
      observer.disconnect()
    }
  }, [])
}

export function useCounterWorkspace() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  const [confirm, setConfirm] = useState<ConfirmState>(closedConfirm)
  const [editingTrip, setEditingTrip] = useState<Trip | null>(null)
  const [tripFormStatus, setTripFormStatus] = useState('')
  const messages = getMessages(state.locale)

  useEffect(initStoreFromLocal, [])
  useScrollReveal()

  // Sync locale when the navbar LocaleToggle fires the custom event
  useEffect(() => {
    const handler = (e: Event) => {
      const locale = (e as CustomEvent<Locale>).detail
      setState(prev => ({ ...prev, locale }))
      const s = getSnapshot()
      refreshLocalSummary(s)
    }
    window.addEventListener('nomad-counter:locale-change', handler)
    return () => {
      window.removeEventListener('nomad-counter:locale-change', handler)
    }
  }, [])

  const openConfirm = useCallback((title: string, description: string, action: PendingConfirmAction) => {
    setConfirm({ open: true, title, description, action })
  }, [])

  const closeConfirm = useCallback(() => {
    setConfirm(prev => ({ ...prev, open: false, action: null }))
  }, [])

  const handleWindowChange = useCallback((mode: string) => {
    if (mode !== 'calendar-year' && mode !== 'rolling-365') return
    const windowMode = mode
    setState(prev => ({ ...prev, windowMode }))
    const s = getSnapshot()
    refreshLocalSummary(s, s.trips, s.countries, windowMode)
  }, [])

  const handleAddTrip = useCallback((input: TripInput) => {
    const trip: Trip = { id: `local_${crypto.randomUUID()}`, ...input }
    const s = getSnapshot()
    const newTrips = [...s.trips, trip]
    persistLocalState(newTrips, s.countries, s.windowMode)
  }, [])

  const handleEditTrip = useCallback((tripId: string) => {
    const trip = getSnapshot().trips.find(t => t.id === tripId)
    if (!trip) return
    setEditingTrip(trip)
    document.querySelector('#trip-form')?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      block: 'start'
    })
  }, [])

  const handleCancelEdit = useCallback(() => {
    setEditingTrip(null)
  }, [])

  const handleUpdateTrip = useCallback(
    (input: TripInput) => {
      const current = editingTrip
      if (!current) return

      const s = getSnapshot()
      const newTrips = s.trips.map(trip => (trip.id === current.id ? { ...trip, ...input } : trip))
      persistLocalState(newTrips, s.countries, s.windowMode)
      setEditingTrip(null)
    },
    [editingTrip]
  )

  const handleAddCountry = useCallback((input: CountryInput) => {
    const country: HomeCountry = { id: `local_${crypto.randomUUID()}`, ...input }
    const s = getSnapshot()
    const newCountries = [...s.countries.filter(c => c.countryCode !== country.countryCode), country]
    persistLocalState(s.trips, newCountries, s.windowMode)
  }, [])

  const handleRemoveTrip = useCallback(
    (tripId: string) => {
      const trip = getSnapshot().trips.find(t => t.id === tripId)
      if (!trip) return
      const exitLabel = trip.exitDate ?? messages.present
      openConfirm(messages.removeTrip, messages.removeTripConfirm(trip.entryDate, exitLabel, trip.countryName), {
        kind: 'trip',
        tripId
      })
    },
    [messages, openConfirm]
  )

  const handleRemoveSummaryCountry = useCallback(
    (countryCode: string) => {
      const s = getSnapshot()
      const name = s.summary.find(r => r.countryCode === countryCode)?.countryName ?? countryCode
      const tripCount = s.trips.filter(t => t.countryCode === countryCode).length
      const hasTracked = s.countries.some(c => c.countryCode === countryCode)
      const desc =
        hasTracked && tripCount > 0
          ? messages.deleteCountryTrips(name, tripCount)
          : hasTracked
            ? messages.stopTrackingSummary(name)
            : messages.deleteCountryTripsOnly(name, tripCount)

      openConfirm(messages.removeFromDashboard, desc, { kind: 'summary-country', countryCode })
    },
    [messages, openConfirm]
  )

  const handleRemoveTrackedCountry = useCallback(
    (countryId: string) => {
      const country = getSnapshot().countries.find(c => c.id === countryId)
      if (!country) return
      openConfirm(messages.stopTracking, messages.stopTrackingConfirm(country.countryName), {
        kind: 'tracked-country',
        countryId
      })
    },
    [messages, openConfirm]
  )

  const handleConfirm = useCallback(() => {
    const { action } = confirm
    if (!action) return
    closeConfirm()

    const s = getSnapshot()
    try {
      if (action.kind === 'trip') {
        if (editingTrip?.id === action.tripId) {
          setEditingTrip(null)
        }
        const newTrips = s.trips.filter(t => t.id !== action.tripId)
        persistLocalState(newTrips, s.countries, s.windowMode)
      } else if (action.kind === 'tracked-country') {
        const newCountries = s.countries.filter(c => c.id !== action.countryId)
        persistLocalState(s.trips, newCountries, s.windowMode)
      } else {
        const { countryCode } = action
        const newTrips = s.trips.filter(t => t.countryCode !== countryCode)
        const newCountries = s.countries.filter(c => c.countryCode !== countryCode)
        persistLocalState(newTrips, newCountries, s.windowMode)
      }
    } catch (err) {
      setTripFormStatus(err instanceof Error ? err.message : messages.somethingWentWrong)
    }
  }, [closeConfirm, confirm, editingTrip, messages])

  const handleExportCsv = useCallback(() => {
    exportCsv()
  }, [])

  const handleImportCsv = useCallback(
    async (file: File) => {
      try {
        const result = await importCsv(file)
        const [tone, ...parts] = result.split(':')
        setTripFormStatus(`${tone === 'error' ? messages.warningPrefix : ''}${parts.join(':')}`)
      } catch {
        setTripFormStatus(messages.somethingWentWrong)
      }
    },
    [messages]
  )

  return {
    confirm,
    editingTrip,
    handleCancelEdit,
    state,
    messages,
    tripFormStatus,
    closeConfirm,
    handleAddCountry,
    handleAddTrip,
    handleEditTrip,
    handleConfirm,
    handleExportCsv,
    handleImportCsv,
    handleRemoveSummaryCountry,
    handleRemoveTrackedCountry,
    handleRemoveTrip,
    handleUpdateTrip,
    handleWindowChange
  }
}
