import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { beforeAll, describe, expect, it } from 'vitest'
import { variantById } from './catalog'
import { variantPgn } from '../../chess/pgn'
import { pgnMainLine, pgnVariant, readVariantPgn } from './pgnImport'
import { createRules, type Ffish, type Rules } from './rules'

let rules: Rules

beforeAll(async () => {
  const dir = resolve('public/fairy')
  const lib = (await import(/* @vite-ignore */ pathToFileURL(`${dir}/ffish.js`).href)) as { default: (options: object) => Promise<Ffish> }
  rules = createRules(await lib.default({ wasmBinary: readFileSync(`${dir}/ffish.wasm`) }))
})

const tagged = (variant: string, moves = '1. e4 e5 *') => `[Event "?"]\n[Variant "${variant}"]\n\n${moves}\n`

describe('pgnVariant', () => {
  it('takes a game with no Variant tag, or a name of standard chess, as standard', () => {
    expect(pgnVariant('1. e4 e5 *')).toBe('standard')
    for (const name of ['Standard', 'Chess', 'From Position', 'Chess960']) expect(pgnVariant(tagged(name))).toBe('standard')
    // tools name standard chess in ways no list can hold: a name nobody knows is left to chess.js
    for (const name of ['Standard chess', 'Classical', 'Chess 960 (Fischer Random)', 'Some Tool 3.1']) expect(pgnVariant(tagged(name))).toBe('standard')
  })
  it('finds the catalog variant under the names sites and engines give it', () => {
    expect(pgnVariant(tagged('Three-check'))).toBe(variantById('threecheck'))
    expect(pgnVariant(tagged('3check'))).toBe(variantById('threecheck'))
    expect(pgnVariant(tagged('King of the Hill'))).toBe(variantById('kingofthehill'))
    expect(pgnVariant(tagged('gardner'))).toBe(variantById('gardner'))
  })
  it('does not take a variant the app lacks for standard chess', () => {
    expect(pgnVariant(tagged('Crazyhouse'))).toBe('unknown')
  })
})

describe('pgnMainLine', () => {
  it('keeps the moves and drops everything written around them', () => {
    const pgn = '[White "a"]\n[Black "b"]\n\n1. e4 {best by test} e5 $1 (1... c5 2. Nf3 (2. c3)) 2. Nf3 ; a comment to the end\n2... Nc6 3.Bb5 1/2-1/2'
    expect(pgnMainLine(pgn)).toEqual(['e4', 'e5', 'Nf3', 'Nc6', 'Bb5'])
  })
  it('reads a game that starts with Black to move', () => {
    expect(pgnMainLine('5... Nf6 6. O-O *')).toEqual(['Nf6', 'O-O'])
  })
})

describe('readVariantPgn', () => {
  it('reads back a game as the app writes it', () => {
    const gardner = variantById('gardner')!
    const g = rules.newGame(gardner)
    for (const m of ['b2b3', 'a4a3', 'c2c3']) expect(g.push(m)).toBe(true)
    const pgn = variantPgn([['Variant', gardner.engine], ['SetUp', '1'], ['FEN', g.startFen]], g.sans, g.startFen, '*')
    const read = readVariantPgn(pgn, gardner, rules)
    expect(read).toEqual({ startFen: g.startFen, moves: ['b2b3', 'a4a3', 'c2c3'], sans: g.sans })
    g.dispose()
  })
  it('plays the moves with the variant’s rules, whatever the check signs', () => {
    // King of the Hill from the usual start: check signs and annotations vary between writers
    const read = readVariantPgn(tagged('King of the Hill', '1. f3 e5 2. g4?? Qh4 0-1'), variantById('kingofthehill')!, rules)
    expect(read?.moves).toEqual(['f2f3', 'e7e5', 'g2g4', 'd8h4'])
  })
  it('gives up on a move the rules do not allow', () => {
    // capturing is compulsory in antichess: after 1. e4 d5 White has to take
    expect(readVariantPgn(tagged('Antichess', '1. e4 d5 2. Nf3 *'), variantById('antichess')!, rules)).toBeNull()
  })
  it('gives up on a start position of another board', () => {
    const pgn = '[Variant "gardner"]\n[FEN "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"]\n\n1. e4 *'
    expect(readVariantPgn(pgn, variantById('gardner')!, rules)).toBeNull()
  })
})
