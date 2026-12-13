import { test, expect, type Page } from '@playwright/test'

// the puzzle data is fetched by the page: blocked, a request can be refused for these tests
test.use({ serviceWorkers: 'block' })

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

async function countRows(page: Page, store: string): Promise<number> {
  return page.evaluate(
    (store) =>
      new Promise<number>((resolve, reject) => {
        const req = indexedDB.open('open-chess')
        req.onerror = () => reject(req.error)
        req.onsuccess = () => {
          const db = req.result
          const count = db.transaction(store, 'readonly').objectStore(store).count()
          count.onsuccess = () => {
            db.close()
            resolve(count.result)
          }
        }
      }),
    store,
  )
}

test('Sprint and Rated say why there is nothing to play, and Retry brings the puzzles back', async ({ page }) => {
  await page.route('**/data/puzzles/**', (route) => route.abort())

  await page.goto('/#/puzzles/rush/3')
  await page.getByRole('button', { name: 'Start' }).click()
  // no run began: the reason and the way out, not an instant "Sprint over"
  await expect(page.getByText(/Couldn't load puzzles/)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Back' })).toBeVisible()
  await expect(page.getByText('Play again')).toHaveCount(0)
  await expect(page.getByText('Sprint over')).toHaveCount(0)

  await page.goto('/#/puzzles/rated')
  await expect(page.getByRole('heading', { name: 'Rated puzzles' })).toBeVisible()
  await expect(page.getByText(/Couldn't load puzzles/)).toBeVisible()

  await page.unroute('**/data/puzzles/**')
  await page.getByRole('button', { name: 'Retry' }).click()
  await expect(page.getByText(/to move/)).toBeVisible({ timeout: 30_000 })
})

test('the repertoire trainer cannot be opened without lines and says what to do', async ({ page }) => {
  await page.goto('/#/openings')
  await page.getByRole('radio', { name: 'Repertoire' }).click()
  await expect(page.getByRole('button', { name: 'Train' })).toHaveCount(2)
  for (const train of await page.getByRole('button', { name: 'Train' }).all()) await expect(train).toBeDisabled()
  await expect(page.getByRole('link', { name: 'Train' })).toHaveCount(0)

  // reached by address, it explains instead of claiming everything is done
  await page.goto('/#/openings/trainer/w')
  await expect(page.getByText(/No lines for this side yet/)).toBeVisible()
  await expect(page.getByText('Nothing due today')).toHaveCount(0)
  await page.getByRole('link', { name: 'Open the explorer' }).click()
  await expect(page).toHaveURL(/#\/openings$/)
})

test('the openings explorer steps through its line with the keyboard and a full move bar', async ({ page }) => {
  await page.goto('/#/openings')
  await expect(page.locator('cg-board')).toBeVisible()
  const save = page.getByRole('button', { name: 'Save line' })
  // saving needs a move on the board
  await expect(save).toBeDisabled()
  await move(page, 'e2', 'e4')
  await expect(save).toBeEnabled()

  await page.keyboard.press('Home')
  await expect(save).toBeDisabled()
  await page.keyboard.press('ArrowRight')
  await expect(save).toBeEnabled()
  await page.keyboard.press('ArrowLeft')
  await expect(save).toBeDisabled()
  await page.keyboard.press('End')
  await expect(save).toBeEnabled()

  // first and last, with their tooltips, as on the review and analysis boards
  await expect(page.getByTitle('Start', { exact: true })).toBeVisible()
  await expect(page.getByTitle('Previous', { exact: true })).toBeVisible()
  await page.getByTitle('Start', { exact: true }).click()
  await expect(save).toBeDisabled()
})

test('mistakes: one record per puzzle, an honest end, a way on and a link to the move', async ({ page }) => {
  await page.goto('/#/puzzles/mistakes')
  // no reviewed games yet: an empty state with a heading and the way to fill it
  await expect(page.getByRole('heading', { name: 'Your mistakes' })).toBeVisible()
  await expect(page.locator('main').getByRole('link', { name: 'Games' })).toBeVisible()

  const mv = (ply: number, color: 'w' | 'b', quality: string, bestUci: string | null = null) => ({
    ply, san: '?', uci: '', color, quality, loss: 0, accuracy: 0, bestUci, bestSan: null, scoreAfter: { cp: 0 },
  })
  await seed(page, 'games', [
    {
      id: 'mistake-game',
      updatedAt: Date.now(),
      source: 'bot',
      pgn: '1. e4 e5 2. Nf3 Nc6 3. Bc4 Nd4 *',
      white: 'Bot',
      black: 'You',
      result: '*',
      userColor: 'b',
      date: Date.now(),
      review: {
        depth: 12,
        accuracy: { white: 90, black: 70 },
        moves: [mv(1, 'w', 'book'), mv(2, 'b', 'book'), mv(3, 'w', 'best'), mv(4, 'b', 'best'), mv(5, 'w', 'best'), mv(6, 'b', 'mistake', 'g8f6')],
        curve: [50, 50, 50, 50, 50, 50, 50],
      },
    },
  ])
  await page.goto('/#/')
  await page.goto('/#/puzzles/mistakes')
  await expect(page.getByText('1 / 1')).toBeVisible()
  await expect(page.getByText(/to move/)).toBeVisible({ timeout: 20_000 })

  const solution = page.getByRole('button', { name: 'Show solution' })
  await expect(solution).toBeEnabled({ timeout: 20_000 })
  await solution.click()
  await expect(page.getByText('Failed')).toBeVisible()
  await expect.poll(() => countRows(page, 'puzzleAttempts')).toBe(1)
  // the missed position stays for today, and the last puzzle leads somewhere
  await expect(page.getByText('End of the run. 1 position you missed stays for today.')).toBeVisible()
  await expect(page.getByText('That is all for today.')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'More puzzles' })).toBeVisible()

  // a Retry is practice: finishing it again records nothing
  await page.getByRole('button', { name: 'Retry' }).click()
  await expect(solution).toBeEnabled({ timeout: 20_000 })
  await solution.click()
  await expect(page.getByText('Failed')).toBeVisible()
  await page.waitForTimeout(500)
  expect(await countRows(page, 'puzzleAttempts')).toBe(1)

  await page.getByRole('button', { name: 'See game' }).click()
  await expect(page).toHaveURL(/#\/review\/mistake-game\?ply=6/)
})

test('a lesson puzzle step offers the solution, says so when it was needed and announces its verdicts', async ({ page }) => {
  await page.goto('/#/lessons/forks')
  await expect(page.locator('cg-board')).toBeVisible()

  // a wrong move is announced in a live region, in the words every trainer uses
  await move(page, 'b5', 'a3')
  await expect(page.getByRole('status').filter({ hasText: 'Not that one. Try again' })).toBeVisible()

  await page.getByRole('button', { name: 'Show solution' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Step done' })).toBeVisible({ timeout: 10_000 })
  await expect(page.getByText('Well done!')).toHaveCount(0)

  // solved on its own, the same step is "Well done!"
  await page.getByRole('button', { name: 'Retry' }).click()
  await move(page, 'b5', 'c7')
  await expect(async () => {
    await move(page, 'c7', 'a8')
    await expect(page.getByText('Well done!')).toBeVisible({ timeout: 1_000 })
  }).toPass({ timeout: 15_000 })
})
