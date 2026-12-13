import { test, expect, type Page } from '@playwright/test'

/** A move on a variant board, square by square. */
async function move(page: Page, from: string, to: string) {
  await page.locator(`[data-sq="${from}"]`).click()
  await page.locator(`[data-sq="${to}"]`).click()
}

/** In Gardner Black's ten pieces start on its two back ranks: fewer there means Black has moved. */
async function blackHasMoved(page: Page) {
  const blackAtHome = page.locator('[data-sq$="5"][aria-label*="Black"], [data-sq$="4"][aria-label*="Black"]')
  await expect(async () => expect(await blackAtHome.count()).toBeLessThan(10)).toPass({ timeout: 30_000 })
}

test('a variant game against a bot runs a clock, comes back after a reload and lands in the history', { tag: '@mobile' }, async ({ page }) => {
  await page.goto('/#/variants/gardner')
  await page.getByRole('button', { name: /Lola\s*400/ }).click()
  await page.getByRole('button', { name: /^Time:/ }).click()
  await page.getByRole('dialog').getByRole('button', { name: '5 + 0', exact: true }).click()
  await page.getByRole('button', { name: 'Play', exact: true }).click()
  await expect(page).toHaveURL(/#\/variants\/gardner\/play\?bot=lola&color=w&tc=5%2B0/)
  await expect(page).toHaveTitle(/^Gardner/)

  const whiteClock = page.locator('[data-clock="w"]')
  await expect(whiteClock).toHaveText('5:00')
  await move(page, 'b2', 'b3')
  await blackHasMoved(page)
  // the game is saved as it goes: the address now picks it up on a reload
  await expect(page).toHaveURL(/resume=1/)

  // the pawn may have been taken on b3, but it has left b2
  await page.reload()
  await expect(page.locator('[data-sq="b2"]')).toHaveAccessibleName('b2')
  await expect(whiteClock).toBeVisible()

  await page.getByRole('button', { name: 'Resign' }).first().click()
  await page.getByRole('dialog').getByRole('button', { name: 'Resign' }).click()
  const over = page.getByRole('dialog', { name: 'You lost' })
  await expect(over).toBeVisible()
  // a variant game is reviewed like any other: the same screen, on the variant's own board
  await over.getByRole('button', { name: 'Game review' }).click()
  await expect(page).toHaveURL(/#\/review\/[\w-]+$/)
  const reviewUrl = page.url()
  await expect(page.getByRole('heading', { name: 'Game review', level: 1 })).toBeVisible()
  // Fairy-Stockfish analyses it, as Stockfish does a standard game
  const start = page.getByRole('button', { name: 'Start review' })
  await expect(start).toBeVisible({ timeout: 90_000 })
  await expect(page.getByRole('rowheader', { name: 'Accuracy', exact: true })).toBeVisible()
  await expect(page.getByText('Variant: Gardner')).toBeVisible()
  await expect(page.locator('[data-sq="b2"]')).toHaveAccessibleName('b2')
  await expect(page.locator('[data-sq="a6"]')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Resign' })).toHaveCount(0)
  // the moves view: the first move with its verdict and the engine's lines
  await start.click()
  await expect(page).toHaveURL(/ply=1/)
  await expect(page.getByRole('group', { name: 'Engine lines' })).toBeVisible()
  await expect(page.getByRole('button', { name: /^1\. b3/ })).toBeVisible()

  await page.goto('/#/games')
  const row = page.getByRole('link', { name: /Lola.*Gardner/ })
  await expect(row).toBeVisible()
  await row.click()
  await expect(page).toHaveURL(reviewUrl)
  await expect(page.getByRole('button', { name: 'Start review' })).toBeVisible()
  // a link to the old replay of a saved game still lands on it
  await page.goto(`/#/variants/gardner/play?game=${reviewUrl.split('/').pop()}`)
  await expect(page).toHaveURL(reviewUrl)

  // the saved game in progress is gone: the variants list offers nothing to continue
  await page.goto('/#/variants')
  await expect(page.getByRole('button', { name: 'Continue' })).toHaveCount(0)
})

test('a variant game left half-way is continued from the variants list', { tag: '@mobile' }, async ({ page }) => {
  await page.goto('/#/variants/gardner/play?bot=lola&color=w&tc=none')
  await move(page, 'c2', 'c3')
  await blackHasMoved(page)
  await page.goto('/#/variants')
  await expect(page.getByText('Gardner in progress against Lola')).toBeVisible()
  await page.getByRole('button', { name: 'Continue' }).click()
  await expect(page).toHaveURL(/#\/variants\/gardner\/play\?.*resume=1/)
  // both moves are back: the game can no longer be aborted, only resigned
  await expect(page.getByRole('button', { name: 'Resign' })).toBeVisible()
  await expect(page.locator('[data-sq="c2"]')).toHaveAccessibleName('c2')
})

test('a variant game against a bot has the evaluation bar and move feedback', async ({ page }) => {
  await page.goto('/#/variants/gardner/play?bot=lola&color=w&tc=none')
  await page.getByRole('button', { name: 'Assistance' }).click()
  const sheet = page.getByRole('dialog')
  // only the helps Fairy-Stockfish can give here
  await expect(sheet.getByText('Threat arrows')).toHaveCount(0)
  await expect(sheet.getByText('Engine', { exact: true })).toHaveCount(0)
  const evalSwitch = sheet.locator('label', { hasText: 'Evaluation bar' }).getByRole('switch')
  if ((await evalSwitch.getAttribute('aria-checked')) !== 'true') await evalSwitch.click()
  const feedback = sheet.locator('label', { hasText: 'Move feedback' }).getByRole('switch')
  if ((await feedback.getAttribute('aria-checked')) !== 'true') await feedback.click()
  await page.keyboard.press('Escape')

  await expect(page.getByRole('meter', { name: /Evaluation/ }).first()).toBeVisible()
  await move(page, 'b2', 'b3')
  await blackHasMoved(page)
  // the user's move gets its grade once the engine has looked at it: in the move list, and on the board when viewed
  const graded = page.getByRole('button', { name: /^1\. b3, \w/ })
  await expect(graded).toBeVisible({ timeout: 30_000 })
  // after the bot's reply the grade stays on the user's pawn, unless the bot has taken it
  const onB3 = (await page.locator('[data-sq="b3"]').getAttribute('aria-label')) ?? ''
  if (/White/.test(onB3)) await expect(page.locator('.q-badge')).toBeVisible()
  else expect(onB3).toMatch(/Black/)
  await graded.click()
  await expect(page.locator('.q-badge')).toBeVisible()
})

test('with Black, Undo does nothing before the user has moved', async ({ page }) => {
  await page.goto('/#/variants/gardner/play?bot=lola&color=b&tc=none')
  // the first variant board of a run waits for the rules library to load
  await expect(page.locator('.vboard .vsq')).toHaveCount(25, { timeout: 30_000 })
  // the bot opens, then the user has not moved yet: nothing of theirs to take back
  await expect(async () => expect(await page.locator('[data-sq$="2"][aria-label*="White"]').count()).toBeLessThan(5)).toPass({ timeout: 30_000 })
  await expect(page.getByRole('button', { name: 'Undo' })).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Abort' })).toBeVisible()
})

test('a typed move is read as the game writes it, or as squares', async ({ page }) => {
  await page.goto('/#/variants/gardner/play?vs=human&tc=none')
  const field = page.getByPlaceholder('Type a move (e4, Nf3, O-O)')
  await field.fill('b3')
  await field.press('Enter')
  await expect(page.locator('[data-sq="b2"]')).toHaveAccessibleName('b2')
  await expect(page.locator('[data-sq="b3"]')).toHaveAccessibleName(/White/)
  await field.fill('a4a3')
  await field.press('Enter')
  await expect(page.locator('[data-sq="a3"]')).toHaveAccessibleName(/Black/)
})

test('two players play a variant at one screen with a clock, agree a draw and find it in the history', { tag: '@mobile' }, async ({ page }) => {
  await page.goto('/#/variants/gardner')
  await page.getByRole('button', { name: 'Two players' }).click()
  const setup = page.getByRole('dialog', { name: 'Two players' })
  await setup.getByRole('button', { name: '1 + 0', exact: true }).click()
  await setup.getByRole('button', { name: 'Play', exact: true }).click()
  await expect(page).toHaveURL(/#\/variants\/gardner\/play\?vs=human&tc=1%2B0/)
  await expect(page.locator('[data-clock="b"]')).toHaveText('1:00')

  await move(page, 'b2', 'b3')
  await move(page, 'a4', 'a3')
  await page.getByRole('button', { name: 'Offer draw' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Agree to a draw' }).click()
  await expect(page.getByRole('dialog', { name: 'Draw' })).toBeVisible()

  await page.goto('/#/games')
  await expect(page.getByRole('link', { name: /White.*Black.*Gardner/ })).toBeVisible()
})
