import { describe, expect, it } from 'vitest'

import { getMessages } from './app/i18n'
import { type TripFormValues, validateThresholdForm, validateTripForm } from './tripForm'

const messages = getMessages('en')
const today = '2026-04-01'

const validate = (values: Partial<TripFormValues>) =>
  validateTripForm({ countryCode: 'CO', entryDate: '', exitDate: '', openEnded: false, ...values }, messages, today)

describe('validateTripForm', () => {
  it('accepts an open stay without an exit date', () => {
    expect(validate({ entryDate: '2026-01-15', openEnded: true })).toEqual({
      ok: true,
      exitDate: null,
      startsLater: false
    })
  })

  it('accepts a same-day visit', () => {
    expect(validate({ entryDate: '2026-03-01', exitDate: '2026-03-01' })).toEqual({
      ok: true,
      exitDate: '2026-03-01',
      startsLater: false
    })
  })

  it('points out a trip that starts after today', () => {
    expect(validate({ entryDate: '2026-05-01', exitDate: '2026-05-10' })).toMatchObject({ ok: true, startsLater: true })
    expect(validate({ entryDate: today, exitDate: '2026-05-10' })).toMatchObject({ ok: true, startsLater: false })
  })

  it('rejects a trip without a country', () => {
    expect(validate({ countryCode: '', entryDate: '2026-01-01' })).toEqual({
      ok: false,
      error: 'Choose a country from the list.',
      field: 'country'
    })
  })

  it('rejects a missing entry date', () => {
    expect(validate({ exitDate: '2026-01-01' })).toEqual({
      ok: false,
      error: 'Enter the entry date.',
      field: 'entryDate'
    })
  })

  it('rejects entry dates that do not exist or have a mistyped year', () => {
    const invalid = { ok: false, error: 'Enter a real entry date between 1900 and 2100.', field: 'entryDate' }

    expect(validate({ entryDate: '2026-02-31', exitDate: '2026-02-28' })).toEqual(invalid)
    expect(validate({ entryDate: '2025-02-29', exitDate: '2025-03-01' })).toEqual(invalid)
    expect(validate({ entryDate: '0026-02-01', exitDate: '2026-03-01' })).toEqual(invalid)
  })

  it('rejects a finished trip without an exit date', () => {
    expect(validate({ entryDate: '2026-01-15' })).toEqual({
      ok: false,
      error: 'Enter the exit date, or turn on “Currently there”.',
      field: 'exitDate'
    })
  })

  it('rejects an exit date that does not exist', () => {
    expect(validate({ entryDate: '2026-01-15', exitDate: '2026-02-30' })).toEqual({
      ok: false,
      error: 'Enter a real exit date between 1900 and 2100.',
      field: 'exitDate'
    })
  })

  it('rejects an exit before the entry', () => {
    expect(validate({ entryDate: '2026-02-10', exitDate: '2026-02-01' })).toEqual({
      ok: false,
      error: 'The exit date must be on or after the entry date.',
      field: 'exitDate'
    })
  })

  it('answers in the language of the page', () => {
    expect(
      validateTripForm(
        { countryCode: 'CO', entryDate: '2026-02-10', exitDate: '2026-02-01', openEnded: false },
        getMessages('es'),
        today
      )
    ).toMatchObject({ error: 'La fecha de salida debe ser igual o posterior a la de entrada.' })
  })
})

describe('validateThresholdForm', () => {
  it('accepts whole days in range', () => {
    expect(validateThresholdForm({ countryCode: 'ES', thresholdDays: '90', warningDays: '0' }, messages)).toEqual({
      ok: true,
      days: { thresholdDays: 90, warningDays: 0 }
    })
  })

  it.each([
    ['', '183', '14', 'country'],
    ['ES', '', '14', 'threshold'],
    ['ES', '0', '14', 'threshold'],
    ['ES', '367', '14', 'threshold'],
    ['ES', '90.5', '14', 'threshold'],
    ['ES', '183', '', 'warning'],
    ['ES', '183', '-1', 'warning'],
    ['ES', '183', '91', 'warning']
  ])('rejects country "%s" with %s and %s days', (countryCode, thresholdDays, warningDays, field) => {
    expect(validateThresholdForm({ countryCode, thresholdDays, warningDays }, messages)).toMatchObject({
      ok: false,
      field
    })
  })
})
