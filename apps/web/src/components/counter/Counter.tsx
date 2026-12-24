import './counter.css'

import { Alert } from '@santi020k/lumen-react'

import type { Locale } from '../../lib/locale'
import { ConfirmDialog } from './ConfirmDialog'
import { SummaryPanel } from './SummaryPanel'
import { ThresholdPanel } from './ThresholdPanel'
import { TripFormPanel } from './TripFormPanel'
import { TripLogPanel } from './TripLogPanel'
import { useCounter } from './useCounter'

interface Props {
  locale: Locale
}

export default function Counter({ locale }: Props) {
  const counter = useCounter(locale)
  const { editingTrip, messages, removal, state } = counter
  const { body, title } = counter.describeRemoval()

  return (
    <section id="counter" className="counter" aria-label={messages.counter} data-ready={state.loaded}>
      <noscript>
        <Alert variant="warning">{messages.needsScript}</Alert>
      </noscript>
      {state.saved ? null : <Alert variant="destructive">{messages.notSaved}</Alert>}
      {state.unreadableTrips > 0 ? (
        <Alert variant="warning">{messages.unreadableTrips(state.unreadableTrips)}</Alert>
      ) : null}
      <div className="counter-columns">
        <div className="counter-form-column">
          <TripFormPanel
            key={editingTrip?.id ?? 'new-trip'}
            editingTrip={editingTrip}
            loaded={state.loaded}
            locale={locale}
            messages={messages}
            onCancel={counter.cancelEditing}
            onSave={counter.saveTrip}
            status={counter.formStatus}
          />
        </div>
        <div className="counter-results-column">
          <SummaryPanel
            loaded={state.loaded}
            locale={locale}
            messages={messages}
            nameOf={counter.nameOf}
            onRemove={countryCode => {
              counter.setRemoval({ countryCode, kind: 'summary-country' })
            }}
            summary={counter.summary}
            today={state.today}
            windowMode={state.windowMode}
            years={counter.years}
          />
          <TripLogPanel
            datesOf={counter.datesOf}
            loaded={state.loaded}
            messages={messages}
            nameOf={counter.nameOf}
            onEdit={counter.startEditing}
            onExport={counter.exportTrips}
            onImport={counter.importTrips}
            onRemove={tripId => {
              counter.setRemoval({ kind: 'trip', tripId })
            }}
            status={counter.logStatus}
            today={state.today}
            trips={state.trips}
          />
        </div>
        <div className="counter-threshold-column">
          <ThresholdPanel
            countries={state.countries}
            loaded={state.loaded}
            locale={locale}
            messages={messages}
            nameOf={counter.nameOf}
            onRemove={countryId => {
              counter.setRemoval({ countryId, kind: 'tracked-country' })
            }}
            onSave={counter.saveThreshold}
            status={counter.thresholdStatus}
          />
        </div>
      </div>
      <ConfirmDialog
        body={body}
        cancelLabel={messages.cancel}
        confirmLabel={messages.remove}
        onCancel={() => {
          counter.setRemoval(undefined)
        }}
        onConfirm={counter.confirmRemoval}
        open={removal !== undefined}
        title={title}
      />
    </section>
  )
}
