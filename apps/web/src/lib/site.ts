import { createLocaleAlternates } from '@santi020k/og/locales'
import type { PageMetadata } from '@santi020k/og/metadata'
import { composeJsonLd, type JsonLdDocument, webPageSchema, webSiteSchema } from '@santi020k/og/schema'
import { defineSite } from '@santi020k/og/site'

import { en } from './copy/en.ts'
import { es } from './copy/es.ts'
import { authorUrl, type Locale, localizedPath, repositoryUrl, siteName, siteUrl } from './locale.ts'

export const pageIds = ['home', 'stats', 'privacy', 'terms'] as const

export type PageId = (typeof pageIds)[number]

export const pagePaths: Record<PageId, string> = {
  home: '/',
  privacy: '/privacy/',
  stats: '/stats/',
  terms: '/terms/'
}

const openGraphLocales: Record<Locale, string> = { en: 'en_US', es: 'es_CO' }

export const localeAlternates = {
  defaultLanguage: 'en',
  locales: [
    { language: 'en', prefix: '' },
    { language: 'es', prefix: 'es' }
  ],
  siteUrl
}

interface PageText {
  description: string
  title: string
}

/** Titles and descriptions for search results and shared links. */
const pageText: Record<Locale, Record<PageId, PageText>> = {
  en: {
    home: {
      title: 'Travel-day counter by country',
      description:
        'Log your trips and count your days in each country, entry and exit included. An archived project that still works in your browser, without an account.'
    },
    privacy: { title: en.legal.privacyTitle, description: en.legal.privacyLead },
    stats: { title: en.stats.title, description: en.stats.lead },
    terms: { title: en.legal.termsTitle, description: en.legal.termsLead }
  },
  es: {
    home: {
      title: 'Contador de días de viaje por país',
      description:
        'Registra tus viajes y cuenta tus días en cada país, entrada y salida incluidas. Un proyecto archivado que sigue funcionando en tu navegador, sin cuenta.'
    },
    privacy: { title: es.legal.privacyTitle, description: es.legal.privacyLead },
    stats: { title: es.stats.title, description: es.stats.lead },
    terms: { title: es.legal.termsTitle, description: es.legal.termsLead }
  }
}

const imageAlt: Record<Locale, (title: string) => string> = {
  en: title => `${title}. Nomad Counter, a grid of calendar days with travel days filled in.`,
  es: title => `${title}. Nomad Counter, una cuadrícula de días del calendario con los días de viaje marcados.`
}

export const site = defineSite({
  colorScheme: 'light dark',
  icons: true,
  manifest: true,
  themeColor: { dark: '#130f21', light: '#f8fafc' },
  defaults: { authors: ['Santiago Molina'], twitter: { card: 'summary_large_image' }, type: 'website' },
  locale: openGraphLocales.en,
  publicImagePath: '/',
  siteName,
  siteUrl,
  titleTemplate: `%s | ${siteName}`
})

const ogOutput = (id: PageId, locale: Locale): string => `og/${locale}/${id}.png`

export const pageMetadata = (id: PageId, locale: Locale): PageMetadata => {
  const pathname = localizedPath(pagePaths[id], locale)
  const text = pageText[locale][id]

  return site.page({
    ...text,
    alternateLocales: [openGraphLocales[locale === 'en' ? 'es' : 'en']],
    alternates: createLocaleAlternates(pathname, localeAlternates),
    image: { alt: imageAlt[locale](text.title), height: 630, output: ogOutput(id, locale), width: 1200 },
    locale: openGraphLocales[locale],
    pathname,
    schemaTypes: id === 'home' ? ['WebSite', 'WebApplication'] : ['WebPage']
  })
}

export const notFoundMetadata = (locale: Locale): PageMetadata => {
  const { body, title } = (locale === 'es' ? es : en).notFound

  return site.page({
    description: body,
    locale: openGraphLocales[locale],
    pathname: localizedPath('/404.html', locale),
    robots: { follow: true, index: false },
    title
  })
}

export const pageStructuredData = (id: PageId, locale: Locale): JsonLdDocument => {
  const { description, title } = pageText[locale][id]
  const url = new URL(localizedPath(pagePaths[id], locale), siteUrl).href
  const websiteId = `${siteUrl}/#website`

  if (id !== 'home') {
    return composeJsonLd(
      webPageSchema({
        description,
        inLanguage: locale,
        isPartOf: { '@id': websiteId, '@type': 'WebSite' },
        name: title,
        url
      })
    )
  }

  const author = { '@type': 'Person', name: 'Santiago Molina', url: authorUrl(locale) }

  return composeJsonLd(
    webSiteSchema(
      { description, id: websiteId, inLanguage: locale, name: siteName, url: `${siteUrl}/` },
      { creator: author }
    ),
    {
      '@type': 'WebApplication',
      applicationCategory: 'TravelApplication',
      author,
      browserRequirements: 'Requires JavaScript',
      creativeWorkStatus: 'Archived',
      description,
      image: new URL(ogOutput(id, locale), `${siteUrl}/`).href,
      inLanguage: locale,
      isAccessibleForFree: true,
      license: `${repositoryUrl}/blob/main/LICENSE`,
      name: siteName,
      operatingSystem: 'Any',
      sameAs: repositoryUrl,
      url
    }
  )
}
