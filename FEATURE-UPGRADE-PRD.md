# Open Chess — Feature Upgrade PRD

*2026-12-07 · audit-driven roadmap · supersedes nothing, extends TRAINER-SCOPE.md*

## 1. Purpose

Open Chess has completed its original trainer scope (openings drill, live coach, endgames, XP).
This PRD is the next roadmap, driven by two inputs collected on 2026-12-07:

1. **An external audit** of openchess.app (incl. its `/library` surface), lichess, chess.com,
   Chessable, ChessTempo, Aimchess, Noctie, Chessbook and OnlyMove — what they do that we don't.
2. **Operator design direction** (three reference screenshots from openchess.app): themed puzzle
   curriculum with progression gating and lives; an Elo-labeled, Duolingo-style endgame path
   mixing lessons with prove-it games; exercises locked behind their lessons.

The product constraint that shapes everything: **free forever, no accounts, no backend, everything
client-side.** Anything requiring user accounts, a social layer, or a server database is out of
scope by design, not by deferral.

## 2. Where we stand (inventory, audit-adjusted)

Already shipped — the audit confirms several of these are ahead of every competitor, free or paid:

- **Live coaching** with move-level WHY explanations (tactical + positional), verbosity levels, TTS
  — no competitor explains in plain language during play. Chess.com's coach voice is paywalled.
- **Opening sparring** — bots steer games into the user's repertoire. Nobody else has this.
- **Endgame technique curriculum**: 21 patterns with authored step-by-step lessons and failure
  explanations. openchess.app publicly shows only basic mates; lichess Practice is close in spirit.
- **Weakness profile** with auto-generated weekly plan (Aimchess charges $7.99/mo for less).
- **Repertoire drilling** with frequency-weighted opponent replies, coverage warnings, starter
  repertoires, pack notes. Chessable/ChessTempo gate equivalents behind payment or caps.
- Mistake puzzles from reviewed games, auto-spaced. XP/levels everywhere. 8 languages. No account,
  no paywall, no ads — the audit's pricing tables show how unusual that is.

## 3. Critical external event: chess.com firewalled its API

Measured 2026-12-07: **every** `api.chess.com` endpoint returns 403 behind a Cloudflare bot wall —
to curl, to curl with a browser UA, and to `fetch()` inside a real Chromium page. This is not our
bug; chess.com import is dead in every client-side app, including upstream. Lichess's API is fully
open and CORS-friendly.

**Decision fork (operator call needed):**
- **Recommended — tiny proxy relay** on one of the operator's servers: ~30 lines, server-side fetch
  (the wall targets browsers, not servers), forwards JSON. No database, no auth, one endpoint. The
  only backend this architecture would ever need. Restores import + auto-sync for chess.com.
- Alternative: lichess-only sync (works today) + manual PGN upload for chess.com (chess.com still
  lets users download their own games).

Until decided: auto-sync ships lichess-capable; chess.com sync degrades silently (per-source error
swallow is already the design).

## 4. The gaps that matter (audit condensed)

Sources: `agent://AuditOpenchessApp`, `agent://AuditFreechessLand` (full inventories). Ordered by
impact for an ADHD-first personal trainer, with the operator's screenshots as the compass.

### P0 — in flight / approved
1. **Auto-sync + background analysis** (lichess now, chess.com behind the relay decision). Saves
   the manual re-import ritual entirely; the weakness profile stays current by itself.
2. **Theory section: goals & plans per opening system** (operator-approved 2026-12-07). Per-system
   strategic overview — what each side wants, structure logic, typical mistakes — linked from the
   openings hub and drills. The audit shows openchess.app's long-form guides and lichess studies
   both monetize exactly this; ours is authored, free, and integrated with the drill.

### P1 — the operator's gamification direction + highest audit value
3. **Themed puzzle curriculum with progression gating** *(screenshot 1)*. Themes (mate, fork, pin,
   sacrifice, attraction, discovered attack, hanging piece, skewer) each with one-line purpose and
   progress bar; advanced themes **locked behind mastery** of basics ("unlocks at 50%"); chained
   tactics behind theme completion; lives system. Source material: lichess's CC0 6M-puzzle database
   (theme-tagged, Glicko-rated) bundled in per-theme slices — fully client-side, license-clean.
   This replaces today's mistakes-only puzzle surface with a curriculum. **Acceptance:** theme grid
   with lock states, per-theme progress, lives, unlock rules enforced, offline-capable.
4. **Endgame curriculum path** *(screenshots 2+3)*. Reorganize the 21 patterns into a visible
   Elo-labeled path (~700 queen staircase → ~1900 bishop+knight), Duolingo-style nodes mixing
   lesson → exercises → prove-it game nodes, exercise cards locked behind their lesson, objective
   variety (Win / Hold for 15 moves / Hold the draw), material-preview cards, "waiting for review"
   filter. Mostly a re-presentation of existing content + objective variety in the drill engine.
5. **Repertoire-deviation detection in reviewed games.** "You left your prep at move 7 — and it
   cost you." Chess.com shipped exactly this Sep 2026; Chessbook and OnlyMove have it too. We have
   every input already: repertoire rows, parsed games, analysis. One-tap "add the fix" to the
   repertoire, and correct real-game moves count as reviews (OnlyMove's trick — zero extra drill
   time for what you already know).
6. **Repertoire suggested from your own games.** "Your repertoire already exists" is
   openchess.app's best intake hook: import games → extract what you actually play → propose it as
   the starter repertoire. Turns the empty-repertoire cold start into a revelation.

### P2 — strong additions
7. **Per-rating-band opponent weighting.** Today replies are masters-weighted; lichess's explorer
   API supports rating-band filtering free. Users should learn the replies they'll actually face at
   their level (Chessbook's entire thesis; openchess.app tunes per band). Setting: opponent
   strength band; default from bot/level estimate.
8. **Unified daily session.** One "today" queue mixing opening cards, mistake puzzles, endgame
   reviews — the 5-minutes-a-day habit openchess.app pitches. We have all three queues already;
   this is orchestration + one surface.
9. **Habit loop: lives, streaks, daily puzzle.** Visible streak with milestones, one daily puzzle
   with a shareable result, lives in themed puzzles. Cheap mechanics, outsized ADHD adherence.
10. **Find-it-yourself review mode.** Before the engine reveals mistakes, the user hunts for them
    phase by phase — active recall beats passive reading; openchess.app and lichess both do this.
11. **Placement/calibration.** A short puzzle+game test that sets starting bot, puzzle and endgame
    difficulty. Removes every "what level am I?" dead end in onboarding.

### P3 — later, noted
12. Middlegame/strategy curriculum (the biggest content hole in the whole market — even lichess
    lacks it; no free source exists, heavy authoring).
13. Guess-the-move on master games in your repertoire (Chessbook/ChessTempo).
14. Coordinates/board-vision trainer; blindfold mode (accessibility-adjacent).
15. Per-theme puzzle ratings; puzzle streak/storm timed modes.
16. Cohort comparison ("players at your level") — needs published baselines; honest version: compare
    user against their own history first.
17. Authorable lessons (lichess-study-style) shared by export file/URL — no backend needed.
18. Tablebase verdicts in analysis; rated practical endgame pool beyond the 21 techniques.

### Explicit non-goals
Accounts, leaderboards, public profiles, shared repertoires online, social/Discord integration,
paid content, video courses, coach marketplace. Each requires either a backend or a business model
this project deliberately does not have. Sharing of anything (repertoire, lessons) happens through
export files/URLs only.

## Status — as of 2026-12-07

Shipped since the PRD was written (each with its own PR):

- **P0-1 auto-sync + background analysis queue** — done (#33)
- **P0-2 theory section** — done (#34): goal/plans/opponent/mistakes per pack, signature-position board
- **P1-3 themed puzzle curriculum** — done (#35): 20 themes, 5 levels, tier locks, counted sessions — **without lives** (evidence: mistakes cost nothing; Duolingo itself abolished hearts)
- **P1-4 endgame path** — done (#37): snake road, frontier, generous pass-once locks
- **P1-5 repertoire deviation detection** — done (#38), plus the in-book-credit trick (#43)
- **P1-6 repertoire from own games** — done (#39)
- **P2-7 rating-band weighting** — done (#44): masters default, lichess bands with token
- **P2-8 unified daily session** — done (#41) by extension of the existing goals system rather than a parallel build: goals now count drill cards + endgame training
- **P2-9 habit loops** — partially done (#41): streak widened to any practice (maximally forgiving, evidence-corrected). Lives deliberately rejected per evidence. Shareable daily-puzzle result not done.
- **P2-10 find-it-yourself review** — done (#42): blind review mode
- **P2-11 placement/calibration** — **deliberately descoped**: glicko RD-350 self-corrects within ~10 puzzles, endgame elo ramps adapt by streak, bots show their strength openly. A placement quiz is friction before value — the ADHD tax with the least return.
- **Mobile text visibility** — done (#40)

### Remaining

- **P3**: middlegame curriculum, guess-the-move, coordinates trainer, per-theme puzzle ratings
- **P2-9 remainder**: shareable daily-puzzle result
- chess.com relay — awaits the user's server (§3)


## 4b. Gamification design system — how ADHD brains actually learn

*This section is the umbrella over every feature in this PRD. It is not a copy of any product —
it is the distilled mechanism set, derived from ADHD neuropsychology and measured product
experiments, that every surface in the app must implement. Features in §4 reference rules R1–R12.
Claims cite primary sources; `[clinical]` marks practitioner frameworks, not controlled data.*

### The four neurological facts that drive everything

1. **ADHD attention is interest-regulated, not deficit.** PET imaging shows fewer dopamine
   receptors/transporters in the ADHD reward pathway, and lower motivation markers track both
   inattention and disengagement (Volkow et al. 2010, *Mol Psychiatry*, PMC3010326). Attention
   follows interest, novelty, challenge — never importance. Design consequence: "endgames matter
   for your rating" persuades nobody; interest must be manufactured mechanically.
2. **Reinforcement must be immediate, frequent and strong.** A review of 22 studies/1,181 children
   (Luman et al. 2005, *Clin Psychol Rev*): ADHD children prefer immediate over delayed reward and
   respond strongly to high-intensity reinforcement. When reinforcers are infrequent, sustained
   attention degrades measurably (Aase & Sagvolden 2006); responses to *partial* reinforcement
   schedules are impaired (Volkow 2010). Sparse or random-only reward is a documented weak spot —
   the exact opposite of slot-machine design folklore.
3. **Working memory is narrow; time perception is unreliable.** Large verbal and visual-spatial
   working-memory deficits (Kasper et al. 2012 meta-analysis); altered time perception across 55
   studies with an "accelerated internal clock" — waiting feels longer, durations are misjudged
   (Marx, Cortese et al. 2022, *JAACAP*). State must live in the environment, never in the user's
   head; commitments must be counted in tasks, never minutes.
4. **Failure processing is amplified.** Emotional dysregulation affects up to 70% of adults with
   ADHD (Shaw et al. 2014). Over a third of all feedback interventions in the literature made
   performance *worse* — effectiveness falls as feedback moves attention from the task to the self
   (Kluger & DeNisi 1996 meta-analysis, 607 effects). Error feedback must be about the move, never
   the person. Broken streaks measurably reduce later engagement — worse under self-blame, weaker
   when repairable (Silverman & Barasch 2023, seven studies).

### What Duolingo measured (their own published A/B tests)

| Mechanic | Result |
|---|---|
| Streak decoupled from daily goal (1 lesson keeps it) | +3.3% day-14 retention; high-goal users least likely to streak |
| Streak freeze (up to 2) | +0.38% DAU; didn't encourage skipping |
| Hearts → Energy (2025): mistakes no longer cost lives | beginners were 2× more likely to be blocked mid-lesson under hearts — removed |
| Leaderboards | positive for some, opt-out provided — not universal |
| Guardrail: an experiment that raised revenue but cut retention | **shut down deliberately** — "never want to launch experiments that negatively impact learning habits" |

Plus the documented harms: gamification can crowd out intrinsic motivation (Deci et al. 1999,
128 studies), a leaderboard+badges course produced *lower motivation and lower exam scores*
(Hanus & Fox 2015), and gamification misuse (XP farming, compulsive overuse) is documented in
Duolingo's own user base (Mogavi et al. 2022). Curiosity improves memory — including incidental
material learned while curious — via the same dopamine pathway that is underactive in ADHD
(Gruber et al. 2014, *Neuron*).

### The twelve rules (evidence-corrected)

**R1 — Feedback on every move, instantly, within the same interaction.** Sparse reinforcement
degrades ADHD attention measurably; immediate feedback costs nothing in learning terms
(Kandemir et al. 2026 meta-analysis: immediate vs delayed g=0.03) but is decisive for motivation.
Progressive rendering for slow answers (verdict now, explanation when ready). Never a blocking
spinner.

**R2 — Progress must be visible on everything.** Bars on themes, stars on patterns, mastery on
lines, counts on the home screen. Progress the user cannot *see* does not exist for motivation.

**R3 — Curiosity gaps over checklists.** Ask before telling ("White wins a piece here — how?"),
tease the next idea at session end, locked rungs shown as silhouettes. Curiosity measurably
improves memory (Gruber 2014). Never the full list of what remains — that is homework.

**R4 — Random rewards are bonus-only, never the mechanism.** Dense, guaranteed feedback is the
base layer — every correct action is acknowledged, every time. Uncertainty (surprise cosmetic
events, rare celebrations) may be layered on top for arousal and novelty, but must never gate
progress or replace the guaranteed feedback. Partial/sparse reinforcement is a documented ADHD
weak spot, and variable-ratio schedules have engagement evidence but no learning evidence.

**R5 — One-more-move loops that never get cut off.** The atomic unit is a 1–3 minute completable
loop chained to the next. Sessions can exit at any link without loss. Hyperfocus is real (Hupfeld
et al. 2019): a run of correct answers is never interrupted by a cap — only soft, skippable
stopping points ("good place to stop — 1 more?").

**R6 — Mistakes cost nothing, ever.** No lives, no hearts, no energy spent on errors. Duolingo
itself abolished mistake-costing mechanics after beginners were 2× more likely to be blocked.
A mistake is a *found leak* — the app says "you found one", because finding it is the entire
point of training, and reviewing it is free and rewarded.

**R7 — Autonomy with open threads.** Several inviting threads always open at once — switching is
free and unpunished. ADHD interest rotates; the app rotates with it. Gating exists only as
aspiration (R3), never as a wall.

**R8 — Commitments counted in tasks, never minutes.** "3 puzzles", "2 cards", "one game" — time
perception is unreliable, so the price is stated in countable units with visible progress
("2 of 3"). Speed modes are opt-in only; never surprise countdown timers on learning content.

**R9 — The environment remembers.** Working memory is the largest measured deficit: resume state
on everything, due counts on the home screen, instructions visible (not buried in dismissed
modals), one idea per screen, arrows and highlights as external memory. The user never recalls
what they were doing — recall is the app's job.

**R10 — Novelty inside structure.** Novelty is a documented engagement trigger that habituates
fast: rotate formats and content within a constant skeleton. Same path, different skin.

**R11 — Identity over points — rewards carry information, not payment.** Rewards that pay for
completion undermine intrinsic motivation (Deci 1999); rewards that inform about mastery don't.
"You hold the lucena now" is information; "+50 XP for finishing" is payment. Verbal positive
feedback *raises* motivation — be generous with praise that describes what was actually done.

**R12 — Frictionless, forgiving return after a lapse.** The daily commitment is minimal by design
(1 puzzle keeps the habit alive — Duolingo's own data), streaks forgive and repair rather than
die, a break is never framed as personal failure, and the first thing offered after a lapse is
the smallest possible win. Losing a streak measurably demotivates; self-blame amplifies it; repair
reverses it. Day 9 of silence gets one completable two-minute action, nothing else.

### Additional evidence-backed constraints

- **Feedback copy**: always about the move and its consequences ("this lets Nf7+ win the queen"),
  never the person ("wrong!", "you missed it again"). Kluger & DeNisi: self-directed feedback
  backfires in over a third of cases.
- **Adaptive difficulty at the edge of ability**: success probability high but below 100%
  (Duolingo Birdbrain direction; challenge is an engagement trigger). Puzzle selection and bot
  strength should adapt, not stay fixed.
- **Competition is opt-in and paired with cooperation** — or absent. Default: no public
  leaderboards, ever. The existing league-vs-bots framing (self-competition against a ladder)
  is the safe form.
- **No streak-loss dread anywhere**: no visible "you will lose X if you fail" state.

### Mapped onto chess surfaces

| Surface | Mechanics applied |
|---|---|
| Themed puzzle curriculum | R2 bars per theme, R3 locked advanced themes + silhouettes, R6 wrong answers cost nothing (retry free, mistake becomes a spaced-repetition card), R8 puzzles counted not timed, R11 theme mastery names |
| Endgame path | R3 node path with visible sealed nodes, R5 lesson→exercise→prove-it chained loops, R11 "you hold the lucena" identity per family, R2 section progress, R9 resume |
| Openings drill | R3 transposition discoveries, R9 arrows/highlights as external memory, R11 line mastery states, curiosity-first move notes ("why does White play c3 here?" before the answer) |
| Mistake/error cards | R6 found-leak framing, riddle achievements for rematch/retention, R2 due counts, free unlimited review |
| Review & weakness profile | R6 report cards lead with what improved, feedback copy strictly move-focused, R3 coverage map reveals |
| Auto-sync (shipped) | R9 environment works in absence — "while you were away" reveals: games analyzed, leaks found, stats waiting |
| Daily session | R8 task-counted bundle, R10 rotating mix, R12 smallest-win re-entry, R5 no caps on good runs |

### The counterweights (honest design)

The evidence base documents real harms: crowding-out of intrinsic motivation, leaderboard
demotivation, XP farming, streak-loss quitting, compulsive overuse. Every mechanic above carries
its brake: rewards inform rather than pay (R11); mistakes are free (R6); competition is opt-in;
streaks forgive (R12); good runs are never capped but soft stops are offered (R5). The success
metric of this app is measured chess improvement and voluntary return — never time-in-app. If a
mechanic is ever found to trade learning for engagement, the Duolingo guardrail precedent applies:
it gets shut down.

## 5. What we do NOT need to copy

The audit's pricing tables are the proof of the model: chess.com 3 puzzles/day, 1 review/day,
explorer 4 moves deep, coach explanations Diamond-only; Chessable's mistakes-to-puzzles capped at
10; ChessTempo 2 endgame problems/day; openchess.app 2 libraries/100 lines and €59/yr. Open Chess
already does the core of all of it, unlimited, free. The gap list above is about *pedagogic
completeness and visible progression*, never about catching up on volume.

## 6. Sequencing logic

- P0 items are already built or approved; they land first by definition.
- P1-3 (puzzle curriculum) and P1-4 (endgame path) are the operator's explicit direction and share
  one design language (locked nodes, visible progression) — build them as one design system push.
- P1-5 (deviation detection) compounds with P0 auto-sync: every synced game automatically checked
  against prep. High leverage, small surface.
- Everything else follows in written order; re-prioritization is the operator's call.

## 7. Risks

- **chess.com may never reopen.** Even the relay is at their mercy; the manual PGN path is the
  permanent fallback. Never let a sync failure degrade the rest of the app (already the design).
- **Lichess puzzle database size**: full dump is multi-GB; must ship per-theme slices fetched on
  demand, cached in IndexedDB — or the client-side model breaks.
- **Scope discipline**: each P1 is a full feature. The PRD is a menu with an order, not a promise
  of simultaneous delivery.
