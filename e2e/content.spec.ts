import { test, expect, type Page } from '@playwright/test'

async function clickSquare(page: Page, sq: string) {
  const box = (await page.locator('cg-board').first().boundingBox())!
  const f = 'abcdefgh'.indexOf(sq[0])
  const r = Number(sq[1]) - 1
  const size = box.width / 8
  await page.mouse.click(box.x + size * (f + 0.5), box.y + size * (7 - r + 0.5))
}
async function move(page: Page, from: string, to: string) {
  await clickSquare(page, from)
  await page.waitForTimeout(150)
  await clickSquare(page, to)
  await page.waitForTimeout(100)
}

async function awaitUserTurn(page: Page) {
  await expect(page.locator('[data-drill-phase="user"]')).toBeVisible({ timeout: 10_000 })
  await page.waitForTimeout(300)
}

test('starter pack installs in one tap and the drill uses it', async ({ page }) => {
  await page.goto('/#/openings')
  await page.getByRole('radio', { name: /repertoire/i }).click()
  // the italian pack installs positions; its button is the first Add in the packs list
  await expect(page.getByText(/starter repertoires/i)).toBeVisible()
  await page.getByRole('button', { name: /^add$/i }).first().click()
  // the repertoire now has positions and a train button for white
  await expect(page.getByText(/positions/).first()).toBeVisible({ timeout: 5000 })
  await page.getByRole('link', { name: /train/i }).first().click()
  await expect(page).toHaveURL(/openings\/trainer\/w/)
  // the drill opens on the italian tree: e4 is the right first move and scores
  await awaitUserTurn(page)
  await move(page, 'e2', 'e4')
  await expect(page.getByText(/[1-9]\d* XP/).first()).toBeVisible({ timeout: 5000 })
})

test('pgn paste imports games as lines', async ({ page }) => {
  await page.goto('/#/openings')
  await page.getByRole('radio', { name: /repertoire/i }).click()
  await page.getByRole('button', { name: /import pgn/i }).click()
  await page
    .locator('#pgn-paste')
    .fill('[Event "Mine"]\n\n1. d4 d5 2. Bf4 Nf6 3. e3 e6 4. Nf3 c5 *\n\n[Event "Two"]\n\n1. d4 d5 2. Bf4 c5 3. e3 Nc6 *')
  await page.getByRole('button', { name: /import lines/i }).click()
  // both lines land in the repertoire list
  await expect(page.getByText(/d4 d5 Bf4 Nf6 e3 e6 Nf3 c5/)).toBeVisible({ timeout: 5000 })
  await expect(page.getByText(/d4 d5 Bf4 c5 e3 Nc6/)).toBeVisible()
})
