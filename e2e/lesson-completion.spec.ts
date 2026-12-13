import { test, expect, type Page } from '@playwright/test'

async function clickSquare(page: Page, sq: string) {
  const box = (await page.locator('cg-board').first().boundingBox())!
  const s = box.width / 8
  const file = 'abcdefgh'.indexOf(sq[0])
  const rank = 8 - Number(sq[1])
  await page.mouse.click(box.x + (file + 0.5) * s, box.y + (rank + 0.5) * s)
  await page.waitForTimeout(200)
}

test('a finished principle lesson persists as completed and lands in drills', async ({ page }) => {
  test.setTimeout(120_000)
  await page.goto('/#/lessons/hanging-pieces')
  await expect(page.getByText(/Step 1 of 3/)).toBeVisible()
  await page.getByRole('button', { name: /^Next/ }).click() // principle concept
  await expect(page.getByText(/Step 2 of 3/)).toBeVisible({ timeout: 10_000 })
  await clickSquare(page, 'd1')
  await clickSquare(page, 'd5') // the one teaching move: Qxd5 wins the free piece
  await page.getByTestId('lesson-next').click()
  await expect(page.getByText(/Step 3 of 3/)).toBeVisible({ timeout: 10_000 })
  await page.getByRole('button', { name: /^Next/ }).click() // land concept -> immediate drills
  await page.waitForURL(/practice\/lesson\/hanging-pieces/, { timeout: 10_000 })
  const row = await page.evaluate(async () => {
    const req = indexedDB.open('open-chess')
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error)
    })
    const tx = db.transaction('lessonProgress', 'readonly')
    const rows = await new Promise<any[]>((resolve, reject) => {
      const q = tx.objectStore('lessonProgress').getAll()
      q.onsuccess = () => resolve(q.result)
      q.onerror = () => reject(q.error)
    })
    return rows.find((r) => r.lessonId === 'hanging-pieces')
  })
  expect(row).toMatchObject({ lessonId: 'hanging-pieces', stepsDone: 3, completed: true })
})
