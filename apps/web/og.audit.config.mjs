import { defineAuditConfig } from '@santi020k/og/audit/config'
import { standardAuditRules } from '@santi020k/og/audit/rules'

// `santi-og audit` reads this after `astro build`; quality.yml runs it as the og-audit task.
export default defineAuditConfig({
  directory: 'dist',
  siteUrl: 'https://nomad.santi020k.com',
  launch: { requiredRoutes: ['/', '/privacy/', '/terms/', '/stats/'] },
  failOnWarnings: true,
  ...standardAuditRules()
})
