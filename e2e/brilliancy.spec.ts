import { test, expect, type Page } from '@playwright/test'

async function clickSquare(page: Page, sq: string, orientation: 'white' | 'black' = 'white') {
  const box = (await page.locator('cg-board').first().boundingBox())!
  const f = 'abcdefgh'.indexOf(sq[0])
  const r = Number(sq[1]) - 1
  const col = orientation === 'white' ? f : 7 - f
  const row = orientation === 'white' ? 7 - r : r
  const size = box.width / 8
  await page.mouse.click(box.x + size * (col + 0.5), box.y + size * (row + 0.5))
}

async function move(page: Page, from: string, to: string) {
  await clickSquare(page, from)
  await clickSquare(page, to)
}

test('judge: verdict reveal shows the line, next case advances', async ({ page }) => {
  await page.goto('/#/puzzles/brilliancy')
  await expect(page.locator('cg-board').first()).toBeVisible()
  await page.getByTestId('judge-option-brilliant').click()
  await expect(page.getByTestId('judge-reveal')).toBeVisible()
  await expect(page.getByTestId('judge-line')).toContainText('Bxh7+')
  await page.getByTestId('judge-next').click()
  await expect(page.getByTestId('judge-option-brilliant')).toBeEnabled()
  // second case is the guarded blunder: picking brilliant must not be marked correct path again is covered by reveal text
  await page.getByTestId('judge-option-blunder').click()
  await expect(page.getByTestId('judge-reveal')).toContainText('guards hold')
})

test('find: playing the solution solves, next puzzle advances', async ({ page }) => {
  await page.goto('/#/puzzles/brilliancy')
  await page.getByRole('radio', { name: 'Find it' }).click()
  await move(page, 'f3', 'g5')
  await expect(page.getByTestId('find-next')).toBeVisible()
  await page.getByTestId('find-next').click()
  await move(page, 'e5', 'f7')
  await expect(page.getByTestId('find-next')).toBeVisible()
})

test('find: a wrong move shows feedback and does not solve', async ({ page }) => {
  await page.goto('/#/puzzles/brilliancy')
  await page.getByRole('radio', { name: 'Find it' }).click()
  await move(page, 'd3', 'c4')
  await expect(page.getByTestId('find-feedback')).toContainText('does not work')
  await expect(page.getByTestId('find-next')).toHaveCount(0)
})

test('engineer: removing the guard makes it brilliant and playable', async ({ page }) => {
  await page.goto('/#/puzzles/brilliancy')
  await page.getByRole('radio', { name: 'Engineer it' }).click()
  const verdict = page.getByTestId('engineer-verdict')
  await expect(verdict).toContainText('Great')
  await page.locator('[data-testid="engineer-toggle-knight"] [role="switch"]').click()
  await expect(verdict).toContainText('Brilliant')
  await page.getByTestId('engineer-play').click()
  await expect(verdict).toContainText('Played')
})
