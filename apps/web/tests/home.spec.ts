import { expect, test } from '@playwright/test'

test('home page presents the retired project and its original interface', async ({ page }) => {
  await page.goto('/')

  await expect(page).toHaveTitle('Project archive — Nomad Counter')
  await expect(page.getByRole('heading', { name: 'Track your days abroad' })).toBeVisible()
  await expect(page.getByText('Nomad Counter is an archived project by Santiago Molina.')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Visit santi020k.com', exact: true })).toHaveAttribute(
    'href',
    'https://santi020k.com/'
  )
  await expect(page.getByRole('img', { name: 'Original Nomad Counter interface', exact: false })).toBeAttached()
  await expect(page.locator('#counter')).toBeVisible()
})
