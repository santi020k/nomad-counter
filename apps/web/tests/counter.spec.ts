import { readFile } from 'node:fs/promises'
import { expect, test as it, test } from '@playwright/test'

import {
  addTrip,
  chooseCountry,
  colombia,
  countryRow,
  openCounter,
  seedStorage,
  spain,
  stateKey,
  threshold
} from './helpers/counter'

const log = '#trip-list'

test('adds a trip, counts both edge days and keeps it after a reload', async ({ page }) => {
  await openCounter(page)
  await addTrip(page, 'Argentina', '2026-01-10', '2026-01-20')

  await expect(page.locator('#trip-form-status')).toHaveText('Trip to Argentina added: 11 days.')
  await expect(countryRow(page, 'Argentina')).toContainText('11 of 183 days')
  await expect(page.locator(log)).toContainText('Jan 10, 2026 to Jan 20, 2026')

  await page.reload()
  await expect(countryRow(page, 'Argentina')).toContainText('11 of 183 days')
})

test('counts a second trip after the form resets', async ({ page }) => {
  await openCounter(page)
  await addTrip(page, 'Argentina', '2026-01-10', '2026-01-20')
  await expect(page.locator('#trip-country')).toHaveValue('')
  await addTrip(page, 'Spain', '2026-02-01', '2026-02-02')

  await expect(countryRow(page, 'Spain')).toContainText('2 of 183 days')
  await expect(page.locator(log).getByRole('listitem')).toHaveCount(2)
})

test('does not save a trip without a country or with wrong dates', async ({ page }) => {
  await openCounter(page)

  const form = page.locator('#trip-form')
  const save = form.getByRole('button', { name: 'Add trip' })

  await save.click()
  const countryError = form.getByText('Choose a country from the list.')
  await expect(countryError).toBeVisible()

  // The list opens when the field gets focus. It must not cover the message.
  const list = page.locator('#trip-country-list')
  await expect(list).toBeVisible()
  const errorBox = await countryError.boundingBox()
  const listBox = await list.boundingBox()
  expect((errorBox?.y ?? 0) + (errorBox?.height ?? 0)).toBeLessThanOrEqual(listBox?.y ?? 0)
  await expect(form.getByRole('combobox', { name: 'Country' })).toBeFocused()

  await chooseCountry(form, 'Argentina')
  await form.getByLabel('Entry date').fill('2026-06-01')
  await save.click()
  await expect(form.getByText('Enter the exit date, or turn on “Currently there”.')).toBeVisible()

  await form.getByLabel('Exit date').fill('2026-05-01')
  await save.click()
  await expect(form.getByText('The exit date must be on or after the entry date.')).toBeVisible()
  await expect(form.getByLabel('Exit date')).toHaveAttribute('aria-invalid', 'true')
  await expect(page.locator(log)).toHaveCount(0)
})

test('counts an open stay through today', async ({ page }) => {
  await openCounter(page)

  const form = page.locator('#trip-form')

  await chooseCountry(form, 'Spain')
  await form.getByLabel('Entry date').fill('2026-12-01')
  await form.getByRole('switch', { name: 'Currently there' }).check()
  await expect(form.getByLabel('Exit date')).toBeDisabled()
  await form.getByRole('button', { name: 'Add trip' }).click()

  await expect(countryRow(page, 'Spain')).toContainText('24 of 183 days')
  await expect(page.locator(log)).toContainText('Dec 1, 2026 to Today')
})

test('edits a trip and returns to it', async ({ page }) => {
  await seedStorage(page, { [stateKey]: { countries: [], trips: [colombia] } })
  await openCounter(page)
  await page.getByRole('button', { name: 'Edit trip to Colombia' }).click()

  const form = page.locator('#trip-form')

  await expect(page.getByRole('heading', { name: 'Edit trip' })).toBeFocused()
  await expect(form.getByRole('combobox', { name: 'Country' })).toHaveValue('Colombia')
  await form.getByLabel('Exit date').fill('2026-01-06')
  await form.getByRole('button', { name: 'Save trip' }).click()

  await expect(countryRow(page, 'Colombia')).toContainText('2 of 183 days')
  await expect(page.getByRole('button', { name: 'Edit trip to Colombia' })).toBeFocused()
  await expect(page.getByRole('heading', { name: 'Add trip' })).toBeVisible()
})

test('asks before it deletes a trip', async ({ page }) => {
  await seedStorage(page, { [stateKey]: { countries: [], trips: [colombia] } })
  await openCounter(page)

  const remove = page.getByRole('button', { name: 'Remove trip to Colombia' })
  const dialog = page.getByRole('alertdialog', { name: 'Remove this trip?' })

  await remove.click()
  await expect(dialog).toContainText('Jan 5, 2026 to Jun 20, 2026')
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(remove).toBeFocused()

  await remove.click()
  await dialog.getByRole('button', { name: 'Remove' }).click()
  await expect(page.getByText('No trips yet.', { exact: false })).toBeVisible()
  await expect(page.locator('#trip-log-heading')).toBeFocused()
})

test('compares days with a country threshold', async ({ page }) => {
  await seedStorage(page, { [stateKey]: { countries: [], trips: [colombia] } })
  await openCounter(page)

  const row = countryRow(page, 'Colombia')
  const form = page.locator('#threshold-form')

  await expect(row).toContainText('167 of 183 days')
  await expect(row).toContainText('Below threshold')

  await chooseCountry(form, 'Colombia')
  await form.getByLabel('Threshold (days)').fill('167')
  await form.getByRole('button', { name: 'Save threshold' }).click()
  await expect(row).toContainText('Threshold reached')

  await chooseCountry(form, 'Colombia')
  await expect(form.getByLabel('Threshold (days)')).toHaveValue('167')
  await form.getByLabel('Threshold (days)').fill('90')
  await form.getByRole('button', { name: 'Save threshold' }).click()
  await expect(row).toContainText('Over threshold')
  await expect(row).toContainText('77 days over the threshold')

  await page.getByRole('button', { name: 'Remove threshold for Colombia' }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Remove' }).click()
  await expect(row).toContainText('167 of 183 days')
})

test('changes the period', async ({ page }) => {
  const winter = { ...colombia, entryDate: '2025-12-20', exitDate: '2026-01-10' }

  await seedStorage(page, { [stateKey]: { countries: [], trips: [winter] } })
  await openCounter(page)

  const period = page.getByLabel('Period')
  const row = countryRow(page, 'Colombia')

  await expect(row).toContainText('10 of 183 days')
  await period.selectOption('2025')
  await expect(row).toContainText('12 of 183 days')
  await period.selectOption('Last 365 days')
  await expect(row).toContainText('17 of 183 days')
  await expect(page.getByText('Dec 25, 2025 to Dec 24, 2026')).toBeVisible()
})

test('finds a country with the keyboard', async ({ page }) => {
  await openCounter(page)

  const field = page.locator('#trip-form').getByRole('combobox', { name: 'Country' })

  await field.focus()
  await page.keyboard.type('peru')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(field).toHaveValue('Peru')

  await field.fill('holland')
  await expect(page.locator('#trip-form').getByRole('option')).toHaveText(['Netherlands'])
  await field.fill('nowhere')
  await expect(page.getByText('No matching country.')).toBeVisible()
})

test('moves trips to another browser with a CSV', async ({ browser, page }) => {
  const trips = [{ ...colombia, note: 'Two lines,\nand a "quote"' }, spain]

  await seedStorage(page, { [stateKey]: { countries: [threshold], trips } })
  await openCounter(page)

  const download = page.waitForEvent('download')

  await page.getByRole('button', { name: 'Export CSV' }).click()

  const file = await (await download).path()

  expect((await download).suggestedFilename()).toBe('nomad-counter-trips-2026-12-24.csv')
  expect(await readFile(file, 'utf8')).toContain('countryCode')

  const context = await browser.newContext()
  const other = await context.newPage()

  await openCounter(other)
  await other.locator('#csv-file').setInputFiles(file)
  await expect(other.locator('#trip-log-status')).toHaveText('2 trips imported.')
  await expect(other.locator(log)).toContainText('and a "quote"')
  await expect(countryRow(other, 'Spain')).toContainText('24 of 183 days')

  await other.locator('#csv-file').setInputFiles(file)
  await expect(other.locator('#trip-log-status')).toHaveText('Nothing new to import. 2 trips were already in your log.')
  await expect(other.locator(log).getByRole('listitem')).toHaveCount(2)
  await context.close()
})

test('says which CSV rows it skipped', async ({ page }) => {
  await openCounter(page)
  await page.locator('#csv-file').setInputFiles({
    buffer: Buffer.from('countryCode,countryName,entryDate,exitDate,note\nPT,Portugal,soon,later,\n'),
    mimeType: 'text/csv',
    name: 'trips.csv'
  })

  await expect(page.locator('#trip-log-status')).toContainText('0 trips imported. 1 row skipped (line 2)')
})

test.describe('records from earlier versions', () => {
  it('counts a shared date of the original app once and leaves its records alone', async ({ page }) => {
    const common = { countryCode: 'AR', countryName: 'Argentina', note: null }
    const trips = JSON.stringify([
      { ...common, id: 'trip-one', entryDate: '2026-01-01', exitDate: '2026-01-03' },
      { ...common, id: 'trip-two', entryDate: '2026-01-03', exitDate: '2026-01-05' }
    ])

    await seedStorage(page, { 'nomad-counter:home-countries': '[]', 'nomad-counter:trips': trips })
    await openCounter(page)
    await expect(countryRow(page, 'Argentina')).toContainText('5 of 183 days')

    await addTrip(page, 'Spain', '2026-02-01', '2026-02-02')
    await expect(page.locator(log).getByRole('listitem')).toHaveCount(3)
    expect(await page.evaluate(() => localStorage.getItem('nomad-counter:trips'))).toBe(trips)
  })

  it('asks for the country of a trip that was saved without one', async ({ page }) => {
    await seedStorage(page, {
      [stateKey]: { countries: [], trips: [{ ...colombia, countryCode: '', countryName: '' }] }
    })
    await openCounter(page)
    await expect(page.locator(log)).toContainText('Country missing')

    await page.getByRole('button', { name: 'Edit trip to Country missing' }).click()
    await chooseCountry(page.locator('#trip-form'), 'Colombia')
    await page.locator('#trip-form').getByRole('button', { name: 'Save trip' }).click()
    await expect(countryRow(page, 'Colombia')).toContainText('167 of 183 days')
  })

  it('says when a saved trip cannot be read', async ({ page }) => {
    await seedStorage(page, {
      [stateKey]: { countries: [], trips: [colombia, { ...spain, entryDate: 'soon' }] }
    })
    await openCounter(page)
    await expect(page.getByText('1 saved trip has dates that cannot be read', { exact: false })).toBeVisible()
    await expect(countryRow(page, 'Colombia')).toContainText('167 of 183 days')
  })

  it('leaves records that it cannot read untouched', async ({ page }) => {
    const records = {
      'nomad-counter:home-countries': 'existing-country-records',
      'nomad-counter:trips': 'existing-trip-records'
    }

    await seedStorage(page, records)
    await openCounter(page)
    await addTrip(page, 'Spain', '2026-02-01', '2026-02-02')
    await expect(countryRow(page, 'Spain')).toContainText('2 of 183 days')

    const stored = await page.evaluate(
      keys => Object.fromEntries(keys.map(key => [key, localStorage.getItem(key)])),
      Object.keys(records)
    )

    expect(stored).toEqual(records)
  })
})

test('shows trips that another tab saved, without losing either', async ({ context, page }) => {
  await openCounter(page)

  const other = await context.newPage()

  await openCounter(other)
  await addTrip(other, 'Spain', '2026-02-01', '2026-02-02')
  await expect(countryRow(page, 'Spain')).toBeVisible()
  await addTrip(page, 'Peru', '2026-03-01', '2026-03-03')
  await expect(countryRow(other, 'Peru')).toBeVisible()
  await expect(other.locator(log).getByRole('listitem')).toHaveCount(2)
})

test('still counts when the browser blocks storage', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get: () => {
        throw new DOMException('Blocked', 'SecurityError')
      }
    })
  })
  await openCounter(page)
  await addTrip(page, 'Spain', '2026-02-01', '2026-02-02')
  await addTrip(page, 'Peru', '2026-03-01', '2026-03-03')

  await expect(page.getByText('This browser is not letting the site save.', { exact: false })).toBeVisible()
  await expect(countryRow(page, 'Spain')).toContainText('2 of 183 days')
  await expect(countryRow(page, 'Peru')).toContainText('3 of 183 days')
})
