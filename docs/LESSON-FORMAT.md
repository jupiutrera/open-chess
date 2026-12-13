# Lesson format v2 — principle first, then reps

Audit (2026-12-13, all 315 lessons): average 9 steps per lesson (max 25), 294 of 315 end in a
quiz, step text averages 20 words (p90 37, max 65). The dominant template is: watch a walk
lead-in nobody asked for, read two concept walls, play one puzzle, answer a quiz that re-asks
the concept in words. That teaches the move from one particular game, repeats the same question,
and buries the idea under history and filler moves. For ADHD learners it is exactly backwards:
text first, action late, repetition without variation.

## The format

One lesson = one principle, taught in about two minutes, then reps that vary. No exceptions for
length: if a lesson needs more, it is two lessons.

1. **Principle** (concept, one board, one line). The pattern position with marks/arrows only:
   what to look for, in at most ~15 words. No history, no names-dropping, no lead-in walk.
   Settled positions only — the viewer sees the finished geometry.
2. **Try it** (puzzle). The core move type from a real position. Short prompt (one imperative).
   The `why` names the principle again in at most two short sentences and the concrete line.
   After the teaching move, the player automatically plays the next 2–3 moves — the moves that
   were actually played when the lesson comes from a real game (authored `cont` on the puzzle
   step), otherwise the engine's best — so the lesson ends on a position that makes sense
   (a promotion nobody can just take: cxd1=Q+ Qxd1 Qa5+ shows why the decoy promotion wins).
3. **Land it** (watch walk). The continuation played out move by move — the moves actually
   played when the lesson comes from a real game, otherwise the engine's best — stepped
   manually forward and back at the learner's pace, each ply carrying its logic note. Board
   orientation never flips inside a lesson; explanation steps always show the learner's side.
   Nothing in a lesson auto-advances: the learner reads, absorbs, and presses Next.
4. **Reps** (post-lesson drills, immediate): 5–10 similar positions — mirrors of the lesson's own
   puzzles (one per puzzle, same colour to move) plus real puzzles from same-teacher /
   same-system / same-category lessons. Each position asked once; misses come back tomorrow via
   spaced repetition, never again in the same round. No quizzes in drills.

## Rules

- Text budget: principle ≤15 words, prompt ≤10, why ≤30, landing ≤15 (English; other languages
  follow the code via content overlays). If it needs more words, it is a second principle.
- One idea per lesson. Principles, not moves: "a trapped king beats a piece", "rook behind the
  passed pawn", "trade when the defender is pinned" — the game is the example, never the content.
- Visual first: marks and arrows carry the teaching; text labels what the marks already show.
- No filler: no walk lead-ins that do not teach the principle, no recap quiz that re-asks the
  concept in words, no question asked twice in a round.
- First action within one tap: step 1 is seen, step 2 is played. Reading is the reward, not the gate.
- Systems/opening lessons keep their walk-as-setup only where the walk IS the principle (the
  setup moves); even there: principle line first, then play the line, then reps.

## Reference implementation

`tal-school-sacrifice` (Tal's School: the knight sacrifice) — 3 steps: Principle, Try, Land,
then immediate drills. Rollout: rewrite lesson families to this template in batches, verifying
each with `scripts/check-lessons.mts` (engine + overlays) and the full test suite.
