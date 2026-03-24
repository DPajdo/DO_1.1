import { expect, test } from '@playwright/test'

test('manual QA click-through checklist', async ({ page }) => {
  await page.goto('/')

  await expect(
    page.getByRole('heading', {
      level: 1,
      name: /Duhovne obnove i hodočašća/i
    })
  ).toBeVisible()

  const weekendButton = page.getByRole('button', { name: 'Ovaj vikend' })
  const nearbyButton = page.getByRole('button', { name: 'U blizini' })
  const searchButton = page.getByRole('button', { name: 'Pretraži' })

  await expect(weekendButton).toHaveAttribute('data-selected', 'false')
  await weekendButton.click()
  await expect(weekendButton).toHaveAttribute('data-selected', 'true')

  await expect(nearbyButton).toHaveAttribute('data-selected', 'false')
  await nearbyButton.click()
  await expect(nearbyButton).toHaveAttribute('data-selected', 'true')

  await searchButton.click()
  const searchPanel = page.locator('#search-panel')
  await expect(searchPanel.getByRole('heading', { level: 3, name: 'Kategorije' })).toBeVisible()
  await expect(searchPanel.getByRole('button', { name: 'Prethodne kategorije' })).toBeVisible()
  await expect(searchPanel.getByRole('button', { name: 'Sljedeće kategorije' })).toBeVisible()
  await expect(searchPanel.getByRole('button', { name: 'Prethodne lokacije' })).toBeVisible()
  await expect(searchPanel.getByRole('button', { name: 'Sljedeće lokacije' })).toBeVisible()

  const seminarButton = searchPanel.getByRole('button', { name: 'Seminar', exact: true })
  await seminarButton.click()
  await expect(seminarButton).toHaveAttribute('data-selected', 'true')
  await seminarButton.click()
  await expect(seminarButton).toHaveAttribute('data-selected', 'false')

  const currentPath = new URL(page.url()).pathname

  await page.getByRole('button', { name: /Detalji:/i }).first().click()
  await expect(page.getByRole('complementary', { name: 'Detalji događaja' })).toBeVisible()
  await expect(page.getByTestId('event-detail-thumbnail')).toBeVisible()
  await expect(new URL(page.url()).pathname).toBe(currentPath)

  await page.getByRole('button', { name: 'Polasci i dolasci' }).click()
  await expect(page.getByText('Uskoro - radimo na projektu. Božiji blagoslov')).toBeVisible()

  await page.getByRole('button', { name: 'Obavijestite me' }).click()
  await expect(page.getByText('Uskoro - radimo na projektu. Božiji blagoslov')).toBeVisible()

  await expect(page.getByText(/Stranica \d+ \/ \d+/)).toBeVisible()
  await expect(page.getByText(/\d+ događaja/)).toBeVisible()
})
