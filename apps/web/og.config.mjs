import { definePresetConfig } from '@santi020k/og/presets'
import { ogArtwork } from './og.artwork.mjs'
import { getCopy } from './src/lib/copy/index.ts'
import { locales, siteName } from './src/lib/locale.ts'
import { pageIds, pageMetadata, site } from './src/lib/site.ts'

/** Addresses that earlier versions of the site put in shared links. */
const oldImages = { home: ['og-image.png'], privacy: ['og-legal.png'], stats: ['og-stats.png'], terms: [] }

const badges = {
  en: { home: 'Archived project', privacy: 'Privacy', stats: 'Archive', terms: 'Terms' },
  es: { home: 'Proyecto archivado', privacy: 'Privacidad', stats: 'Archivo', terms: 'Términos' }
}

// Short enough to read in a small preview. The page keeps its own full description.
const cardText = {
  en: {
    home: { title: 'Track your days abroad', description: 'Count your days in each country, in your browser.' },
    privacy: { title: 'Your trips stay in your browser', description: 'Privacy policy. No accounts, no tracking.' },
    stats: { title: 'Past statistics', description: 'Live statistics ended when the project retired.' },
    terms: { title: 'A tracking aid, not advice', description: 'Terms of use for the travel-day counter.' }
  },
  es: {
    home: { title: 'Cuenta tus días en el extranjero', description: 'Tus días en cada país, en tu navegador.' },
    privacy: { title: 'Tus viajes se quedan en tu navegador', description: 'Política de privacidad. Sin cuentas.' },
    stats: { title: 'Estadísticas anteriores', description: 'Terminaron cuando el proyecto se retiró.' },
    terms: { title: 'Una ayuda, no una asesoría', description: 'Términos de uso del contador de días.' }
  }
}

export default definePresetConfig({
  outputDirectory: 'public',
  cache: { manifest: 'og-manifest.json', sourceRoot: '../..' },
  cards: locales.flatMap(locale =>
    pageIds.map(id => ({
      ...site.card(pageMetadata(id, locale), {
        data: () => ({ ...cardText[locale][id], artwork: id, badge: badges[locale][id], layout: 'days' })
      }),
      ...(locale === 'en' ? { aliases: oldImages[id] } : {})
    }))
  ),
  icons: {
    source: '../../assets/brand/logo-mark.svg',
    background: '#471aa0',
    manifest: {
      name: siteName,
      description: getCopy('en').shell.footerAbout,
      backgroundColor: '#f8fafc',
      themeColor: '#471aa0'
    }
  },
  preset: {
    brand: { domain: 'nomad.santi020k.com', logo: '../../assets/brand/logo-mark.svg', name: siteName },
    layouts: { days: ogArtwork },
    theme: {
      accent: '#b579e6',
      background: '#1b0b45',
      foreground: '#ffffff',
      muted: '#d6cbef',
      panel: '#2a1466'
    }
  }
})
