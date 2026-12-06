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

async function move(page: Page, from: string, to: string, orientation: 'white' | 'black' = 'white') {
  // chessground needs its selection cycle between the two clicks; instant clicks lose the move
  await clickSquare(page, from, orientation)
  await page.waitForTimeout(150)
  await clickSquare(page, to, orientation)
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

/** Repertoire rows exactly as addLine writes them: one card per move of `color` in the line. */
function cardsFor(line: string, color: 'w' | 'b') {
  const chess = new Chess()
  const rows: object[] = []
  for (const san of line.split(' ')) {
    const epd = chess.fen().split(' ').slice(0, 4).join(' ')
    const fen = chess.fen()
    const m = chess.move(san)
    if (m.color !== color) continue
    rows.push({
      id: `rep:${color}:${epd}`,
      color,
      epd,
      fen,
      san: m.san,
      uci: m.from + m.to + (m.promotion ?? ''),
      ease: 2.5,
      interval: 0,
      due: 0,
      reps: 0,
      line,
      updatedAt: Date.now(),
    })
  }
  return rows
}

/** The drill only takes input while this prompt is up; moving earlier is swallowed. */
async function awaitUserTurn(page: Page) {
  // the phase attribute flips synchronously on every move, so this is never a stale pass;
  // the settle wait lets chessground apply the movable config before the clicks land
  await expect(page.locator('[data-drill-phase="user"]')).toBeVisible({ timeout: 10_000 })
  await page.waitForTimeout(300)
}


test('drill @mobile @webkit: correct moves score XP, a miss replays the line, clean walks finish the session', async ({ page }) => {
  const rows = cardsFor('e4 e5 Nf3 Nc6 Bc4', 'w')
  await page.goto('/#/openings/trainer/w')
  await expect(page.locator('cg-board')).toBeVisible()
  await seed(page, 'repertoire', rows)
  await page.reload()
  await expect(page.locator('cg-board')).toBeVisible()

  // one full clean walk: every move waits for its turn; the opponent answers by itself
  await awaitUserTurn(page)
  // the hint explains the principle before the move, without naming it
  await page.getByRole('button', { name: /hint/i }).click()
  await expect(page.getByText(/claims the center/i)).toBeVisible({ timeout: 3000 })
  await move(page, 'e2', 'e4')
  await expect(page.getByText(/[1-9]\d* XP/).first()).toBeVisible({ timeout: 5000 })
  // the why lands with the correct move: e2e4 claims the center
  await expect(page.getByText(/claims the center/i)).toBeVisible({ timeout: 5000 })
  await awaitUserTurn(page)
  await move(page, 'g1', 'f3')
  await awaitUserTurn(page)
  await move(page, 'f1', 'c4')

  // a wrong move in the next walk: the repetition banner shows and the line restarts
  await awaitUserTurn(page)
  await move(page, 'd2', 'd4')
  await expect(page.getByText(/repetition is key/i)).toBeVisible({ timeout: 5000 })

  // back at the start, the drill takes input again: finish the two clean walks left to target
  for (let w = 0; w < 2; w++) {
    await awaitUserTurn(page)
    await move(page, 'e2', 'e4')
    await awaitUserTurn(page)
    await move(page, 'g1', 'f3')
    await awaitUserTurn(page)
    await move(page, 'f1', 'c4')
  }
  await expect(page.getByText(/session complete/i)).toBeVisible({ timeout: 15_000 })
  await expect(page.getByText(/keep drilling/i)).toBeVisible()
})

test('drill as black: the opponent moves first, then the user recalls', async ({ page }) => {
  // a caro-kann line: black answers 1.e4 with c6 and recaptures on e4
  const rows = cardsFor('e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5', 'b')
  await page.goto('/#/openings/trainer/b')
  await expect(page.locator('cg-board')).toBeVisible()
  await seed(page, 'repertoire', rows)
  await page.reload()
  await expect(page.locator('cg-board')).toBeVisible()

  // white opens e4 by itself, then black is asked: c6
  await awaitUserTurn(page)
  await move(page, 'c7', 'c6', 'black')
  await expect(page.getByText(/[1-9]\d* XP/).first()).toBeVisible({ timeout: 5000 })
  await awaitUserTurn(page)
  await move(page, 'd7', 'd5', 'black')
  await awaitUserTurn(page)
  await move(page, 'd5', 'e4', 'black')
  await awaitUserTurn(page)
  await move(page, 'c8', 'f5', 'black')
  // a clean walk must register
  await expect(page.getByText(/1 of \d+ clean walks/)).toBeVisible({ timeout: 8000 })
})
