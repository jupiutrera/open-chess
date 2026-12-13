import { test, expect, type Page } from '@playwright/test'
import { Chess } from 'chess.js'

// The Lotus loop, end to end on london-setup: a walk with a mistake is replayed from move one
// until clean, a wrong quiz answer must be re-picked, right answers move on by themselves, the
// lesson ends in a shuffled practice round where a wrong item comes back, and the next day the
// daily review offers what was practised.

const LINES = {
  MAIN: 'd4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6 Bg3 O-O Bd3 c5 c3 Nc6 Nbd2',
  G6: 'd4 Nf6 Bf4 g6 Nc3 Bg7 e4 d6 Qd2 O-O O-O-O',
  C5: 'd4 d5 Bf4 c5 e3 Nc6 c3 Qb6 Qb3',
  BF5: 'd4 d5 Bf4 Bf5 c4',
}
const answer = new Map<string, string>()
for (const line of Object.values(LINES)) {
  const c = new Chess()
  for (const san of line.split(' ')) {
    const key = c.fen().split(' ')[0]
    const m = c.move(san)
    if (m.color === 'w') answer.set(key, m.from + m.to)
  }
}

async function click(page: Page, sq: string) {
  const box = (await page.locator('cg-board').boundingBox())!
  const s = box.width / 8
  await page.mouse.click(box.x + ('abcdefgh'.indexOf(sq[0]) + 0.5) * s, box.y + (8 - Number(sq[1]) + 0.5) * s)
  await page.waitForTimeout(200)
}

async function walk(page: Page, line: string, missAt = -1) {
  const c = new Chess()
  let mine = 0
  for (const san of line.split(' ')) {
    const m = c.move(san)
    if (m.color !== 'w') {
      await page.waitForTimeout(500)
      continue
    }
    if (mine === missAt) {
      await click(page, 'a2')
      await click(page, 'a3')
      await page.waitForTimeout(500)
    }
    await click(page, m.from)
    await click(page, m.to)
    await page.waitForTimeout(260)
    mine++
  }
}
const placement = (page: Page, flip = false) =>
  page
    .evaluate(() => {
      const board = document.querySelector('cg-board')!
      const w = board.getBoundingClientRect().width / 8
      const rows: (string | null)[][] = Array.from({ length: 8 }, () => Array(8).fill(null))
      for (const node of board.querySelectorAll('piece')) {
        const el = node as HTMLElement
        if (el.classList.contains('ghost')) continue
        const m = el.style.transform.match(/translate\(([\d.]+)px, ([\d.]+)px\)/)
        if (!m) continue
        const parts = el.className.split(' ')
        const letter = { king: 'k', queen: 'q', rook: 'r', bishop: 'b', knight: 'n', pawn: 'p' }[parts[1]]!
        rows[Math.round(+m[2] / w)][Math.round(+m[1] / w)] = parts[0] === 'white' ? letter.toUpperCase() : letter
      }
      return rows
        .map((r) => {
          let s = ''
          let n = 0
          for (const c of r) {
            if (c) {
              if (n) s += n
              n = 0
              s += c
            } else n++
          }
          return s + (n ? n : '')
        })
        .join('/')
    })
    .then((s) => {
      if (!flip) return s
      const expand = (r: string) => [...r].flatMap((ch) => (ch >= '0' && ch !== '9' ? Array(Number(ch)).fill('.') : [ch]))
      const compress = (cells: string[]) => {
        let out = ''
        let n = 0
        for (const ch of cells) {
          if (ch === '.') n++
          else {
            if (n) { out += n; n = 0 }
            out += ch
          }
        }
        return out + (n ? n : '')
      }
      return s.split('/').reverse().map((r) => compress([...expand(r)].reverse())).join('/')
    })

/** The placement string placement() reads off the DOM, computed from a Chess position instead. */
function placementOf(c: Chess): string {
  return c
    .board()
    .map((row) => {
      let s = ''
      let n = 0
      for (const cell of row) {
        if (cell) {
          if (n) s += n
          n = 0
          s += cell.color === 'w' ? cell.type.toUpperCase() : cell.type
        } else n++
      }
      return s + (n ? n : '')
    })
    .join('/')
}


const step = (page: Page, n: number) => expect(page.getByText(`Step ${n} of 9`)).toBeVisible({ timeout: 10_000 })

async function lessonRow(page: Page, lessonId: string) {
  return page.evaluate(async (id) => {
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
    db.close()
    return rows.find((r) => r.lessonId === id)
  }, lessonId)
}

test('a lesson finished before closing recaps counted is repaired as complete', async ({ page }) => {
  await page.goto('/#/lessons')
  // let the app's own Dexie open finish its upgrade before opening the same database for seeding
  await expect
    .poll(async () =>
      page.evaluate(async () => {
        const req = indexedDB.open('open-chess')
        const db = await new Promise<IDBDatabase>((resolve, reject) => {
          req.onsuccess = () => resolve(req.result)
          req.onerror = () => reject(req.error)
        })
        const has = db.objectStoreNames.contains('lessonProgress')
        db.close()
        return has
      }),
    )
    .toBe(true)
  await page.evaluate(async () => {
    const req = indexedDB.open('open-chess')
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error)
    })
    const tx = db.transaction('lessonProgress', 'readwrite')
    tx.objectStore('lessonProgress').put({ id: 'london-setup', lessonId: 'london-setup', stepsDone: 8, completed: false, currentStep: 8, updatedAt: Date.now() })
    await new Promise((resolve, reject) => {
      tx.oncomplete = resolve
      tx.onerror = () => reject(tx.error)
    })
    db.close()
  })
  await page.reload()
  await expect.poll(async () => (await lessonRow(page, 'london-setup'))?.completed).toBe(true)
  expect(await lessonRow(page, 'london-setup')).toMatchObject({ lessonId: 'london-setup', stepsDone: 9, completed: true, currentStep: 0 })
})

test('repeat until right, auto-advance, a shuffled practice round, and the next-day review', async ({ page }) => {
  // a whole lesson played by hand plus its practice round: longer than the default budget
  test.setTimeout(300_000)
  await page.goto('/#/lessons/london-setup')
  await step(page, 1)
  await page.getByRole('button', { name: /^Next/ }).click() // a concept is read at your own pace
  await walk(page, LINES.MAIN)
  await step(page, 3) // right → moved on by itself

  // recall with a mistake: the line starts again from move one; only a clean run passes
  await walk(page, LINES.MAIN, 2)
  await expect(page.getByTestId('walk-again')).toBeVisible()
  await expect(page.getByText('Step 3 of 9')).toBeVisible()
  await walk(page, LINES.MAIN)
  await step(page, 4)

  // a wrong answer stays: it must be re-picked
  // any wrong option: the distractors' wording is content, the order is shuffled
  await page.getByTestId('quiz-options').getByRole('button').filter({ hasNotText: /locked behind/ }).first().click()
  await expect(page.getByText('Wrong — pick again')).toBeVisible()
  await expect(page.getByText('Step 4 of 9')).toBeVisible()
  await page.getByRole('button', { name: /locked behind/ }).click()
  await step(page, 5)
  for (const [line, n] of [[LINES.G6, 6], [LINES.G6, 7], [LINES.C5, 8], [LINES.BF5, 9]] as const) {
    await walk(page, line)
    await step(page, n)
  }
  // the closing recap is not another gate: reaching it means the taught work is complete,
  // even if the learner leaves before pressing the recap's Next
  await expect.poll(async () => (await lessonRow(page, 'london-setup'))?.completed).toBe(true)
  await page.getByRole('button', { name: /^Next/ }).click()

  // the stage ends in practice: shuffled, the mistakes included, a wrong item coming back
  await page.waitForURL(/practice\/lesson\/london-setup/)
  await expect(page.getByTestId('practice-left')).toBeVisible()
  await expect.poll(async () => (await lessonRow(page, 'london-setup'))?.completed).toBe(true)
  expect(await lessonRow(page, 'london-setup')).toMatchObject({ stepsDone: 9, completed: true })
  let missed = false
  for (let i = 0; i < 30; i++) {
    if (await page.getByTestId('practice-summary').isVisible()) break
    const before = await page.getByTestId('practice-left').getAttribute('data-item')
    if (await page.getByTestId('quiz-options').isVisible()) {
      await page.getByRole('button', { name: /locked behind/ }).click()
    } else {
      // a similar-position drill: its position rides in the item key; ask for the move, then play it
      const fen = before?.split('|drill|')[1]?.split('#')[0] ?? ''
      const black = false // the board never rotates inside a lesson round; london-setup is viewed from White
      const clickSq = async (sq: string) => {
        const box = (await page.locator('cg-board').boundingBox())!
        const s = box.width / 8
        const file = 'abcdefgh'.indexOf(sq[0])
        const rank = Number(sq[1])
        await page.mouse.click(box.x + (black ? 7 - file : file) * s + s / 2, box.y + (black ? rank - 1 : 8 - rank) * s + s / 2)
        await page.waitForTimeout(200)
      }
      let justMissed = false
      if (!missed) {
        await clickSq('a2')
        await clickSq('a3')
        await page.waitForTimeout(600)
        // a puzzle item freezes on the mistake until the learner takes it back
        const undo = page.getByTestId('frozen-undo')
        if (await undo.isVisible()) {
          await expect(page.getByTestId('frozen-mistake')).toBeVisible()
          await undo.click()
        }
        missed = true
        justMissed = true
      }
      const leftNow = page.getByTestId('practice-left')
      const advanced =
        justMissed &&
        ((await leftNow.count()) === 0 || ((await leftNow.getAttribute('data-item')) ?? '').split('#')[0] !== (before ?? '').split('#')[0])
      if (!advanced) {
        // play the whole drill line: ask for each solver move, adopt the scripted reply from the board
        let chess = new Chess(fen)
        const solver = chess.turn()
        for (let ply = 0; ply !== 40; ply++) {
          const left = page.getByTestId('practice-left')
          if ((await left.count()) === 0) break
          if (((await left.getAttribute('data-item')) ?? '').split('#')[0] !== (before ?? '').split('#')[0]) break
          if (chess.turn() === solver) {
            const showBtn = page.getByTestId('show-me')
            if (await showBtn.isVisible()) await showBtn.click()
            const shown = await page.getByTestId('shown-move').innerText()
            const san = shown.split('\n')[0].split(':').pop()!.trim().replace(/[+#?!]+$/, '')
            const mv = chess.move(san)
            await clickSq(mv.from)
            await clickSq(mv.to)
          } else {
            await page.waitForTimeout(400)
            const now = await placement(page, black)
            for (const cand of chess.moves({ verbose: true })) {
              const trial = new Chess(chess.fen())
              trial.move({ from: cand.from, to: cand.to, promotion: cand.promotion })
              if (placementOf(trial) === now) {
                chess = trial
                break
              }
            }
          }
        }
      }
    }
    // no Next to press: the item changes by itself (a requeued wrong one keeps the count, not the item)
    await expect
      .poll(
        async () => {
          if (await page.getByTestId('practice-summary').isVisible()) return true
          const left = page.getByTestId('practice-left')
          return (await left.count()) > 0 && (await left.getAttribute('data-item')) !== before
        },
        { timeout: 10_000 },
      )
      .toBe(true)
  }
  await expect(page.getByTestId('practice-summary')).toContainText('right first time')
  await expect(page.getByTestId('practice-summary')).toContainText('1-day streak')
  expect(await lessonRow(page, 'london-setup')).toMatchObject({ stepsDone: 9, completed: true })

  // tomorrow: everything practised is due again
  await page.evaluate(async () => {
    const req = indexedDB.open('open-chess')
    const db = await new Promise<IDBDatabase>((s) => (req.onsuccess = () => s(req.result)))
    const tx = db.transaction('kv', 'readwrite')
    const store = tx.objectStore('kv')
    const get = store.get('srs')
    await new Promise((s) => (get.onsuccess = s))
    const row = get.result
    for (const k of Object.keys(row.value)) row.value[k].due = Date.now() - 1000
    store.put(row)
    await new Promise((s) => (tx.oncomplete = s))
  })
  await page.goto('/#/lessons')
  await expect(page.getByTestId('daily-review')).toContainText('reviews due')
  await page.getByTestId('daily-review').getByRole('link').click()
  await expect(page.getByTestId('practice-left')).toBeVisible()
})
