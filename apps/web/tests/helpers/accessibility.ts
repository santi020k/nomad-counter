import { AxeBuilder } from '@axe-core/playwright'
import { expect, type Page } from '@playwright/test'

/** Runs every axe rule after animations settle, because a half-faded color fails the contrast check. */
export const expectAccessible = async (page: Page): Promise<void> => {
  await page.evaluate(() =>
    Promise.all(document.getAnimations().map(animation => animation.finished.catch(() => undefined)))
  )

  const { violations } = await new AxeBuilder({ page }).analyze()

  expect(violations.map(({ help, id, nodes }) => ({ help, id, targets: nodes.map(node => node.target) }))).toEqual([])
}
