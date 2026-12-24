import { expect, test } from '@playwright/test'

import { colombia, openCounter, seedStorage, stateKey } from './helpers/counter'

test('the language links open the same page and remember the choice', async ({ page }) => {
  await page.goto('/privacy/')
  await page.getByRole('link', { name: 'Español' }).click()
  await expect(page).toHaveURL('/es/privacy/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Política de privacidad')

  await page.goto('/')
  await expect(page).toHaveURL('/es/')

  await page.getByRole('link', { name: 'English' }).click()
  await expect(page).toHaveURL('/')
  await page.goto('/terms/')
  await expect(page).toHaveURL('/terms/')
})

test('visitors who chose Spanish in the original app still get it', async ({ page }) => {
  await seedStorage(page, { 'nomad-counter:locale': 'es', [stateKey]: { countries: [], trips: [colombia] } })
  await openCounter(page, '/#history')

  await expect(page).toHaveURL('/es/#history')
  await expect(page.getByRole('list', { name: 'Días por país' })).toContainText('167 de 183 días')
  await expect(page.locator('#trip-list')).toContainText('5 ene 2026 a 20 jun 2026')
})

test('trips saved in one language show in the other', async ({ page }) => {
  await seedStorage(page, {
    [stateKey]: { countries: [], trips: [{ ...colombia, countryCode: 'ES', countryName: 'Spain' }] }
  })
  await openCounter(page, '/es/')
  await expect(page.locator('#trip-list').getByRole('heading')).toContainText('España')
  await expect(page.locator('#trip-form').getByRole('button', { name: 'Agregar viaje' })).toBeVisible()
})

test('the theme follows the system until the visitor changes it', async ({ page }) => {
  const root = page.locator('html')
  const toggle = page.getByRole('switch', { name: 'Dark theme' })

  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/')
  await expect(root).toHaveAttribute('data-theme', 'dark')
  await page.emulateMedia({ colorScheme: 'light' })
  await expect(root).toHaveAttribute('data-theme', 'light')
  await expect(toggle).not.toBeChecked()

  await toggle.click()
  await expect(toggle).toBeChecked()
  await page.reload()
  await expect(root).toHaveAttribute('data-theme', 'dark')
})
