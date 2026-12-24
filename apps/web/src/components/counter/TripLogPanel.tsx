import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Empty } from '@santi020k/lumen-react'
import { Download, Icon, Pencil, Trash, Upload } from '@santi020k/lumen-react/icons'
import { useMemo, useRef } from 'react'

import { tripDays } from '../../lib/app/dateMath'
import type { Messages } from '../../lib/app/i18n'
import type { Trip } from '../../lib/app/types'
import { countryFlag } from '../../lib/countries'
import { PanelStatus } from './PanelStatus'
import { editButtonId, type PanelStatus as Status, tripLogHeadingId } from './useCounter'

interface TripRowProps {
  dates: string
  messages: Messages
  name: string
  onEdit: (trip: Trip) => void
  onRemove: (tripId: string) => void
  today: string
  trip: Trip
}

function TripRow({ dates, messages, name, onEdit, onRemove, today, trip }: TripRowProps) {
  const label = name || messages.countryMissing

  return (
    <li className="counter-trip" data-trip-id={trip.id}>
      <div className="counter-trip-info">
        <h3>
          <span aria-hidden="true">{countryFlag(trip.countryCode)}</span> {label}
        </h3>
        <p className="counter-trip-dates">
          <span>{dates}</span>
          {trip.exitDate === null ? <Badge variant="info">{messages.openStay}</Badge> : null}
        </p>
        {trip.countryCode ? null : <p className="counter-trip-problem">{messages.countryMissingHelp}</p>}
        {trip.note ? <p className="counter-trip-note">{trip.note}</p> : null}
      </div>
      <p className="counter-trip-days">{messages.days(tripDays(trip, today))}</p>
      <div className="counter-trip-actions">
        <Button
          aria-label={messages.editTripTo(label)}
          id={editButtonId(trip.id)}
          onClick={() => {
            onEdit(trip)
          }}
          size="sm"
          variant="ghost"
        >
          <Icon icon={Pencil} size="sm" />
          {messages.edit}
        </Button>
        <Button
          aria-label={messages.removeTripTo(label)}
          onClick={() => {
            onRemove(trip.id)
          }}
          size="sm"
          variant="ghost"
        >
          <Icon icon={Trash} size="sm" />
          {messages.remove}
        </Button>
      </div>
    </li>
  )
}

interface Props {
  datesOf: (trip: Trip) => string
  loaded: boolean
  messages: Messages
  nameOf: (code: string, savedName: string) => string
  onEdit: (trip: Trip) => void
  onExport: () => void
  onImport: (file: File) => Promise<void>
  onRemove: (tripId: string) => void
  status: Status
  today: string
  trips: readonly Trip[]
}

export function TripLogPanel(props: Props) {
  const { datesOf, loaded, messages, nameOf, onEdit, onExport, onImport, onRemove, status, today, trips } = props
  const fileRef = useRef<HTMLInputElement>(null)
  const newestFirst = useMemo(() => [...trips].sort((a, b) => b.entryDate.localeCompare(a.entryDate)), [trips])

  return (
    <Card as="section" aria-labelledby={tripLogHeadingId}>
      <CardHeader className="counter-panel-header">
        <div>
          <CardTitle as="h2" id={tripLogHeadingId} tabIndex={-1}>
            {messages.travelLog}
          </CardTitle>
          <CardDescription>{messages.tripLogLede}</CardDescription>
        </div>
        <fieldset className="counter-csv-actions" aria-label={messages.tripData}>
          <Button disabled={trips.length === 0} onClick={onExport} variant="outline">
            <Icon icon={Download} size="sm" />
            {messages.exportCsv}
          </Button>
          <Button disabled={!loaded} onClick={() => fileRef.current?.click()} variant="outline">
            <Icon icon={Upload} size="sm" />
            {messages.importCsv}
          </Button>
          <input
            ref={fileRef}
            accept=".csv,text/csv"
            aria-label={messages.importCsv}
            hidden
            id="csv-file"
            onChange={event => {
              const input = event.currentTarget
              const file = input.files?.[0]

              if (file) void onImport(file)

              // Lets the same file be chosen again after it is corrected.
              input.value = ''
            }}
            type="file"
          />
        </fieldset>
      </CardHeader>
      <CardContent className="counter-panel-body">
        <PanelStatus id="trip-log-status" status={status} />
        {newestFirst.length > 0 ? (
          <ul id="trip-list" className="counter-trips" aria-labelledby={tripLogHeadingId}>
            {newestFirst.map(trip => (
              <TripRow
                key={trip.id}
                dates={datesOf(trip)}
                messages={messages}
                name={nameOf(trip.countryCode, trip.countryName)}
                onEdit={onEdit}
                onRemove={onRemove}
                today={today}
                trip={trip}
              />
            ))}
          </ul>
        ) : (
          <Empty variant="compact">
            <p>{loaded ? messages.noTrips : messages.loading}</p>
          </Empty>
        )}
      </CardContent>
    </Card>
  )
}
