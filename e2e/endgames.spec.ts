import { test, expect, type Page } from '@playwright/test'
import { Chess } from 'chess.js'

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
  // chessground needs its selection cycle between the two clicks; instant clicks lose the move
  await clickSquare(page, from)
  await page.waitForTimeout(150)
  await clickSquare(page, to)
  await page.waitForTimeout(100)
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

/** The trainer only takes input in the playing phase; the settle wait lets chessground apply the movable config. */
async function awaitTurn(page: Page) {
  await expect(page.locator('[data-endgame-phase="playing"]')).toBeVisible({ timeout: 45_000 })
  await page.waitForTimeout(300)
}

/** The board position the trainer currently shows (test hook on the session wrapper). */
async function boardFen(page: Page): Promise<string> {
  return (await page.locator('[data-fen]').first().getAttribute('data-fen')) ?? ''
}

/** Any move that checkmates at once, or null — the queen endgame always has one in the test line. */
function mateInOne(fen: string): { from: string; to: string } | null {
  const c = new Chess(fen)
  for (const m of c.moves({ verbose: true })) {
    const t = new Chess(fen)
    t.move(m)
    if (t.isCheckmate()) return { from: m.from, to: m.to }
  }
  return null
}

// seed 103 deals this exact KQvK position: a mate-in-2 with e8e2 as the only first move tested
const SEED_FEN = '4Q3/8/8/8/8/2K5/k7/8 w - - 0 1'

test('endgames: a KQvK session starts from the hub and a mate-in-progress completes', async ({ page }) => {
  await page.goto('/#/endgames')
  // the hub shows the endgame path with the queen mate as its first node
  await expect(page.getByRole('heading', { name: /endgame path/i })).toBeVisible()
  await expect(page.getByText(/queen mate/i).first()).toBeVisible()

  // the seed row makes the first card deterministic; reps tie picks White for the session
  await seed(page, 'endgames', [
    { id: 'endgame:kqk:w', patternId: 'kqk', color: 'w', ease: 2.5, interval: 0, due: 0, reps: 0, streak: 0, seed: 103 },
  ])

  // the session starts from the hub, not a deep link
  await page.getByText(/queen mate/i).first().click()
  await expect(page).toHaveURL(/endgames\/train\/kqk/)

  // engine validation is slow on the first card: the preparing state must not block forever
  await awaitTurn(page)
  expect(await boardFen(page)).toBe(SEED_FEN)

  // the mate-in-2 first move; the engine defends, then whatever it played allows mate-in-1
  await move(page, 'e8', 'e2')
  // wait out the engine's reply: only the initial position and the post-reply one have White to move
  await expect
    .poll(
      async () => {
        const fen = await boardFen(page)
        return fen !== SEED_FEN && fen.split(' ')[1] === 'w'
      },
      { timeout: 15_000 },
    )
    .toBe(true)
  await page.waitForTimeout(300)

  const fen = await boardFen(page)
  const mate = mateInOne(fen)
  expect(mate, `no mate-in-1 in ${fen}`).not.toBeNull()
  await move(page, mate!.from, mate!.to)

  // completion registers: success feedback, XP paid, and the card stream deals on
  await expect(page.locator('[data-endgame-phase="success"]')).toBeVisible({ timeout: 10_000 })
  await expect(page.getByText(/[1-9]\d* XP/).first()).toBeVisible()
})

test('endgames: the hub shows nothing due once the trained cards are scheduled ahead', async ({ page }) => {
  await page.goto('/#/endgames')
  await expect(page.getByText(/queen mate/i).first()).toBeVisible()
  // a card trained long ago and not due yet: the pattern drops out of the due queue
  const future = Date.now() + 86_400_000
  await seed(page, 'endgames', [
    { id: 'endgame:kqk:w', patternId: 'kqk', color: 'w', ease: 2.5, interval: 3, due: future, reps: 2, streak: 1, seed: 50 },
    { id: 'endgame:kqk:b', patternId: 'kqk', color: 'b', ease: 2.5, interval: 3, due: future, reps: 2, streak: 0, seed: 51 },
  ])
  await page.reload()
  await expect(page.getByText(/nothing due/i)).toBeVisible({ timeout: 5000 })
})
