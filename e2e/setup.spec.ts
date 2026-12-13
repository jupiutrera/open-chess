import { test, expect, type Page } from '@playwright/test'

/** A bot game left half-way, as the game screen saves it. */
const savedBotGame = (botId: string) => JSON.stringify({ kind: 'bot', botId, userColor: 'w', tc: '5+0', sans: ['e4', 'e5', 'Nf3'], savedAt: Date.now() })
const savedVariantGame = JSON.stringify({
  kind: 'variant',
  variantId: 'gardner',
  botId: 'lola',
  userColor: 'w',
  tc: 'none',
  sans: ['b3', 'a3'],
  moves: ['b2b3', 'a4a3'],
  savedAt: Date.now(),
})
const savedLocalGame = JSON.stringify({ kind: 'local', tc: '3+2', sans: ['e4', 'e5'], savedAt: Date.now() })

const stored = (page: Page, key: string) => page.evaluate((k) => localStorage.getItem(k), key)

async function store(page: Page, key: string, value: string) {
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [key, value])
  await page.reload()
}

test('Play asks before it discards a saved game, and says a league game counts as a loss', async ({ page }) => {
  await page.goto('/#/play')
  await store(page, 'oc-live-bot', savedBotGame('pip'))
  const card = page.getByText('Game in progress against Pip')
  await expect(card).toBeVisible()
  // the card says how far it got and with which clock, as the other places do
  await expect(page.getByText('2 moves · 5 + 0')).toBeVisible()

  await page.getByRole('button', { name: 'Discard' }).click()
  const sheet = page.getByRole('dialog', { name: 'Discard the game?' })
  await expect(sheet).toContainText('The unfinished game against Pip will be deleted')
  await sheet.getByRole('button', { name: 'Cancel' }).click()
  await expect(card).toBeVisible()
  expect(await stored(page, 'oc-live-bot')).not.toBeNull()

  await page.getByRole('button', { name: 'Discard' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Discard' }).click()
  await expect(card).toHaveCount(0)
  expect(await stored(page, 'oc-live-bot')).toBeNull()

  // a rated league game saved in the same slot: discarding it is a loss
  await store(page, 'oc-live-bot', savedBotGame('league-77-800'))
  await page.getByRole('button', { name: 'Discard' }).click()
  await expect(page.getByRole('dialog', { name: 'Discard the game?' })).toContainText('counts as a loss')
  await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click()
  expect(await stored(page, 'oc-live-bot')).not.toBeNull()
})

test('Two players asks before it discards a saved game and has one primary button', async ({ page }) => {
  await page.goto('/#/play/local')
  await store(page, 'oc-live-local', savedLocalGame)
  await expect(page.getByText('2 moves · 3 + 2')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Play', exact: true })).not.toHaveClass(/btn-primary/)
  await expect(page.getByRole('button', { name: 'Continue' })).toHaveClass(/btn-primary/)

  await page.getByRole('button', { name: 'Discard' }).click()
  const sheet = page.getByRole('dialog', { name: 'Discard the game?' })
  await sheet.getByRole('button', { name: 'Cancel' }).click()
  expect(await stored(page, 'oc-live-local')).not.toBeNull()
  await page.getByRole('button', { name: 'Discard' }).click()
  await sheet.getByRole('button', { name: 'Discard' }).click()
  expect(await stored(page, 'oc-live-local')).toBeNull()
  await expect(page.getByRole('button', { name: 'Play', exact: true })).toHaveClass(/btn-primary/)
})

test('a variant with a saved game has Continue as its one primary button, and discarding asks first', { tag: '@mobile' }, async ({ page }) => {
  await page.goto('/#/variants/gardner')
  await store(page, 'oc-live-variant', savedVariantGame)
  await expect(page.getByText('Gardner in progress against Lola')).toBeVisible()
  await expect(page.getByText('1 move · No clock')).toBeVisible()
  const play = page.getByRole('button', { name: 'Play', exact: true })
  await expect(play).not.toHaveClass(/btn-primary/)
  await expect(page.getByRole('button', { name: 'Continue' })).toHaveClass(/btn-primary/)

  await page.getByRole('button', { name: 'Discard' }).click()
  const sheet = page.getByRole('dialog', { name: 'Discard the game?' })
  await expect(sheet).toContainText('The unfinished game of Gardner will be deleted')
  await sheet.getByRole('button', { name: 'Cancel' }).click()
  expect(await stored(page, 'oc-live-variant')).not.toBeNull()
  await page.getByRole('button', { name: 'Discard' }).click()
  await sheet.getByRole('button', { name: 'Discard' }).click()
  await expect(page.getByRole('button', { name: 'Continue' })).toHaveCount(0)
  expect(await stored(page, 'oc-live-variant')).toBeNull()
  await expect(play).toHaveClass(/btn-primary/)

  // the variants list asks the same question
  await store(page, 'oc-live-variant', savedVariantGame)
  await page.goto('/#/variants')
  await page.getByRole('button', { name: 'Discard' }).click()
  await expect(page.getByRole('dialog', { name: 'Discard the game?' })).toBeVisible()
})

test('a variant setup has the footer of Play: colour, clock and assistance, then Play', async ({ page }) => {
  await page.goto('/#/variants/gardner')
  await expect(page.getByRole('radiogroup', { name: 'You play' })).toBeVisible()
  await expect(page.getByRole('button', { name: /^Time:/ })).toBeVisible()
  await page.getByRole('button', { name: 'Assistance' }).click()
  const sheet = page.getByRole('dialog', { name: 'Assistance' })
  // only the helps Fairy-Stockfish can give, as in the game
  await expect(sheet.getByText('Threat arrows')).toHaveCount(0)
  await expect(sheet.getByText('Engine', { exact: true })).toHaveCount(0)
  await expect(sheet.getByText('Evaluation bar')).toBeVisible()
})

test('each setup remembers its choices as they are made', async ({ page }) => {
  // a variant: rival, colour and clock, without pressing Play
  await page.goto('/#/variants/gardner')
  await page.getByRole('button', { name: /Lola\s*400/ }).click()
  await page.getByRole('radio', { name: 'Black' }).click()
  await page.getByRole('button', { name: /^Time:/ }).click()
  await page.getByRole('dialog').getByRole('button', { name: '10 + 0', exact: true }).click()
  await page.reload()
  await expect(page.getByRole('radio', { name: 'Black' })).toBeChecked()
  await expect(page.getByRole('button', { name: 'Time: 10 + 0' })).toBeVisible()
  await expect(page.getByRole('button', { name: /Lola\s*400/ })).toHaveAttribute('aria-pressed', 'true')

  // the variants' Two players sheet keeps the auto-flip switch
  await page.getByRole('button', { name: 'Two players' }).click()
  const sheet = page.getByRole('dialog', { name: 'Two players' })
  await sheet.getByRole('switch').click()
  await page.reload()
  await page.getByRole('button', { name: 'Two players' }).click()
  await expect(page.getByRole('dialog', { name: 'Two players' }).getByRole('switch')).toHaveAttribute('aria-checked', 'true')

  // Two players: clock and auto-flip
  await page.goto('/#/play/local')
  await page.getByRole('switch').click()
  await page.getByRole('button', { name: /^Time:/ }).click()
  await page.getByRole('dialog').getByRole('button', { name: '5 + 0', exact: true }).click()
  await page.reload()
  await expect(page.getByRole('button', { name: 'Time: 5 + 0' })).toBeVisible()
  await expect(page.getByRole('switch')).toHaveAttribute('aria-checked', 'true')
})

test('the league writes its clocks and names them as the other setups do, and its game in progress has no Discard', async ({ page }) => {
  await page.goto('/#/league')
  await page.getByRole('button', { name: /Club level/ }).click()
  await expect(page.getByTestId('rival-name')).toBeVisible()
  const clocks = page.getByRole('radiogroup', { name: 'Time' })
  await expect(clocks.getByRole('radio', { name: /3 min \+ 2 s per move/ })).toContainText('3 + 2')
  await expect(page.getByRole('button', { name: 'Play', exact: true })).toHaveClass(/btn-primary/)

  await store(page, 'oc-live-bot', savedBotGame('league-77-800'))
  await expect(page.getByText(/League game in progress against/)).toBeVisible()
  await expect(page.getByText('2 moves · 5 + 0')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Continue' })).toHaveClass(/btn-primary/)
  await expect(page.getByRole('button', { name: 'Discard' })).toHaveCount(0)
})

test('on a phone, Play shows a small board when the game starts from a custom position', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const fen = encodeURIComponent('4k3/8/8/8/8/8/4P3/4K3 w - - 0 1')
  await page.goto(`/#/play?fen=${fen}`)
  await expect(page.getByText('Starting from a custom position')).toBeVisible()
  const thumb = page.locator('main [inert] cg-board')
  await expect(thumb).toBeVisible()
  expect((await thumb.boundingBox())!.width).toBeLessThan(120)

  // the usual position has none: the board is for wide screens
  await page.goto('/#/play')
  await expect(page.locator('main [inert] cg-board')).toHaveCount(0)
})
