import { test, expect, type Page } from '@playwright/test'

async function clickSquare(page: Page, sq: string) {
  const box = (await page.locator('cg-board').first().boundingBox())!
  const size = box.width / 8
  await page.mouse.click(box.x + size * ('abcdefgh'.indexOf(sq[0]) + 0.5), box.y + size * (7 - (Number(sq[1]) - 1) + 0.5))
}

async function move(page: Page, from: string, to: string) {
  await clickSquare(page, from)
  await clickSquare(page, to)
}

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
              // not created yet: let go at once, or the app's own upgrade would be blocked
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

/** 1. e4 e5 2. Ke2 Nc6, already reviewed: 2. Ke2 is the user's mistake and 2. Nf3 the move to find. */
async function seedReviewed(page: Page) {
  await page.goto('/#/')
  await expect(page.locator('main h1')).toBeVisible()
  const sans = ['e4', 'e5', 'Ke2', 'Nc6']
  const ucis = ['e2e4', 'e7e5', 'e1e2', 'b8c6']
  const moves = sans.map((san, i) => ({
    ply: i + 1,
    san,
    uci: ucis[i],
    color: i % 2 ? 'b' : 'w',
    quality: i === 2 ? 'mistake' : 'good',
    loss: i === 2 ? 12 : 1,
    accuracy: 80,
    bestUci: i === 2 ? 'g1f3' : null,
    bestSan: i === 2 ? 'Nf3' : null,
    scoreAfter: { cp: i >= 2 ? -80 : 30 },
  }))
  await seed(page, 'games', [
    {
      id: 'reviewed',
      updatedAt: Date.now(),
      source: 'pgn',
      pgn: '1. e4 e5 2. Ke2 Nc6 *',
      white: 'White',
      black: 'Black',
      result: '*',
      userColor: 'w',
      date: Date.now(),
      review: { depth: 12, accuracy: { white: 60, black: 90 }, moves, curve: [52, 53, 53, 42, 42] },
    },
  ])
}

test('a retried move is marked like a puzzle answer, and Best move and Retry stay', async ({ page }) => {
  await seedReviewed(page)
  await page.goto('/#/review/reviewed?ply=3')
  await page.reload()
  const best = page.getByRole('button', { name: 'Best move' })
  const retry = page.getByRole('button', { name: 'Retry' })
  await expect(best).toBeVisible()
  await expect(retry).toHaveAttribute('aria-pressed', 'false')

  await retry.click()
  await expect(retry).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByText('Find a better move', { exact: true })).toBeVisible()
  // the way out stays on screen through the retry
  await expect(best).toBeVisible()

  // the move of the game is the mistake itself: red, then back to the position to try again
  await move(page, 'e1', 'e2')
  await expect(page.locator('cg-board square.wrong')).toBeVisible()
  await expect(page.getByText('Not that one. Try again', { exact: true })).toBeVisible()
  // the board hides a mark it no longer needs and keeps its node for the next one
  await expect(page.locator('cg-board square.wrong')).toBeHidden()
  await expect(page.getByText('Find a better move', { exact: true })).toBeVisible()
  await expect(best).toBeVisible()

  await move(page, 'g1', 'f3')
  await expect(page.locator('cg-board square.right')).toBeVisible()
  await expect(page.getByText('Nf3 is the best move.', { exact: true })).toBeVisible()

  // pressing Retry again leaves the retry: the game's own move is back, with its mark
  await retry.click()
  await expect(retry).toHaveAttribute('aria-pressed', 'false')
  await expect(page.locator('.q-badge')).toBeVisible()
})

test('the analysis board takes the whole game, the move on screen and the side of the board', async ({ page }) => {
  await seedReviewed(page)
  await page.goto('/#/review/reviewed?ply=3')
  await page.reload()
  await expect(page.getByRole('button', { name: 'Best move' })).toBeVisible()
  await page.getByRole('button', { name: 'Flip board' }).click()
  await page.getByRole('button', { name: 'Analysis', exact: true }).click()

  await expect(page).toHaveURL(/#\/analysis\?/)
  const moves = page.locator('.tabular button:visible')
  await expect(moves).toHaveCount(4)
  // on the move that was being looked at, not at the end of the game
  await expect(page.locator('.tabular button[aria-current="step"]:visible')).toHaveText(/Ke2/)
  await expect(page.locator('.cg-wrap.orientation-black')).toBeVisible()
})

test('the review names the opening as the moves go by', async ({ page }) => {
  await seedReviewed(page)
  await page.goto('/#/review/reviewed?ply=2')
  await page.reload()
  await expect(page.locator('main').getByText("King's Pawn Game")).toBeVisible()
})

test('a pasted game of a variant is stored as that variant, not as standard chess', { tag: '@mobile' }, async ({ page }) => {
  await page.goto('/#/import')
  await page.getByRole('radio', { name: 'PGN' }).click()
  await page.locator('#imp-pgn').fill('[Event "Casual"]\n[White "ana"]\n[Black "bo"]\n[Result "*"]\n[Variant "Three-check"]\n\n1. e4 e5 2. Bc4 Nc6 3. Bxf7+ Kxf7 *')
  await page.getByRole('button', { name: 'Import PGN' }).click()
  await expect(page).toHaveURL(/#\/review\//, { timeout: 30_000 })
  // the variant's own board, with the checks each side has given
  await expect(page.locator('.vsq')).toHaveCount(64)
  await expect(page.getByText('Checks: 0/3').first()).toBeVisible()
})
