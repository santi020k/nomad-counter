import { describe, expect, it } from 'vitest'

import { countryCodes, countryFlag, countryName, countryOptions, findCountryCode, matchesCountry } from './countries'

const found = (query: string): string[] => countryCodes.filter(code => matchesCountry(code, query))

describe('country list', () => {
  it('names every country in both languages', () => {
    expect(countryCodes).toHaveLength(250)
    expect(new Set(countryCodes).size).toBe(250)

    for (const locale of ['en', 'es'] as const) {
      expect(countryOptions(locale).filter(({ label, value }) => label === value)).toEqual([])
    }
  })

  it('sorts names for the language', () => {
    const labels = countryOptions('es').map(({ label }) => label)

    expect(labels.indexOf('Egipto')).toBeLessThan(labels.indexOf('España'))
    expect(labels.indexOf('Emiratos Árabes Unidos')).toBeLessThan(labels.indexOf('España'))
  })

  it('keeps the saved name of an unknown code', () => {
    expect(countryName('PT', 'es', 'Portugal')).toBe('Portugal')
    expect(countryName('ES', 'es', 'Spain')).toBe('España')
    expect(countryName('QQ', 'en', 'My island')).toBe('My island')
    expect(countryName('', 'en')).toBe('')
  })

  it('draws the flag of a code', () => {
    expect(countryFlag('CO')).toBe('🇨🇴')
    expect(countryFlag('us')).toBe('🇺🇸')
    expect(countryFlag('')).toBe('')
    expect(countryFlag('A')).toBe('')
    expect(countryFlag('12')).toBe('')
  })
})

describe('matchesCountry', () => {
  it.each([
    ['PT', 'PT'],
    ['peru', 'PE'],
    ['perú', 'PE'],
    ['Spain', 'ES'],
    ['españa', 'ES'],
    ['Espana', 'ES'],
    ['uk', 'GB'],
    ['scotland', 'GB'],
    ['usa', 'US'],
    ['holland', 'NL'],
    ['turkey', 'TR'],
    ['costa rica', 'CR'],
    ['rica', 'CR']
  ])('finds "%s"', (query, code) => {
    expect(found(query)).toContain(code)
  })

  it('does not match the middle of a word', () => {
    expect(found('land')).not.toContain('PL')
  })
})

describe('findCountryCode', () => {
  it('reads a full name in either language', () => {
    expect(findCountryCode('Portugal')).toBe('PT')
    expect(findCountryCode(' ALEMANIA ')).toBe('DE')
    expect(findCountryCode('Atlantis')).toBeUndefined()
    expect(findCountryCode('')).toBeUndefined()
  })
})
