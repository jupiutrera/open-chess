import type { TFunction } from 'i18next'
import { useTranslation } from 'react-i18next'
import { puzzleWhy, type PuzzleWhy } from './puzzleWhy'
import type { Puzzle } from './puzzlesData'
import { GlossaryText } from '../glossary/GlossaryText'

/** The teaching sentence for a finished puzzle, with pieces named as "the knight on c6" in each language. */
export function whySentence(why: PuzzleWhy, t: TFunction, lang: string): string {
  const on = (x: { piece: string; square: string }) => t(`review.pieceOn.${x.piece}`, { square: x.square })
  switch (why.key) {
    case 'fork':
      return t('puzzles.why.fork', { san: why.san, targets: new Intl.ListFormat(lang, { type: 'conjunction' }).format(why.targets.map(on)) })
    case 'pin':
      return t('puzzles.why.pin', { san: why.san, pinned: on(why.pinned), behind: on(why.behind) })
    case 'discovered':
      return t('puzzles.why.discovered', { san: why.san, sniper: on(why.sniper), target: on(why.target) })
    case 'trapped':
      return t('puzzles.why.trapped', { san: why.san, piece: on(why.piece) })
    case 'backRank':
      return t('puzzles.why.backRank')
    case 'smothered':
      return t('puzzles.why.smothered', { san: why.san })
    case 'mate':
      return why.coverers.length
        ? t('puzzles.why.mateCover', { san: why.san, coverers: new Intl.ListFormat(lang, { type: 'conjunction' }).format(why.coverers.map(on)) })
        : t('puzzles.why.matePlain', { san: why.san })
  }
}

/** Meta themes carry no teaching content — length, result, phase — the first real one is the point. */
const META = new Set([
  'short', 'long', 'veryLong', 'oneMove', 'mate', 'mateIn1', 'mateIn2', 'mateIn3', 'mateIn4', 'mateIn5',
  'advantage', 'crushing', 'master', 'opening', 'middlegame', 'endgame', 'masterVsMaster',
])

/**
 * The fallback when no detector fires: the puzzle's own lichess theme still has a name worth
 * learning — endgame technique and defensive moves are not geometric patterns, but they are
 * exactly what a learner cannot yet see, and naming them is half the lesson.
 */
function themeWhy(themes: string[], t: TFunction): string | null {
  const tactic = themes.find((th) => !META.has(th) && t(`puzzles.whyTheme.${th}`, { defaultValue: '' }) !== '')
  return tactic ? t(`puzzles.whyTheme.${tactic}`) : null
}

/**
 * The card that names what the puzzle was really about, shown the moment the attempt ends —
 * solved or failed. A puzzle the player cannot name is a puzzle not yet learned.
 */
export function PuzzleWhyCard({ puzzle }: { puzzle: Puzzle }) {
  const { t, i18n } = useTranslation()
  const why = puzzleWhy(puzzle)
  const text = why ? whySentence(why, t, i18n.language) : themeWhy(puzzle.themes, t)
  if (!text) return null
  return (
    <div className="pop mx-4 mb-3 rounded-xl border border-accent/50 bg-panel-2 px-3.5 py-2.5 text-sm font-semibold leading-snug text-fg">
      <GlossaryText text={text} />
    </div>
  )
}
