import { test, expect, type Page } from '@playwright/test'

/** Writes rows straight into the app's database, once the app has created the store. */
async function seed(page: Page, store: string, rows: object[]) {
  await page.evaluate(
    ({ store, rows }) =>
      new Promise<void>((resolve, reject) => {
        const attempt = (left: number) => {
          const req = indexedDB.open('open-chess')
          req.onerror = () => reject(req.error)
          req.onsuccess = () => {
            const db = req.result
            if (!db.objectStoreNames.contains(store)) {
              db.close()
              if (!left) return reject(new Error(`no ${store} store`))
              return setTimeout(() => attempt(left - 1), 250)
            }
            const tx = db.transaction(store, 'readwrite')
            for (const r of rows) tx.objectStore(store).put(r)
            tx.oncomplete = () => {
              db.close()
              resolve()
            }
            tx.onerror = () => reject(tx.error)
          }
        }
        attempt(40)
      }),
    { store, rows },
  )
}

const SANS = ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6', 'd4', 'exd4', 'cxd4', 'Bb4+', 'Nc3', 'Nxe4', 'O-O', 'Nxc3', 'bxc3', 'Bxc3', 'Qb3', 'Bxa1', 'Bxf7+', 'Kf8']
const UCIS = ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'f8c5', 'c2c3', 'g8f6', 'd2d4', 'e5d4', 'c3d4', 'c5b4', 'b1c3', 'f6e4', 'e1g1', 'e4c3', 'b2c3', 'b4c3', 'd1b3', 'c3a1', 'c4f7', 'e8f8']
const MAIN = ['e5d4', 'c3d4', 'c5b4', 'b1c3', 'f6e4', 'e1g1']
const ALT = ['d7d6', 'c4d3', 'c5b6', 'a2a3']

/** A reviewed game whose 9.d4 is great: the panel's lines start with the replies after it. */
async function seedGame(page: Page) {
  await page.goto('/#/games')
  await expect(page.locator('main h1')).toBeVisible()
  const moves = SANS.map((san, i) => ({
    ply: i + 1,
    san,
    uci: UCIS[i],
    color: i % 2 ? 'b' : 'w',
    quality: i === 8 ? 'great' : 'good',
    loss: i === 8 ? 0 : 1,
    accuracy: 90,
    bestUci: i === 8 ? 'd2d4' : null,
    bestSan: i === 8 ? 'd4' : null,
    scoreAfter: { cp: 35 },
  }))
  const lines: unknown[][] = []
  lines[9] = [
    { multipv: 1, depth: 14, score: { cp: 35 }, pv: MAIN },
    { multipv: 2, depth: 14, score: { cp: 10 }, pv: ALT },
  ]
  await seed(page, 'games', [
    {
      id: 'linewalk',
      updatedAt: Date.now(),
      source: 'pgn',
      pgn: '1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d4 exd4 6. cxd4 Bb4+ 7. Nc3 Nxe4 8. O-O Nxc3 9. bxc3 Bxc3 10. Qb3 Bxa1 11. Bxf7+ Kf8 *',
      white: 'White',
      black: 'Black',
      result: '*',
      userColor: 'w',
      date: Date.now(),
      review: { depth: 14, accuracy: { white: 90, black: 85 }, moves, curve: SANS.map(() => 55), lines },
    },
  ])
  await page.goto('/#/review/linewalk?ply=9')
  await page.reload()
}

test('clicking play in the great panel walks the main line on the board step by step', async ({ page }) => {
  await seedGame(page)
  await expect(page.getByText('Why this is great')).toBeVisible()
  const main = page.locator('[data-testid="coach-line"]').first()
  await main.getByRole('button', { name: /step by step/i }).click()
  // the walk reaches the first move, then the last, with the stepper counting along
  await expect(main.getByRole('button', { name: 'exd4', exact: true })).toHaveAttribute('aria-pressed', 'true', { timeout: 15_000 })
  await expect(page.getByText('Follow-up 6/6').first()).toBeVisible({ timeout: 15_000 })
  await expect(main.getByRole('button', { name: 'O-O', exact: true })).toHaveAttribute('aria-pressed', 'true')
})

test('tapping a SAN in the alternative line jumps the board to that move', async ({ page }) => {
  await seedGame(page)
  await expect(page.getByText('Why this is great')).toBeVisible()
  const alt = page.locator('[data-testid="coach-line"]').nth(1)
  await alt.getByRole('button', { name: 'Bb6', exact: true }).click()
  await expect(alt.getByRole('button', { name: 'Bb6', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByText('Follow-up 3/4').first()).toBeVisible()
})
