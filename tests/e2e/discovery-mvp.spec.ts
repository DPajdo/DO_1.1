import { expect, test } from '@playwright/test'

test('mobile viewport keeps two-column grid', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')

  const cards = page.getByTestId('event-card')

  await expect(cards.nth(0)).toBeVisible()
  await expect(cards.nth(1)).toBeVisible()
  await expect(cards.nth(2)).toBeVisible()

  const first = await cards.nth(0).boundingBox()
  const second = await cards.nth(1).boundingBox()
  const third = await cards.nth(2).boundingBox()

  expect(first).not.toBeNull()
  expect(second).not.toBeNull()
  expect(third).not.toBeNull()

  if (!first || !second || !third) {
    throw new Error('Missing event-card bounding boxes for mobile layout check')
  }

  expect(Math.abs(first.y - second.y)).toBeLessThan(2)
  expect(third.y).toBeGreaterThan(first.y)
})
