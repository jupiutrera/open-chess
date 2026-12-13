# Design

## Thesis

The interface follows the category standard (see PRODUCT.md, Brand Commitments): the familiar layout and conventions of mainstream chess apps, with Lichess-level analysis clarity and an identity of its own. The board is the product and chrome stays quiet around it. Every way to play (a bot, the league, a challenge, a variant, two players on one device) is the same game screen with the same controls, so a player learns it once.

## Principles

1. **One game screen.** Bot games, league games, challenges, variants and two-player games share the board layout, the player bars, the side panel, the action row, the end-of-game dialog, autosave and the history. A mode may hide a control it cannot support (the review of a variant has no video export or analysis board, which draw standard chess), never redraw one. The review is one screen too: a variant game is analysed and shown exactly like a standard one, on its own board.
2. **Every place to play is one tap from the navigation.** Play, League and Variants are navigation items; Challenges and Two players are links with visible text on the Play screen; Home has a row of modes under its main card.
3. **The accent is for acting.** `--accent` marks primary buttons, the selected option of a control and the current move. Labels, tags and headings never use it.
4. **Numbers are tabular.** Every figure that changes in place (clocks, ratings, evaluations, counts) uses `.tabular`; clocks and evaluations use Geist Mono.
5. **Colour never carries meaning alone.** Results, move qualities and the active navigation item also carry a word, a glyph or a shape.

## Color

Tokens live in `src/styles.css` (`:root`) and are exposed to Tailwind through `@theme inline`. Dark is the default; `[data-theme='light']` redefines the neutrals with the same hierarchy, and `[data-contrast='high']` raises the accent and muted text to AA.

| Role | Token | Dark | Light | Use |
|---|---|---|---|---|
| Page | `--bg` | `#302e2b` | `#f1f0ee` | app background |
| Rail | `--bg-rail` | `#262421` | `#ffffff` | sidebar, bottom bar |
| Panel | `--panel` / `--panel-2` | `#262522` / `#21201d` | `#ffffff` / `#f7f6f4` | side panels, wells and inputs |
| Raise | `--raise` / `--raise-2` | `#3c3a37` / `#4b4847` | `#e8e6e3` / `#dcdad6` | buttons, hover, selection |
| Line | `--line` | `#3f3d3a` | `#e0ddd9` | 1px dividers inside panels |
| Field border | `--line-strong` | `#7d7973` | `#858179` | borders of inputs, selects and the off switch track: at least 3:1 against `--panel-2`, `--panel` and `--bg` |
| Text | `--text` / `--text-2` / `--text-3` | `#f1f0ef` / `#c3c2c1` / `#989795` | `#22201d` / `#4c4a47` / `#6f6c68` | primary, secondary, muted |
| Accent | `--accent` (`-hi`, `-lo`) | `#81b64c` | same | the one action colour |
| Danger | `--danger` | `#e35d4b` | same | low clock, wrong move, losses |
| Win / loss text | `--win-text` / `--loss-text` | `#9fd46a` / `#f08a7c` | `#3d6b1f` / `#a8321f` | result labels on a tinted background: at least 4.5:1 |
| Toast fills | `--success-strong` / `--danger-strong` | `#4e8228` / `#c8432f` | same | behind white text, at least 4.5:1 |
| Warn | `--warn` | `#f2b43c` | same | provisional ratings, pending items |
| Sides | `--side-white` / `--side-black` / `--side-draw` | `#f1f1f1` / `#403d39` / `#8a8885` | same | the white and black halves of the eval bar and labels, the draw segment of result bars |

The move-quality colours (`--q-brilliant` … `--q-blunder`) are semantic, never decorative. A quality is always shown as colour plus a glyph or icon plus a label (QualityIcon). Quality text on a light background uses the `-text` variant of its token, which reaches 4.5:1.

Board themes come from `data-board` on `<html>` (green, brown, blue, gray, purple) and set `--sq-light` and `--sq-dark`. The squares are a CSS conic gradient on `cg-board`. TypeScript never copies these values: it reads them from the CSS (`getComputedStyle`) or from one exported table.

## Typography

One family: Geist Variable for the UI and Geist Mono for clocks and evaluations. Self-hosted through @fontsource (OFL).

Sizes are in `rem` so they follow the system font size. Root stays 16px; the body is `0.9375rem` (15px).

| Token | Size | Line height | Use |
|---|---|---|---|
| `--text-xs` | 0.75rem (12) | 1.35 | captions, badge text, bottom bar labels, board coordinates (never below 10px rendered) |
| `--text-sm` | 0.8125rem (13) | 1.4 | secondary lines, list metadata, move list |
| `--text-ui` | 0.875rem (14) | 1.4 | controls, list titles, panel body |
| `--text-base` | 0.9375rem (15) | 1.45 | body text |
| `--text-lg` | 1.125rem (18) | 1.3 | panel and section titles (h2), button text in large buttons |
| `--text-xl` | 1.375rem (22) | 1.25 | card titles that lead a screen |
| `--text-2xl` | 1.75rem (28) | 1.15 | page titles (h1) |
| `--text-display` | 2.75rem (44) | 1.05 | the one big number of a screen (a rating) |

Weights do the hierarchy work: 800 for h1 and the display number, 700 for controls and h2, 600 for list titles, 400 for body. Headings use `line-height` from the table, `text-wrap: balance`; paragraphs use `text-wrap: pretty`; long names wrap with `overflow-wrap: anywhere`. Uppercase with tracking is not used for labels.

## Space and layout

- Spacing on a 4px grid: 4, 8, 12, 16, 20, 24, 32, 48. Half steps (6, 10) are folded into the nearest step.
- Desktop (≥1024px): 168px rail on the left; the board fills the viewport height (`--bs` in `.board-layout`); 380px side panel (420px from 1536px) that matches the board column's height and scrolls on its own.
- Mobile: board edge to edge and centred; panel below; fixed five-item bottom bar; safe-area padding. The scroll container reserves space for the bottom bar (`scroll-padding-bottom`) so focused elements are never hidden under it.
- Reading text is capped at 68ch.

### Navigation

The route table `src/ui/routes.ts` is the only place a section is declared; App, the rail, the bottom bar, the More sheet and the tab title read from it.

- Rail (desktop), in order: Home, Play, League, Variants, Puzzles, Learn, Openings, Analysis, Games, Import; Profile and Settings pinned at the bottom.
- Bottom bar (mobile): Home, Play, Puzzles, Learn, More.
- More sheet (mobile), in order: League, Variants, then Openings, Analysis, Games, Import, Profile, Settings.
- Every route marks one navigation item as current: a game screen marks the item of the mode it came from (League for league games, Variants for variant setup and play, Play for bots, challenges and two players); Goals and Weak spots mark Home.
- The active item has the raised background, the bold label and a 3px accent bar on its leading edge (rail) or above its icon (bottom bar), plus `aria-current="page"`.
- Back arrows in page headers go back in history when the previous entry is inside the app, and to the parent section otherwise.

### Route templates

- **Home:** greeting h1; main card "Play a bot"; under it a row of three mode tiles with visible names: League (with the league rating when there is one), Challenges (`/play?tab=challenges`), Variants; then puzzles and learning tiles; right column (desktop) daily puzzle.
- **Play:** h1 and, beside it on desktop and under it on mobile, text links League, Variants, Two players; the bot panel with Bots / Challenges / Clones tabs reflected in the URL (`?tab=`); the Play button always visible at the bottom of the panel.
- **Game screens** (bot, league, challenge, variant, two players): `BoardLayout`, player bars, the shared side panel (bot card, move list, nav row, action row), the shared end-of-game dialog.

## Shape

- Radius scale: `--radius` 6px for fields, small controls, badges and avatars; `--radius-lg` 10px for panels, cards and buttons; 12px for large buttons. Nested elements use the smaller step. Kit components use the tokens, never `rounded-[10px]`.

## Elevation

- Panels are flat (no shadow). Separation comes from tone steps and 1px `--line` dividers.
- Buttons carry a lip: `box-shadow: 0 3-4px 0` in a darker shade. Pressing translates 2px down and shrinks the lip.
- Sheets and dialogs sit above a 50% black backdrop and carry `0 12px 32px rgb(0 0 0 / 0.35)`.
- Layers use tokens: `--z-sticky` 10, `--z-nav` 20, `--z-overlay` 40, `--z-toast` 50. Modal dialogs and the toasts are in the browser's top layer, above all of them.

## Motion

- Curves: `--ease-out` (cubic-bezier(0.23, 1, 0.32, 1)) for enters and feedback, `--ease-in-out` for on-screen movement, `--ease-drawer` for sheets.
- Durations: 150-250ms. Pieces animate for 180ms (chessground). The eval bar moves for 250ms on transform. Button press takes 140ms. Exits take 2/3 of the enter (sheet in 220ms, out 150ms).
- Only `transform` and `opacity` animate. Hover colours change instantly (no transition) on pointer devices.
- `.enter` (fade + 6px rise) and `.pop` (fade + scale 0.96) use `@starting-style`. Sheets slide up from the bottom edge on mobile and fade/scale on desktop. `.shake` marks a wrong move.
- Never animated: anything started from the keyboard (move navigation, sheets opened with Enter), hover scale on icons, repeated actions.
- `prefers-reduced-motion: reduce` removes movement and keeps 150ms fades; it is read live through one `useReducedMotion()` hook.

## Components

| Component | File | Notes |
|---|---|---|
| Board | `src/board/Board.tsx` | chessground wrapper; promotion picker, quality badge overlay, highlights, premoves, knight arrows bent into an L |
| VariantBoard | `src/features/variants/VariantBoard.tsx` | own board for any size; shares `src/board/geometry.ts`, `useBoardPrefs()`, the promotion order, auto-queen, premoves, drawn arrows and OutcomeMarks with Board |
| OutcomeMarks | `src/board/OutcomeMarks.tsx` | end-of-game badges on both kings; takes the king squares and the board size |
| BoardLayout | `src/board/BoardLayout.tsx` | player bars around the board, eval bar left (desktop), side panel right or below; the board-screen skeleton reuses it |
| PlayerBar / Avatar | `src/board/PlayerBar.tsx` | captured pieces, material diff, clock (running: `--text` on `--raise-2` with a 2px accent outline; stopped: `--text-3`; red under 20s), bot speech bubble beside the name, never over it |
| Game panel | `src/features/play/game/` | `GamePanel`, `ActionButton`, `MoveNavRow`, `ConfirmSheet`; shared by every game screen |
| Game hooks | `src/features/play/game/` | `useGameEnd`, `useBotTurn`, `useLiveGameAutosave`, `useBotChat`, `useLeagueGame`; every game screen uses them |
| MoveStrip / MoveList | `src/board/MoveList.tsx` | one-line strip on phones, numbered two-column list elsewhere; rows at least 32px high |
| MoveInput | `src/board/MoveInput.tsx` | typed moves; visible on desktop, behind a "Type a move" button on mobile so keyboard play works at every width |
| EvalBar / EvalStrip / EvalChip | `src/board/EvalBar.tsx` | vertical on desktop, horizontal strip on mobile, chip in engine lines; one component for the score label |
| QualityIcon / PieceIcon | `src/board/QualityIcon.tsx`, `src/board/PieceIcon.tsx` | Phosphor glyphs or Informant marks; pieces reuse the cburnett sprites |
| RatingChart | `src/features/profile/RatingChart.tsx` | the one rating line chart (profile and league): axis with dates, values reachable by keyboard and listed in a visually hidden table |
| EvalGraph | `src/features/review/EvalGraph.tsx` | White's win% area, key-move dots, crosshair tooltip, click to seek |
| kit | `src/ui/kit.tsx` | PageHeader, Panel, SectionTitle (the h2 of a page section; the small captions over a list in BotGrid, PuzzleRush and the review summary, and the title of the game-over card, keep their own size), LinkCard, RowChevron, Segmented, Toggle, Sheet, ConfirmSheet, toasts, Skeleton family, EmptyState, ErrorNotice (network errors with Retry), ShowMore (the one "show more" button), ProgressBar |

### Button

- `.btn`: min height 44px, padding 0 18px, radius 10px, `--text-ui`/700 (16px label in `.btn`), `--raise` with a 3px `--panel-2` lip. Hover `--raise-2`; active sinks 2px; focus-visible 2px `--accent-hi` outline at 2px offset; disabled 45% opacity, `cursor: not-allowed`, and its reason in a `title` and the visible helper text of the row when the reason is not obvious.
- `.btn-primary`: `--accent` fill, white text, 4px `--accent-lo` lip. One per view. Destructive confirmations (resign, delete, discard) use `.btn-danger` (`--danger-strong` fill, white text), never the primary green.
- `.btn-lg`: 56px, 20px label, radius 12px.
- `.btn-icon`: 44×44px; every icon button has an `aria-label` and the same text as a tooltip (`title`).
- All `button` elements get `cursor: pointer` and `user-select: none`.

### Input and select

- `.field`: min height 44px, padding 0 14px, radius 6px, `--panel-2` fill, 1px `--line-strong` border, `--text-base` (16px on mobile so iOS does not zoom). Focus: border `--accent` and the focus ring. Disabled: 45% opacity, `--panel` fill. Every field has a visible label; placeholders only show examples. Errors sit under the field, linked with `aria-describedby`, in `--danger` with an icon.

### Switch and segmented control

- Toggle: 44×26px track, off track `--raise-2` with a `--line-strong` border, on track `--accent`; thumb white. The label toggles it too.
- Segmented: buttons in a `--panel-2` well, selected `--raise-2` with `--text`, 36px high inside a 44px hit area; a group always has an accessible name. Options with only an icon (colours) carry an `aria-label` ("White", "Random", "Black").

### Sheet, dialog and confirmation

- Built on the native `<dialog>` with `showModal()`: focus trap, Esc and the backdrop come from the platform. Focus returns to the control that opened it, or to the page h1 when that control is gone.
- Mobile: bottom sheet, full width, radius 12px on top. Desktop: centred dialog, max width 420px.
- `ConfirmSheet`: title, one sentence that names what is affected, Cancel (`.btn`) and the action (`.btn-danger` when it destroys something, `.btn-primary` otherwise). Used for resign, discard saved game, replace saved game and sign out.
- Deleting a game or a repertoire line happens at once and shows a toast with Undo for 6 seconds.

### Toast

- Bottom centre above the bottom bar, never over the primary button of the screen (it sits above the panel's action row on game screens).
- Information: 4s. Errors and anything with an action: 8s, `role="alert"`, with a close button. The timer pauses on hover, on focus and while the tab is hidden. Exit animation 150ms fade.
- Always seen: the toasts are a manual popover (top layer) that sits inside the open sheet, or any other modal dialog, for as long as it is open. Outside it they would be under the backdrop, inert and silent for screen readers.
- A toast keeps its place on the screen when a sheet opens or closes under it, and does not enter again. In a bottom sheet that place is just above a single last row of buttons.

### List row and link card

- `LinkCard` (kit): Panel with an icon, title (`--text-ui`/700), subtitle (`--text-sm` `--text-2`) and a chevron; the whole card is one link. Used on Home, Puzzles, Learn and Profile instead of hand-written copies.
- Game row: the whole row opens the game; secondary actions (delete) are separate buttons named with the opponent ("Delete the game against Lola").
- Result badge: tinted background with `--win-text` / `--loss-text` / `--text-2` text and a word or symbol ("Won 1-0", "Lost 0-1", "Draw ½-½"), never colour alone.

### Navigation items

See Layout > Navigation. Rail items 40px high, 22px icons; bottom bar items 56px high with 12px labels.

### Empty, loading and error states

- `EmptyState` (kit): icon, one line saying what is missing, one action that fills it. Charts without data say what feeds them.
- Skeletons mirror the real layout (BoardScreenSkeleton reuses BoardLayout; league uses a rival card skeleton).
- Network errors name what failed and offer Retry.

### Icons

One family: Phosphor, `bold` weight in controls and lists, `fill` for the active navigation item. 20px in rows, 22px in the navigation, 28px in tiles. The colour emoji set (Fluent) is retired from the navigation and cards.

## Voice

- The app talks to the player as "you" (tú in Spanish) and about itself without a first person: "Your games", "Review your last game", not "My games".
- One name per concept, in every language: Games (the list), Review (the analysis of one game), League, Variants, Challenges, Puzzle Sprint (timed), Puzzle Streak (until the first miss). In Spanish: Partidas, Revisión, Liga, Variantes, Desafíos, Puzzles (never "problemas").
- Actions start with the verb: "Play", "Review", "Go home". Errors say what happened and what to do: "Couldn't reach Lichess. Check your connection and try again."
- Real examples: "What are we training today?", "Play a bot — From beginner to grandmaster", "Your next rival".

## Normalized

What this contract merged from the code as it was:

- 19 font sizes in px (10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 24, 26, 28, 40, 44, 56) become the 8 steps above, in rem: 10/11→12, 16→15, 17/19→18, 20/21/24→22, 26→28, 40/56→44.
- `rounded-[10px]` and `rounded-[3px]` become `--radius-lg` and `--radius`.
- z-index 10/20/30/40/50 become four layer tokens.
- The side colours `#f1f1f1`, `#403d39` and the grays of the eval bar, written as literals in nine places, become `--side-*` tokens.
- Field and switch borders move from `--line` (1.2-1.4:1) to `--line-strong` (3:1).
- Icon buttons grow from 40px to 44px; Play header links from 36px to 44px.
- `font-extrabold` stays for h1 and display numbers only.
- Animations over 250ms (eval bar 420ms) are brought to 250ms.

## Departures

- **Speech bubble over the board's top edge** (overlay rules): the bot's bubble may extend over the board margin on mobile because it is short-lived (a few seconds) and decorative; its text is also announced through a live region.
- **Rail labels at `--text-ui` with icons** (navigation density): the rail keeps both icon and label at 168px rather than collapsing to icons, because the product's users switch sections constantly.
