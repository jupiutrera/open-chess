import { createElement, lazy, type ComponentType, type ReactElement } from 'react'
import { matchPath, useParams } from 'react-router-dom'
import type { AppIconName } from './AppIcon'
import { NotFound } from './NotFound'
import { Home } from '../features/home/Home'

const PlayHub = lazy(() => import('../features/play/PlayHub'))
const PlayBot = lazy(() => import('../features/play/PlayBot'))
const PlayLocal = lazy(() => import('../features/play/PlayLocal'))
const League = lazy(() => import('../features/league/LeagueScreen'))
const VariantsHub = lazy(() => import('../features/variants/VariantsHub'))
const VariantSetup = lazy(() => import('../features/variants/VariantSetup'))
const VariantPlay = lazy(() => import('../features/variants/VariantPlay'))
const Review = lazy(() => import('../features/review/Review'))
const PuzzlesHub = lazy(() => import('../features/puzzles/PuzzlesHub'))
const Training = lazy(() => import('../features/weaknesses/Training'))
const Goals = lazy(() => import('../features/goals/Goals'))
const CloneManager = lazy(() => import('../features/clone/CloneManager'))
const PuzzleRated = lazy(() => import('../features/puzzles/PuzzleRated'))
const PuzzleRush = lazy(() => import('../features/puzzles/PuzzleRush'))
const PuzzleMistakes = lazy(() => import('../features/puzzles/PuzzleMistakes'))
const Openings = lazy(() => import('../features/openings/Openings'))
const OpeningTrainer = lazy(() => import('../features/openings/OpeningTrainer'))
const Lessons = lazy(() => import('../features/lessons/Lessons'))
const LessonPlayer = lazy(() => import('../features/lessons/LessonPlayer'))
const Analysis = lazy(() => import('../features/analysis/Analysis'))
const Games = lazy(() => import('../features/profile/Games'))
const Import = lazy(() => import('../features/import/Import'))
const Profile = lazy(() => import('../features/profile/Profile'))
const SettingsPage = lazy(() => import('../features/profile/SettingsPage'))

/** A fresh player per lesson: going back/forward between lessons must not carry the last one's state. */
function LessonRoute() {
  const { id } = useParams()
  return createElement(LessonPlayer, { key: id })
}

/** Where a route appears in the navigation: the desktop rail (top list or bottom list) and the mobile bar or its More menu. */
export interface NavPlace {
  label: string
  icon: AppIconName
  rail: 'top' | 'bottom'
  mobile: 'bar' | 'more'
}

export interface AppRoute {
  /** path under the layout, without the leading slash; '' is the home page */
  path: string
  /** a function, so each render creates a fresh element as JSX in App would */
  element: () => ReactElement
  /** i18n key of the tab title; sub-screens share their section's (first path segment) title */
  title?: string
  /** placeholder while the screen's code loads */
  skeleton: 'board' | 'hub'
  /** navigation entries appear in the order of this table */
  nav?: NavPlace
}

const page = (C: ComponentType) => () => createElement(C)

/** Every screen of the app: App builds the routes, Layout the navigation and placeholders, useRouteChange the tab titles. */
export const APP_ROUTES: AppRoute[] = [
  { path: '', element: page(Home), skeleton: 'hub', nav: { label: 'nav.home', icon: 'home', rail: 'top', mobile: 'bar' } },
  { path: 'play', element: page(PlayHub), title: 'nav.play', skeleton: 'hub', nav: { label: 'nav.play', icon: 'play', rail: 'top', mobile: 'bar' } },
  { path: 'puzzles', element: page(PuzzlesHub), title: 'nav.puzzles', skeleton: 'hub', nav: { label: 'nav.puzzles', icon: 'puzzles', rail: 'top', mobile: 'bar' } },
  { path: 'lessons', element: page(Lessons), title: 'nav.learn', skeleton: 'hub', nav: { label: 'nav.learn', icon: 'learn', rail: 'top', mobile: 'bar' } },
  { path: 'openings', element: page(Openings), title: 'nav.openings', skeleton: 'board', nav: { label: 'nav.openings', icon: 'openings', rail: 'top', mobile: 'more' } },
  { path: 'analysis', element: page(Analysis), title: 'nav.analysis', skeleton: 'board', nav: { label: 'nav.analysis', icon: 'analysis', rail: 'top', mobile: 'more' } },
  { path: 'games', element: page(Games), title: 'nav.games', skeleton: 'hub', nav: { label: 'nav.games', icon: 'games', rail: 'top', mobile: 'more' } },
  { path: 'import', element: page(Import), title: 'nav.import', skeleton: 'hub', nav: { label: 'nav.import', icon: 'import', rail: 'top', mobile: 'more' } },
  { path: 'profile', element: page(Profile), title: 'nav.profile', skeleton: 'hub', nav: { label: 'nav.profile', icon: 'profile', rail: 'bottom', mobile: 'more' } },
  { path: 'settings', element: page(SettingsPage), title: 'nav.settings', skeleton: 'hub', nav: { label: 'nav.settings', icon: 'settings', rail: 'bottom', mobile: 'more' } },

  { path: 'play/bot/:botId', element: page(PlayBot), title: 'nav.play', skeleton: 'board' },
  { path: 'play/local', element: page(PlayLocal), title: 'nav.play', skeleton: 'board' },
  { path: 'league', element: page(League), title: 'league.title', skeleton: 'hub' },
  { path: 'variants', element: page(VariantsHub), title: 'variants.title', skeleton: 'hub' },
  { path: 'variants/:id', element: page(VariantSetup), title: 'variants.title', skeleton: 'hub' },
  { path: 'variants/:id/play', element: page(VariantPlay), title: 'variants.title', skeleton: 'board' },
  { path: 'review/:id', element: page(Review), title: 'review.title', skeleton: 'board' },
  { path: 'training', element: page(Training), title: 'training.title', skeleton: 'hub' },
  { path: 'goals', element: page(Goals), title: 'goals.title', skeleton: 'hub' },
  { path: 'clones', element: page(CloneManager), title: 'clone.title', skeleton: 'hub' },
  { path: 'puzzles/rated', element: page(PuzzleRated), title: 'nav.puzzles', skeleton: 'board' },
  { path: 'puzzles/daily', element: () => createElement(PuzzleRated, { daily: true }), title: 'nav.puzzles', skeleton: 'board' },
  { path: 'puzzles/rush/:mode', element: page(PuzzleRush), title: 'nav.puzzles', skeleton: 'board' },
  { path: 'puzzles/mistakes', element: page(PuzzleMistakes), title: 'nav.puzzles', skeleton: 'board' },
  { path: 'openings/trainer/:color', element: page(OpeningTrainer), title: 'nav.openings', skeleton: 'board' },
  { path: 'lessons/:id', element: page(LessonRoute), title: 'nav.learn', skeleton: 'board' },
  { path: '*', element: page(NotFound), skeleton: 'hub' },
]

/** The routes shown in the navigation, in table order. */
export const NAV_ROUTES = APP_ROUTES.filter((r): r is AppRoute & { nav: NavPlace } => !!r.nav).map((r) => ({ to: `/${r.path}`, ...r.nav }))

export type NavItem = (typeof NAV_ROUTES)[number]

const SECTION_TITLE = new Map(APP_ROUTES.filter((r) => r.title).map((r) => [r.path.split('/')[0], r.title!]))

/** i18n key of the tab title for a first path segment, if the section has one. */
export function sectionTitle(section: string): string | undefined {
  return SECTION_TITLE.get(section)
}

/** The loading placeholder for a path: board-shaped for board screens, cards for hubs, lists and unknown paths. */
export function skeletonFor(pathname: string): AppRoute['skeleton'] {
  return APP_ROUTES.find((r) => r.path !== '*' && matchPath({ path: `/${r.path}`, end: true }, pathname))?.skeleton ?? 'hub'
}
