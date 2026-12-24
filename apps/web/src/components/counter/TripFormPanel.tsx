import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Field,
  FieldError,
  Input,
  Label,
  Switch,
  Textarea
} from '@santi020k/lumen-react'
import { type SyntheticEvent, useEffect, useRef, useState } from 'react'

import type { Messages } from '../../lib/app/i18n'
import type { Trip, TripInput } from '../../lib/app/types'
import { countryName } from '../../lib/countries'
import type { Locale } from '../../lib/locale'
import { type TripField, validateTripForm } from '../../lib/tripForm'
import { CountryField } from './CountryField'
import { PanelStatus } from './PanelStatus'
import type { PanelStatus as Status } from './useCounter'

const controlIds: Record<TripField, string> = {
  country: 'trip-country',
  entryDate: 'trip-entry',
  exitDate: 'trip-exit'
}

interface Props {
  editingTrip: Trip | undefined
  loaded: boolean
  locale: Locale
  messages: Messages
  onCancel: () => void
  onSave: (trip: TripInput, startsLater: boolean) => void
  status: Status
}

const emptyForm = { countryCode: '', entryDate: '', exitDate: '', note: '', openEnded: false }

export function TripFormPanel({ editingTrip, loaded, locale, messages, onCancel, onSave, status }: Props) {
  const [values, setValues] = useState(() =>
    editingTrip
      ? {
          countryCode: editingTrip.countryCode,
          entryDate: editingTrip.entryDate,
          exitDate: editingTrip.exitDate ?? '',
          note: editingTrip.note ?? '',
          openEnded: editingTrip.exitDate === null
        }
      : emptyForm
  )
  const [problem, setProblem] = useState<{ error: string; field: TripField }>()
  const formRef = useRef<HTMLFormElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const isEditing = editingTrip !== undefined

  // The panel mounts again for each trip that is edited, often far below the button that opened it.
  useEffect(() => {
    if (!isEditing) return

    formRef.current?.scrollIntoView({ block: 'start' })
    headingRef.current?.focus({ preventScroll: true })
  }, [isEditing])

  const change = (next: Partial<typeof emptyForm>): void => {
    setValues(current => ({ ...current, ...next }))
    setProblem(undefined)
  }

  const errorFor = (field: TripField): string | undefined => (problem?.field === field ? problem.error : undefined)

  const errorProps = (field: TripField) =>
    errorFor(field) ? { 'aria-describedby': `${controlIds[field]}-error`, 'aria-invalid': true } : {}

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>): void => {
    event.preventDefault()

    const result = validateTripForm(values, messages)

    if (!result.ok) {
      setProblem(result)
      document.getElementById(controlIds[result.field])?.focus()

      return
    }

    const { countryCode, entryDate, note } = values
    const keepsCountry = editingTrip?.countryCode === countryCode && editingTrip.countryName !== ''

    onSave(
      {
        countryCode,
        // The English name goes to storage and CSV files, whatever language the page uses.
        countryName: keepsCountry ? editingTrip.countryName : countryName(countryCode, 'en'),
        entryDate,
        exitDate: result.exitDate,
        note: note.trim() ? note : null
      },
      result.startsLater
    )

    if (!isEditing) setValues(emptyForm)
  }

  return (
    <Card as="section" aria-labelledby="trip-form-heading">
      <CardHeader>
        <CardTitle as="h2" id="trip-form-heading" ref={headingRef} tabIndex={-1}>
          {isEditing ? messages.editTrip : messages.addTrip}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form id="trip-form" ref={formRef} className="counter-form" onSubmit={handleSubmit} noValidate>
          <CountryField
            error={errorFor('country')}
            id={controlIds.country}
            loaded={loaded}
            locale={locale}
            messages={messages}
            onChange={countryCode => {
              change({ countryCode })
            }}
            savedName={editingTrip?.countryName}
            value={values.countryCode}
          />

          <fieldset className="counter-dates">
            <legend className="sr-only">{messages.stayDates}</legend>
            <Field invalid={Boolean(errorFor('entryDate'))}>
              <Label htmlFor={controlIds.entryDate}>{messages.entryDate}</Label>
              <Input
                {...errorProps('entryDate')}
                id={controlIds.entryDate}
                max="2100-12-31"
                min="1900-01-01"
                onChange={event => {
                  change({ entryDate: event.target.value })
                }}
                required
                type="date"
                value={values.entryDate}
              />
              <FieldError id={`${controlIds.entryDate}-error`} message={errorFor('entryDate')} />
            </Field>
            <Field invalid={Boolean(errorFor('exitDate'))}>
              <Label htmlFor={controlIds.exitDate}>{messages.exitDate}</Label>
              <Input
                {...errorProps('exitDate')}
                disabled={values.openEnded}
                id={controlIds.exitDate}
                max="2100-12-31"
                min={values.entryDate || '1900-01-01'}
                onChange={event => {
                  change({ exitDate: event.target.value })
                }}
                required={!values.openEnded}
                type="date"
                value={values.exitDate}
              />
              <FieldError id={`${controlIds.exitDate}-error`} message={errorFor('exitDate')} />
            </Field>
          </fieldset>

          <div className="counter-toggle">
            <Switch
              aria-describedby="trip-open-ended-help"
              checked={values.openEnded}
              id="trip-open-ended"
              name="openEnded"
              onChange={event => {
                const openEnded = event.target.checked

                change(openEnded ? { exitDate: '', openEnded } : { openEnded })
              }}
            />
            <Label htmlFor="trip-open-ended">{messages.currentlyThere}</Label>
            <p id="trip-open-ended-help">{messages.currentlyThereHelp}</p>
          </div>

          <Field>
            <Label htmlFor="trip-note">
              {messages.note} <span className="counter-optional">({messages.optional})</span>
            </Label>
            <Textarea
              aria-describedby="trip-note-help"
              id="trip-note"
              name="note"
              onChange={event => {
                change({ note: event.target.value })
              }}
              rows={2}
              value={values.note}
            />
            <small id="trip-note-help">{messages.noteHelp}</small>
          </Field>

          <div className="counter-form-actions">
            <Button type="submit">{isEditing ? messages.saveTrip : messages.addTrip}</Button>
            {isEditing ? (
              <Button variant="outline" onClick={onCancel}>
                {messages.cancel}
              </Button>
            ) : null}
          </div>
          <PanelStatus id="trip-form-status" status={status} />
        </form>
      </CardContent>
    </Card>
  )
}
