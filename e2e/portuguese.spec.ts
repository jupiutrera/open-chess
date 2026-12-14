import { test, expect } from '@playwright/test'

test.describe('Brazilian Portuguese browser locale', () => {
  test.use({ locale: 'pt-BR' })

  test('detects the locale and loads translated lessons', { tag: '@mobile' }, async ({ page }) => {
    await page.goto('/#/settings')
    await expect(page.locator('main h1')).toHaveText('Configurações')
    await expect(page.getByRole('button', { name: 'Português (Brasil)', exact: true })).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt')
    await page.goto('/#/lessons/forks')
    await expect(page.locator('main h1')).toHaveText('Garfos')
  })
})

test('switches to Brazilian Portuguese and keeps it after reload', { tag: '@mobile' }, async ({ page }) => {
  await page.goto('/#/settings')
  await expect(page.locator('main h1')).toHaveText('Settings')
  await page.getByRole('button', { name: 'Português (Brasil)', exact: true }).click()
  await expect(page.locator('main h1')).toHaveText('Configurações')
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt')
  await page.reload()
  await expect(page.locator('main h1')).toHaveText('Configurações')
  await expect(page.getByRole('button', { name: 'Português (Brasil)', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'English', exact: true }).click()
  await expect(page.locator('main h1')).toHaveText('Settings')
})
