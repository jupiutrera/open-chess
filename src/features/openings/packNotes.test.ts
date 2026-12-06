import { describe, expect, it } from 'vitest'
import { Chess } from 'chess.js'
import { STARTER_PACKS, packNote, packNotesIndex } from './starterPacks'

describe('pack notes', () => {
  it('every note resolves to the correct legal move at its line and ply', () => {
    let checked = 0
    for (const pack of STARTER_PACKS) {
      for (const note of pack.notes ?? []) {
        const sans = pack.lines[note.line].split(' ')
        expect(note.ply, `pack ${pack.id} line ${note.line} ply ${note.ply} within line`).toBeLessThan(sans.length)
        const c = new Chess()
        for (let i = 0; i < note.ply; i++) c.move(sans[i], { strict: false })
        const before = c.fen()
        const m = c.move(sans[note.ply], { strict: false })
        expect(m, `note at ${pack.id}/${note.line}/${note.ply} is a legal move`).toBeTruthy()
        // notes teach the user's own moves: white moves for white packs, black for black
        const userPlyParity = pack.color === 'w' ? 0 : 1
        expect(note.ply % 2, `note ${pack.id}/${note.line}/${note.ply} is a user move`).toBe(userPlyParity)
        // and the note is reachable through the lookup
        const hit = packNote(before, m.from + m.to + (m.promotion ?? ''))
        expect(hit, `note at ${pack.id}/${note.line}/${note.ply} indexed`).toBeTruthy()
        checked++
      }
    }
    expect(checked).toBeGreaterThanOrEqual(15)
  })

  it('the italian Bc4 note is found from its position', () => {
    const c = new Chess()
    for (const san of ['e4', 'e5', 'Nf3', 'Nc6']) c.move(san)
    const before = c.fen()
    const m = c.move('Bc4')
    const hit = packNote(before, m.from + m.to)
    expect(hit).toBeTruthy()
    expect(hit!.en).toContain('f7')
  })

  it('unknown moves have no note', () => {
    const c = new Chess()
    const m = c.move('h4')
    expect(packNote(c.fen(), 'x')).toBeNull()
    expect(packNotesIndex().size).toBeGreaterThan(10)
  })
})
