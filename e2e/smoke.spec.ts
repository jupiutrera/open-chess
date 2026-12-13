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

test('play a bot, resign, review the game', async ({ page }) => {
  await page.goto('/#/play/bot/pip?color=w&tc=none&hints=1&undo=1&eval=0')
  await expect(page.locator('cg-board')).toBeVisible()

  // the mobile move strip is in the DOM too (hidden on desktop), so count only visible moves
  const moves = page.locator('.tabular button:visible')
  await move(page, 'e2', 'e4')
  await expect(moves).toHaveCount(2, { timeout: 20_000 })
  await move(page, 'g1', 'f3')
  await expect(moves).toHaveCount(4, { timeout: 20_000 })
  await move(page, 'f1', 'c4')
  await expect(moves).toHaveCount(6, { timeout: 20_000 })

  await page.getByRole('button', { name: /Abandonar|Resign/ }).first().click()
  await page.getByRole('dialog').getByRole('button', { name: /Abandonar|Resign/ }).click()
  // from the end-of-game dialog: once it opens it covers the panel's own button
  await page.getByRole('dialog', { name: /Has perdido|You lost/ }).getByRole('button', { name: /Revisar partida|Game review/ }).click()

  await expect(page).toHaveURL(/#\/review\//)
  const start = page.getByRole('button', { name: /Empezar revisión|Start review/ })
  await expect(start).toBeVisible({ timeout: 90_000 })
  await expect(page.getByText(/Precisión|Accuracy/)).toBeVisible()
  await start.click()
  await expect(page.locator('.q-badge')).toBeVisible()
})

test('moves queued while the bot thinks are played in turn', async ({ page }) => {
  await page.goto('/#/play/bot/pip?color=w&tc=none&eval=0')
  await expect(page.locator('cg-board')).toBeVisible()
  const moves = page.locator('.tabular button:visible')
  // no reply after 1.e4 can stop Nf3 or Bc4, so both premoves stay legal
  await move(page, 'e2', 'e4')
  await move(page, 'g1', 'f3')
  await move(page, 'f1', 'c4')
  await expect(moves).toHaveCount(6, { timeout: 20_000 })
  // the move may carry a quality mark ("?!") when the bot's reply made it a worse one
  await expect(moves.nth(2)).toHaveText(/Nf3$/)
  await expect(moves.nth(4)).toHaveText(/Bc4$/)
})

test('bots with a playing style answer, below and above the engine limiter', async ({ page }) => {
  // Ivan plays the weak path, Kira Stockfish's limiter plus a look at every move
  for (const bot of ['ivan', 'kira']) {
    await page.goto(`/#/play/bot/${bot}?color=w&tc=none&eval=0`)
    await expect(page.locator('cg-board')).toBeVisible()
    const moves = page.locator('.tabular button:visible')
    await move(page, 'd2', 'd4')
    await expect(moves).toHaveCount(2, { timeout: 20_000 })
    await move(page, 'g1', 'f3')
    await expect(moves).toHaveCount(4, { timeout: 20_000 })
  }
})

test('a league game is rated, without help, and lands in the history', async ({ page }) => {
  await page.goto('/#/league')
  await page.getByRole('button', { name: /Club level/ }).click()
  await expect(page.getByTestId('league-rating')).toContainText('1400')
  await expect(page.getByTestId('rival-name')).toBeVisible()

  // a fixed rival and side, so the moves below are ours to make
  await page.goto('/#/play/bot/league-77-800?color=w&tc=5%2B0')
  await expect(page.locator('cg-board')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Hint' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Undo' })).toHaveCount(0)
  const moves = page.locator('.tabular button:visible')
  await move(page, 'e2', 'e4')
  await expect(moves).toHaveCount(2, { timeout: 20_000 })
  await move(page, 'd2', 'd4')
  await expect(moves).toHaveCount(4, { timeout: 20_000 })

  await page.getByRole('button', { name: /Resign/ }).first().click()
  await page.getByRole('dialog').getByRole('button', { name: /Resign/ }).click()
  await expect(page.getByTestId('rating-change')).toContainText('1400 →')

  await page.goto('/#/league')
  // a loss reads in the result colour with its glyph, as everywhere else
  await expect(page.getByText('Loss', { exact: true })).toHaveClass(/text-loss-text/)
  await expect(page.getByRole('button', { name: 'Rematch' })).toBeVisible()
})

// the browser runs in English (playwright.config.ts); null: the screen has no h1 of its own yet
const PAGES: [string, RegExp | null][] = [
  ['/', /What are we training today/],
  ['/play', /^Play$/],
  ['/play/local', /Two players/],
  ['/puzzles', /^Puzzles$/],
  ['/training', /^Your weak spots$/],
  ['/goals', /^Daily goals$/],
  ['/clones', /^Clones$/],
  ['/league', /^League$/],
  ['/variants', /^Variants$/],
  ['/puzzles/rated', /Rated puzzles/],
  ['/puzzles/mistakes', /^Your mistakes$/],
  ['/openings', /Openings/],
  ['/lessons', /^Learn$/],
  ['/lessons/forks', /./],
  ['/analysis', /^Analysis$/],
  ['/games', /^Games$/],
  ['/import', /^Import$/],
  ['/profile', /^Profile$/],
  ['/settings', /^Settings$/],
]

test('every page renders without errors', { tag: '@mobile' }, async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  for (const [r, h1] of PAGES) {
    await page.goto(`/#${r}`)
    await expect(page.locator('main')).toBeVisible()
    if (h1) await expect(page.locator('main h1').first(), r).toHaveText(h1)
    await expect(page).toHaveTitle(/Open Chess/)
  }
  expect(errors).toEqual([])
})

test('an unknown link shows a way home', { tag: '@mobile' }, async ({ page }) => {
  await page.goto('/#/no/such/page')
  await expect(page.locator('main h1')).toHaveText('Page not found')
  await expect(page).toHaveTitle(/Page not found/)
  await page.getByRole('link', { name: 'Go home' }).click()
  await expect(page.locator('main h1')).toHaveText(/What are we training today/)
})

test('navigating names the tab and focuses the new heading', { tag: '@mobile' }, async ({ page }) => {
  await page.goto('/#/')
  await expect(page.locator('main h1')).toBeVisible()
  // rail on desktop, bottom bar on phones: whichever is showing
  await page.locator('nav a:visible', { hasText: /^Puzzles$/ }).click()
  await expect(page.locator('main h1')).toHaveText('Puzzles')
  await expect(page.locator('main h1')).toBeFocused()
  await expect(page).toHaveTitle('Puzzles · Open Chess')
})

test('the league, the challenges and the variants are reached from the navigation', { tag: '@mobile' }, async ({ page }) => {
  const toPlay = async () => {
    await page.goto('/#/')
    await page.locator('nav a:visible', { hasText: /^Play$/ }).click()
    await expect(page.locator('main h1')).toHaveText('Play')
  }
  await toPlay()
  await page.getByRole('link', { name: 'League' }).first().click()
  await expect(page.locator('main h1')).toHaveText('League')

  await toPlay()
  await page.getByRole('radio', { name: 'Challenges' }).click()
  await expect(page.getByRole('button', { name: /^Meltfish/ })).toBeVisible()

  await toPlay()
  await page.getByRole('link', { name: 'Variants' }).first().click()
  await expect(page.locator('main h1')).toHaveText('Variants')

  // Home leads to the same three modes from its own row
  for (const [id, heading] of [['home-league', 'League'], ['home-challenges', 'Play'], ['home-variants', 'Variants']]) {
    await page.goto('/#/')
    await page.getByTestId(id).getByRole('link').click()
    await expect(page.locator('main h1')).toHaveText(heading)
    if (id === 'home-challenges') await expect(page.getByRole('radio', { name: 'Challenges' })).toBeChecked()
  }
})

/** A bot game left in the middle, as the app saves it. */
const savedPipGame = JSON.stringify({ kind: 'bot', botId: 'pip', userColor: 'w', tc: 'none', sans: ['e4', 'e5'], savedAt: Date.now() })

test('a new page starts at the top and going back returns to where the old one was left', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 400 })
  await page.goto('/#/settings')
  await expect(page.locator('main h1')).toBeVisible()
  const main = page.locator('main')
  const scrollTop = () => main.evaluate((el) => Math.round(el.scrollTop))
  await main.evaluate((el) => (el.scrollTop = 150))
  await expect.poll(scrollTop).toBe(150)

  await page.locator('nav a:visible', { hasText: /^Puzzles$/ }).click()
  await expect(page.locator('main h1')).toHaveText('Puzzles')
  await expect.poll(scrollTop).toBe(0)

  await page.goBack()
  await expect(page.locator('main h1')).toHaveText('Settings')
  await expect.poll(scrollTop).toBe(150)
})

test('settings are kept after a reload', async ({ page }) => {
  await page.goto('/#/settings')
  const blue = page.getByRole('button', { name: 'Blue', exact: true })
  await blue.click()
  await expect(page.locator('html')).toHaveAttribute('data-board', 'blue')

  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-board', 'blue')
  await expect(blue).toHaveAttribute('aria-pressed', 'true')
})

test('the league asks before it replaces a saved bot game', async ({ page }) => {
  await page.goto('/#/league')
  await page.getByRole('button', { name: /Club level/ }).click()
  await expect(page.getByTestId('rival-name')).toBeVisible()
  await page.evaluate((g) => localStorage.setItem('oc-live-bot', g), savedPipGame)
  await page.reload()

  await page.getByRole('button', { name: 'Play', exact: true }).click()
  const sheet = page.getByRole('dialog')
  await expect(sheet).toContainText('You have an unfinished game against Pip')
  await sheet.getByRole('button', { name: 'Cancel' }).click()
  await expect(page).toHaveURL(/#\/league/)
  expect(await page.evaluate(() => localStorage.getItem('oc-live-bot'))).not.toBeNull()

  await page.getByRole('button', { name: 'Play', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Discard' }).click()
  await expect(page).toHaveURL(/#\/play\/bot\/league-/)
  expect(await page.evaluate(() => localStorage.getItem('oc-live-bot'))).toBeNull()
})

test('a clone asks before replacing a saved game against another bot, and continues its own', async ({ page }) => {
  await page.goto('/#/clones')
  await expect(page.locator('main h1')).toHaveText('Clones')
  await seed(page, 'clones', [
    { id: 'e2e', name: 'Friend', source: 'lichess', username: 'friend', period: 'year', createdAt: Date.now(), games: 12, elo: 1500, book: {} },
  ])
  await page.evaluate((g) => localStorage.setItem('oc-live-bot', g), savedPipGame)
  await page.reload()
  await page.getByRole('button', { name: 'Play', exact: true }).click()
  await expect(page.getByRole('dialog')).toContainText('You have an unfinished game against Pip')
  await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click()
  await expect(page).toHaveURL(/#\/clones/)

  // the saved game is against this clone: Continue goes straight back to it
  await page.evaluate((g) => localStorage.setItem('oc-live-bot', g.replace('"pip"', '"clone-e2e"')), savedPipGame)
  await page.reload()
  await page.getByRole('button', { name: 'Continue' }).click()
  await expect(page).toHaveURL(/#\/play\/bot\/clone-e2e\?.*resume=1/)
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('after a finished game the panel offers a rematch, against a bot and between two players', async ({ page }) => {
  await page.goto('/#/play/bot/pip?color=w&tc=none&eval=0')
  await expect(page.locator('cg-board')).toBeVisible()
  const moves = page.locator('.tabular button:visible')
  await move(page, 'e2', 'e4')
  await expect(moves).toHaveCount(2, { timeout: 20_000 })
  await page.getByRole('button', { name: /Resign/ }).first().click()
  await page.getByRole('dialog').getByRole('button', { name: /Resign/ }).click()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.getByRole('button', { name: 'Rematch' }).click()
  // the colours swap, and the address says so before anyone moves: a reload keeps the new side
  await expect(page).toHaveURL(/color=b/)
  await expect(page).not.toHaveURL(/resume=1/)
  await expect(moves).toHaveCount(1, { timeout: 20_000 })

  await page.goto('/#/play/local')
  await page.getByRole('button', { name: 'Play', exact: true }).click()
  await move(page, 'e2', 'e4')
  // the board only takes Black's move once it has White's
  await expect(moves).toHaveCount(1)
  await move(page, 'e7', 'e5')
  await expect(moves).toHaveCount(2)
  await page.getByRole('button', { name: /Resign/ }).first().click()
  await page.getByRole('dialog').getByRole('button', { name: 'White resigns' }).click()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.getByRole('button', { name: 'Rematch' }).click()
  await expect(moves).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Resign' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Abort' })).toBeVisible()
})

test('a takeback while the bot thinks undoes the move and cancels the reply', async ({ page }) => {
  await page.goto('/#/play/bot/pip?color=w&tc=none&eval=0')
  await expect(page.locator('cg-board')).toBeVisible()
  const moves = page.locator('.tabular button:visible')
  await move(page, 'e2', 'e4')
  await expect(moves).toHaveCount(1)
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(moves).toHaveCount(0)
  // the bot had a search under way: its reply must not land on the position we went back to
  await page.waitForTimeout(2000)
  await expect(moves).toHaveCount(0)
  await move(page, 'd2', 'd4')
  await expect(moves).toHaveCount(2, { timeout: 20_000 })
})

test('a bot game starts without scrolling and the bot never talks over the board', { tag: '@mobile' }, async ({ page }) => {
  // a small phone: the whole setup has to fit above the bottom bar
  await page.setViewportSize({ width: 360, height: 640 })
  await page.goto('/#/play')
  const play = page.getByRole('button', { name: /^Play$/ })
  await expect(play).toBeInViewport({ ratio: 1 })
  await page.getByRole('button', { name: /^Time:/ }).click()
  await page.getByRole('dialog').getByRole('button', { name: '5 + 0' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await play.click()
  await expect(page).toHaveURL(/tc=5%2B0/)

  // the greeting bubble sits in the bot's bar, above the board's top edge
  const bubble = page.locator('.speech')
  await expect(bubble).toBeVisible()
  const b = (await bubble.boundingBox())!
  const board = (await page.locator('cg-board').boundingBox())!
  expect(b.y + b.height).toBeLessThanOrEqual(board.y + 1)
})

test('a game left in the middle can be continued, clock included', async ({ page }) => {
  // as Black against Pip: the bot opens, then it's our move
  await page.goto('/#/play/bot/pip?color=b&tc=5%2B0')
  await expect(page.locator('cg-board')).toBeVisible()
  const moves = page.locator('.tabular button:visible')
  await expect(moves).toHaveCount(1, { timeout: 20_000 })
  await clickSquare(page, 'e7', 'black')
  await clickSquare(page, 'e5', 'black')
  await expect(moves).toHaveCount(3, { timeout: 20_000 })

  await page.goto('/#/play')
  await page.getByRole('button', { name: /Continuar|Continue/ }).click()
  await expect(page).toHaveURL(/resume=1/)
  await expect(moves).toHaveCount(3)
  // Black (us) is to move, so Black's clock is the one running
  await expect(page.locator('[data-clock="b"][data-running]')).toBeVisible()
  await expect(page.locator('[data-clock="w"][data-running]')).toHaveCount(0)
})

test('a clone plays its own opening moves', async ({ page }) => {
  await page.goto('/#/clones')
  await expect(page.locator('main h1')).toHaveText('Clones')
  // a clone as the builder leaves it, without going to the network: 1.Nf3 is its only first move
  await seed(page, 'clones', [
    {
      id: 'e2e',
      name: 'Friend',
      source: 'lichess',
      username: 'friend',
      period: 'year',
      createdAt: Date.now(),
      games: 12,
      elo: 1500,
      book: { 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -': { g1f3: 3 } },
    },
  ])
  // written behind Dexie's back: a reload makes the app read it
  await page.goto('/#/play?tab=clones')
  await page.reload()
  await expect(page.getByRole('button', { name: /Friend/ })).toBeVisible()
  await page.goto('/#/play/bot/clone-e2e?color=b&tc=none')
  await expect(page.locator('.tabular button:visible').first()).toHaveText('Nf3', { timeout: 20_000 })
})

test('a reviewed game exports as a vertical video', async ({ page }) => {
  await page.goto('/#/games')
  await expect(page.locator('main h1')).toBeVisible()
  // a reviewed game written straight to the database: 3.Qxe5+?? is the one key moment
  const sans = ['e4', 'e5', 'Qh5', 'Nc6', 'Qxe5+', 'Nxe5']
  const ucis = ['e2e4', 'e7e5', 'd1h5', 'b8c6', 'h5e5', 'c6e5']
  const moves = sans.map((san, i) => ({
    ply: i + 1,
    san,
    uci: ucis[i],
    color: i % 2 ? 'b' : 'w',
    quality: i === 4 ? 'blunder' : 'good',
    loss: i === 4 ? 60 : 1,
    accuracy: 80,
    bestUci: null,
    bestSan: null,
    scoreAfter: { cp: i >= 4 ? -900 : 20 },
  }))
  await seed(page, 'games', [
    {
      id: 'video',
      updatedAt: Date.now(),
      source: 'pgn',
      pgn: '1. e4 e5 2. Qh5 Nc6 3. Qxe5+ Nxe5 0-1',
      white: 'White',
      black: 'Black',
      result: '0-1',
      userColor: 'w',
      date: Date.now(),
      review: { depth: 12, accuracy: { white: 40, black: 90 }, moves, curve: [52, 52, 51, 50, 50, 8, 8] },
    },
  ])
  await page.goto('/#/review/video')
  await page.reload()
  await page.getByRole('button', { name: 'Export video' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('radio', { name: 'Fast' }).click()
  const download = page.waitForEvent('download', { timeout: 60_000 })
  await dialog.getByRole('button', { name: 'Create video' }).click()
  const file = await download
  expect(file.suggestedFilename()).toMatch(/^White-Black-.*\.(webm|mp4)$/)
  const path = await file.path()
  const { statSync } = await import('node:fs')
  expect(statSync(path).size).toBeGreaterThan(10_000)
})

test('a variant is played on its own board against its own engine', { tag: '@mobile' }, async ({ page }) => {
  await page.goto('/#/play')
  await page.getByRole('link', { name: 'Variants' }).first().click()
  await expect(page.getByRole('heading', { name: 'Variants', level: 1 })).toBeVisible()
  await page.getByTestId('variant-gardner').click()
  // the rival is one of the usual bots, picked by its rating as in standard chess
  await expect(page.getByRole('heading', { name: 'Gardner', level: 1 })).toBeVisible()
  await page.getByRole('button', { name: /Lola\s*400/ }).click()
  await page.getByRole('button', { name: 'Play', exact: true }).click()
  await expect(page).toHaveURL(/#\/variants\/gardner\/play\?bot=lola&color=w/)
  await expect(page.locator('main').getByText('400', { exact: true }).first()).toBeVisible()

  // a 5x5 board, drawn by the app itself
  const squares = page.locator('.vboard .vsq')
  await expect(squares).toHaveCount(25)
  await page.locator('[data-sq="b2"]').click()
  await page.locator('[data-sq="b3"]').click()
  await expect(page.locator('[data-sq="b3"]')).toHaveAccessibleName(/White Pawn/)
  // Fairy-Stockfish answers: Black has moved once its ten pieces are no longer all on their first two ranks
  const blackAtHome = page.locator('[data-sq$="5"][aria-label*="Black"], [data-sq$="4"][aria-label*="Black"]')
  await expect(async () => expect(await blackAtHome.count()).toBeLessThan(10)).toPass({ timeout: 30_000 })
  await expect(page.getByRole('button', { name: 'Undo' })).toBeEnabled()

  // a wide board with pieces of its own
  await page.goto('/#/variants/capablanca/play?vs=human')
  await expect(squares).toHaveCount(80)
  await expect(page.locator('[data-sq="c1"]')).toHaveAccessibleName(/White Archbishop/)
  // by keyboard: the arrows walk the squares, Enter picks a piece up and puts it down
  await page.locator('[data-sq="c1"]').focus()
  await page.keyboard.press('Enter')
  for (const key of ['ArrowUp', 'ArrowUp', 'ArrowRight']) await page.keyboard.press(key)
  await expect(page.locator('[data-sq="d3"]')).toBeFocused()
  // the archbishop jumps like a knight
  await page.keyboard.press('Enter')
  await expect(page.locator('[data-sq="d3"]')).toHaveAccessibleName(/White Archbishop/)
  await expect(page.getByRole('status').filter({ hasText: 'White:' })).toHaveCount(1)

  // a pawn on the last rank picks its piece on the board, on its own file, as in standard chess
  await page.goto('/#/variants/microchess/play?vs=human')
  for (const [from, to] of [['d2', 'd3'], ['a4', 'a3'], ['d3', 'd4'], ['a3', 'a2'], ['d4', 'c5']]) {
    await page.locator(`[data-sq="${from}"]`).click()
    await page.locator(`[data-sq="${to}"]`).click()
  }
  const picker = page.getByRole('dialog', { name: /promotion/i })
  await expect(picker.getByRole('button')).toHaveCount(4)
  await expect(picker.getByRole('button').first()).toBeFocused()
  await picker.getByRole('button', { name: 'Knight' }).click()
  await expect(picker).toBeHidden()
  await expect(page.locator('[data-sq="c5"]')).toHaveAccessibleName(/White Knight/)
})
