import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { rename, rmdir } from 'node:fs/promises'
import react from '@astrojs/react'
import sitemap from '@astrojs/sitemap'
import type { AstroIntegration } from 'astro'
import { defineConfig } from 'astro/config'

const startComponent = readFileSync(new URL('src/components/site/StartScript.astro', import.meta.url), 'utf8')
const startScript = /<script is:inline>(?<code>.*)<\/script>/su.exec(startComponent)?.groups?.code

if (!startScript) throw new Error('StartScript.astro has no inline script to hash.')

const startScriptHash = createHash('sha256').update(startScript).digest('base64')

// Cloudflare serves the closest 404.html above a missing address. Astro only writes the root one in that form.
const spanishNotFoundPage: AstroIntegration = {
  name: 'spanish-not-found-page',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      await rename(new URL('es/404/index.html', dir), new URL('es/404.html', dir))
      await rmdir(new URL('es/404/', dir))
    }
  }
}

export default defineConfig({
  site: 'https://nomad.santi020k.com',
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    react(),
    sitemap({
      filter: page => !page.endsWith('/404/'),
      i18n: { defaultLocale: 'en', locales: { en: 'en', es: 'es' } }
    }),
    spanishNotFoundPage
  ],
  security: {
    // Astro writes the policy into each page with a hash for every script and style it bundles.
    csp: {
      directives: [
        "default-src 'self'",
        "base-uri 'self'",
        "connect-src 'self'",
        "font-src 'self'",
        "form-action 'self'",
        "img-src 'self' data:",
        "manifest-src 'self'",
        "object-src 'none'"
      ],
      scriptDirective: { hashes: [`sha256-${startScriptHash}`] }
    }
  }
})
