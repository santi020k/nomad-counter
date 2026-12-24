import { expect, test } from '@playwright/test'

import { expectAccessible } from './helpers/accessibility'
import { colombia, openCounter, seedStorage, spain, stateKey, threshold } from './helpers/counter'

const siteUrl = 'https://nomad.santi020k.com'
const paths = ['/', '/stats/', '/privacy/', '/terms/']
const routes = [...paths, ...paths.map(path => `/es${path}`)]
const themes = ['light', 'dark'] as const

for (const route of routes) {
  const isSpanish = route.startsWith('/es/')
  const path = isSpanish ? route.slice(3) : route

  test(`${route} says the project is archived and loads nothing from outside`, async ({ page }) => {
    const problems: string[] = []

    page.on('console', message => {
      if (['error', 'warning'].includes(message.type())) problems.push(message.text())
    })
    page.on('pageerror', error => problems.push(error.message))
    page.on('request', request => {
      if (new URL(request.url()).hostname !== '127.0.0.1') problems.push(`External request: ${request.url()}`)
    })

    await page.goto(route, { waitUntil: 'networkidle' })
    await expect(page.locator('html')).toHaveAttribute('lang', isSpanish ? 'es' : 'en')
    await expect(page.locator('#main-content')).toBeVisible()
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
    await expect(
      page.getByText(
        isSpanish
          ? 'Nomad Counter es un proyecto archivado de Santiago Molina.'
          : 'Nomad Counter is an archived project by Santiago Molina.'
      )
    ).toBeVisible()
    await expect(
      page.getByRole('link', { name: isSpanish ? 'Visitar santi020k.com' : 'Visit santi020k.com', exact: true })
    ).toHaveAttribute('href', isSpanish ? 'https://santi020k.com/es/' : 'https://santi020k.com/')
    await expect(page.locator('input[type="email"]')).toHaveCount(0)
    expect(problems).toEqual([])
  })

  test(`${route} has complete metadata`, async ({ page }) => {
    await page.goto(route)

    const id = path === '/' ? 'home' : path.replaceAll('/', '')
    const meta = (name: string) => page.locator(`meta[property="${name}"], meta[name="${name}"]`)

    await expect(page).toHaveTitle(/ \| Nomad Counter$/)
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${siteUrl}${route}`)
    await expect(page.locator('link[hreflang="en"]')).toHaveAttribute('href', `${siteUrl}${path}`)
    await expect(page.locator('link[hreflang="es"]')).toHaveAttribute('href', `${siteUrl}/es${path}`)
    await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute('href', `${siteUrl}${path}`)
    await expect(meta('robots')).toHaveAttribute('content', /^index, ?follow/)
    await expect(meta('description')).toHaveAttribute('content', /\S.{50,}/)
    await expect(meta('og:type')).toHaveAttribute('content', 'website')
    await expect(meta('og:title')).toHaveAttribute('content', /\S/)
    await expect(meta('og:url')).toHaveAttribute('content', `${siteUrl}${route}`)
    await expect(meta('og:image')).toHaveAttribute('content', `${siteUrl}/og/${isSpanish ? 'es' : 'en'}/${id}.png`)
    await expect(meta('twitter:card')).toHaveAttribute('content', 'summary_large_image')
  })

  for (const colorScheme of themes) {
    test(`${route} is accessible in ${colorScheme} mode`, async ({ page }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
      await page.goto(route)
      await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme)
      await expectAccessible(page)
    })
  }

  for (const width of [320, 768, 1440]) {
    test(`${route} fits a ${String(width)}px window`, async ({ page }) => {
      await page.setViewportSize({ height: 800, width })
      await page.goto(route)
      await expect(page.locator('#main-content')).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
    })
  }
}

for (const colorScheme of themes) {
  test(`the counter with trips is accessible in ${colorScheme} mode on a phone`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
    await page.setViewportSize({ height: 740, width: 360 })
    await seedStorage(page, {
      [stateKey]: { countries: [threshold, { ...threshold, countryCode: 'PT', id: 'pt' }], trips: [colombia, spain] }
    })
    await openCounter(page)
    await expectAccessible(page)

    await page.locator('#trip-form').getByRole('button', { name: 'Add trip' }).click()
    await expectAccessible(page)

    await page.getByRole('button', { name: 'Remove trip to Spain' }).click()
    await expect(page.getByRole('alertdialog')).toBeVisible()
    await expectAccessible(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  })
}

test('the home page has the counter, the original interface and the project story', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle('Travel-day counter by country | Nomad Counter')
  await expect(page.getByRole('heading', { level: 1, name: 'Track your days abroad' })).toBeVisible()
  await expect(page.locator('#counter')).toBeVisible()
  await expect(page.getByRole('img', { name: 'Original Nomad Counter interface', exact: false })).toBeAttached()
  await expect(page.getByRole('link', { name: 'Project history' }).first()).toHaveAttribute('href', '/#history')
  await expect(page.locator('#history')).toBeAttached()
})

test('titles and descriptions are different on every page', async ({ request }) => {
  const pages = await Promise.all(routes.map(async route => (await request.get(route)).text()))
  const titles = pages.map(html => /<title>([^<]+)/.exec(html)?.[1])
  const descriptions = pages.map(html => /<meta name="description" content="([^"]+)/.exec(html)?.[1])

  expect(titles).not.toContain(undefined)
  expect(descriptions).not.toContain(undefined)
  expect(new Set(titles).size).toBe(routes.length)
  expect(new Set(descriptions).size).toBe(routes.length)
})

test('structured data describes an archived web application', async ({ page }) => {
  await page.goto('/')

  const raw = await page.locator('script[type="application/ld+json"]').textContent()
  const data = JSON.parse(raw ?? '{}') as { '@context': string; '@graph': Record<string, unknown>[] }

  expect(data['@context']).toBe('https://schema.org')
  expect(data['@graph'].map(node => node['@type'])).toEqual(['WebSite', 'WebApplication'])
  expect(data['@graph'][0]).toMatchObject({ name: 'Nomad Counter', url: `${siteUrl}/` })
  expect(data['@graph'][1]).toMatchObject({ creativeWorkStatus: 'Archived', url: `${siteUrl}/` })
  expect(data['@graph'][1]).not.toHaveProperty('offers')
})

test('past statistics end without made-up totals', async ({ page }) => {
  await page.goto('/stats/')
  await expect(page.getByRole('heading', { name: 'Live statistics have ended' })).toBeVisible()
  await expect(page.getByText(/No historical totals are presented here/)).toBeVisible()
  await page.getByRole('link', { name: 'Read the project history' }).click()
  await expect(page).toHaveURL('/#history')
})

test('pages stay readable without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()

  await page.goto('/')
  await expect(page.getByText('Nomad Counter is an archived project by Santiago Molina.')).toBeVisible()
  await expect(page.getByText(/The counter runs in your browser, so it needs JavaScript\./)).toBeVisible()
  await expect(page.getByRole('heading', { name: 'How it counts' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'A clearer picture of time spent abroad' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'View the source code' })).toBeVisible()
  await context.close()
})

test('a missing address answers with a real 404 page', async ({ page }) => {
  const response = await page.goto('/nowhere/')

  expect(response?.status()).toBe(404)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found')
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
  await expectAccessible(page)
})

test('old addresses of icons and social images still work', async ({ request }) => {
  const files = [
    '/favicon.ico',
    '/favicon.svg',
    '/favicon-16.png',
    '/favicon-32.png',
    '/favicon-48.png',
    '/apple-touch-icon.png',
    '/android-chrome-192.png',
    '/android-chrome-512.png',
    '/safari-pinned-tab.svg',
    '/logo.svg',
    '/logo-dark.svg',
    '/og-image.png',
    '/og-stats.png',
    '/og-legal.png',
    '/site.webmanifest',
    '/robots.txt',
    '/sitemap-index.xml'
  ]
  const statuses = await Promise.all(files.map(async file => [file, (await request.get(file)).status()]))

  expect(statuses).toEqual(files.map(file => [file, 200]))
})

test('responses carry the security headers', async ({ request }) => {
  const response = await request.get('/')

  expect(response.headers()).toMatchObject({
    'content-security-policy': "frame-ancestors 'none'",
    'referrer-policy': 'strict-origin-when-cross-origin',
    'x-content-type-options': 'nosniff',
    'x-frame-options': 'DENY'
  })
  expect(await response.text()).toContain('http-equiv="content-security-policy"')
})

test('pages ask Cloudflare not to add its analytics script', async ({ request }) => {
  const responses = await Promise.all(routes.map(route => request.get(route)))
  const policies = responses.map(response => response.headers()['cache-control'])

  expect(policies).toEqual(routes.map(() => 'public, max-age=0, must-revalidate, no-transform'))
})
