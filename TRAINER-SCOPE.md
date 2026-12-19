# Fork Scope: Open Chess → personal no-limits trainer

Working scope for the demetre19 fork of `jupiutrera/open-chess` (GPL-3.0).
North star: **get better at chess with no limits** — openings first, general play with a
Dr.-Wolf-style live coach, endgame pattern training, full board/piece styling.

Reference teardowns (2026-12-06): Dr. Wolf APK dissection, Lotus Chess, macOS Chess.app.

---

## 1. What the upstream baseline already is

Verified by reading the source at fork time (`upstream/main`):

| Area | Exists upstream | Where |
|---|---|---|
| Opening explorer | 3,865 named openings (local JSON, CC0), Lichess explorer API stats (master/lichess), offline cache, token optional | `src/features/openings/` |
| Repertoire trainer | SM-2 spaced repetition, one card per side+position (canonical id = EPD), lines added from the explorer position, missed cards re-asked once per session | `repertoire.ts`, `OpeningTrainer.tsx` |
| Lessons | puzzle + **practice** step kinds — practice = play vs engine at set Elo with a win/draw/promote goal. 16 lessons incl. 8 endgame ones (KQvK, KRvK, two-rooks, promote-pawn, opposition, square-rule, Lucena, Philidor) | `src/features/lessons/lessonData.ts` |
| Game review | Stockfish move classification (brilliant…blunder), accuracy, eval graph, **concrete why-explanations** (fork/pin/trapped/back-rank/mate/trade — `explain.ts`), **brilliant/great coach panel** (sacrifice facts/net loss, stripped king shelter, forced-mate threat, annotated main + runner-up stored PV lines, and the fork/pin/discovered/sacrifice motifs those follow-ups contain — `explainBrilliant` in `explain.ts`, rendered in `Coach.tsx`; the panel's line SANs are clickable chips and each line has a play button that walks the line out on the board step by step (board scrolled into view on phones, arrow on the next move, pausable, sharing the EngineLines overlay state)), retry-mistakes overlay, coach sentence per move | `src/features/review/` |
| Bots | 13 personality bots with banter (`botChat.ts`), 17 challenge bots, league with Glicko, clone bots | `src/features/play/` |
| Puzzles | 104k Lichess puzzles, rated (Glicko), rush, themes, mistake re-drilling with its own SRS-ish schedule | `src/features/puzzles/` |
| Weaknesses | training queue derived from what you actually fail | `src/features/weaknesses/` |
| Styling | 9 piece sets, 5 board themes, 5 sound sets, dark/light/system, high-contrast, coords/dests/animation toggles | `settings.ts`, `styles.css` |
| Platform | PWA (offline, vite-plugin-pwa) + Android via Capacitor 8, Dexie/IndexedDB, i18n in 8 langs enforced by test | whole repo |

**Conclusion: the chassis is already a no-limits trainer. Our fork adds depth where upstream
is thin — drill realism, endgame patterns, live coaching — plus personal styling.**

## 2. Gap analysis vs. the goal

### 2a. Openings (primary focus)

| Gap | Detail |
|---|---|
| Drill realism | Cards test one move at a position, but sessions don't walk down lines with the app playing opponent replies **weighted by what humans actually play** (Lichess explorer frequencies). This is the Chessable/Lotus core loop. |
| Repertoire building UX | Lines are added one linear continuation at a time from the explorer. No branching tree view, no PGN import of an existing repertoire, no line management (rename/delete groups, activate/deactivate). |
| Repertoire stats | No per-line accuracy/lapse stats, no "weakest positions this week", no coverage view of the tree. |
| Offline frequencies | Explorer stats need network + optional Lichess token. Drills should not need either: bundle a compressed frequency snapshot for early plies. |

### 2b. General play — Dr.-Wolf-style live coach

Dr. Wolf (from the APK teardown): Stockfish + explanation engine + **in-game** commentary
position-triggers, template lines, warnings before/after moves. Upstream has all the
post-game machinery (`classify.ts`, `explain.ts`) but nothing narrates *during* the game.

| Gap | Detail |
|---|---|
| Live move feedback | Classify the user's move in real time (shallow fast analysis) and comment: blunder warnings with the *reason*, threat narration after opponent moves ("your knight is attacked"), praise with the tactic named. |
| Hint-with-why | Hint that explains the idea, not just the best move — reuse `explain.ts` vocabulary. |
| Voice | Optional Web Speech API TTS for coach lines (free, on-device; no mp3 pipeline needed). |
| Difficulty teaching | Bots already have personalities; coach layer should be independent of opponent so it works in league/challenge games too. |

### 2c. Endgame patterns trainer

Upstream has the *mechanism* (practice-vs-engine lesson steps) but thin content:
8 endgame lessons, mostly 1–2 fixed positions. Memorizing fixed positions ≠ learning the pattern.

| Gap | Detail |
|---|---|
| Pattern curriculum | Structured tree: checkmates (KQvK, KRvK, two-rooks, back-rank, KBBvK, KBNvK), pawn endgames (opposition, key squares, triangulation, square rule, breakthrough, outside passed pawn), rook endgames (Lucena, Philidor, Vancura, cutting off, bridge building), minor-piece and queen basics, fortresses. |
| Infinite fresh positions | **Procedural position generator per pattern** — random legal placements matching the material balance, validated as won/drawn-in-theory by Stockfish (offline) or tablebase API (online). This is what makes it "no limits": the pattern is drilled, not the position memorized. |
| SRS for patterns | Reuse the SM-2 core; a pattern card = pattern id + side, scheduling when the pattern re-appears with a fresh generated position. |
| Weak-endgame detection | Later: use review of the user's own endgames (imported games) to prioritize which patterns to drill. |

### 2d. Board / piece styling

Already good (9+5+5). Cheap wins:

| Gap | Detail |
|---|---|
| Custom square colors | Color pickers for light/dark squares (stored in settings, applied via `[data-board]` CSS custom properties) — small change, big personal feel. |
| More piece sets | Lichess piece sets are freely licensed (cburnett GPL, merida etc.); adding more is mechanical. |
| Settings preview | Live preview board in settings instead of pick-and-navigate-back. |

## 3. Phases

Each phase: short branch per feature, `lint`/`test`/`typecheck` green, `e2e` when a screen is
touched, conventional-commit PR — per upstream `AGENTS.md` rules, which this fork keeps.

### Phase 0 — Baseline (before any feature)

- [ ] Dev environment on the MacBook per workspace rule (dev servers never on the Mini):
      clone via bundle/ssh path, `npm install`, green `lint` + `test` + `typecheck`.
- [ ] GitHub Pages deploy enabled on the fork so `main` publishes a personal instance.
- [x] Decide fork display name: **Learn Chess Free**; GPL-3.0 and original attribution retained.
- Acceptance: `npm run dev` reachable through the MacBook tunnel; CI green on the fork.

### Phase 1 — Openings depth

1. **Weighted drill sessions**: session walks lines from the root; opponent replies picked
   by explorer frequency (bundled snapshot, API as enrichment); user recalls their move.
   Wrong answer = show once, re-ask (existing session logic extends naturally).
2. **Repertoire tree manager**: branching view per side, add/remove branches, import PGN
   (one or many lines), activate/deactivate lines without deleting.
3. **Line stats**: accuracy/lapses per position and per line; "weakest 10 positions" entry point.
4. **Offline frequency snapshot**: build script compressing top-move frequencies for plies 1–14
   into `public/data`; drill works fully offline.
- Acceptance: a full drill session offline, building and editing a real Sicilian repertoire,
  stats visible after the session.

### Phase 2 — Endgame patterns

1. Pattern curriculum data model (id, category, material balance, key ideas text, generator spec).
2. Procedural generator + Stockfish validation, seeded RNG so positions are reproducible.
3. Practice mode vs engine with ramping strength (reuse lesson `practice` machinery), plus
   "technique steps" mode for the few forced-sequence patterns.
4. SM-2 scheduling per pattern; due queue on the endgames hub.
5. Launch set: ≥20 patterns across checkmates / pawn / rook / minor-piece.
- Acceptance: drill K+Q v K or Lucena with a never-before-seen position every card;
  due queue schedules across days.

### Phase 3 — Live coach (Dr. Wolf layer)

1. In-game shallow classification pipeline (fast depth, debounced, cancel on move).
2. Coach panel in the game screen: post-move reasons (reuse `explain.ts`), threat narration
   after opponent moves, blunder warning *before* confirm when assist allows.
3. Hint-with-why button.
4. Optional TTS voice toggle (Web Speech API).
5. On/off granularity in settings (off / key moments / full commentary).
- Acceptance: play a full league game with commentary on key moments; no visible text added
  outside the 8-language i18n system.

### Phase 4 — Styling

1. Custom square colors + a few extra piece sets + live preview in settings.
- Acceptance: custom theme persists, all boards render it, WCAG contrast check for pieces.

### Phase 5 — Integration

- Opening sparring: bots steered toward *your* repertoire lines so you practice against them.
- Review→endgame handoff: "this endgame technique lost you half a point — drill it" deep link.
- Coach coverage for endgame practice sessions.

## 4. Standing decisions

- **License**: GPL-3.0 inherited; fork stays public and open. chessground is GPL — no way around it, none wanted.
- **Upstream sync**: `upstream/main` tracked; sync opportunistically per area, no schedule.
  Our heavy changes (openings, endgames, coach) are exactly where upstream is thin, so
  conflicts should stay rare.
- **i18n**: upstream test requires key parity across es/en/fr/it/zh/ja/pl/tr. Keep the rule;
  author en+es carefully, fill the rest machine-assisted. Do not strip languages — that would
  fork the UI text files away from upstream permanently.
- **No online play** between people — upstream scope rule, matches our goal anyway.
- **No feature gates, ever.** "No limits" is the product.
- **Supabase sync**: leave optional/dormant as upstream has it.

## 5. Explicit non-goals (this fork)

- No accounts/paywalls/ads. No copying chess.com or Dr. Wolf assets, audio, or text —
  the *architecture* is the lesson, the content is ours.
- No native iOS build (PWA on the phone is enough; Android APK exists if wanted).
- No rewrite of the engine layer — Stockfish WASM as-is.

## Amendments (2026-12-07 session)

**ADHD-first design — a standing principle, not a feature.** Every flow: instant feedback on
every action, zero dead time (a miss immediately restarts the line — never a dead end), one
obvious next action on every screen, micro-wins close together (XP per correct move, combo
streaks, clean-walk targets), and no-shame mechanics — streaks and misses inform, they never
punish or lock out. Sessions must be startable in one tap from anywhere.

**Repetition exactly like Lotus Chess.** The drill replays a line immediately until it is clean,
and clean walks — not single correct answers — are the unit of completion. Muscle memory comes
from within-session repetition loops; SM-2 underneath handles the across-days retention.

**Gamification.** XP per correct recall with speed bonuses and combo multipliers, visible always;
clean-walk progress bar as the session target; mastery belts per line and per endgame pattern;
session summary with a keep-going endless mode. No dark patterns: nothing expires, nothing is
lost for missing a day.

**Shipped 2026-12-07 (phase-1 partial):** weighted drill sessions replacing flashcards
(frequency-driven opponent from the masters book, offline repertoire-count fallback), starter
repertoire packs + PGN import, the WHY layer (principle explanations at the exact moment of
recall + on-demand hint before moving), opening names in the drill, mastery dots + weakest
positions, line pause/activate. Frequency snapshot (item 4) deferred: the live masters fetch
with persistent IndexedDB cache already covers realistic weighting offline.

## Status log

### 2026-12-07 — phases 1-2 shipped, critical webkit fix

- **Phase 0 done**: dev environment green, fork CI configured, production live at
  https://demetre19.github.io/open-chess/ (branch-deployed; Actions need the account billing unlock).
- **Phase 1 done**: drill sessions replace flashcards — root-to-leaf line walks with frequency-weighted
  opponent replies (masters explorer + persistent cache + bundled 1200-position offline snapshot),
  Lotus-style immediate repetition on misses, XP/combo scoring with persistent levels, why-explanations
  at recall time plus a hint button at decision time, starter repertoires (Italian, London, Caro-Kann,
  Nimzo/QGD) one tap from empty, PGN import, mastery dots, weakest-positions list, line pause/activate,
  coverage-gap analysis. e2e proven on chromium desktop+mobile and webkit.
- **Phase 2 done**: 21 endgame patterns across mates/pawn/rook/minor/queen with seeded procedural
  generation (a fresh position every card — memorization impossible), engine-validated, strength-ramped
  defending engine, hold/mate/promote goal detection, SM-2 per pattern+side, mastery belts.
- **Phase 3 started**: the live coach speaks in bot games — the instant a move is graded, the strip
  above the player bar says how it was and exactly why in principle terms, reusing the review's
  explanation machinery (same voice, same 8 languages, zero new translations). League games stay
  coach-free by design: rated games test you, bot games teach you.
- **Critical upstream fix**: WebKit (all of Safari/iOS) wedged its whole web process inside
  decodeAudioData on first click — the app was completely unusable for every Apple user. Playback on
  WebKit now uses plain audio elements; reported upstream as jupiutrera/open-chess#84.

### 2026-12-07 — teaching depth: notes, tree, accuracy, opponent explanations

- **Authored teaching notes**: every starter repertoire now carries human-written explanations at its
  key moves (Italian's bishop on f7, why the London bishop leaves the chain before e3, the Caro
  `...d5` break, the Nimzo structural dare), surfaced exactly at the decision moment in the drill hint
  and the post-move WHY line. Position-keyed so transpositions share notes; mechanistic explanations
  cover everything unnotated. 18 notes across four packs, translatable via content overlays.
- **Repertoire tree view**: third openings tab — the repertoire as a branching tree with opponent
  replies weighted by their share of masters play at each position, transpositions marked ⇄.
- **Accuracy history** (schema v5): every drill answer recorded locally, append-only. Per-line
  accuracy chips in the repertoire list once a line has enough attempts; drill summaries close with
  lifetime accuracy — the number that answers "am I actually getting better".
- **Opponent explanations**: the opponent's drill replies are now explained in one quiet line —
  "Their move: claims the center" — because understanding what their move does is the first half of
  countering it. WHY copy neutralized across all 8 languages so it reads correctly for both sides.
- **Terminology repair**: machine translation rendered "bishop" as the clergyman in every language
  that distinguishes them (évêque, vescovo, 主教, biskup, piskopos) — corrected to the chess piece
  across all endgame/pack translations.
- 601 unit tests, 30 e2e green, lint/tsc clean; everything above live in production.

### 2026-12-07 (later) — positional WHY, endgame lessons, tree editing

- **Positional explanations**: the review/live-coach explanation engine no longer goes silent on
  positional mistakes — deterministic detectors name king-shelter exposure (endgames exempt: the
  king belongs in the fight there) and pawn-structure damage (isolated/doubled creation), placed
  last in the chain so concrete tactical reasons always win. Surfaces in post-game review and the
  live coach alike, all 8 languages.
- **Endgame technique lessons**: all 21 patterns carry authored step-by-step method text (Lucena's
  bridge, Philidor's wait-then-switch, triangulation's lost tempo), primed before the first-ever
  attempt and recalled at every failure; once a pattern is beaten the priming stops. Translated to
  all 8 languages with chess-terminology repair (the bishop-as-clergyman trap caught in Polish,
  Turkish and Chinese).
- **Tree branch deletion**: user-move nodes in the repertoire tree can be cut with undo — the card
  at the position is removed, the drill stops offering the move, the branch vanishes.
- **Deeper pack notes**: ten more authored notes in London/Caro/Nimzo at the moments that carry the
  opening's logic (the London triangle, the Panov blockade of d5, the Bxc3+ timing).
- Review→training handoff confirmed already complete upstream: reviewed-game mistakes become
  spaced-repetition puzzles automatically (`/puzzles/mistakes`).
- 613 unit tests green; everything live in production.

### 2026-12-07 (final) — one progression system across all three pillars

- **XP unification**: endgame XP was session-only and evaporated; games paid nothing at all. Now
  every pillar feeds the persistent levels — drills, endgame successes, and finished bot games
  (win 30 / draw 15 / loss 10; sub-ten-ply games pay nothing so resignation cannot be farmed).
- **The level chip goes global**: beside the Home greeting with a hairline fill toward the next
  level, shared as one component across both trainers. Level-ups in endgames toast the moment they
  happen (endgame sessions have no summary screen).
- **Upstream fix**: challenge elo toasts rendered 'âˆ’25' — the minus sign was double-encoded UTF-8;
  reported as jupiutrera/open-chess#85.
- Fork confirmed current with upstream (0 behind, 28 ahead).

### 2026-12-07 (sparring) — bots that play your repertoire back at you

- **Settings hydration fixed at the root**: zustand rehydrates synchronously inside `create()` for
  synchronous storage, so the merge ran before the module's validation table initialized and threw
  every single time — no setting (theme, language, board, assists) ever survived a reload, for any
  user, since the merge validation shipped. Reordering the declaration above the store and
  hardening the null-nested-value path fixed a silent data-loss bug affecting the whole app.
- **Coach verbosity**: three levels — full commentary, key moments only (brilliant moves, mistakes,
  misses, blunders), or silence — replacing the binary on/off, defaulting to full.
- **Coach voice**: the coach can read its lines aloud (Web Speech), off by default, gated by the
  sound master switch.
- **Opening sparring**: with the toggle on, bot games steer into the user's trained repertoire —
  the bot picks, frequency-weighted like the drill opponent, only moves that lead into positions
  the repertoire actually covers, falling back to normal play the moment the game leaves trained
  territory. Practice time goes to the lines the user will actually face.
- 621 unit tests green; steering verified end-to-end live (1.e4 e5 2.Nf3 Nc6 mirroring the
  installed Italian against the weakest bot, which otherwise plays random noise).

### 2026-12-07 (handoff + endgame coach) — phase 5 burned down

- **Review→endgame handoff**: a reviewed game that reaches exact tablebase material of a trainable
  pattern and slips out of the zone the technique teaches now names the drill in the summary —
  "Queen mate — cost you, drill it" — deep-linked into the running trainer. Exact material only
  (approximations would nag about positions nothing like the drill); win patterns hand off to the
  attacker, hold patterns to the defender; the opponent's collapse is never the user's lesson.
- **Coach coverage in endgame practice**: a failed try now re-scores the user's last moves at full
  strength and explains the biggest collapse with the review's detectors — "there was mate in 7
  starting with Ke7, best was Ke7" — landing progressively after the failure shows, so feedback
  never waits on the engine. Silent when the failure was cumulative; the technique steps carry it.
- 639 unit tests green.
