import { Button } from '@santi020k/lumen-react/components/button'
import { Card } from '@santi020k/lumen-react/components/card'

import { type SyntheticEvent, useState } from 'react'
import type { Messages } from '../../lib/app/i18n'
import type { Trip } from '../../lib/app/types'
import { iconSvg } from '../../lib/icons'
import { validateTripForm } from '../../lib/tripForm'
import { CountryCombobox } from './CountryCombobox'

import styles from './TripFormPanel.module.css'

interface TripInput {
  countryCode: string
  countryName: string
  entryDate: string
  exitDate: string | null
  note: string | null
}

interface Props {
  editingTrip: Trip | null
  messages: Messages
  onAddTrip: (input: TripInput) => void
  onCancelEdit: () => void
  onUpdateTrip: (input: TripInput) => void
}

export function TripFormPanel({ editingTrip, messages, onAddTrip, onCancelEdit, onUpdateTrip }: Props) {
  const [countryCode, setCountryCode] = useState(editingTrip?.countryCode ?? '')
  const [countryName, setCountryName] = useState(editingTrip?.countryName ?? '')
  const [entryDate, setEntryDate] = useState(editingTrip?.entryDate ?? '')
  const [exitDate, setExitDate] = useState(editingTrip?.exitDate ?? '')
  const [openEnded, setOpenEnded] = useState(editingTrip?.exitDate === null)
  const [note, setNote] = useState(editingTrip?.note ?? '')
  const [status, setStatus] = useState('')
  const [statusTone, setStatusTone] = useState<'ok' | 'error'>('ok')
  const [submitting, setSubmitting] = useState(false)
  const isEditing = editingTrip !== null

  const handleOpenEndedChange = (checked: boolean) => {
    setOpenEnded(checked)

    if (checked) {
      setExitDate('')
    }
  }

  const handleEntryChange = (value: string) => {
    setEntryDate(value)

    if (value && exitDate && exitDate < value) {
      setExitDate(value)
    }
  }

  const reset = () => {
    setCountryCode('')

    setCountryName('')

    setEntryDate('')

    setExitDate('')

    setOpenEnded(false)

    setNote('')

    setStatus('')
  }

  const handleSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault()

    setStatus('')

    const validated = validateTripForm({ entryDate, exitDate, messages, openEnded })

    if (!validated.ok) {
      setStatus(validated.error)

      setStatusTone('error')

      return
    }

    setSubmitting(true)

    try {
      const input = { countryCode, countryName, entryDate, exitDate: validated.exitDate, note: note || null }

      if (isEditing) {
        onUpdateTrip(input)
      } else {
        onAddTrip(input)
      }

      reset()

      if (validated.hint) {
        setStatus(validated.hint)

        setStatusTone('ok')
      }
    } catch (err) {
      setStatus(err instanceof Error ? err.message : messages.somethingWentWrong)

      setStatusTone('error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Card as="form" id="trip-form" className={`panel form-panel ${styles.panel}`} onSubmit={handleSubmit} noValidate>
      <div className={`${styles.heading}`}>
        <span className={`${styles.headingIcon}`} dangerouslySetInnerHTML={{ __html: iconSvg('route') }} />
        <div>
          <h2 className={styles.headingTitle}>{isEditing ? messages.editTrip : messages.addTrip}</h2>
        </div>
      </div>

      <CountryCombobox
        id="trip-country"
        name="countryCode"
        label={messages.country}
        initialCode={countryCode}
        placeholder={messages.searchCountry}
        messages={messages}
        onSelect={(code, name) => {
          setCountryCode(code)

          setCountryName(name)
        }}
      />

      <fieldset className={styles.datesBlock}>
        <legend className="sr-only">{messages.stayDates}</legend>
        <div className={`grid-fit ${styles.dateGrid}`}>
          <div className="field">
            <label htmlFor="trip-entry">{messages.entryDate}</label>
            <input
              id="trip-entry"
              className={styles.dateInput}
              type="date"
              required
              value={entryDate}
              onChange={e => {
                handleEntryChange(e.target.value)
              }}
            />
          </div>
          <div className="field">
            <label htmlFor="trip-exit">{messages.exitDate}</label>
            <input
              id="trip-exit"
              className={styles.dateInput}
              type="date"
              required={!openEnded}
              disabled={openEnded}
              min={entryDate || undefined}
              value={exitDate}
              onChange={e => {
                setExitDate(e.target.value)
              }}
            />
          </div>
        </div>

        <label className={`ui-checkbox ${styles.openEndedCheckbox}`}>
          <input
            id="trip-open-ended"
            name="openEnded"
            type="checkbox"
            className="ui-checkbox-native"
            checked={openEnded}
            aria-describedby="trip-open-ended-help"
            onChange={e => {
              handleOpenEndedChange(e.target.checked)
            }}
          />
          <span className="ui-checkbox-row">
            <span className="ui-checkbox-switch" aria-hidden="true">
              <span className="ui-checkbox-knob" />
            </span>
            <span className="ui-checkbox-label">{messages.currentThere}</span>
          </span>
        </label>

        <p id="trip-open-ended-help" className="field-hint">
          {messages.openEndedHelp}
        </p>
      </fieldset>

      <div className="field">
        <label htmlFor="trip-note">{messages.note}</label>
        <small id="trip-note-help" className="field-hint">
          {messages.noteHelp}
        </small>
        <textarea
          id="trip-note"
          className="ui-input"
          name="note"
          rows={2}
          placeholder={messages.optional}
          aria-describedby="trip-note-help"
          value={note}
          onChange={e => {
            setNote(e.target.value)
          }}
        />
      </div>

      <div className={styles.footer}>
        {status ? (
          <p
            id="trip-form-status"
            className={`form-status ${styles.status}`}
            role="status"
            data-tone={statusTone === 'error' ? 'error' : undefined}
          >
            {status}
          </p>
        ) : null}
        {isEditing && (
          <Button
            variant="outline"
            type="button"
            disabled={submitting}
            onClick={() => {
              reset()
              onCancelEdit()
            }}
          >
            {messages.cancel}
          </Button>
        )}
        <Button size="lg" type="submit" disabled={submitting}>
          {isEditing ? messages.updateTrip : messages.addTrip}
        </Button>
      </div>
    </Card>
  )
}
