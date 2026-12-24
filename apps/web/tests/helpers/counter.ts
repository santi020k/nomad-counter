import { expect, type Locator, type Page } from '@playwright/test'

export const stateKey = 'nomad-counter:state'

export const colombia = {
  id: 'local_colombia',
  countryCode: 'CO',
  countryName: 'Colombia',
  entryDate: '2026-01-05',
  exitDate: '2026-06-20',
  note: 'Family visit'
}

export const spain = {
  id: 'local_spain',
  countryCode: 'ES',
  countryName: 'Spain',
  entryDate: '2026-12-01',
  exitDate: null,
  note: null
}

export const threshold = {
  id: 'local_threshold',
  countryCode: 'CO',
  countryName: 'Colombia',
  thresholdDays: 90,
  warningDays: 14
}

/** Fills the browser's storage before the first page loads. Later loads keep what the visitor changed. */
export const seedStorage = async (page: Page, items: Record<string, unknown>): Promise<void> => {
  await page.addInitScript(entries => {
    if (sessionStorage.getItem('seeded')) return

    sessionStorage.setItem('seeded', 'yes')

    for (const [key, value] of Object.entries(entries)) {
      localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value))
    }
  }, items)
}

/** Opens the counter on a fixed date and waits until it has read the saved trips. */
export const openCounter = async (page: Page, path = '/'): Promise<void> => {
  await page.clock.setFixedTime(new Date('2026-12-24T12:00:00Z'))
  await page.goto(path)
  await expect(page.locator('#counter')).toHaveAttribute('data-ready', 'true')
}

export const chooseCountry = async (form: Locator, text: string): Promise<void> => {
  const field = form.getByRole('combobox', { name: 'Country' })

  await field.fill(text)
  await form.getByRole('option').first().click()
}

export const addTrip = async (page: Page, country: string, entryDate: string, exitDate: string): Promise<void> => {
  const form = page.locator('#trip-form')

  await chooseCountry(form, country)
  await form.getByLabel('Entry date').fill(entryDate)
  await form.getByLabel('Exit date').fill(exitDate)
  await form.getByRole('button', { name: 'Add trip' }).click()
}

export const countryRow = (page: Page, name: string): Locator =>
  page.getByRole('list', { name: 'Days by country' }).getByRole('listitem').filter({ hasText: name })
