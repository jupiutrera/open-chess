import { test, expect } from '@playwright/test'

// A modal dialog covers the page with its backdrop and leaves it inert, so a toast drawn outside the open
// sheet is dimmed or covered, deaf to the pointer and silent for screen readers: it has to come up inside.
test('a toast shown while a sheet is open comes up inside it, above it, and follows it out', { tag: '@mobile' }, async ({ page, context }) => {
  await context.grantPermissions(['clipboard-write'])
  await page.goto('/#/analysis')
  const open = page.getByRole('button', { name: 'Load PGN' })
  await open.click()
  const sheet = page.getByRole('dialog', { name: 'Load PGN' })
  const copy = sheet.getByRole('button', { name: 'Copy FEN' })

  // the polite region
  await copy.click()
  await expect(sheet.getByRole('status').getByText('Copied')).toBeInViewport()

  // the clipboard refuses, as a browser without the permission does: the alert region
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new DOMException('denied', 'NotAllowedError'))
  })
  const failed = (scope: typeof sheet | typeof page) => scope.getByRole('alert').filter({ hasText: 'Something went wrong' })
  await copy.click()
  await expect(failed(sheet)).toBeInViewport()
  // the click only lands if nothing covers the toast and the dialog has not left it inert
  await failed(sheet).getByRole('button', { name: 'Close' }).click()
  await expect(failed(sheet)).toBeHidden()

  // closing the sheet does not take the toast away with it
  await copy.click()
  await expect(failed(sheet)).toBeInViewport()
  await page.keyboard.press('Escape')
  await expect(sheet).toBeHidden()
  await expect(failed(page)).toBeInViewport()

  // and a sheet that opens over a toast lifts it above itself (from the keyboard: the toast may sit over the button)
  await open.press('Enter')
  await expect(failed(sheet)).toBeInViewport()
  await failed(sheet).getByRole('button', { name: 'Close' }).click()
  await expect(failed(sheet)).toBeHidden()

  // back on the page once the sheet is gone
  await page.keyboard.press('Escape')
  await expect(sheet).toBeHidden()
  await page.getByRole('button', { name: 'Copy PGN' }).press('Enter')
  await expect(failed(page)).toBeInViewport()
  await failed(page).getByRole('button', { name: 'Close' }).click()
  await expect(failed(page)).toBeHidden()
})
