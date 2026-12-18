import { useState } from 'react'

import { type Locale, readLocale, saveLocale } from '../../lib/app/i18n'

import styles from './LocaleToggle.module.css'

export const LocaleToggle = () => {
  const [locale, setLocale] = useState<Locale>(() => readLocale())

  const toggle = (next: Locale) => {
    if (next === locale) return

    saveLocale(next)

    setLocale(next)
  }

  return (
    <div className={styles.toggle} role="group" aria-label="Language">
      <button
        type="button"
        className={styles.option}
        aria-label="EN (English)"
        lang="en"
        aria-pressed={locale === 'en'}
        onClick={() => {
          toggle('en')
        }}
      >
        EN
      </button>
      <button
        type="button"
        className={styles.option}
        aria-label="ES (Español)"
        lang="es"
        aria-pressed={locale === 'es'}
        onClick={() => {
          toggle('es')
        }}
      >
        ES
      </button>
    </div>
  )
}
