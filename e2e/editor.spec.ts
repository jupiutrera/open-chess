import { test, expect, type Page } from '@playwright/test'

async function clickSquare(page: Page, sq: string) {
  const box = (await page.locator('cg-board').first().boundingBox())!
  const size = box.width / 8
  const file = 'abcdefgh'.indexOf(sq[0])
  const rank = Number(sq[1]) - 1
  await page.mouse.click(box.x + size * (file + 0.5), box.y + size * (7 - rank + 0.5))
}

// the mobile move strip is in the DOM too (hidden on desktop), so count only visible moves
const moves = (page: Page) => page.locator('.tabular button:visible')

test('a board filled with white pawns is saved, analysed and played against a bot', async ({ page }) => {
  await page.goto('/#/analysis')
  await page.getByRole('button', { name: 'Editor' }).click()
  const editor = page.getByRole('dialog', { name: 'Board editor' })
  const done = editor.getByRole('button', { name: 'Done' })
  // the one that says something: the toasts keep their own alert region, empty here, inside the open sheet
  const problem = editor.getByRole('alert').filter({ hasText: /\S/ })
  const square = (name: string) => editor.getByRole('button', { name, exact: true })

  // what is wrong is said beside the button for as long as it is wrong: a toast would go away
  await editor.getByRole('button', { name: 'Clear board' }).click()
  await expect(problem).toContainText('Each side needs exactly one king')
  await expect(done).toBeDisabled()

  // on the first rank no pawn attacks the kings
  await editor.getByRole('button', { name: 'King · White' }).click()
  await square('a1').click()
  await editor.getByRole('button', { name: 'King · Black' }).click()
  await square('h1').click()
  await expect(problem).toHaveCount(0)

  await editor.getByRole('button', { name: 'Pawn · White' }).click()
  for (const rank of [2, 3, 4, 5, 6, 7]) for (const file of 'abcdefgh') await square(`${file}${rank}`).click()
  await expect(problem).toHaveCount(0)
  await expect(done).toBeEnabled()

  // the one thing a pawn cannot do
  await square('a8').click()
  await expect(problem).toContainText("Pawns can't stand on the first or last rank")
  await expect(done).toBeDisabled()
  await square('a8').click()

  await done.click()
  await expect(editor).toBeHidden()
  // Stockfish refuses 48 pawns: the other engine reads the position, and the board says which one
  await expect(page.getByText(/Fairy-Stockfish · Depth \d+/)).toBeVisible({ timeout: 30_000 })

  await page.getByRole('button', { name: 'Play a bot from here' }).click()
  await expect(page).toHaveURL(/#\/play\?fen=/)
  await expect(page.getByText('Starting from a custom position')).toBeVisible()
  await page.getByRole('button', { name: 'Play', exact: true }).click()
  await expect(page).toHaveURL(/#\/play\/bot\//)
  // the setup page has a board of its own: the game's is the one to play on
  await expect(page.getByRole('heading', { name: /^Game against/ })).toBeVisible({ timeout: 15_000 })
  await expect(page.locator('cg-board')).toBeVisible()

  // White to move, so the user has White: a king step, and the bot answers
  await clickSquare(page, 'a1')
  await clickSquare(page, 'b1')
  await expect(moves(page)).toHaveCount(2, { timeout: 30_000 })
})

test('a bot plays from a position with more queens than a game can have', async ({ page }) => {
  // two queens and all eight pawns: the old limits let it through and Stockfish never answered
  const fen = encodeURIComponent('4k3/8/8/8/8/8/PPPPPPPP/QQ2K3 w - - 0 1')
  await page.goto(`/#/play/bot/pip?color=b&tc=none&fen=${fen}`)
  await expect(page.locator('cg-board')).toBeVisible()
  await expect(moves(page)).toHaveCount(1, { timeout: 30_000 })
})
