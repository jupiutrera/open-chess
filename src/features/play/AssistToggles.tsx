import { useTranslation } from 'react-i18next'
import { useSettings, type AssistSettings } from '../../settings'
import { Segmented, Toggle } from '../../ui/kit'

const KEYS: (keyof AssistSettings)[] = ['eval', 'threats', 'suggest', 'feedback', 'engine']

/**
 * The five in-game helps, stored in settings so they carry over between games. A mode that
 * can't give some of them (the variants) leaves those out. Sound heads the list: the same
 * persisted toggle as Settings, so muting here silences the board everywhere.
 */
export function AssistToggles({ hide = [] }: { hide?: (keyof AssistSettings)[] }) {
  const { t } = useTranslation()
  const assist = useSettings((s) => s.assist)
  const set = useSettings((s) => s.set)
  const coach = useSettings((s) => s.coach)
  const voice = useSettings((s) => s.coachVoice)
  const sparring = useSettings((s) => s.sparring)
  const sound = useSettings((s) => s.sound)
  const setVoice = (v: boolean) => set({ coachVoice: v })
  return (
    <div className="divide-y divide-line">
      <Toggle checked={sound} onChange={(v) => set({ sound: v })} label={t('settings.sound')} />
      <div className="py-3">
        <div className="mb-1.5 text-sm font-bold">{t('play.coachOpt.title')}</div>
        <Segmented
          value={coach}
          onChange={(v) => set({ coach: v })}
          label={t('play.coachOpt.title')}
          options={[
            { value: 'off', label: t('play.coachOpt.off') },
            { value: 'key', label: t('play.coachOpt.key') },
            { value: 'full', label: t('play.coachOpt.full') },
          ]}
        />
        <p className="mt-1 text-xs text-fg-3">{t('play.coachOpt.hint')}</p>
        <div className="mt-2">
          <Toggle checked={voice} onChange={setVoice} label={t('play.coachOpt.voice')} hint={t('play.coachOpt.voiceHint')} />
        </div>
      </div>
      <Toggle checked={sparring} onChange={(v) => set({ sparring: v })} label={t('play.sparring')} hint={t('play.sparringHint')} />
      {KEYS.filter((k) => !hide.includes(k)).map((k) => (
        <Toggle
          key={k}
          checked={assist[k]}
          onChange={(v) => set({ assist: { ...assist, [k]: v } })}
          label={t(`play.assistOpt.${k}`)}
          hint={t(`play.assistHint.${k}`)}
        />
      ))}
    </div>
  )
}
