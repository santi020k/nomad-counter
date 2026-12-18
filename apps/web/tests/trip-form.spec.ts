import { expect, test as it, type Page, test } from '@playwright/test'

async function selectTripCountry(page: Page, country: string) {
  const input = page.locator('#trip-country-input')

  await input.click()

  await input.fill(country)

  const listbox = page.locator('#trip-country-listbox')

  await expect(listbox).toBeVisible({ timeout: 10_000 })

  await listbox.getByRole('option').filter({ hasText: country }).first().click()
}

test.describe('Trip form', () => {
  it.describe.configure({ mode: 'serial' })

  it.beforeEach(async ({ page }) => {
    await page.goto('/')

    await expect(page.locator('#trip-country-input')).toBeVisible({ timeout: 30_000 })

    await page.waitForFunction(() => document.querySelectorAll('astro-island[ssr]').length === 0)

    await page.locator('#counter').scrollIntoViewIfNeeded()
  })

  it('disables exit date when Currently there is checked', async ({ page }) => {
    const exit = page.locator('#trip-exit')
    const open = page.locator('#trip-open-ended')

    await expect(exit).toBeEnabled()

    await page.locator('label').filter({ has: open }).click({ force: true })

    await expect(exit).toBeDisabled()

    await page.locator('label').filter({ has: open }).click({ force: true })

    await expect(exit).toBeEnabled()
  })

  it('shows validation error on trip form when exit is before entry', async ({ page }) => {
    await selectTripCountry(page, 'Argentina')

    await page.locator('#trip-entry').fill('2026-06-01')

    await page.locator('#trip-exit').fill('2026-05-01')

    await page.locator('#trip-form').getByRole('button', { name: 'Add trip' }).click()

    await expect(page.locator('#trip-form-status')).toContainText(/on or after entry/i)
  })

  it('adds a closed trip and shows it in the travel log', async ({ page }) => {
    await selectTripCountry(page, 'Argentina')

    await page.locator('#trip-entry').fill('2026-01-10')

    await page.locator('#trip-exit').fill('2026-01-20')

    await page.locator('#trip-form').getByRole('button', { name: 'Add trip' }).click()

    const list = page.locator('#trip-list')

    await expect(list.getByText('Argentina')).toBeVisible()

    await expect(list).toContainText('Jan 10, 2026')

    await expect(list).toContainText('Jan 20, 2026')

    await page.reload()
    await expect(list.getByText('Argentina')).toBeVisible()
    await expect(list).toContainText('Jan 20, 2026')
  })

  it('edits an existing trip from the travel log', async ({ page }) => {
    await selectTripCountry(page, 'Argentina')

    await page.locator('#trip-entry').fill('2026-01-10')

    await page.locator('#trip-exit').fill('2026-01-20')

    await page.locator('#trip-form').getByRole('button', { name: 'Add trip' }).click()

    await page.getByRole('button', { name: 'Edit Argentina' }).click()

    await expect(page.locator('#trip-form').getByRole('button', { name: 'Update trip' })).toBeVisible()

    await page.locator('#trip-exit').fill('2026-01-22')

    await page.locator('#trip-form').getByRole('button', { name: 'Update trip' }).click()

    await expect(page.locator('#trip-list')).toContainText('Jan 22, 2026')
  })

  it('switches the counter interface to Spanish', async ({ page }) => {
    await page.getByRole('button', { name: 'Español' }).click()

    await expect(page.getByRole('heading', { name: 'Conteo de días por país' })).toBeVisible()

    await expect(page.locator('#trip-form').getByRole('button', { name: 'Agregar viaje' })).toBeVisible()
  })
})

test('reads existing guest trips and counts a shared date once', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-06-01T12:00:00Z'))

  await page.addInitScript(() => {
    const common = { countryCode: 'AR', countryName: 'Argentina', note: null }

    localStorage.setItem(
      'nomad-counter:trips',
      JSON.stringify([
        { ...common, id: 'trip-one', entryDate: '2026-01-01', exitDate: '2026-01-03' },
        { ...common, id: 'trip-two', entryDate: '2026-01-03', exitDate: '2026-01-05' }
      ])
    )
  })

  await page.goto('/')

  const summary = page.getByRole('list', { name: 'Country day counts' })

  await expect(summary.getByRole('heading', { name: 'Argentina' })).toBeVisible()
  await expect(summary.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '5')
  await expect(page.locator('#trip-list').getByRole('heading', { name: 'Argentina' })).toHaveCount(2)
})
