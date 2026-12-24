import { Combobox, type ComboboxOption, Field, FieldError } from '@santi020k/lumen-react'
import { useCallback, useMemo } from 'react'

import type { Messages } from '../../lib/app/i18n'
import { countryName, countryOptions, matchesCountry, searchable } from '../../lib/countries'
import type { Locale } from '../../lib/locale'

const matchesOption = (option: ComboboxOption, query: string): boolean => matchesCountry(option.value, query)

// Enter or Tab accepts the typed text once it can only mean one country.
const onlyMatch = (options: readonly ComboboxOption[], query: string): ComboboxOption | undefined =>
  options.length === 1
    ? options[0]
    : options.find(
        option => searchable(option.label) === searchable(query) || option.value.toLowerCase() === query.toLowerCase()
      )

interface Props {
  error?: string | undefined
  id: string
  /** The list waits for the browser: country names can differ between its language data and the server's. */
  loaded: boolean
  locale: Locale
  messages: Messages
  onChange: (code: string) => void
  /** The name saved with a trip whose code is not in the list. */
  savedName?: string | undefined
  value: string
}

export function CountryField({ error, id, loaded, locale, messages, onChange, savedName, value }: Props) {
  const options = useMemo(() => {
    if (!loaded) return []

    const known = countryOptions(locale)
    const isUnknown = value !== '' && known.every(option => option.value !== value)

    return isUnknown ? [{ label: countryName(value, locale, savedName), value }, ...known] : known
  }, [loaded, locale, savedName, value])

  const handleChange = useCallback(
    (code: string) => {
      onChange(code)
    },
    [onChange]
  )

  return (
    <Field invalid={Boolean(error)}>
      {/* Above the field, because the list opens over whatever is below it. */}
      <FieldError id={`${id}-error`} message={error} />
      <Combobox
        aria-describedby={error ? `${id}-error` : undefined}
        aria-invalid={error ? true : undefined}
        clearLabel={messages.clearCountry}
        commitExact={onlyMatch}
        emptyMessage={messages.noMatchingCountry}
        filterOption={matchesOption}
        id={id}
        label={messages.country}
        list={`${id}-list`}
        mode="select"
        name="countryCode"
        onValueChange={handleChange}
        options={options}
        placeholder={messages.searchCountry}
        required
        value={value}
      />
    </Field>
  )
}
