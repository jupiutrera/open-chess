import { test, expect } from '@playwright/test'

test.describe('German browser locale', () => {
  test.use({ locale: 'de-DE' })

  test('detects the locale and loads translated lessons', { tag: '@mobile' }, async ({ page }) => {
    await page.goto('/#/settings')
    await expect(page.locator('main h1')).toHaveText('Einstellungen')
    await expect(page.getByRole('button', { name: 'Deutsch', exact: true })).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('html')).toHaveAttribute('lang', 'de')
    await page.goto('/#/lessons/forks')
    await expect(page.locator('main h1')).toHaveText('Gabeln')
  })
})

test('switches to German and keeps it after reload', { tag: '@mobile' }, async ({ page }) => {
  await page.goto('/#/settings')
  await expect(page.locator('main h1')).toHaveText('Settings')
  await page.getByRole('button', { name: 'Deutsch', exact: true }).click()
  await expect(page.locator('main h1')).toHaveText('Einstellungen')
  await expect(page.locator('html')).toHaveAttribute('lang', 'de')
  await page.reload()
  await expect(page.locator('main h1')).toHaveText('Einstellungen')
  await expect(page.getByRole('button', { name: 'Deutsch', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'English', exact: true }).click()
  await expect(page.locator('main h1')).toHaveText('Settings')
})
