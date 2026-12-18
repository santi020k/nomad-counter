import { Button } from '@santi020k/lumen-react/components/button'
import { Card } from '@santi020k/lumen-react/components/card'
import type { Messages } from '../../lib/app/i18n'
import type { CountrySummary } from '../../lib/app/types'
import { countryCodeToFlagEmoji } from '../../lib/tripForm'
import styles from './SummaryPanel.module.css'

interface CountryCardProps {
  country: CountrySummary
  messages: Messages
  onRemove: (countryCode: string) => void
}

function CountryCard({ country, messages, onRemove }: CountryCardProps) {
  const status =
    country.daysRemaining <= 0
      ? messages.daysOverThreshold(Math.abs(country.daysRemaining))
      : messages.daysRemaining(country.daysRemaining)

  return (
    <li className={styles.country} data-level={country.exposureLevel}>
      <div className={styles.countryHeading}>
        <h3>
          <span aria-hidden="true">{countryCodeToFlagEmoji(country.countryCode)}</span> {country.countryName}
        </h3>
        <Button
          variant="ghost"
          size="sm"
          aria-label={`${messages.remove} ${country.countryName}`}
          onClick={() => {
            onRemove(country.countryCode)
          }}
        >
          {messages.remove}
        </Button>
      </div>
      <div className={styles.count} aria-hidden="true">
        <strong>{country.daysPresent}</strong> /{messages.daysCount(country.thresholdDays)}
      </div>
      <progress
        className={styles.progress}
        aria-label={country.countryName}
        aria-valuenow={Math.min(country.daysPresent, country.thresholdDays)}
        aria-valuetext={`${messages.daysCount(country.daysPresent)} / ${messages.daysCount(country.thresholdDays)}. ${status}`}
        value={Math.min(country.daysPresent, country.thresholdDays)}
        max={country.thresholdDays}
      />
      <p className={styles.status}>{status}</p>
    </li>
  )
}

interface Props {
  summary: CountrySummary[]
  windowLabel: string
  windowMode: string
  messages: Messages
  onWindowChange: (mode: string) => void
  onRemoveCountry: (countryCode: string) => void
}

export function SummaryPanel({ summary, windowLabel, windowMode, messages, onWindowChange, onRemoveCountry }: Props) {
  return (
    <Card as="section" className={`panel ${styles.panel}`} aria-labelledby="summary-panel-heading">
      <div className={styles.heading}>
        <div>
          <h2 id="summary-panel-heading">{messages.countryDayCounts}</h2>
          <p className={styles.windowLede}>{windowLabel}</p>
        </div>
        <div className={`field ${styles.windowField}`}>
          <label htmlFor="window-mode">{messages.window}</label>
          <select
            id="window-mode"
            value={windowMode}
            onChange={e => {
              onWindowChange(e.target.value)
            }}
          >
            <option value="calendar-year">{messages.calendarYear}</option>
            <option value="rolling-365">{messages.rolling365}</option>
          </select>
        </div>
      </div>

      {summary.length > 0 ? (
        <ul className={styles.list} aria-labelledby="summary-panel-heading">
          {summary.map(country => (
            <CountryCard key={country.countryCode} country={country} messages={messages} onRemove={onRemoveCountry} />
          ))}
        </ul>
      ) : (
        <p className="muted empty-state">{messages.addTripEmpty}</p>
      )}

      <p className={styles.rule}>{messages.countingRule}</p>
    </Card>
  )
}
