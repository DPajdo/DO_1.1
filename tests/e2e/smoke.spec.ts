import { expect, test } from '@playwright/test'

test('renders the primary discovery heading', async ({ page }) => {
  await page.goto('/')

  await expect(
    page.getByRole('heading', {
      level: 1,
      name: /Duhovne obnove i hodočašća/i
    })
  ).toBeVisible()
})
