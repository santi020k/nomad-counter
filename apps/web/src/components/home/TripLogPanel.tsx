import { Button } from '@santi020k/lumen-react/components/button'
import { Card } from '@santi020k/lumen-react/components/card'
import { formatDisplayDate, inclusiveDays, todayIso } from '../../lib/app/dateMath'
import type { Messages } from '../../lib/app/i18n'
import type { Trip } from '../../lib/app/types'
import { iconSvg } from '../../lib/icons'
import { countryCodeToFlagEmoji } from '../../lib/tripForm'
import rowStyles from './Rows.module.css'
import styles from './TripLogPanel.module.css'

interface TripItemProps {
  messages: Messages
  onEdit: (id: string) => void
  trip: Trip
  onRemove: (id: string) => void
}

function TripItem({ messages, onEdit, trip, onRemove }: TripItemProps) {
  const titleId = `trip-log-title-${trip.id.replace(/[^a-zA-Z0-9_-]/g, '')}`
  const exitLabel = trip.exitDate ? formatDisplayDate(trip.exitDate) : messages.present
  const days = inclusiveDays(trip.entryDate, trip.exitDate ?? todayIso())
  const flag = countryCodeToFlagEmoji(trip.countryCode)
  const note = trip.note?.trim()

  return (
    <li className={styles.item} data-trip-id={trip.id}>
      <article className={rowStyles.row} aria-labelledby={titleId}>
        <span className={rowStyles.accent} aria-hidden="true" />
        <div className={rowStyles.body}>
          <div className={rowStyles.info}>
            <h3 className={styles.tripTitle} id={titleId}>
              <span className={rowStyles.flagWrap} aria-hidden="true">
                <span className={`${rowStyles.flag} ${styles.tripFlag}`}>{flag}</span>
              </span>
              <span>{trip.countryName}</span>
            </h3>
            <div className={styles.tripDates} role="group" aria-label={messages.tripDates} aria-describedby={titleId}>
              <time className={styles.datePill} dateTime={trip.entryDate}>
                <span className={styles.datePillAccent} aria-hidden="true" />
                <span className={styles.datePillText}>{formatDisplayDate(trip.entryDate)}</span>
              </time>
              <span className={styles.datesArrow} aria-hidden="true">
                →
              </span>
              {trip.exitDate ? (
                <time className={styles.datePill} dateTime={trip.exitDate}>
                  <span className={styles.datePillAccent} aria-hidden="true" />
                  <span className={styles.datePillText}>{exitLabel}</span>
                </time>
              ) : (
                <span className={`${styles.datePill} ${styles.datePillOpen}`} aria-label={messages.openStay}>
                  <span className={styles.datePillAccent} aria-hidden="true" />
                  <span className={styles.datePillText}>{exitLabel}</span>
                </span>
              )}
            </div>
            {note && <p className={styles.note}>{note}</p>}
          </div>
          <div className={rowStyles.meta}>
            <span className={styles.tripDays} aria-label={messages.daysInCountry(days, trip.countryName)}>
              <span aria-hidden="true">{`${String(days)}${messages.dayAbbrev}`}</span>
            </span>
            <button
              className={rowStyles.editButton}
              type="button"
              title={messages.edit}
              aria-label={`${messages.edit} ${trip.countryName}`}
              onClick={() => {
                onEdit(trip.id)
              }}
            >
              <span aria-hidden="true" dangerouslySetInnerHTML={{ __html: iconSvg('edit') }} />
              <span>{messages.edit}</span>
            </button>
            <button
              className={rowStyles.removeButton}
              type="button"
              title={messages.removeTrip}
              aria-label={messages.removeTripFor(trip.countryName)}
              onClick={() => {
                onRemove(trip.id)
              }}
            >
              <span aria-hidden="true" dangerouslySetInnerHTML={{ __html: iconSvg('trash') }} />
              <span>{messages.remove}</span>
            </button>
          </div>
        </div>
      </article>
    </li>
  )
}

interface Props {
  messages: Messages
  trips: Trip[]
  onEditTrip: (id: string) => void
  onRemoveTrip: (id: string) => void
  onExportCsv: () => void
  onImportCsv: (file: File) => void
}

export function TripLogPanel({ messages, trips, onEditTrip, onRemoveTrip, onExportCsv, onImportCsv }: Props) {
  const sorted = [...trips].sort((a, b) => b.entryDate.localeCompare(a.entryDate))

  return (
    <Card as="section" className={`panel ${styles.panel}`} aria-labelledby="trip-log-heading">
      <div className={`panel-heading ${styles.heading}`}>
        <div className={`panel-title-stack ${styles.titleStack}`}>
          <span className="panel-icon" dangerouslySetInnerHTML={{ __html: iconSvg('route', { size: 22 }) }} />
          <div className={styles.titleBlock}>
            <h2 id="trip-log-heading">{messages.travelLog}</h2>
            <p className={`muted ${styles.lede}`}>{messages.tripLogLede}</p>
          </div>
        </div>
        <div className={`inline-actions ${styles.actions}`} role="group" aria-label={messages.tripData}>
          <Button variant="outline" type="button" onClick={onExportCsv}>
            {messages.exportCsv}
          </Button>
          <label className="btn secondary">
            {messages.importCsv}
            <input
              className="sr-only"
              type="file"
              accept=".csv,text/csv"
              onChange={e => {
                const file = e.currentTarget.files?.[0]
                if (file) {
                  onImportCsv(file)
                  e.currentTarget.value = ''
                }
              }}
            />
          </label>
        </div>
      </div>

      <ul id="trip-list" className={`list ${styles.list}`} aria-labelledby="trip-log-heading">
        {sorted.length === 0 ? (
          <li className={styles.emptyItem}>
            <p className="muted empty-state trip-log-empty" role="status">
              {messages.noTrips}
            </p>
          </li>
        ) : (
          sorted.map(trip => (
            <TripItem key={trip.id} messages={messages} trip={trip} onEdit={onEditTrip} onRemove={onRemoveTrip} />
          ))
        )}
      </ul>
    </Card>
  )
}
