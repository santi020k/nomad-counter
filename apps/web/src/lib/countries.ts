import type { Locale } from './locale'

// ISO 3166-1 alpha-2, plus the user-assigned XK that browsers and airlines use for Kosovo.
const codes =
  'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ ' +
  'CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR ' +
  'GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP ' +
  'KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT ' +
  'MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW ' +
  'SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ ' +
  'UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW'

export const countryCodes: readonly string[] = codes.split(' ')

const knownCodes = new Set(countryCodes)

/** Everyday names that do not appear in the official one, in either language. */
const aliases: Readonly<Record<string, string>> = {
  AE: 'UAE EAU Dubai',
  CD: 'DRC Zaire',
  CI: 'Ivory Coast Costa de Marfil',
  CV: 'Cabo Verde',
  CZ: 'Czech Republic Republica Checa',
  GB: 'UK England Scotland Wales Great Britain Inglaterra Escocia Gales Gran Bretaña',
  KR: 'South Korea Corea del Sur',
  MM: 'Burma Birmania',
  NL: 'Holland Holanda',
  SZ: 'Swaziland Suazilandia',
  TR: 'Turkey Turquia',
  US: 'USA America EEUU',
  VA: 'Holy See Santa Sede'
}

const regionNames = new Map<string, Intl.DisplayNames>()

const namesFor = (locale: Locale): Intl.DisplayNames => {
  const names = regionNames.get(locale) ?? new Intl.DisplayNames([locale], { fallback: 'none', type: 'region' })

  regionNames.set(locale, names)

  return names
}

export const isCountryCode = (code: string): boolean => /^[A-Z]{2}$/.test(code)

/** The country in the page's language, or the name saved with the trip when the code is unknown. */
export const countryName = (code: string, locale: Locale, savedName = ''): string =>
  (knownCodes.has(code) ? namesFor(locale).of(code) : undefined) ?? (savedName || code)

const FIRST_REGIONAL_INDICATOR = 0x1f1e6
const LETTER_A = 65

/** The flag emoji of an ISO 3166-1 alpha-2 code: one regional indicator per letter. */
export const countryFlag = (code: string): string => {
  const letters = [...code.toUpperCase()]

  return isCountryCode(letters.join(''))
    ? String.fromCodePoint(...letters.map(letter => FIRST_REGIONAL_INDICATOR + letter.charCodeAt(0) - LETTER_A))
    : ''
}

/** Lowercase text without accents, so "peru" finds "Perú". */
export const searchable = (text: string): string => text.normalize('NFD').replaceAll(/\p{M}/gu, '').toLowerCase().trim()

export interface CountryOption {
  label: string
  value: string
}

export const countryOptions = (locale: Locale): CountryOption[] =>
  countryCodes
    .map(code => ({ label: countryName(code, locale), value: code }))
    .sort((a, b) => a.label.localeCompare(b.label, locale))

/** Matches the name in either language, an everyday name, or the exact country code. */
export const matchesCountry = (code: string, query: string): boolean => {
  const wanted = searchable(query)

  if (wanted.length === 2 && code.toLowerCase() === wanted) return true

  return [countryName(code, 'en'), countryName(code, 'es'), ...(aliases[code]?.split(' ') ?? [])].some(name =>
    searchable(name)
      .split(/[\s-]+/)
      .some((_, index, words) => words.slice(index).join(' ').startsWith(wanted.replaceAll('-', ' ')))
  )
}

export const findCountryCode = (name: string): string | undefined => {
  const wanted = searchable(name)

  if (!wanted) return undefined

  return countryCodes.find(code =>
    [countryName(code, 'en'), countryName(code, 'es')].some(candidate => searchable(candidate) === wanted)
  )
}
