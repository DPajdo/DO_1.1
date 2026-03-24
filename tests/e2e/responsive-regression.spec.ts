import { expect, test } from '@playwright/test'

test('keeps desktop cards in a multi-column layout', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/')

  const cards = page.getByTestId('event-card')
  await expect(cards.nth(1)).toBeVisible()

  const firstCardBox = await cards.nth(0).boundingBox()
  const secondCardBox = await cards.nth(1).boundingBox()

  expect(firstCardBox).not.toBeNull()
  expect(secondCardBox).not.toBeNull()
  expect(Math.abs((firstCardBox?.y ?? 0) - (secondCardBox?.y ?? 0))).toBeLessThan(10)
  expect((secondCardBox?.x ?? 0)).toBeGreaterThan((firstCardBox?.x ?? 0) + 20)
})

test('shows detail before event heading and keeps one card per row on narrow mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 860 })
  await page.goto('/')

  await page.getByRole('button', { name: /Detalji:/i }).first().click()

  const detail = page.getByRole('complementary', { name: 'Detalji događaja' })
  const eventsHeading = page.getByRole('heading', { level: 3, name: 'Duhovni događaji' })

  await expect(detail).toBeVisible()
  await expect(eventsHeading).toBeVisible()

  const detailBox = await detail.boundingBox()
  const headingBox = await eventsHeading.boundingBox()

  expect(detailBox).not.toBeNull()
  expect(headingBox).not.toBeNull()
  expect((detailBox?.y ?? 99999)).toBeLessThan(headingBox?.y ?? 0)

  const cards = page.getByTestId('event-card')
  await expect(cards.nth(1)).toBeVisible()

  const firstCardBox = await cards.nth(0).boundingBox()
  const secondCardBox = await cards.nth(1).boundingBox()

  expect(firstCardBox).not.toBeNull()
  expect(secondCardBox).not.toBeNull()
  expect(Math.abs((firstCardBox?.x ?? 0) - (secondCardBox?.x ?? 0))).toBeLessThan(10)
  expect((secondCardBox?.y ?? 0)).toBeGreaterThan((firstCardBox?.y ?? 0) + 20)
})
