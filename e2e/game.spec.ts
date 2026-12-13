import { test, expect, type Page } from '@playwright/test'

/** Squares of the standard board, by their place on screen (chessground has no square elements to click). */
async function clickSquare(page: Page, sq: string, orientation: 'white' | 'black' = 'white') {
  const box = (await page.locator('cg-board').first().boundingBox())!
  const f = 'abcdefgh'.indexOf(sq[0])
  const r = Number(sq[1]) - 1
  const col = orientation === 'white' ? f : 7 - f
  const row = orientation === 'white' ? 7 - r : r
  const size = box.width / 8
  await page.mouse.click(box.x + size * (col + 0.5), box.y + size * (row + 0.5))
}

/** A move on a variant board, square by square. */
async function vmove(page: Page, from: string, to: string) {
  await page.locator(`[data-sq="${from}"]`).click()
  await page.locator(`[data-sq="${to}"]`).click()
}

const plies = (page: Page) => page.locator('.tabular button:visible')

test('a bot game has a title with the clock beside it, and Undo and Hint say why they wait', async ({ page }) => {
  // as Black the bot opens: until the user has moved there is nothing of theirs to take back
  await page.goto('/#/play/bot/pip?color=b&tc=5%2B0&eval=0')
  const title = page.getByRole('heading', { level: 1, name: 'Game against Pip' })
  await expect(title).toBeVisible({ timeout: 30_000 })
  // the clock's name sits in the title row, where Two players and the variants put it
  await expect(title.locator('..')).toContainText('5 + 0')
  await expect(plies(page)).toHaveCount(1, { timeout: 20_000 })
  const undo = page.getByRole('button', { name: 'Undo' })
  await expect(undo).toBeDisabled()
  await expect(undo).toHaveAccessibleDescription('No moves to take back yet')

  await clickSquare(page, 'e7', 'black')
  await clickSquare(page, 'e5', 'black')
  await expect(plies(page)).toHaveCount(3, { timeout: 20_000 })
  await expect(undo).toBeEnabled()
  const hint = page.getByRole('button', { name: 'Hint' })
  await expect(hint).toBeEnabled()

  // looking at an earlier move: the hint would not show, and it says what to do
  await plies(page).first().click()
  await expect(hint).toBeDisabled()
  await expect(hint).toHaveAccessibleDescription('Go back to the last move to get a hint')
  await plies(page).last().click()
  await expect(hint).toBeEnabled()
})

test('a question left open about resigning closes when the clock ends the game', async ({ page }) => {
  await page.goto('/')
  // White (us) to move with a few seconds left: the clock restarts as the game comes back
  const saved = { kind: 'bot', botId: 'pip', userColor: 'w', tc: '1+0', sans: ['e4', 'e5'], clock: { w: 5000, b: 60000 }, savedAt: Date.now() }
  await page.evaluate((g) => localStorage.setItem('oc-live-bot', JSON.stringify(g)), saved)
  await page.goto('/#/play/bot/pip?resume=1&color=w&tc=1%2B0')
  await expect(page.locator('cg-board')).toBeVisible()
  await page.getByRole('button', { name: 'Resign' }).first().click()
  const question = page.getByRole('dialog', { name: 'Resign' })
  await expect(question).toBeVisible()
  // time runs out underneath it
  await expect(page.getByRole('dialog', { name: 'You lost' })).toBeVisible({ timeout: 20_000 })
  await expect(question).toHaveCount(0)
})

test('a league game left half-way says it is continued from the league', async ({ page }) => {
  await page.goto('/#/league')
  await page.getByRole('button', { name: /Club level/ }).click()
  await expect(page.getByTestId('league-rating')).toContainText('1400')
  await page.goto('/#/play/bot/league-77-800?color=w&tc=5%2B0')
  await expect(page.locator('cg-board')).toBeVisible()
  await clickSquare(page, 'e2')
  await clickSquare(page, 'e4')
  await expect(plies(page)).toHaveCount(2, { timeout: 20_000 })
  await page.goto('/#/league')
  await expect(page.getByRole('status').getByText(/continue it from League/)).toBeVisible()
  await expect(page.getByText('continue it from Play')).toHaveCount(0)
})

test('the variant board marks the selected square and the destinations as the standard board does', async ({ page }) => {
  await page.goto('/#/variants/gardner/play?vs=human&tc=none')
  await page.locator('[data-sq="b2"]').click()
  const style = (selector: string, pseudo?: string) =>
    page.evaluate(([s, p]) => getComputedStyle(document.querySelector(s!)!, p || null).backgroundColor, [selector, pseudo])
  // yellow like chessground's selected square, black dots like its destinations
  expect(await style('.vsq.sel', '::before')).toBe('rgba(255, 255, 51, 0.5)')
  expect(await style('.vdest:not(.capture)')).toBe('rgba(0, 0, 0, 0.16)')
  // pointing at a destination shades the whole square and hides the dot
  await page.locator('[data-sq="b3"]').hover()
  expect(await style('[data-sq="b3"] .vdest')).toBe('rgba(0, 0, 0, 0.12)')
})

test('after clicking a variant square the arrow keys still step through the moves', async ({ page }) => {
  await page.goto('/#/variants/gardner/play?vs=human&tc=none')
  await vmove(page, 'b2', 'b3')
  await vmove(page, 'a4', 'a3')
  await expect(page.locator('[data-sq="a3"]')).toHaveAccessibleName(/Black/)
  // a click on any square, then the left arrow: back one move, as on the standard board
  await page.locator('[data-sq="c3"]').click()
  await page.keyboard.press('ArrowLeft')
  await expect(page.locator('[data-sq="a3"]')).toHaveAccessibleName('a3')
  await expect(page.locator('[data-sq="b3"]')).toHaveAccessibleName(/White/)
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('[data-sq="a3"]')).toHaveAccessibleName(/Black/)
  // the keyboard still walks the squares once it has put the focus on one
  await page.locator('[data-sq="c3"]').focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('[data-sq="d3"]')).toBeFocused()
})

test('a variant hint waits for the last move, in the standard board\'s pale green', async ({ page }) => {
  await page.goto('/#/variants/gardner/play?bot=lola&color=w&tc=none')
  await expect(page.locator('.vboard .vsq')).toHaveCount(25, { timeout: 30_000 })
  await vmove(page, 'b2', 'b3')
  await expect(async () => expect(await page.locator('[data-sq$="5"][aria-label*="Black"], [data-sq$="4"][aria-label*="Black"]').count()).toBeLessThan(10)).toPass({ timeout: 30_000 })
  const hint = page.getByRole('button', { name: 'Hint' })
  await expect(hint).toBeEnabled({ timeout: 30_000 })
  await hint.click()
  const arrow = page.locator('svg path[marker-end]')
  await expect(arrow).toHaveCount(1, { timeout: 30_000 })
  // chessground's paleGreen (the green at 40%), as on the standard board; the always-on suggestion is the full green
  await expect(arrow).toHaveAttribute('opacity', '0.4')
})

test('a castling rook slides in with the king on a variant board', async ({ page }) => {
  await page.goto('/#/variants/kingofthehill/play?vs=human&tc=none')
  await vmove(page, 'e2', 'e4')
  await vmove(page, 'e7', 'e5')
  await vmove(page, 'g1', 'f3')
  await vmove(page, 'b8', 'c6')
  await vmove(page, 'f1', 'c4')
  await vmove(page, 'g8', 'f6')
  await vmove(page, 'e1', 'g1')
  await expect(page.locator('[data-sq="f1"]')).toHaveAccessibleName(/White Rook/)
  await expect(page.locator('[data-sq="g1"] .vslide')).toHaveCount(1)
  await expect(page.locator('[data-sq="f1"] .vslide')).toHaveCount(1)
  // an ordinary move moves one piece only
  await vmove(page, 'd7', 'd6')
  await expect(page.locator('.vslide')).toHaveCount(1)
})

test('after a game between two players "New game" leads to their options, and the switch is kept', async ({ page }) => {
  await page.goto('/#/variants/gardner')
  await page.getByRole('button', { name: 'Two players' }).click()
  const options = page.getByRole('dialog', { name: 'Two players' })
  await options.getByRole('switch').click()
  await options.getByRole('button', { name: 'Play', exact: true }).click()
  await expect(page).toHaveURL(/vs=human.*flip=1/)
  // the setup's own board has gone before the game's is used
  await expect(page.locator('[data-sq="b2"]')).toHaveCount(1, { timeout: 30_000 })
  await vmove(page, 'b2', 'b3')
  await vmove(page, 'a4', 'a3')
  await page.getByRole('button', { name: 'Resign' }).first().click()
  await page.getByRole('dialog').getByRole('button', { name: 'White resigns' }).click()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'New game' }).click()
  const again = page.getByRole('dialog', { name: 'Two players' })
  await expect(again).toBeVisible()
  await expect(again.getByRole('switch')).toHaveAttribute('aria-checked', 'true')
})

test('two players: a reload goes back to the game, leaving says it is saved, a rematch unflips the board', async ({ page }) => {
  await page.goto('/#/play/local')
  await page.getByRole('button', { name: 'Play', exact: true }).click()
  await clickSquare(page, 'e2')
  await clickSquare(page, 'e4')
  await expect(plies(page)).toHaveCount(1)
  await expect(page).toHaveURL(/resume=1/)
  await page.reload()
  // the game, not the setup
  await expect(page.locator('cg-board')).toBeVisible()
  await expect(plies(page)).toHaveCount(1)

  // a flip by hand belongs to the game it was made in
  await clickSquare(page, 'e7')
  await clickSquare(page, 'e5')
  await expect(plies(page)).toHaveCount(2)
  const files = page.locator('coords.files')
  await expect(files).not.toHaveClass(/black/)
  await page.getByRole('button', { name: 'Flip board' }).click()
  await expect(files).toHaveClass(/black/)
  await page.getByRole('button', { name: 'Resign' }).first().click()
  await page.getByRole('dialog').getByRole('button', { name: 'White resigns' }).click()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Rematch' }).click()
  await expect(files).not.toHaveClass(/black/)

  // leaving a game in progress says it was kept
  await clickSquare(page, 'e2')
  await clickSquare(page, 'e4')
  await expect(plies(page)).toHaveCount(1)
  await page.goto('/#/play')
  await expect(page.getByRole('status').getByText('Game saved.')).toBeVisible()
})
