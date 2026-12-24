export type Locale = 'en' | 'es'

export const locales: readonly Locale[] = ['en', 'es']

/** Saved when a visitor picks a language, by this version and by the original app. */
export const localeStorageKey = 'nomad-counter:locale'
export const themeStorageKey = 'theme'

export const siteName = 'Nomad Counter'
export const siteUrl = 'https://nomad.santi020k.com'
export const repositoryUrl = 'https://github.com/santi020k/nomad-counter'

/** English pages keep the original addresses. Spanish pages sit under /es/. */
export const localizedPath = (path: string, locale: Locale): string => (locale === 'es' ? `/es${path}` : path)

export const authorUrl = (locale: Locale): string => `https://santi020k.com${localizedPath('/', locale)}`
