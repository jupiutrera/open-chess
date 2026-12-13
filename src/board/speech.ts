import type { TFunction } from 'i18next'
import { roleOf } from '../chess/pieces'

/**
 * The name of the piece a SAN letter stands for: upper case only, as a lower-case letter is a pawn's file; SAN never
 * writes the pawn. `pieceName` names the letters of a variant (an "A" there may be an archbishop or an amazon);
 * without it only the standard pieces have a name.
 */
function pieceOf(ch: string | undefined, t: TFunction, pieceName?: (letter: string) => string): string | undefined {
  if (!ch || ch === 'P' || ch === ch.toLowerCase()) return undefined
  const letter = ch.toLowerCase()
  if (pieceName) return pieceName(letter)
  const role = roleOf(letter)
  return role && t(`common.piece.${role}`)
}

/** A SAN move as a screen reader should say it: "Nxf3+" → "Knight takes f3, check". */
export function spokenSan(san: string, t: TFunction, pieceName?: (letter: string) => string): string {
  const mate = san.includes('#')
  const check = !mate && san.includes('+')
  const bare = san.replace(/[+#!?]/g, '')
  let out: string
  if (bare === 'O-O-O' || bare === '0-0-0') out = t('common.speech.castleLong')
  else if (bare === 'O-O' || bare === '0-0') out = t('common.speech.castleShort')
  else {
    const [move, promo] = bare.split('=')
    const piece = pieceOf(move[0], t, pieceName)
    // "Nbxd7" → ["b", "d7"]: disambiguation, then the target square
    const [from, to] = (piece ? move.slice(1) : move).split('x')
    const words = to === undefined ? [from] : [from, t('common.speech.takes'), to]
    out = [piece ?? '', ...words].filter(Boolean).join(' ')
    const promoted = pieceOf(promo?.[0], t, pieceName)
    if (promoted) out += `, ${t('common.speech.promotion', { piece: promoted })}`
  }
  if (mate) out += `, ${t('common.speech.checkmate')}`
  if (check) out += `, ${t('common.speech.check')}`
  return out
}
