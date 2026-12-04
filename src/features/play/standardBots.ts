import { BOTS, BOT_GROUPS, type Bot, type BotGroup } from './bots'

/** The bots of standard chess, at their rating. Challenge bots play by rules of their own. */
export const STANDARD_BOTS: Bot[] = BOTS.filter((b) => !b.challenge)
/** The groups STANDARD_BOTS fall in, in the order the lists show them. */
export const STANDARD_GROUPS: BotGroup[] = BOT_GROUPS.filter((g) => g !== 'challenge')
export const CHALLENGE_BOTS: Bot[] = BOTS.filter((b) => b.challenge)

/** The bot a first visit to Play, or to a variant, offers. */
export const DEFAULT_BOT: Bot = STANDARD_BOTS[4]
