import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { auditBuiltSite } from '@santi020k/site/verify'

import { locales, localizedPath, siteUrl } from '../src/lib/locale.ts'

const paths = ['/', '/stats/', '/privacy/', '/terms/']

// Links, fragments, icons, sitemap, robots.txt and llms.txt of the built site.
const { findings } = await auditBuiltSite({
  distDir: fileURLToPath(new URL('../dist/', import.meta.url)),
  requiredRoutes: locales.flatMap(locale => paths.map(path => localizedPath(path, locale))),
  siteUrl
})

for (const { code, message, route } of findings) process.stderr.write(`${route}: ${message} (${code})\n`)

if (findings.length > 0) process.exitCode = 1
else process.stdout.write('The built site has no broken links or missing files.\n')
