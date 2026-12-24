import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Empty,
  Label,
  NativeSelect,
  Progress
} from '@santi020k/lumen-react'
import { Icon, Trash } from '@santi020k/lumen-react/icons'
import type { ComponentProps } from 'react'

import { countingWindow } from '../../lib/app/dateMath'
import type { Messages } from '../../lib/app/i18n'
import type { CountrySummary, ExposureLevel, WindowMode } from '../../lib/app/types'
import { countryFlag } from '../../lib/countries'
import { formatIsoDisplayDate } from '../../lib/isoDate'
import type { Locale } from '../../lib/locale'
import { setWindowMode } from '../../lib/store'
import { summaryHeadingId } from './useCounter'

const badgeVariants: Record<ExposureLevel, NonNullable<ComponentProps<typeof Badge>['variant']>> = {
  exceeded: 'destructive',
  ok: 'secondary',
  reached: 'destructive',
  warning: 'warning'
}

const isWindowMode = (value: string): value is WindowMode =>
  value === 'calendar-year' || value === 'rolling-365' || /^year-\d+$/.test(value)

interface CountryRowProps {
  country: CountrySummary
  messages: Messages
  name: string
  onRemove: (countryCode: string) => void
}

function CountryRow({ country, messages, name, onRemove }: CountryRowProps) {
  const { daysPlanned, daysPresent, daysRemaining, exposureLevel, thresholdDays } = country
  const level = messages.exposure[exposureLevel]
  const distance = daysRemaining > 0 ? messages.daysLeft(daysRemaining) : messages.daysOver(-daysRemaining)

  return (
    <li className="counter-country" data-level={exposureLevel}>
      <div className="counter-country-heading">
        <h3>
          <span aria-hidden="true">{countryFlag(country.countryCode)}</span> {name}
        </h3>
        <Badge variant={badgeVariants[exposureLevel]}>{level}</Badge>
      </div>
      <p className="counter-total">
        <strong>{daysPresent}</strong> {messages.ofThreshold(thresholdDays)}
      </p>
      <Progress
        aria-label={name}
        aria-valuetext={`${String(daysPresent)} ${messages.ofThreshold(thresholdDays)}`}
        className="counter-bar"
        max={thresholdDays}
        value={Math.min(daysPresent, thresholdDays)}
      />
      <p className="counter-country-detail">
        {daysRemaining === 0 ? null : <span>{distance}</span>}
        {daysPlanned > 0 ? <span>{messages.daysPlanned(daysPlanned)}</span> : null}
      </p>
      <Button
        aria-label={messages.removeCountry(name)}
        onClick={() => {
          onRemove(country.countryCode)
        }}
        size="sm"
        variant="ghost"
      >
        <Icon icon={Trash} size="sm" />
        {messages.remove}
      </Button>
    </li>
  )
}

interface Props {
  loaded: boolean
  locale: Locale
  messages: Messages
  nameOf: (code: string, savedName: string) => string
  onRemove: (countryCode: string) => void
  summary: readonly CountrySummary[]
  today: string
  windowMode: WindowMode
  years: readonly number[]
}

export function SummaryPanel(props: Props) {
  const { loaded, locale, messages, nameOf, onRemove, summary, today, windowMode, years } = props
  const window = today ? countingWindow(windowMode, today) : undefined
  const range = window
    ? messages.windowRange(formatIsoDisplayDate(window.startDate, locale), formatIsoDisplayDate(window.endDate, locale))
    : ''
  const periods = [
    { label: messages.calendarYear(today.slice(0, 4)), value: 'calendar-year' },
    { label: messages.rolling365, value: 'rolling-365' },
    ...years.map(year => ({ label: messages.otherYear(year), value: `year-${String(year)}` }))
  ]

  // The chosen year disappears from the list once its last trip is gone.
  const selected = periods.some(({ value }) => value === windowMode)
    ? periods
    : [...periods, { label: windowMode.slice('year-'.length), value: windowMode }]

  return (
    <Card as="section" aria-labelledby={summaryHeadingId}>
      <CardHeader className="counter-panel-header">
        <div>
          <CardTitle as="h2" id={summaryHeadingId} tabIndex={-1}>
            {messages.countryDayCounts}
          </CardTitle>
          <CardDescription aria-live="polite">{range}</CardDescription>
        </div>
        {loaded ? (
          <div className="counter-period">
            <Label htmlFor="window-mode">{messages.period}</Label>
            <NativeSelect
              id="window-mode"
              onChange={event => {
                if (isWindowMode(event.target.value)) setWindowMode(event.target.value)
              }}
              options={selected}
              value={windowMode}
            />
          </div>
        ) : null}
      </CardHeader>
      <CardContent className="counter-panel-body">
        {summary.length > 0 ? (
          <ul className="counter-countries" aria-labelledby={summaryHeadingId}>
            {summary.map(country => (
              <CountryRow
                key={country.countryCode}
                country={country}
                messages={messages}
                name={nameOf(country.countryCode, country.countryName)}
                onRemove={onRemove}
              />
            ))}
          </ul>
        ) : (
          <Empty variant="compact">
            <p>{loaded ? messages.addTripEmpty : messages.loading}</p>
          </Empty>
        )}
        <p className="counter-rule">{messages.countingRule}</p>
      </CardContent>
    </Card>
  )
}
