import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Users } from '@phosphor-icons/react'
import { PageHeader } from '../../ui/kit'
import { NotFound } from '../../ui/NotFound'
import type { Bot } from '../play/bots'
import { BotGrid, ColorPicker, type ColorChoice } from '../play/BotGrid'
import { SetupLayout } from '../play/SetupLayout'
import { variantById, type Variant } from './catalog'
import { parsePosition } from './fen'
import { rememberRival, savedRival } from './rival'
import { VariantBoard } from './VariantBoard'

/** Before a variant game: who to play and with which colour, laid out as the Play screen. */
export default function VariantSetup() {
  const { id } = useParams()
  const variant = variantById(id)
  if (!variant) return <NotFound />
  return <Setup key={variant.id} variant={variant} />
}

function Setup({ variant }: { variant: Variant }) {
  const { t } = useTranslation()
  const nav = useNavigate()
  const [selected, setSelected] = useState<Bot>(savedRival)
  // uneven armies: start on the side the variant is usually played from
  const [color, setColor] = useState<ColorChoice>(variant.suggested ?? 'w')
  const position = useMemo(() => parsePosition(variant.fen), [variant.fen])
  const name = t(`variants.v.${variant.id}.name`)

  const start = () => {
    rememberRival(selected)
    nav(`/variants/${variant.id}/play?${new URLSearchParams({ bot: selected.id, color })}`)
  }

  return (
    <SetupLayout
      header={
        <PageHeader
          title={name}
          back="/variants"
          right={
            <Link to={`/variants/${variant.id}/play?vs=human`} className="btn min-h-9 px-3 text-[14px]" aria-label={t('play.local')} title={t('play.local')}>
              <Users size={18} weight="bold" /> <span className="max-sm:hidden">{t('play.local')}</span>
            </Link>
          }
        />
      }
      bot={selected}
      preview={
        // a picture of the start position: the game is played on the next screen
        <div className="pointer-events-none" aria-hidden inert>
          <VariantBoard position={position} fairy={variant.fairy} marks={variant.marks} orientation={color === 'b' ? 'b' : 'w'} preview />
        </div>
      }
      tagline={
        <span className="tabular">
          {t(`variants.family.${variant.family}.name`)} · {position.width}×{position.height}
        </span>
      }
      // the rule is what the game is about: it takes the place of the bot's own story
      about={t(`variants.v.${variant.id}.rule`)}
      list={
        <>
          <BotGrid selected={selected} onSelect={setSelected} />
          <p className="px-1 text-[12px] leading-snug text-fg-3">{t('variants.ratingNote')}</p>
        </>
      }
      footer={
        <>
          <ColorPicker value={color} onChange={setColor} />
          <button className="btn btn-primary btn-lg w-full" onClick={start}>
            {t('play.play')}
          </button>
        </>
      }
    />
  )
}
