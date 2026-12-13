import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Eraser } from '@phosphor-icons/react'
import { PieceIcon, PieceSprite } from '../../board/PieceIcon'
import { squareName } from '../../board/geometry'
import { roleOf } from '../../chess/pieces'
import { START_FEN, fenTurn, positionProblem } from '../../chess/util'
import { ErrorNotice, Segmented } from '../../ui/kit'

type Grid = (string | null)[][] // [rank 8..1][file a..h], FEN letters

function parseBoard(fen: string): Grid {
  return fen
    .split(' ')[0]
    .split('/')
    .map((row) => {
      const out: (string | null)[] = []
      for (const ch of row) {
        if (/\d/.test(ch)) for (let i = 0; i < Number(ch); i++) out.push(null)
        else out.push(ch)
      }
      return out
    })
}

function boardToFen(g: Grid): string {
  return g
    .map((row) => {
      let s = ''
      let empty = 0
      for (const c of row) {
        if (!c) empty++
        else {
          if (empty) s += empty
          empty = 0
          s += c
        }
      }
      return s + (empty ? empty : '')
    })
    .join('/')
}

const PALETTE = ['K', 'Q', 'R', 'B', 'N', 'P', 'k', 'q', 'r', 'b', 'n', 'p']

export function BoardEditor({ initialFen, onDone }: { initialFen: string; onDone: (fen: string) => void }) {
  const { t } = useTranslation()
  const [grid, setGrid] = useState<Grid>(() => parseBoard(initialFen))
  const [turn, setTurn] = useState<'w' | 'b'>(() => fenTurn(initialFen))
  const [tool, setTool] = useState<string>('P')
  const [castling, setCastling] = useState(initialFen.split(' ')[2] ?? '-')

  const place = (r: number, f: number) => {
    setGrid((g) => {
      const next = g.map((row) => [...row])
      next[r][f] = tool === 'x' || next[r][f] === tool ? null : tool
      return next
    })
  }

  const fen = () => {
    // only keep castling rights that the position still allows
    const g = grid
    const ok = (flag: string) =>
      ({
        K: g[7][4] === 'K' && g[7][7] === 'R',
        Q: g[7][4] === 'K' && g[7][0] === 'R',
        k: g[0][4] === 'k' && g[0][7] === 'r',
        q: g[0][4] === 'k' && g[0][0] === 'r',
      })[flag]
    const c = castling.split('').filter((f) => f !== '-' && ok(f)).join('') || '-'
    return `${boardToFen(grid)} ${turn} ${c} - 0 1`
  }

  // said here, beside the button, for as long as it holds: a toast would go away and leave Done disabled with no reason
  const position = fen()
  const problem = positionProblem(position)
  const problemText = problem ? t(`analysis.illegal.${problem}`) : undefined
  const problemId = useId()

  const toggleCastle = (flag: string) =>
    setCastling((c) => {
      const set = new Set(c.replace('-', '').split('').filter(Boolean))
      if (set.has(flag)) set.delete(flag)
      else set.add(flag)
      return ['K', 'Q', 'k', 'q'].filter((x) => set.has(x)).join('') || '-'
    })

  return (
    <div>
      <p className="mb-3 text-sm text-fg-3">{t('analysis.editHelp')}</p>
      <div className="grid aspect-square w-full grid-cols-8 grid-rows-8 overflow-hidden rounded">
        {grid.map((row, r) =>
          row.map((p, f) => (
            <button
              key={`${r}${f}`}
              onClick={() => place(r, f)}
              className="relative aspect-square min-h-0 min-w-0"
              style={{ background: (r + f) % 2 ? 'var(--sq-dark)' : 'var(--sq-light)' }}
              aria-label={squareName(f, 7 - r)}
            >
              {p && (
                <span className="absolute inset-[4%]">
                  <span className="cg-wrap block h-full w-full">
                    <PieceSprite role={roleOf(p.toLowerCase()) ?? ''} color={p === p.toUpperCase() ? 'w' : 'b'} />
                  </span>
                </span>
              )}
            </button>
          )),
        )}
      </div>
      <div className="mt-3 grid grid-cols-7 gap-1">
        {PALETTE.map((p) => (
          <button
            key={p}
            onClick={() => setTool(p)}
            className={`relative aspect-square rounded-md transition-colors duration-100 ${tool === p ? 'bg-raise-2 ring-2 ring-accent' : 'bg-panel-2 hover:bg-raise'}`}
            aria-pressed={tool === p}
            // the sprite says nothing to a screen reader
            aria-label={`${t(`common.piece.${roleOf(p.toLowerCase())}`)} · ${t(p === p.toUpperCase() ? 'common.white' : 'common.black')}`}
          >
            <span className="absolute inset-[10%]">
              <span className="cg-wrap block h-full w-full">
                <PieceSprite role={roleOf(p.toLowerCase()) ?? ''} color={p === p.toUpperCase() ? 'w' : 'b'} />
              </span>
            </span>
          </button>
        ))}
        <button
          onClick={() => setTool('x')}
          className={`col-start-7 row-start-1 grid aspect-square place-items-center rounded-md ${tool === 'x' ? 'bg-raise-2 ring-2 ring-accent' : 'bg-panel-2'}`}
          aria-pressed={tool === 'x'}
          aria-label={t('analysis.eraser')}
        >
          <Eraser size={24} weight="bold" />
        </button>
      </div>
      <div className="mt-3">
        <div className="mb-1.5 text-sm font-bold text-fg-3">{t('analysis.toMove')}</div>
        <Segmented
          value={turn}
          onChange={setTurn}
          options={[
            { value: 'w', label: t('common.white') },
            { value: 'b', label: t('common.black') },
          ]}
        />
      </div>
      <div className="mt-3">
        <div className="mb-1.5 text-sm font-bold text-fg-3">{t('analysis.castling')}</div>
        <div className="grid grid-cols-4 gap-1">
          {[
            ['K', 'O-O'],
            ['Q', 'O-O-O'],
            ['k', 'O-O'],
            ['q', 'O-O-O'],
          ].map(([flag, label]) => (
            <button
              key={flag}
              onClick={() => toggleCastle(flag)}
              className={`flex min-h-9 items-center justify-center gap-1 rounded-md text-xs font-bold ${castling.includes(flag) ? 'bg-raise-2 ring-2 ring-accent' : 'bg-panel-2 text-fg-3'}`}
            >
              <PieceIcon piece="k" color={flag === flag.toUpperCase() ? 'w' : 'b'} size={16} />
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button className="btn" onClick={() => {
            setGrid(parseBoard(START_FEN))
            setCastling('KQkq')
          }}
        >
          {t('analysis.reset')}
        </button>
        <button className="btn" onClick={() => setGrid(parseBoard('8/8/8/8/8/8/8/8 w - - 0 1'))}>
          {t('analysis.clear')}
        </button>
        {problemText && <ErrorNotice id={problemId} className="col-span-2" text={problemText} />}
        <button
          className="btn btn-primary col-span-2"
          onClick={() => onDone(position)}
          disabled={!!problem}
          title={problemText}
          aria-describedby={problem ? problemId : undefined}
        >
          {t('analysis.done')}
        </button>
      </div>
    </div>
  )
}
