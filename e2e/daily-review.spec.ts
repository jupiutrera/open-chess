import { test, expect } from '@playwright/test'

// Regression (2026-12-15 phone report): a stale SRS entry whose step index now lands on a
// concept step opened a locked board in the daily review — no move, no options, no Next.
// Such an entry must be dropped as stale, leaving an empty review, never a bricked one.
test('a review entry pointing at a concept step does not brick the daily review', async ({ page }) => {
  await page.goto('/#/lessons')
  // wait until the memory layer has loaded (its first query creates the kv store)
  await expect(page.getByTestId('daily-review')).toContainText('Nothing due')
  await page.evaluate(async () => {
    const opened = Promise.withResolvers<IDBDatabase>()
    const req = indexedDB.open('open-chess')
    req.onsuccess = () => opened.resolve(req.result)
    const db = await opened.promise
    const tx = db.transaction('kv', 'readwrite')
    const store = tx.objectStore('kv')
    // checkmate-patterns-lolli-morphy-pillsbury step 4 is the closing pattern (concept) step
    store.put({
      id: 'srs',
      value: {
        'checkmate-patterns-lolli-morphy-pillsbury|4': { ease: 2.5, interval: 1, due: Date.now() - 1000, reps: 1, lapses: 0 },
      },
      updatedAt: Date.now(),
    })
    const done = Promise.withResolvers<void>()
    tx.oncomplete = () => done.resolve()
    await done.promise
  })
  await page.goto('/#/practice/review')
  await expect(page.getByTestId('practice-empty')).toBeVisible()
  await expect(page.getByTestId('practice-left')).toContainText('0 to go')
})
