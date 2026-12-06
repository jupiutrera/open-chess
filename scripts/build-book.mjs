#!/usr/bin/env node
/**
 * Builds the offline masters-frequency snapshot: breadth-first from the start position through
 * the lichess masters explorer, following the moves humans actually play, and writes
 * public/data/book-snapshot.json — { epd: { uci: games } }. The drill weights opponent replies
 * with this when the live explorer is unreachable or unprimed. Re-run anytime; never required.
 *
 * Usage: node scripts/build-book.mjs [--budget 2500] [--depth 24]
 */
import { writeFileSync } from 'node:fs'

const args = process.argv.slice(2)
const budget = Number(args[args.indexOf('--budget') + 1] || 2500)
const maxPly = Number(args[args.indexOf('--depth') + 1] || 24)
const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -'

const epd = (fen) => fen.split(' ').slice(0, 4).join(' ')
const out = {}
const seen = new Set([START])
// queue entries carry the fen because the api wants move counters it can ignore anyway
let queue = [{ fen: `${START} 0 1`, ply: 0 }]
let fetched = 0
let failed = 0

async function fetchMoves(fen) {
  const params = new URLSearchParams({ fen, moves: '12' })
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(`https://explorer.lichess.ovh/masters?${params}`)
      if (res.status === 429) {
        await new Promise((r) => setTimeout(r, 3000 + attempt * 3000))
        continue
      }
      if (!res.ok) return null
      return await res.json()
    } catch {
      await new Promise((r) => setTimeout(r, 1500))
    }
  }
  return null
}

// chess.js is needed to advance positions; loaded from the repo's node_modules
const { Chess } = await import('chess.js')

async function worker() {
  while (queue.length && fetched < budget) {
    const item = queue.shift()
    if (!item) break
    const data = await fetchMoves(item.fen)
    if (!data) {
      failed++
      continue
    }
    fetched++
    const key = epd(item.fen)
    const total = (data.white ?? 0) + (data.draws ?? 0) + (data.black ?? 0)
    const moves = {}
    for (const m of data.moves ?? []) moves[m.uci] = m.white + m.draws + m.black
    out[key] = { moves, total }
    // expand: follow the most-played moves, wider early, narrower deep
    if (item.ply < maxPly) {
      const width = item.ply < 8 ? 5 : item.ply < 16 ? 3 : 2
      for (const m of (data.moves ?? []).slice(0, width)) {
        const t = new Chess(item.fen)
        try {
          t.move(m.san)
        } catch {
          continue
        }
        const k = epd(t.fen())
        if (seen.has(k)) continue
        seen.add(k)
        queue.push({ fen: t.fen(), ply: item.ply + 1 })
      }
    }
    if (fetched % 100 === 0) console.log(`${fetched} positions, queue ${queue.length}`)
    // stay friendly: ~3 requests a second across two workers
    await new Promise((r) => setTimeout(r, 600))
  }
}

await Promise.all([worker(), worker()])
const entries = Object.entries(out).sort((a, b) => b[1].total - a[1].total)
const slim = {}
for (const [k, v] of entries) slim[k] = v.moves
writeFileSync('public/data/book-snapshot.json', JSON.stringify(slim))
console.log(`done: ${fetched} positions written (${failed} failed), ${(JSON.stringify(slim).length / 1024).toFixed(0)} KiB`)
