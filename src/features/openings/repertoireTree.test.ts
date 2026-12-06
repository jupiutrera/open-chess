import { describe, expect, it } from 'vitest'
import { Chess } from 'chess.js'
import { flattenTree, treeFromRows } from './repertoireTree'
import type { RepertoireRow } from '../../db/db'

/** Replay a line into cards exactly as addLine stores them: one per user move, epd keyed. */
function rowsOfLines(color: 'w' | 'b', lines: string[]): RepertoireRow[] {
  const rows: RepertoireRow[] = []
  for (const line of lines) {
    const c = new Chess()
    let i = 0
    for (const san of line.split(' ')) {
      const epdKey = c.fen().split(' ').slice(0, 4).join(' ')
      const m = c.move(san, { strict: false })
      if (!m) throw new Error(`illegal ${san} in ${line}`)
      const userMove = color === 'w' ? i % 2 === 0 : i % 2 === 1
      if (userMove) {
        rows.push({
          id: `rep:${color}:${epdKey}`,
          color,
          epd: epdKey,
          fen: epdKey + ' 0 1',
          san: m.san,
          uci: m.from + m.to + (m.promotion ?? ''),
          ease: 2.5,
          interval: 0,
          due: 0,
          reps: 0,
          line,
          updatedAt: 0,
        })
      }
      i++
    }
  }
  return rows
}

function italianRows() {
  return rowsOfLines('w', [
    'e4 e5 Nf3 Nc6 Bc4 Bc5 c3',
    'e4 e5 Nf3 Nc6 Bc4 Nf6 d3',
  ])
}

describe('flattenTree', () => {
  it('emits depth-first rows alternating roles', () => {
    const rows = flattenTree(treeFromRows(italianRows(), 'w'), 'w')
    expect(rows[0].san).toBe('e4')
    expect(rows[0].role).toBe('user')
    expect(rows[0].depth).toBe(0)
    // the opponent reply follows at depth 1
    expect(rows[1].role).toBe('opp')
    expect(rows[1].depth).toBe(1)
    expect(rows[1].san).toBe('e5')
    // both black branches appear under Bc4
    const bc5 = rows.find((r) => r.san === 'Bc5')
    const nf6 = rows.find((r) => r.san === 'Nf6' && r.role === 'opp')
    expect(bc5).toBeTruthy()
    expect(nf6).toBeTruthy()
  })

  it('marks transpositions instead of re-expanding', () => {
    // two lines reaching the same position by different move order:
    // white plays c3-then-d3 in one, d3-only in another — same-shape test via black replies
    const rows = rowsOfLines('w', [
      'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3',
      'e4 e5 Nf3 Nc6 Bc4 Nf6 c3 Bc5 d3',
    ])
    const flat = flattenTree(treeFromRows(rows, 'w'), 'w')
    // both black replies exist; the second arrival at a shared position is a transposition leaf
    expect(flat.some((r) => r.transposition)).toBe(true)
    // no infinite expansion: finite rows
    expect(flat.length).toBeLessThan(60)
  })

  it('weights opponent rows by book share', () => {
    const book = (key: string) => (key ? { e7e5: 70, c7c5: 30 } : null)
    const rows = flattenTree(treeFromRows(italianRows(), 'w'), 'w', book)
    const e5 = rows.find((r) => r.san === 'e5')
    expect(e5?.share).toBeCloseTo(0.7, 5)
  })

  it('empty repertoire flattens to nothing', () => {
    expect(flattenTree(treeFromRows([], 'w'), 'w')).toHaveLength(0)
  })
})
