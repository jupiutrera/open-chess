import { useCallback, useEffect, useRef, useState } from 'react'
import type { GameResult, Side } from '../../chess/types'
import { useSettings, type AssistSettings } from '../../settings'
import type { Bot } from '../play/bots'
import { userOutcome } from '../play/game/result'
import { LEAGUE_CLOCKS, isProvisional, recordResult, settlePending, type LeagueState } from './league'
import { updateLeague, useLeague } from './store'

/** league games are rated: no help of any kind */
const NO_ASSIST: AssistSettings = { eval: false, threats: false, suggest: false, feedback: false, engine: false }

/**
 * What a game against `bot` owes the league. Against a league rival the game is rated: no help,
 * a league clock, a result that counts (and a game left unfinished counts as lost). Against
 * any other bot all of it stays out of the way.
 */
export function useLeagueGame(bot: Bot, tcParam: string | null) {
  const rated = !!bot.league
  const league = useLeague()
  const assistSetting = useSettings((s) => s.assist)
  // a rated game's effect on the user's league rating, once recorded
  const [ratingChange, setRatingChange] = useState<{ before: number; after: number } | null>(null)
  // the rated result being written, from the end of the game until its saved id is linked
  const recording = useRef<{ at: number; done: Promise<LeagueState | null> } | null>(null)

  /** The user's league rating as shown, with a "?" while still provisional. */
  const userRating = rated && league ? `${league.rating.rating}${isProvisional(league.rating) ? '?' : ''}` : undefined

  /** The game is over: a rated result goes in at once, before anything can interrupt it. */
  const onFinished = useCallback(
    (result: GameResult, userColor: Side) => {
      const rival = bot.league
      if (!rival) return
      const outcome = userOutcome(result, userColor)
      const at = Date.now()
      recording.current = {
        at,
        done: updateLeague((s) => recordResult(s, rival, outcome === 'draw' ? 0.5 : outcome === 'win' ? 1 : 0, { now: at })).catch(() => null),
      }
    },
    [bot],
  )

  /** The game is saved (`id`, or null when that failed): shows the rating change and links the game. */
  const onSaved = useCallback(
    async (id: string | null) => {
      const r = recording.current
      if (!r) return
      const g = (await r.done)?.games.findLast((x) => x.at === r.at)
      if (g) setRatingChange({ before: g.before, after: g.after })
      if (id) void updateLeague((s) => ({ ...s, games: s.games.map((x) => (x.at === r.at && x.rival === bot.id ? { ...x, gameId: id } : x)) }))
    },
    [bot],
  )

  /** A new game against the same rival. */
  const reset = useCallback(() => {
    recording.current = null
    setRatingChange(null)
  }, [])

  return {
    rated,
    assist: rated ? NO_ASSIST : assistSetting,
    /** rated games are always played on one of the league's clocks; null leaves the clock to the caller */
    clock: rated ? ((LEAGUE_CLOCKS as readonly string[]).includes(tcParam ?? '') ? tcParam : '10+0') : null,
    /** where "new game" and abort lead */
    exitTo: rated ? '/league' : '/play',
    userRating,
    ratingChange,
    onFinished,
    onSaved,
    reset,
  }
}

/**
 * A rated game with both sides' first moves played and no result yet: from then on it counts,
 * and left unfinished it is lost (see settlePending).
 */
export function useRatedGameInPlay(bot: Bot, inPlay: boolean) {
  useEffect(() => {
    const rival = bot.league
    if (!rival || !inPlay) return
    const id = bot.id
    // another rated game still pending was left for this one: it is lost first
    void updateLeague((s) => {
      const settled = settlePending(s, id)
      return settled.pending?.rival === id ? settled : { ...settled, pending: { rival: id, handle: bot.name, elo: rival.elo, at: Date.now() } }
    })
  }, [bot, inPlay])
}
