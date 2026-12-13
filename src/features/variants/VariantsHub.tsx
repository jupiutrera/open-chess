import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '../../ui/kit'
import { FAMILIES, VARIANTS, type Variant } from './catalog'
import { parsePosition } from './fen'
import { VariantBoard } from './VariantBoard'
import { VariantResumeCard, useVariantLive } from './ResumeCard'

export default function VariantsHub() {
  const { t } = useTranslation()
  const { live, discard, sheet } = useVariantLive()
  return (
    <div className="mx-auto max-w-5xl pb-8">
      <PageHeader title={t('variants.title')} back="/play" />
      <div className="grid gap-6 px-4 lg:px-6">
        <p className="-mt-1 max-w-[65ch] text-fg-2 text-pretty">{t('variants.intro')}</p>
        {live && <VariantResumeCard live={live} onDiscard={discard} />}
        {sheet}
        {FAMILIES.map((family) => (
          <section key={family} aria-labelledby={`family-${family}`}>
            <h2 id={`family-${family}`} className="text-lg font-extrabold text-balance">
              {t(`variants.family.${family}.name`)}
            </h2>
            <p className="mb-3 text-ui text-fg-3 text-pretty">{t(`variants.family.${family}.hint`)}</p>
            {/* two columns: a family of five ends with a card as wide as the row instead of a lone one */}
            <ul role="list" className="grid gap-3 sm:grid-cols-2 sm:[&>li:last-child:nth-child(odd)]:col-span-2">
              {VARIANTS.filter((v) => v.family === family).map((v) => (
                <VariantCard key={v.id} variant={v} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}

function VariantCard({ variant }: { variant: Variant }) {
  const { t } = useTranslation()
  const position = useMemo(() => parsePosition(variant.fen), [variant.fen])
  return (
    <li className="relative flex gap-3 rounded-ui-lg bg-panel p-3 hover:bg-raise">
      {/* a picture of the start position in a fixed square, whatever the board's shape: not for playing here */}
      <div className="pointer-events-none size-24 shrink-0" aria-hidden inert>
        <VariantBoard position={position} fairy={variant.fairy} marks={variant.marks} preview />
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="font-bold leading-tight">
          {/* the link covers the card; its focus ring is drawn on that cover so it wraps the whole card */}
          <Link
            to={`/variants/${variant.id}`}
            className="after:absolute after:inset-0 after:rounded-ui-lg focus-visible:outline-none! focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-accent-hi focus-visible:after:outline-solid"
            data-testid={`variant-${variant.id}`}
          >
            {t(`variants.v.${variant.id}.name`)}
          </Link>
        </h3>
        <div className="tabular text-xs text-fg-3">
          {position.width}×{position.height}
        </div>
        <p className="mt-1 max-w-[65ch] text-sm leading-snug text-fg-2 text-pretty">{t(`variants.v.${variant.id}.rule`)}</p>
      </div>
    </li>
  )
}
