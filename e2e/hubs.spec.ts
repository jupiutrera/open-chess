import { test, expect } from '@playwright/test'

test('the league and the variants are menu destinations: no back arrow to Play', async ({ page }) => {
  for (const [path, title] of [['/#/league', 'League'], ['/#/variants', 'Variants']]) {
    await page.goto(path)
    await expect(page.locator('main h1')).toHaveText(title)
    await expect(page.getByRole('button', { name: 'Back' })).toHaveCount(0)
  }
  // the clones screen is not in the menu: it keeps its way back
  await page.goto('/#/clones')
  await expect(page.getByRole('button', { name: 'Back' })).toBeVisible()
})

test('the source chosen in Import and in Clones survives a reload', async ({ page }) => {
  for (const path of ['/#/import', '/#/clones']) {
    await page.goto(path)
    await page.getByRole('radio', { name: 'Lichess' }).click()
    await expect(page).toHaveURL(/tab=lichess/)
    await page.reload()
    await expect(page.getByRole('radio', { name: 'Lichess' })).toBeChecked()
    await expect(page.getByRole('radio', { name: 'chess.com' })).not.toBeChecked()
  }
})

test('Clones submits with Enter and a network failure offers Retry', async ({ page }) => {
  await page.route(/api\.chess\.com|lichess\.org/, (route) => route.abort())
  await page.goto('/#/clones')
  await page.getByLabel('Username').fill('someone')
  await page.getByLabel('Username').press('Enter')
  const alert = page.getByRole('alert').filter({ hasText: /Couldn't download the games/ })
  await expect(alert).toBeVisible()
  await expect(alert.getByRole('button', { name: 'Retry' })).toBeVisible()
  // a name that does not exist cannot be retried
  await page.unroute(/api\.chess\.com|lichess\.org/)
  await page.route(/api\.chess\.com/, (route) => route.fulfill({ status: 404, body: '{}' }))
  await alert.getByRole('button', { name: 'Retry' }).click()
  await expect(page.getByRole('alert').filter({ hasText: 'User not found' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Retry' })).toHaveCount(0)
})

test('the daily puzzle on Home offers Retry when it cannot load', async ({ page }) => {
  await page.route('**/data/puzzles/**', (route) => route.abort())
  await page.goto('/#/')
  const alert = page.getByRole('alert').filter({ hasText: /Couldn't load puzzles/ })
  await expect(alert).toBeVisible()
  await page.unroute('**/data/puzzles/**')
  await alert.getByRole('button', { name: 'Retry' }).click()
  await expect(page.locator('main cg-board').first()).toBeVisible({ timeout: 30_000 })
})

test('rows inside a panel draw their focus ring inside, where the panel cannot clip it', async ({ page }) => {
  for (const [path, row] of [['/#/lessons', 'main a[href*="/lessons/"]:visible >> nth=1'], ['/#/goals', 'main a[href*="puzzles/rated"]']]) {
    await page.goto(path)
    await expect(page.locator('main h1')).toBeVisible()
    // a key press first, so the focus that follows counts as keyboard focus
    await page.keyboard.press('Shift')
    const link = page.locator(row)
    await link.focus()
    await expect(link).toBeFocused()
    expect(await link.evaluate((el) => getComputedStyle(el).outlineOffset), path).toBe('-2px')
  }
})
