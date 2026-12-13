import { useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useLiveQuery } from 'dexie-react-hooks'
import { SlidersHorizontal, Timer, Users } from '@phosphor-icons/react'
import { ConfirmSheet, PageHeader, Panel, Sheet, Toggle } from '../../ui/kit'
import { useSettings } from '../../settings'
import { NotFound } from '../../ui/NotFound'
import { db } from '../../db/db'
import type { Bot } from '../play/bots'
import { BotGrid, ColorPicker, type ColorChoice } from '../play/BotGrid'
import { AssistToggles } from '../play/AssistToggles'
import { clearLiveGame } from '../play/liveGame'
import { SetupLayout } from '../play/SetupLayout'
import { TimeControlPicker } from '../play/TimeControlPicker'
import { timeControl } from '../play/timeControl'
import { addOutcome, emptyWdl, gameOutcome, wdlGames } from '../profile/gameFilter'
import { VARIANT_NO_ASSIST } from './assist'
import { variantById, type Variant } from './catalog'
import { parsePosition } from './fen'
import { variantGameUrl } from './links'
import { VariantResumeCard, useVariantLive } from './ResumeCard'
import { rememberRival, rememberSetup, savedAutoFlip, savedClock, savedColor, savedRival } from './rival'
import { VariantBoard } from './VariantBoard'

/** Before a variant game: who to play, with which colour and clock, laid out as the Play screen. */
export default function VariantSetup() {
  const { id } = useParams()
  const variant = variantById(id)
  if (!variant) return <NotFound />
  return <Setup key={variant.id} variant={variant} />
}

/** The user's results against one bot in one variant. */
function useVariantRecord(variantId: string, botId: string) {
  return useLiveQuery(async () => {
    const games = await db.games.where('source').equals('bot').toArray()
    const r = emptyWdl()
    for (const g of games) {
      const outcome = g.deleted || g.variant !== variantId || g.botId !== botId ? null : gameOutcome(g)
      if (outcome) addOutcome(r, outcome)
    }
    return r
  }, [variantId, botId])
}

function Setup({ variant }: { variant: Variant }) {
  const { t } = useTranslation()
  const nav = useNavigate()
  const [selected, setSelected] = useState<Bot>(savedRival)
  const [color, setColor] = useState<ColorChoice>(() => savedColor(variant))
  const [tc, setTc] = useState(savedClock)
  const [autoFlip, setAutoFlip] = useState(savedAutoFlip)
  // each choice is remembered as it is made, as on Play
  const pickRival = (bot: Bot) => {
    setSelected(bot)
    rememberRival(bot)
  }
  const pickColor = (c: ColorChoice) => {
    setColor(c)
    rememberSetup(variant, { color: c })
  }
  const pickClock = (id: string) => {
    setTc(id)
    rememberSetup(variant, { tc: id })
  }
  const pickFlip = (v: boolean) => {
    setAutoFlip(v)
    rememberSetup(variant, { autoFlip: v })
  }
  // "new game" after a game between two players comes back to its own options
  const [params] = useSearchParams()
  const [sheet, setSheet] = useState<'time' | 'assist' | 'local' | null>(params.get('vs') === 'human' ? 'local' : null)
  const { live, discard, sheet: discardSheet } = useVariantLive()
  const assist = useSettings((s) => s.assist)
  const helps = Object.entries(assist).filter(([k, on]) => on && !VARIANT_NO_ASSIST.includes(k as keyof typeof assist)).length
  // a new game would replace the saved one: what to start once that is confirmed
  const [replacing, setReplacing] = useState<{ go: () => void } | null>(null)
  const record = useVariantRecord(variant.id, selected.id)
  const position = useMemo(() => parsePosition(variant.fen), [variant.fen])
  const name = t(`variants.v.${variant.id}.name`)
  const timeLabel = tc === 'none' ? t('play.noTime') : timeControl(tc).label
  const shape = `${t(`variants.family.${variant.family}.name`)} · ${position.width}×${position.height}`

  const guard = (go: () => void) => (live ? setReplacing({ go }) : go())
  const start = () =>
    guard(() => {
      clearLiveGame('variant')
      nav(variantGameUrl(variant.id, { bot: selected.id, color, tc }))
    })
  const startLocal = () => {
    setSheet(null)
    guard(() => {
      clearLiveGame('variant')
      nav(variantGameUrl(variant.id, { tc, twoPlayers: true, autoFlip }))
    })
  }

  const preview = (
    // a picture of the start position: the game is played on the next screen
    <div className="pointer-events-none" aria-hidden inert>
      <VariantBoard position={position} fairy={variant.fairy} marks={variant.marks} orientation={color === 'b' ? 'b' : 'w'} preview />
    </div>
  )

  return (
    <SetupLayout
      header={
        <PageHeader
          title={name}
          back="/variants"
          right={
            <button className="btn px-3 text-ui" onClick={() => setSheet('local')} aria-haspopup="dialog">
              <Users size={18} weight="bold" /> {t('play.local')}
            </button>
          }
        />
      }
      notices={
        <>
          {live && (
            <div className="shrink-0 px-4 pb-3 lg:px-6">
              <VariantResumeCard live={live} onDiscard={discard} />
            </div>
          )}
          {/* phones have no room for the big board: the start position is what is being chosen, so it shows small */}
          <div className="shrink-0 px-4 pb-3 lg:hidden">
            <Panel className="flex items-center gap-3 p-3">
              <div className="w-24 shrink-0">{preview}</div>
              <div className="min-w-0 flex-1">
                <p className="tabular text-sm font-semibold text-fg-2">{shape}</p>
                <p className="mt-1 text-xs leading-snug text-fg-3">{t('variants.ratingNote')}</p>
              </div>
            </Panel>
          </div>
        </>
      }
      bot={selected}
      preview={preview}
      // the rule is what the game is about: it takes the place of the bot's own story
      about={t(`variants.v.${variant.id}.rule`)}
      extra={
        <>
          {record && wdlGames(record) > 0 && <p className="tabular mt-1 text-sm text-fg-3">{t('play.record', record)}</p>}
          <div className="max-lg:hidden">
            <p className="tabular mt-1 text-sm text-fg-2">{shape}</p>
            <p className="mt-1 text-xs leading-snug text-fg-3">{t('variants.ratingNote')}</p>
          </div>
        </>
      }
      list={<BotGrid selected={selected} onSelect={pickRival} />}
      footer={
        // as Play: colour on its own row, the clock and the helps beside each other, Play alone below
        <>
          <ColorPicker value={color} onChange={pickColor} />
          <div className="grid grid-cols-2 gap-2">
            <button className="btn min-w-0 px-3" onClick={() => setSheet('time')} aria-haspopup="dialog" aria-label={`${t('play.time')}: ${timeLabel}`}>
              <Timer size={20} weight="bold" className="shrink-0 text-fg-3" />
              <span className="tabular truncate">{timeLabel}</span>
            </button>
            <button className="btn min-w-0 px-3" onClick={() => setSheet('assist')} aria-haspopup="dialog">
              <SlidersHorizontal size={20} weight="bold" className="shrink-0 text-fg-3" />
              <span className="tabular truncate">{helps ? t('play.assistCount', { n: helps }) : t('play.assist')}</span>
            </button>
          </div>
          {/* with a saved game, Continue is the one primary action: a new game is the second choice */}
          <button className={`btn btn-lg w-full ${live ? '' : 'btn-primary'}`} onClick={start}>
            {t('play.play')}
          </button>
        </>
      }
    >
      <Sheet open={sheet === 'time'} onClose={() => setSheet(null)} title={t('play.time')}>
        <TimeControlPicker value={tc} onChange={pickClock} onPreset={() => setSheet(null)} />
        <button className="btn mt-4 w-full" onClick={() => setSheet(null)}>
          {t('common.close')}
        </button>
      </Sheet>
      <Sheet open={sheet === 'assist'} onClose={() => setSheet(null)} title={t('play.assist')}>
        {/* Fairy-Stockfish gives no threats or lines here: only the helps it can give, as in the game */}
        <AssistToggles hide={VARIANT_NO_ASSIST} />
        <button className="btn mt-4 w-full" onClick={() => setSheet(null)}>
          {t('common.close')}
        </button>
      </Sheet>
      {/* two players at one screen: the options of a two-player game, then the same board */}
      <Sheet open={sheet === 'local'} onClose={() => setSheet(null)} title={t('play.local')}>
        <div className="mb-1.5 text-sm font-bold text-fg-3">{t('play.time')}</div>
        <TimeControlPicker value={tc} onChange={pickClock} />
        <Toggle checked={autoFlip} onChange={pickFlip} label={t('play.autoFlip')} />
        <button className="btn btn-primary btn-lg mt-2 w-full" onClick={startLocal}>
          {t('play.play')}
        </button>
      </Sheet>
      {discardSheet}
      <ConfirmSheet
        open={!!replacing}
        title={t('play.newGame')}
        body={t('variants.replaceSaved', { variant: live ? t(`variants.v.${live.variantId}.name`) : name })}
        confirmLabel={t('play.discard')}
        onConfirm={() => {
          const go = replacing?.go
          setReplacing(null)
          go?.()
        }}
        onCancel={() => setReplacing(null)}
      />
    </SetupLayout>
  )
}
