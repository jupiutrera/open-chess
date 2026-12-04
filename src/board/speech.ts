import type { TFunction } from 'i18next'
import { roleOf } from '../chess/pieces'

/** The piece a SAN letter names: upper case only, as a lower-case letter is a pawn's file; SAN never writes the pawn. */
const pieceOf = (ch: string | undefined) => (ch && ch !== 'P' && ch !== ch.toLowerCase() ? roleOf(ch.toLowerCase()) : undefined)

/** A SAN move as a screen reader should say it: "Nxf3+" → "Knight takes f3, check". */
export function spokenSan(san: string, t: TFunction): string {
  const mate = san.includes('#')
  const check = !mate && san.includes('+')
  const bare = san.replace(/[+#!?]/g, '')
  let out: string
  if (bare === 'O-O-O' || bare === '0-0-0') out = t('common.speech.castleLong')
  else if (bare === 'O-O' || bare === '0-0') out = t('common.speech.castleShort')
  else {
    const [move, promo] = bare.split('=')
    const piece = pieceOf(move[0])
    // "Nbxd7" → ["b", "d7"]: disambiguation, then the target square
    const [from, to] = (piece ? move.slice(1) : move).split('x')
    const words = to === undefined ? [from] : [from, t('common.speech.takes'), to]
    out = [piece ? t(`common.piece.${piece}`) : '', ...words].filter(Boolean).join(' ')
    const promoted = pieceOf(promo)
    if (promoted) out += `, ${t('common.speech.promotion', { piece: t(`common.piece.${promoted}`) })}`
  }
  if (mate) out += `, ${t('common.speech.checkmate')}`
  if (check) out += `, ${t('common.speech.check')}`
  return out
}
