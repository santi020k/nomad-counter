import { defineAuditConfig } from '@santi020k/og/audit/config'
import { standardAuditRules } from '@santi020k/og/audit/rules'
import { createLocaleAlternates } from '@santi020k/og/locales'

import { locales, localizedPath, siteUrl } from './src/lib/locale.ts'
import { localeAlternates, pagePaths } from './src/lib/site.ts'

const paths = Object.values(pagePaths)

// `santi-og audit` reads this after `astro build`; quality.yml runs it as the og-audit task.
export default defineAuditConfig({
  directory: 'dist',
  siteUrl,
  launch: { requiredRoutes: locales.flatMap(locale => paths.map(path => localizedPath(path, locale))) },
  failOnWarnings: true,
  ...standardAuditRules({
    alternates: {
      expectedAlternates: ({ route }) => createLocaleAlternates(route, localeAlternates),
      requireLinks: true,
      requireXDefault: true,
      severity: 'error'
    },
    browser: { requireInstallable: true, requireManifest: true, severity: 'error' }
  })
})
