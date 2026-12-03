import { roleOf } from '../chess/pieces'

/** A single piece rendered with the board's sprite CSS; `piece` is a chess.js letter. */
export function PieceIcon({ piece, color, size = 20 }: { piece: string; color: 'w' | 'b'; size?: number }) {
  return (
    <span className="cg-wrap relative inline-block shrink-0" style={{ width: size, height: size }}>
      <PieceSprite role={roleOf(piece) ?? ''} color={color} />
    </span>
  )
}

/** chessground's sprite CSS targets a <piece> element, which React can't create directly. */
export function PieceSprite({ role, color }: { role: string; color: 'w' | 'b' }) {
  return (
    <span
      style={{ position: 'absolute', inset: 0 }}
      dangerouslySetInnerHTML={{
        __html: `<piece class="${role} ${color === 'w' ? 'white' : 'black'}" style="position:absolute;inset:0;width:100%;height:100%;transform:none"></piece>`,
      }}
    />
  )
}
