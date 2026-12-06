import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, put } from '../../db/db'
import { Segmented, toast } from '../../ui/kit'
import { flattenTree, treeFromRows, type TreeRow } from './repertoireTree'
import { removeBranchCard } from './repertoire'
import { epd } from '../../chess/util'
import { Trash } from '@phosphor-icons/react'
import { bookMoves, prefetchBook, warmBook } from './bookCache'

/**
 * The repertoire as a branching tree: how the lines connect, which replies humans actually play
 * at each opponent node (the book's share), and where lines end. Purely a reading view — editing
 * stays in the explorer and the line list, where it is safe.
 */
export function TreePanel() {
  const { t } = useTranslation()
  const [color, setColor] = useState<'w' | 'b'>('w')
  const rows = useLiveQuery(() => db.repertoire.filter((r) => !r.deleted).toArray(), [])
  const [bookTick, setBookTick] = useState(0)

  const tree = useMemo(() => (rows?.length ? treeFromRows(rows, color) : null), [rows, color])

  useEffect(() => {
    if (!tree || !tree.oppMoves.size) return
    let live = true
    void warmBook()
      .then(() => prefetchBook([...tree.oppMoves.keys()].slice(0, 80)))
      .then(() => live && setBookTick((x) => x + 1))
    return () => {
      live = false
    }
  }, [tree])

  const flat = useMemo(() => {
    void bookTick
    return tree ? flattenTree(tree, color, bookMoves) : []
  }, [tree, color, bookTick])

  return (
    <div className="flex flex-col overflow-hidden lg:h-full">
      <div className="border-b border-line px-4 py-2.5">
        <Segmented
          value={color}
          onChange={setColor}
          label={t('openings.tree')}
          options={[
            { value: 'w', label: t('common.white') },
            { value: 'b', label: t('common.black') },
          ]}
        />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {!flat.length ? (
          <p className="p-3 text-ui text-fg-2">{t('openings.emptyRepertoire')}</p>
        ) : (
          <ul className="font-mono text-sm">
            {flat.map((r, i) => (
              <TreeRowView key={i} row={r} color={color} />
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

function TreeRowView({ row, color }: { row: TreeRow; color: 'w' | 'b' }) {
  const { t } = useTranslation()
  // cutting a branch deletes the user-move card at this position: the drill stops offering
  // the move and the subtree disappears. Undo puts the exact card back, progress included.
  const cut = async () => {
    const removed = await removeBranchCard(epd(row.fenBefore), color)
    if (!removed) return
    toast(t('openings.branchRemoved', { san: row.san }), 'info', { undo: () => void put('repertoire', { ...removed, updatedAt: Date.now() }) })
  }
  return (
    <li
      className={`group flex items-center gap-1.5 rounded px-1.5 py-0.5 ${row.role === 'user' ? 'font-bold' : 'text-fg-2'}`}
      style={{ paddingLeft: `${8 + row.depth * 14}px` }}
    >
      <span className={`inline-block h-2 w-2 shrink-0 rounded-full ${row.role === 'user' ? 'bg-accent' : 'bg-line'}`} aria-hidden />
      <span>{row.san}</span>
      {row.share !== undefined && row.share > 0 && (
        <span className="tabular text-xs text-fg-3" title={t('openings.treeShareHint')}>
          {Math.round(row.share * 100)}%
        </span>
      )}
      {row.transposition && <span className="text-xs text-fg-3" title={t('openings.treeTransposition')}>⇄</span>}
      {row.role === 'user' && !row.transposition && (
        <button
          className="btn btn-ghost btn-icon -my-0.5 ml-auto h-6 w-6 text-fg-3 hover:text-fg lg:opacity-0 lg:group-hover:opacity-100"
          aria-label={t('openings.cutBranch', { san: row.san })}
          onClick={() => void cut()}
        >
          <Trash size={13} />
        </button>
      )}
    </li>
  )
}
