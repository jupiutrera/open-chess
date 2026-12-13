# String rewrites in lesson sources

Standing rule (also in AGENTS.md, "Tooling gotchas"): scripted rewrites of
localized strings must respect the quoting of the target file, and the tree
must be typechecked before the next batch of edits.

## The three forms in the lesson sources

Lesson text lives in `l(...)` calls with three layouts:

- single line, single quotes: `l('Black jumped to e4 early.', 'Las negras…')`
- single line, double quotes: `l("Your move. Take the knight.", "Tu turno…")`
- multiline, single quotes: `l(` newline `'English…'`, newline `'Español…'`, newline `)`

A regex anchored on the English text must tolerate all three (whitespace and
newlines between tokens), and the replacement must reproduce the layout it
matched.

## The failure this prevents

Inserting the word `wall's` (ASCII apostrophe) into a single-quoted string
without escaping ends the string early and the file stops parsing. This
happened in `src/features/lessons/systems/stonewall.ts` during the prompt
sweep: one word, 24 typecheck errors. The surrounding file already used the
curly apostrophe `’` in its other strings.

## Checklist for scripted rewrites

1. Identify the quote character at each anchor before writing the script.
2. Escape that quote character in every inserted string, or use `’`.
3. Dry-run first: report anchor hit counts and require exactly 1 per anchor
   before writing anything.
4. Apply, then run `npm run typecheck` immediately. Do not stack another
   batch of string edits on an unchecked tree.
5. JSON overlays (`src/i18n/content/`, `content-staging/`) are written with
   `json.dumps`, which handles quotes correctly; the risk is only in TS
   source literals.
