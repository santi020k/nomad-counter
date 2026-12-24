import { describe, expect, it } from 'vitest'

import { getMessages } from './i18n'

const en = getMessages('en')
const es = getMessages('es')

describe('messages', () => {
  it('uses the singular for one day', () => {
    expect([en.days(0), en.days(1), en.days(2)]).toEqual(['0 days', '1 day', '2 days'])
    expect([es.daysLeft(1), es.daysLeft(3)]).toEqual(['Falta 1 día para el límite', 'Faltan 3 días para el límite'])
    expect(en.warningDays(0)).toBe('No early warning')
  })

  it('says what an import did', () => {
    expect(en.importResult({ added: 2, known: 0, skippedLines: [] })).toBe('2 trips imported.')
    expect(en.importResult({ added: 0, known: 1, skippedLines: [] })).toBe(
      'Nothing new to import. 1 trip was already in your log.'
    )
    expect(en.importResult({ added: 0, known: 0, skippedLines: [2, 3, 4, 5, 6, 7] })).toContain(
      '6 rows skipped (line 2, 3, 4, 5, 6…)'
    )
    expect(es.importResult({ added: 1, known: 2, skippedLines: [4] })).toContain(
      '1 viaje importado. 2 viajes ya estaban en tu registro. 1 fila omitida (línea 4)'
    )
  })
})
