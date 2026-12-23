<div align="center">

<img src="public/icon-512.png" width="112" alt="Open Chess" />

# Open Chess

### Serious chess training, free and on your own device.

Stockfish game review, 13 bots with personality, 17 challenge bots, 104,000 puzzles, an opening trainer and lessons.<br/>
In the browser or as an Android app. **No ads, no subscription and no account.**

[![Release](https://img.shields.io/github/v/release/jupiutrera/open-chess?style=for-the-badge&label=version&color=81b64c)](https://github.com/jupiutrera/open-chess/releases/latest)
[![License: GPL v3](https://img.shields.io/badge/license-GPL--3.0-81b64c?style=for-the-badge)](LICENSE)
[![Stars](https://img.shields.io/github/stars/jupiutrera/open-chess?style=for-the-badge&color=f2b43c&label=%E2%AD%90%20stars)](https://github.com/jupiutrera/open-chess/stargazers)
[![Deploy](https://img.shields.io/github/actions/workflow/status/jupiutrera/open-chess/pages.yml?style=for-the-badge&label=web)](https://jupiutrera.github.io/open-chess/)

![Stockfish 19](https://img.shields.io/badge/engine-Stockfish%2019%20WASM-262421?style=flat-square)
![10 languages](https://img.shields.io/badge/languages-10-f2b43c?style=flat-square)
![Offline PWA](https://img.shields.io/badge/PWA-works%20offline-5a0fc8?style=flat-square)
![Android](https://img.shields.io/badge/Android-Capacitor%208-3ddc84?style=flat-square&logo=android&logoColor=white)
![React 19](https://img.shields.io/badge/React%2019-TypeScript-3178c6?style=flat-square&logo=typescript&logoColor=white)

<h3>
  <a href="https://jupiutrera.github.io/open-chess/">▶ Try it now</a> ·
  <a href="https://github.com/jupiutrera/open-chess/releases/latest">📱 Download the APK</a>
</h3>

[Español](README.es.md) · [Features](#-features) · [Screenshots](#-screenshots) · [How it works](#-how-it-works) · [Getting started](#-getting-started) · [Contributing](#-contributing)

<br/>

<img src="docs/screenshots/review.gif" alt="Reviewing Morphy's Opera Game move by move, with every move classified" width="100%" />

</div>

<br/>

<table align="center">
  <tr>
    <td align="center"><b>13 + 17</b><br/><sub>bots and challenges</sub></td>
    <td align="center"><b>104,000</b><br/><sub>Lichess puzzles</sub></td>
    <td align="center"><b>3,865</b><br/><sub>named openings</sub></td>
    <td align="center"><b>16</b><br/><sub>interactive lessons</sub></td>
    <td align="center"><b>10</b><br/><sub>languages</sub></td>
    <td align="center"><b>$0</b><br/><sub>forever</sub></td>
  </tr>
</table>

## 💡 Why

On most chess sites, the tools that actually make you better sit behind a subscription: unlimited game reviews, unlimited puzzles, lessons and an opening trainer. But the engine doing that work, **Stockfish**, is free software and already runs in any browser, and **Lichess** publishes its puzzles and openings as public domain.

Open Chess puts those pieces together in one app with a clean, familiar interface. Everything happens on your device: the analysis, the bots and your data. The one thing it doesn't do is play online against other people.

| | Typical free plan | **Open Chess** |
|---|:---:|:---:|
| Full game review (brilliants, mistakes, accuracy…) | Limited | ✅ **Unlimited** |
| Puzzles and timed puzzle runs | Limited | ✅ **104,000, no limits** |
| Bot assistance (eval, threats, suggestions, engine) | Limited | ✅ **All of it** |
| Repertoire trainer | Paid | ✅ |
| Lessons | Mostly paid | ✅ |
| Works offline | ❌ | ✅ |
| Ads | Yes | ❌ **Never** |
| Your data | On their servers | ✅ **On your device** |

<sub>A rough comparison with the free plans of popular chess sites; their limits change over time.</sub>

## ✨ Features

**🔍 Game review.** Stockfish analyses every move and gives it one of ten labels: brilliant, great, best, excellent, good, book, inaccuracy, mistake, miss and blunder. You get each player's accuracy, an estimated performance and the evaluation graph. It tells you **why** a move was bad (a fork, a pin, a trapped piece, a back-rank mate) and draws the reply it allows. You can see the best move, **retry your mistakes** to learn from them, and **export the review as a vertical video** to share.

**🤖 13 bots with personality.** Pip, the kid who just discovered the knight; Iván, who will sacrifice whatever it takes; Boris, the old-school FIDE master… Each one has a portrait, favourite openings and their own voice: they greet you, react to your captures and blunders, and celebrate (or regret) the result. They play like people, not like a broken engine. And with **clone bots** you can face any chess.com or Lichess player: the clone plays their openings and at their level, from their own games. Even you, a year ago.

**🏆 A league.** Rated games against rivals the app makes up, matched to your rating: each has a name, a face, favourite openings and a style (aggressive, solid, simplifier, tricky). No help, a Glicko rating with its history, and rivals you meet again. They are bots and say so: no one else is online.

**🐟 17 challenges.** Stockfish, but with a silly rule: **Meltfish** loses 50 Elo every move, **Growfish** starts at 0 and climbs, **Envyfish** drops 300 Elo whenever you find the best move, **Drawfish** plays for 0.00, **Checkfish** checks whenever it can, **Greedfish** grabs everything, **Coinfish** picks its n-th best move with probability ½ⁿ, **Yoyofish** swings between 250 and 3200 on every capture, **Copyfish** copies the quality of your last move, **Mirrorfish** mirrors your moves, **Panicfish** gets weaker as its clock runs down, **Grudgefish** hunts the piece type you took from it… The bot's Elo changes live as you play.

**♞ 18 variants.** Other boards, other pieces and other rules, against the same bots at their rating (Fairy-Stockfish plays for them) or with two players on one screen: mini chess (Gardner 5×5, Los Alamos, Microchess), special pieces (Capablanca's chancellor and archbishop, the amazon), uneven armies (Horde, Maharajah, Peasants' revolt) and other ways to win (King of the hill, Three-check, Atomic, Antichess, Racing kings). A variant game gets **the same review** as a standard one, analysed by Fairy-Stockfish: the labels, the accuracy, the graph, the best move and the retries.

**🎯 Five optional helps.** Evaluation bar, threat arrows, suggestion arrows, live move feedback and engine lines. Turn them on before or during a game.

**🧩 Puzzles.** 104,000 Lichess puzzles with Glicko-2 rating, 47 themes, a daily puzzle, **Puzzle Sprint** (3 min, 5 min and survival), **Puzzle Streak** (no clock, each one harder, one miss ends it) and **mistake puzzles** taken from your own reviewed games, which come back for review after 1, 3, 7, 14 and 30 days.

**🩺 Your weak spots.** A profile of the mistakes in your reviewed games, by phase, tactical theme and opening, with a trend over time, the last 30 days against the 30 before, and **a week of puzzles** aimed at what you get wrong most.

**🎯 Daily goals.** Three small goals a day (puzzles, puzzles from your own mistakes and a game against a bot), a streak of days and **badges**, all worked out from your own history, offline.

**📖 Openings.** An explorer with 3,865 named openings, masters and Lichess stats, and a **repertoire trainer** with spaced repetition (SM-2).

**🧠 Analysis.** Live Stockfish with up to three lines, move-by-move ratings, a position editor, and FEN and PGN import and export. The editor takes any amount of material, a board filled with pawns or nine queens a side, and the position can be played against a bot.

**🎓 16 lessons.** Tactics, basic mates and endgames (the opposition, the rule of the square, Lucena and Philidor) that you practise against the engine until they stick.

**📥 Import your games** from chess.com or Lichess by username, or by pasting a PGN. A PGN tagged with one of the app's variants is read with that variant's rules. On Android, another app's **Share** button can send a game or a `.pgn` file straight to the import screen.

**🎨 Your way.** 9 piece sets, 5 boards, light, dark or system theme, 5 recorded sound sets, L-shaped knight arrows and haptics on Android.

**🌍 In your language.** Español, English, Français, Italiano, 中文, 日本語, Polski, Português (Brasil) and Deutsch, including the lessons and everything the bots say. The interface is also in Türkçe.

## 📸 Screenshots

<div align="center">
<img src="docs/screenshots/play-game.png" width="49%" alt="Game against Kira with the eval bar, a suggestion arrow and engine lines" />
<img src="docs/screenshots/play-bots.png" width="49%" alt="Choosing a bot: 13 opponents with portraits and personality" />
<img src="docs/screenshots/review-brilliant.png" width="49%" alt="Review: 13.Rxd7 marked as brilliant" />
<img src="docs/screenshots/puzzle.png" width="49%" alt="Rated puzzle" />
<img src="docs/screenshots/openings.png" width="49%" alt="Opening explorer" />
<img src="docs/screenshots/lessons.png" width="49%" alt="Lessons" />
<br/>
<img src="docs/screenshots/mobile-review.png" width="24%" alt="Review on a phone" />
<img src="docs/screenshots/mobile-home.png" width="24%" alt="Home on a phone" />
<img src="docs/screenshots/mobile-puzzle.png" width="24%" alt="Puzzle on a phone" />
<img src="docs/screenshots/android-analysis.png" width="24%" alt="Analysis in the Android app" />
</div>

## ⚙️ How it works

```mermaid
flowchart LR
  UI["React + chessground<br/>(UI and board)"] --> CJ["chess.js<br/>rules, PGN, FEN"]
  UI --> SF["Stockfish 19 WASM<br/>in Web Workers"]
  UI --> DB[("IndexedDB · Dexie<br/>games, puzzles, repertoire")]
  DB <-.->|optional| SB[("Supabase<br/>sync")]
  UI --> DATA["public/data<br/>puzzles + openings (CC0)"]
  UI -.->|when online| API["Public APIs<br/>chess.com · Lichess"]
```

<details>
<summary><b>The engine</b></summary>

Stockfish 19 (the single-threaded 1.8 MB *lite* build) runs in a Web Worker, so the UI never blocks. It works the same in the browser and inside the Android WebView, with no server. A small UCI client (`src/engine/engine.ts`) queues searches, cancels stale ones and converts scores to White's point of view. In-game helps use their own worker with a per-position cache, so they never slow the bot down. Stockfish only takes material a real game can reach (eight pawns a side, 32 pieces): a board set up by hand with more goes to Fairy-Stockfish, the engine of the variants, through the same client (`src/engine/crowded.ts`), so the bots, the evaluation and the review work there too.

</details>

<details>
<summary><b>Move classification</b></summary>

Each position's evaluation becomes a win probability with Lichess's curve:

```
win% = 50 + 50 · (2 / (1 + e^(-0.00368208 · cp)) − 1)
```

A move's quality depends on how much win probability the mover gives up:

| win% lost | Classification |
|---|---|
| engine's move, or < 0.5 | Best |
| < 2 | Excellent |
| < 5 | Good |
| < 10 | Inaccuracy |
| < 20 | Mistake |
| ≥ 20 | Blunder |

Special cases are detected too: **book** (the position is in the opening book), **forced** (only one legal move), **brilliant** (you give up material and the position stays good), **great** (the only move that keeps the advantage) and **miss** (your opponent erred and you didn't take advantage). **Accuracy** uses Lichess's formula. It all lives in `src/features/review/classify.ts`.

</details>

<details>
<summary><b>The bots</b></summary>

From 1400 Elo up, Stockfish's `UCI_Elo` does the work. Below that Stockfish won't go under 1320, so weaker bots search a few candidate moves at low depth and pick one with a temperature softmax and some randomness. They make human mistakes, not broken-engine ones. Each bot has favourite openings, a conversation style and a portrait whose expression follows the game (`src/features/play/`).

</details>

<details>
<summary><b>Puzzles, data and sync</b></summary>

`scripts/build-puzzles.mjs` streams the Lichess puzzle database (about 300 MB of zstd), keeps the popular puzzles and splits them into files per 100-point band that load on demand. The opening book is available offline from the start, and each puzzle band (plus its two neighbours) is cached as soon as you use it, so you keep puzzles at your level without a connection. Your rating uses **Glicko-2**.

Your data lives in IndexedDB. Every row carries `updatedAt` and a soft delete, so the optional Supabase sync is a simple last-write-wins with per-user RLS: the server ignores any write older than the one it holds, and changes are pulled by a server-side sequence. The device's modification time wins, so a badly skewed clock can let the wrong change win. Without Supabase configured, nothing is sent anywhere.

</details>

## 🚀 Getting started

You need Node 24 or later.

```bash
git clone https://github.com/jupiutrera/open-chess.git
cd open-chess
npm install          # also copies Stockfish into public/stockfish
npm run dev          # http://localhost:5173
```

| Command | What it does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Production (PWA) build into `dist/` |
| `npm test` | Unit tests: classification, accuracy, Glicko, lessons, translations |
| `npm run e2e` | Browser tests with Playwright |
| `npm run data:puzzles` | Rebuild the puzzles from Lichess |
| `npm run data:openings` | Rebuild the openings from lichess-org/chess-openings |
| `npm run data:avatars` | Generate the bot portraits |
| `npm run data:sounds` | Download and convert the sound sets (needs ffmpeg) |
| `node scripts/screenshots.mjs --gif` | Regenerate this README's screenshots and GIF |

<details>
<summary><b>📱 Android APK</b></summary>

You also need JDK 21 and the Android SDK. The APK runs on Android 8.0 or later.

```bash
npm run android                      # web build + sync into the Android project
cd android && ./gradlew assembleDebug
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

For a signed release, create a keystore and point to it from `android/keystore.properties` (git-ignored):

```properties
storeFile=/path/to/open-chess.jks
storePassword=…
keyAlias=open-chess
keyPassword=…
```

then run `./gradlew assembleRelease`. Back the keystore up: if it's lost, nobody can update the installed app. Releases are cut by release-please: merging its release PR tags the version, publishes the release and runs `android-release.yml`, which builds the signed APK and attaches it; it needs the `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` and `ANDROID_KEY_PASSWORD` secrets.

</details>

<details>
<summary><b>🔄 Sync across devices (Supabase)</b></summary>

1. Create a free project at [supabase.com](https://supabase.com).
2. Run the migrations in [`supabase/migrations/`](supabase/migrations/) in order in the SQL editor. If you already used sync, run only the new ones.
3. Under *Authentication*, enable Email (magic link) and optionally Google. Add the app URL to *Redirect URLs*.
4. Copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.

> [!IMPORTANT]
> The public build has no sync and collects no personal data. If you deploy sync for other people, their email addresses and games are stored in your Supabase project and you are the data controller: publish a privacy policy and meet the GDPR (or your local law).

</details>

<details>
<summary><b>📊 Lichess explorer stats</b></summary>

The Lichess opening explorer API needs a personal token. Create one with no scopes at <https://lichess.org/account/oauth/token> and paste it in **Settings**. Without a token the explorer still works from the local opening book.

</details>

<details>
<summary><b>🗂️ Code layout</b></summary>

```
src/
  engine/      Stockfish UCI client
  chess/       helpers, sounds, clock, game state
  board/       board, eval bar, move list, result marks
  features/
    play/      bots, portraits, chat, helps, games
    review/    analysis, classification, accuracy, review UI
    puzzles/   data, Glicko-2, puzzles, Rush
    openings/  book, explorer, repertoire (SM-2)
    lessons/   lessons and player
    analysis/  analysis board and editor
    import/    chess.com, Lichess, PGN
    profile/   profile, games, settings
  db/          Dexie (IndexedDB)
  sync/        Supabase and backups
  i18n/        10 languages + lesson and bot translations
android/       Capacitor project
scripts/       data, portraits, sounds and screenshots
```

</details>

## 🤝 Contributing

Contributions are welcome: new lessons, more bots, **translations into other languages**, better classification… Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a PR.

- Lessons are data in `src/features/lessons/lessonData.ts`, and a test checks that every move in them is legal.
- To add a language, copy `src/i18n/en.json` and `src/i18n/content/fr.json` and register it as CONTRIBUTING describes. A test checks that no key is missing.

Most of the code is written by coding agents. [How Open Chess is built with coding agents](docs/built-with-agents.md) explains the method, and [AGENTS.md](AGENTS.md) has the rules they follow.

## 📜 Credits and licences

Open Chess is **GPL-3.0-or-later** and builds on:

| Resource | Author | Licence |
|---|---|---|
| [Stockfish](https://stockfishchess.org) / [stockfish.js](https://github.com/nmrugg/stockfish.js) | Stockfish team, Nathan Rugg | GPL-3.0 |
| [chessground](https://github.com/lichess-org/chessground) | Lichess | GPL-3.0 |
| [chess.js](https://github.com/jhlywa/chess.js) | Jeff Hlywa | BSD-2 |
| [Puzzle database](https://database.lichess.org/#puzzles) and [chess-openings](https://github.com/lichess-org/chess-openings) | Lichess | CC0 |
| Staunty, Fresca, Tatiana, Maestro, Cardinal, Gioco pieces | sadsnake1 | CC BY-NC-SA 4.0 |
| California pieces | Jerry S. | CC BY-NC-SA 4.0 |
| Chessnut pieces | Alexis Luengas | Apache-2.0 |
| cburnett pieces | Colin M.L. Burnett | GPL-2.0+ |
| Bot portraits, [Open Peeps](https://www.dicebear.com/styles/open-peeps/) style via [DiceBear](https://www.dicebear.com) | Pablo Stanley | CC0 1.0 |
| Stockfish portrait, [photo of an Atlantic cod](https://commons.wikimedia.org/wiki/File:Gadus_morhua_2.jpg) | NOAA FishWatch | Public domain |
| "Wood" sounds | [pychess](https://github.com/pychess/pychess) | GPL-3.0 |
| SFX, Piano, NES and Futuristic sounds | Enigmahack, via [Lichess](https://github.com/lichess-org/lila) | AGPL-3.0+ |
| [Phosphor](https://phosphoricons.com) icons | Phosphor | MIT |
| [Geist](https://vercel.com/font) font | Vercel | OFL-1.1 |

> [!NOTE]
> The GPL-3.0 covers the code. The assets above keep their own licences, and each set's folder carries its licence file (`src/assets/pieces/*/LICENSE.md`, `public/sounds/*/LICENSE.md`). Several piece sets are **non-commercial** (CC BY-NC-SA) and are not under the GPL: Open Chess is and will stay free, but if you fork it for commercial use, remove or replace them.

Open Chess is an independent project, not affiliated with or endorsed by chess.com or Lichess. Their names are used only to describe compatibility (importing your games) and the open data the app relies on.

<div align="center">
<br/>

**If Open Chess saves you a subscription, give the repo a ⭐.**<br/>
<sub>It helps more people find a way to train without paying.</sub>

</div>
