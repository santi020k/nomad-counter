import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Field,
  FieldError,
  Input,
  Label
} from '@santi020k/lumen-react'
import { Icon, Trash } from '@santi020k/lumen-react/icons'
import { type SyntheticEvent, useState } from 'react'

import { DEFAULT_THRESHOLD_DAYS, DEFAULT_WARNING_DAYS } from '../../lib/app/dateMath'
import type { Messages } from '../../lib/app/i18n'
import type { HomeCountry, HomeCountryInput } from '../../lib/app/types'
import { countryFlag, countryName } from '../../lib/countries'
import type { Locale } from '../../lib/locale'
import { MAX_THRESHOLD_DAYS, MAX_WARNING_DAYS, type ThresholdField, validateThresholdForm } from '../../lib/tripForm'
import { CountryField } from './CountryField'
import { PanelStatus } from './PanelStatus'
import { type PanelStatus as Status, thresholdHeadingId } from './useCounter'

const controlIds: Record<ThresholdField, string> = {
  country: 'home-country',
  threshold: 'threshold-days',
  warning: 'warning-days'
}

const emptyForm = {
  countryCode: '',
  thresholdDays: String(DEFAULT_THRESHOLD_DAYS),
  warningDays: String(DEFAULT_WARNING_DAYS)
}

interface Props {
  countries: readonly HomeCountry[]
  loaded: boolean
  locale: Locale
  messages: Messages
  nameOf: (code: string, savedName: string) => string
  onRemove: (countryId: string) => void
  onSave: (country: HomeCountryInput) => void
  status: Status
}

export function ThresholdPanel(props: Props) {
  const { countries, loaded, locale, messages, nameOf, onRemove, onSave, status } = props
  const [values, setValues] = useState(emptyForm)
  const [problem, setProblem] = useState<{ error: string; field: ThresholdField }>()
  const savedCountry = countries.find(country => country.countryCode === values.countryCode)

  const change = (next: Partial<typeof emptyForm>): void => {
    setValues(current => ({ ...current, ...next }))
    setProblem(undefined)
  }

  // Choosing a country that already has a threshold shows its numbers, ready to change.
  const chooseCountry = (countryCode: string): void => {
    const saved = countries.find(country => country.countryCode === countryCode)

    change(
      saved
        ? { countryCode, thresholdDays: String(saved.thresholdDays), warningDays: String(saved.warningDays) }
        : { countryCode }
    )
  }

  const errorFor = (field: ThresholdField): string | undefined => (problem?.field === field ? problem.error : undefined)

  const errorProps = (field: ThresholdField, helpId?: string) => ({
    'aria-describedby': [errorFor(field) ? `${controlIds[field]}-error` : '', helpId].filter(Boolean).join(' '),
    'aria-invalid': errorFor(field) ? true : undefined
  })

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>): void => {
    event.preventDefault()

    const result = validateThresholdForm(values, messages)

    if (!result.ok) {
      setProblem(result)
      document.getElementById(controlIds[result.field])?.focus()

      return
    }

    const { countryCode } = values

    onSave({ countryCode, countryName: savedCountry?.countryName ?? countryName(countryCode, 'en'), ...result.days })
    setValues(emptyForm)
  }

  return (
    <Card as="section" aria-labelledby={thresholdHeadingId}>
      <CardHeader>
        <CardTitle as="h2" id={thresholdHeadingId} tabIndex={-1}>
          {messages.thresholds}
        </CardTitle>
        <CardDescription>{messages.thresholdEmpty}</CardDescription>
      </CardHeader>
      <CardContent className="counter-panel-body">
        {countries.length > 0 ? (
          <ul className="counter-thresholds" aria-labelledby={thresholdHeadingId}>
            {countries.map(country => {
              const name = nameOf(country.countryCode, country.countryName)

              return (
                <li key={country.id}>
                  <div>
                    <strong>
                      <span aria-hidden="true">{countryFlag(country.countryCode)}</span> {name}
                    </strong>
                    <p>
                      {messages.thresholdDays(country.thresholdDays)} · {messages.warningDays(country.warningDays)}
                    </p>
                  </div>
                  <Button
                    aria-label={messages.stopTracking(name)}
                    onClick={() => {
                      onRemove(country.id)
                    }}
                    size="sm"
                    variant="ghost"
                  >
                    <Icon icon={Trash} size="sm" />
                    {messages.remove}
                  </Button>
                </li>
              )
            })}
          </ul>
        ) : null}

        <form id="threshold-form" className="counter-form" onSubmit={handleSubmit} noValidate>
          <CountryField
            error={errorFor('country')}
            id={controlIds.country}
            loaded={loaded}
            locale={locale}
            messages={messages}
            onChange={chooseCountry}
            savedName={savedCountry?.countryName}
            value={values.countryCode}
          />
          <div className="counter-dates">
            <Field invalid={Boolean(errorFor('threshold'))}>
              <Label htmlFor={controlIds.threshold}>{messages.threshold}</Label>
              <Input
                {...errorProps('threshold', 'threshold-help')}
                id={controlIds.threshold}
                inputMode="numeric"
                max={MAX_THRESHOLD_DAYS}
                min={1}
                name="thresholdDays"
                onChange={event => {
                  change({ thresholdDays: event.target.value })
                }}
                required
                type="number"
                value={values.thresholdDays}
              />
              <FieldError id={`${controlIds.threshold}-error`} message={errorFor('threshold')} />
            </Field>
            <Field invalid={Boolean(errorFor('warning'))}>
              <Label htmlFor={controlIds.warning}>{messages.warning}</Label>
              <Input
                {...errorProps('warning')}
                id={controlIds.warning}
                inputMode="numeric"
                max={MAX_WARNING_DAYS}
                min={0}
                name="warningDays"
                onChange={event => {
                  change({ warningDays: event.target.value })
                }}
                required
                type="number"
                value={values.warningDays}
              />
              <FieldError id={`${controlIds.warning}-error`} message={errorFor('warning')} />
            </Field>
          </div>
          <p id="threshold-help" className="counter-help">
            {messages.thresholdHelp}
          </p>
          <div className="counter-form-actions">
            <Button type="submit" variant="outline">
              {messages.saveThreshold}
            </Button>
          </div>
          <PanelStatus status={status} />
        </form>
      </CardContent>
    </Card>
  )
}
