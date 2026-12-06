import {
  Archive,
  CalendarDots,
  GearSix,
  GraduationCap,
  Horse,
  House,
  Lightning,
  MagnifyingGlass,
  BookOpen,
  Crown,
  PuzzlePiece,
  Ranking,
  SquaresFour,
  TrayArrowDown,
  Trophy,
  UserCircle,
  type Icon,
  type IconWeight,
} from '@phosphor-icons/react'

/** Section icons: one Phosphor glyph per section, shared by the navigation and the cards that lead to it. */
const ICONS = {
  home: House,
  play: Horse,
  league: Ranking,
  variants: SquaresFour,
  puzzles: PuzzlePiece,
  learn: GraduationCap,
  openings: BookOpen,
  endgames: Crown,
  analysis: MagnifyingGlass,
  games: Archive,
  import: TrayArrowDown,
  profile: UserCircle,
  settings: GearSix,
  rush: Lightning,
  daily: CalendarDots,
  trophy: Trophy,
} satisfies Record<string, Icon>

export type AppIconName = keyof typeof ICONS

/** `bold` in controls and lists, `fill` for the current navigation item. */
export function AppIcon({ name, size = 24, weight = 'bold', className = '' }: { name: AppIconName; size?: number; weight?: IconWeight; className?: string }) {
  const Glyph = ICONS[name]
  return <Glyph size={size} weight={weight} aria-hidden className={`shrink-0 ${className}`} />
}
