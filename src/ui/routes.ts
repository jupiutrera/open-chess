import { createElement, lazy, type ComponentType, type ReactElement } from 'react'
import { matchPath, useParams, type Params } from 'react-router-dom'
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
const VisionTrainer = lazy(() => import('../features/puzzles/VisionTrainer'))
const BrilliancyTrainer = lazy(() => import('../features/brilliancy/BrilliancyTrainer'))
const AchievementsPage = lazy(() => import('../features/achievements/AchievementsPage'))
const Journey = lazy(() => import('../features/journey/Journey'))
const Openings = lazy(() => import('../features/openings/Openings'))
const DrillTrainer = lazy(() => import('../features/openings/DrillTrainer'))
const Endgames = lazy(() => import('../features/endgames/Endgames'))
const EndgameTrainer = lazy(() => import('../features/endgames/EndgameTrainer'))
const Lessons = lazy(() => import('../features/lessons/Lessons'))
const Masterclass = lazy(() => import('../features/masterclass/Masterclass'))
const NotationGym = lazy(() => import('../features/notation/NotationGym'))
const LessonPlayer = lazy(() => import('../features/lessons/LessonPlayer'))
const PracticeRunner = lazy(() => import('../features/lessons/PracticeRunner'))
const Glossary = lazy(() => import('../features/glossary/Glossary'))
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

/** A fresh runner per session target, so moving between lessons or exams never carries state. */
function PracticeRoute({ kind }: { kind: 'lesson' | 'exam' | 'review' }) {
  const { id } = useParams()
  return createElement(PracticeRunner, { key: `${kind}:${id ?? ''}`, kind })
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
  /** i18n key of the tab title, or a function of the route's params that returns one */
  title?: string | ((params: Params) => string)
  /** the tab title is the page's h1 once it renders: the name lives in data the shell does not load (a lesson) */
  titleFromHeading?: boolean
  /** the navigation item this screen marks as current, when it has none of its own */
  section?: string | ((params: Params) => string)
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
  { path: 'league', element: page(League), title: 'league.title', skeleton: 'hub', nav: { label: 'league.title', icon: 'league', rail: 'top', mobile: 'more' } },
  { path: 'variants', element: page(VariantsHub), title: 'variants.title', skeleton: 'hub', nav: { label: 'variants.title', icon: 'variants', rail: 'top', mobile: 'more' } },
  { path: 'puzzles', element: page(PuzzlesHub), title: 'nav.puzzles', skeleton: 'hub', nav: { label: 'nav.puzzles', icon: 'puzzles', rail: 'top', mobile: 'bar' } },
  { path: 'lessons', element: page(Lessons), title: 'nav.learn', skeleton: 'hub', nav: { label: 'nav.learn', icon: 'learn', rail: 'top', mobile: 'bar' } },
  { path: 'masterclass', element: page(Masterclass), title: 'masterclass.title', skeleton: 'hub', nav: { label: 'masterclass.title', icon: 'learn', rail: 'top', mobile: 'more' } },
  { path: 'openings', element: page(Openings), title: 'nav.openings', skeleton: 'board', nav: { label: 'nav.openings', icon: 'openings', rail: 'top', mobile: 'more' } },
  { path: 'endgames', element: page(Endgames), title: 'nav.endgames', skeleton: 'hub', nav: { label: 'nav.endgames', icon: 'endgames', rail: 'top', mobile: 'more' } },
  { path: 'analysis', element: page(Analysis), title: 'nav.analysis', skeleton: 'board', nav: { label: 'nav.analysis', icon: 'analysis', rail: 'top', mobile: 'more' } },
  { path: 'games', element: page(Games), title: 'nav.games', skeleton: 'hub', nav: { label: 'nav.games', icon: 'games', rail: 'top', mobile: 'more' } },
  { path: 'import', element: page(Import), title: 'nav.import', skeleton: 'hub', nav: { label: 'nav.import', icon: 'import', rail: 'top', mobile: 'more' } },
  { path: 'profile', element: page(Profile), title: 'nav.profile', skeleton: 'hub', nav: { label: 'nav.profile', icon: 'profile', rail: 'bottom', mobile: 'more' } },
  { path: 'achievements', element: page(AchievementsPage), title: 'achievements.title', skeleton: 'hub' },
  { path: 'settings', element: page(SettingsPage), title: 'nav.settings', skeleton: 'hub', nav: { label: 'nav.settings', icon: 'settings', rail: 'bottom', mobile: 'more' } },

  // league rivals are bots whose id starts with "league-" (rivalId in league.ts): their games belong to the League
  {
    path: 'play/bot/:botId',
    element: page(PlayBot),
    title: (p) => (p.botId?.startsWith('league-') ? 'league.title' : 'nav.play'),
    section: (p) => (p.botId?.startsWith('league-') ? '/league' : '/play'),
    skeleton: 'board',
  },
  { path: 'play/local', element: page(PlayLocal), title: 'play.local', section: '/play', skeleton: 'board' },
  { path: 'variants/:id', element: page(VariantSetup), title: (p) => `variants.v.${p.id}.name`, section: '/variants', skeleton: 'hub' },
  { path: 'variants/:id/play', element: page(VariantPlay), title: (p) => `variants.v.${p.id}.name`, section: '/variants', skeleton: 'board' },
  { path: 'review/:id', element: page(Review), title: 'review.title', section: '/games', skeleton: 'board' },
  { path: 'training', element: page(Training), title: 'training.title', section: '/', skeleton: 'hub' },
  { path: 'goals', element: page(Goals), title: 'goals.title', section: '/', skeleton: 'hub' },
  { path: 'journey', element: page(Journey), title: 'journey.title', section: '/', skeleton: 'hub' },
  { path: 'clones', element: page(CloneManager), title: 'clone.title', section: '/play', skeleton: 'hub' },
  { path: 'puzzles/rated', element: page(PuzzleRated), title: 'nav.puzzles', section: '/puzzles', skeleton: 'board' },
  { path: 'puzzles/daily', element: () => createElement(PuzzleRated, { daily: true }), title: 'puzzles.daily', section: '/puzzles', skeleton: 'board' },
  {
    path: 'puzzles/rush/:mode',
    element: page(PuzzleRush),
    title: (p) => (p.mode === 'streak' ? 'puzzles.streakMode' : 'puzzles.rush'),
    section: '/puzzles',
    skeleton: 'board',
  },
  { path: 'puzzles/mistakes', element: page(PuzzleMistakes), title: 'puzzles.mistakes', section: '/puzzles', skeleton: 'board' },
  { path: 'puzzles/vision', element: page(VisionTrainer), title: 'puzzles.visionTrainer', section: '/puzzles', skeleton: 'board' },
  { path: 'puzzles/brilliancy', element: page(BrilliancyTrainer), title: 'brilliancy.title', section: '/puzzles', skeleton: 'board' },
  { path: 'openings/trainer/:color', element: page(DrillTrainer), title: 'openings.trainer', section: '/openings', skeleton: 'board' },
  { path: 'endgames/train/:patternId', element: page(EndgameTrainer), title: (p) => `endgames.patterns.${p.patternId}.name`, section: '/endgames', skeleton: 'board' },
  // the lesson's name is in lessonData, which stays in the lesson chunk: the shell reads it from the h1
  { path: 'lessons/notation', element: page(NotationGym), title: 'notation.title', section: '/lessons', skeleton: 'hub' },
  { path: 'lessons/glossary', element: page(Glossary), title: 'glossary.title', section: '/lessons', skeleton: 'hub' },
  { path: 'lessons/:id', element: page(LessonRoute), title: 'nav.learn', titleFromHeading: true, section: '/lessons', skeleton: 'board' },
  // practice rounds after a lesson, a system's final exam, and the daily spaced review
  { path: 'practice/lesson/:id', element: () => createElement(PracticeRoute, { kind: 'lesson' }), title: 'nav.learn', titleFromHeading: true, section: '/lessons', skeleton: 'board' },
  { path: 'practice/exam/:id', element: () => createElement(PracticeRoute, { kind: 'exam' }), title: 'nav.learn', titleFromHeading: true, section: '/lessons', skeleton: 'board' },
  { path: 'practice/review', element: () => createElement(PracticeRoute, { kind: 'review' }), title: 'nav.learn', titleFromHeading: true, section: '/lessons', skeleton: 'board' },
  { path: '*', element: page(NotFound), skeleton: 'hub' },
]

/** The routes shown in the navigation, in table order. */
export const NAV_ROUTES = APP_ROUTES.filter((r): r is AppRoute & { nav: NavPlace } => !!r.nav).map((r) => ({ to: `/${r.path}`, ...r.nav }))

export type NavItem = (typeof NAV_ROUTES)[number]

/** The route that renders a path, with its params; the catch-all is left out. */
function matchRoute(pathname: string) {
  for (const r of APP_ROUTES) {
    if (r.path === '*') continue
    const m = matchPath({ path: `/${r.path}`, end: true }, pathname)
    if (m) return { route: r, params: m.params }
  }
  return undefined
}

/** i18n keys of the tab title for a path, most specific first: the screen's own, then its section's. */
export function routeTitle(pathname: string): string[] {
  const hit = matchRoute(pathname)
  if (!hit) return []
  const { route, params } = hit
  const own = typeof route.title === 'function' ? route.title(params) : route.title
  const section = APP_ROUTES.find((r) => r.nav && `/${r.path}` === navItemFor(pathname))?.title
  return [own, typeof section === 'string' ? section : undefined].filter((k): k is string => !!k)
}

/** Whether a path takes its tab title from the page's h1. */
export function titleFromHeading(pathname: string): boolean {
  return !!matchRoute(pathname)?.route.titleFromHeading
}

/** The `to` of the navigation item a path marks as current; none for unknown paths. */
export function navItemFor(pathname: string): string | undefined {
  const hit = matchRoute(pathname)
  if (!hit) return undefined
  const { route, params } = hit
  if (route.nav) return `/${route.path}`
  return typeof route.section === 'function' ? route.section(params) : route.section
}

/** The loading placeholder for a path: board-shaped for board screens, cards for hubs, lists and unknown paths. */
export function skeletonFor(pathname: string): AppRoute['skeleton'] {
  return APP_ROUTES.find((r) => r.path !== '*' && matchPath({ path: `/${r.path}`, end: true }, pathname))?.skeleton ?? 'hub'
}
