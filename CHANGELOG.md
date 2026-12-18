# Changelog

## [0.16.0](https://github.com/jupiutrera/open-chess/compare/v0.15.1...v0.16.0) (2026-12-18)


### Features

* The app is available in Brazilian Portuguese ([#107](https://github.com/jupiutrera/open-chess/issues/107)) ([7718143](https://github.com/jupiutrera/open-chess/commit/7718143af6c3b1aa1ba79fc63e62e0bdda7b3119))


### Bug fixes

* Importing from chess.com only follows chess.com's own monthly archive links ([#126](https://github.com/jupiutrera/open-chess/issues/126)) ([fcce5ca](https://github.com/jupiutrera/open-chess/commit/fcce5ca6ad9254244321a8ae65c0a7843a7af6ac)), refs [#118](https://github.com/jupiutrera/open-chess/issues/118)
* Messages that come up while a sheet or dialog is open are shown on top of it ([#105](https://github.com/jupiutrera/open-chess/issues/105)) ([9662a7c](https://github.com/jupiutrera/open-chess/commit/9662a7cade35bd7831e96f6d3507a274e3a44038))
* Move grades are no longer taken from searches another search interrupted ([#119](https://github.com/jupiutrera/open-chess/issues/119)) ([ed45659](https://github.com/jupiutrera/open-chess/commit/ed45659d54c1374b5657c3296938b3d1a6a26c2a)), refs [#111](https://github.com/jupiutrera/open-chess/issues/111)
* Opening another clone's game no longer plays the previous clone ([#123](https://github.com/jupiutrera/open-chess/issues/123)) ([fe73867](https://github.com/jupiutrera/open-chess/commit/fe738674e8df7179d23de363d53200b94c48ea19)), refs [#115](https://github.com/jupiutrera/open-chess/issues/115)
* Sync no longer loses changes made around a push or after the clock changes ([#124](https://github.com/jupiutrera/open-chess/issues/124)) ([930f608](https://github.com/jupiutrera/open-chess/commit/930f6085fdca79d8e1e2c579edd483f12d7c66d3)), refs [#116](https://github.com/jupiutrera/open-chess/issues/116)


### Performance

* The record against a bot shows up at once with a long game history ([#120](https://github.com/jupiutrera/open-chess/issues/120)) ([d63a29a](https://github.com/jupiutrera/open-chess/commit/d63a29a86d9906c3851e433ca74b1fd04a771f33)), refs [#112](https://github.com/jupiutrera/open-chess/issues/112)

## [0.15.1](https://github.com/jupiutrera/open-chess/compare/v0.15.0...v0.15.1) (2026-12-13)


### Bug fixes

* A board set up with any number of pieces can be saved and played against a bot ([#103](https://github.com/jupiutrera/open-chess/issues/103)) ([aa5f8ec](https://github.com/jupiutrera/open-chess/commit/aa5f8ec452fac6a0d916486058e6076664546f3e))

## [0.15.0](https://github.com/jupiutrera/open-chess/compare/v0.14.0...v0.15.0) (2026-12-13)


### Features

* Variant games get the same review as standard games ([#96](https://github.com/jupiutrera/open-chess/issues/96)) ([f830711](https://github.com/jupiutrera/open-chess/commit/f830711f0342e81a146f567db6588894e5987ecb))


### Bug fixes

* Bot, two-player and variant games behave alike while playing ([#102](https://github.com/jupiutrera/open-chess/issues/102)) ([ff1ace1](https://github.com/jupiutrera/open-chess/commit/ff1ace11e8e2b255bacd85064c6a0aecfca62de7))
* Game review and the analysis board work alike ([#100](https://github.com/jupiutrera/open-chess/issues/100)) ([47e5af1](https://github.com/jupiutrera/open-chess/commit/47e5af14fda837adcf5c518b0e63c4a9a5194679))
* Hub pages share their headings, empty states, error notices and tabs ([#101](https://github.com/jupiutrera/open-chess/issues/101)) ([ec2b47b](https://github.com/jupiutrera/open-chess/commit/ec2b47bd3fcc7d5a1b602af355caa5fb018e6f26))
* Puzzle, lesson and opening trainers behave alike ([#98](https://github.com/jupiutrera/open-chess/issues/98)) ([adb1d1e](https://github.com/jupiutrera/open-chess/commit/adb1d1ee418b2e99f365778bcacd310f220fb7af))
* Setting up a game works the same in Play, Variants, Two players and League ([#99](https://github.com/jupiutrera/open-chess/issues/99)) ([6ec35ab](https://github.com/jupiutrera/open-chess/commit/6ec35aba12c1f4305810d58eb3cb21df087e87a8))

## [0.14.0](https://github.com/jupiutrera/open-chess/compare/v0.13.2...v0.14.0) (2026-12-13)


### ⚠ BREAKING CHANGES

* The Android app moves to Capacitor 9 and needs Android 8.0 or later ([#94](https://github.com/jupiutrera/open-chess/issues/94))

### Build

* The Android app moves to Capacitor 9 and needs Android 8.0 or later ([#94](https://github.com/jupiutrera/open-chess/issues/94)) ([5fe5e67](https://github.com/jupiutrera/open-chess/commit/5fe5e67ccd94a8ea9204c671e5469f3fddda9c64))

## [0.13.2](https://github.com/jupiutrera/open-chess/compare/v0.13.1...v0.13.2) (2026-12-13)


### Bug fixes

* Settings are kept after reloading the app ([#91](https://github.com/jupiutrera/open-chess/issues/91)) ([aeb538b](https://github.com/jupiutrera/open-chess/commit/aeb538b590725c5a9e82669e4e4cf5ad4ef4ce59))
* The Elo change of a challenge bot shows a proper minus sign ([#90](https://github.com/jupiutrera/open-chess/issues/90)) ([16a4b92](https://github.com/jupiutrera/open-chess/commit/16a4b923e0c7440e8d58ae3c9bf9e645b69f9655)), closes [#85](https://github.com/jupiutrera/open-chess/issues/85)

## [0.13.1](https://github.com/jupiutrera/open-chess/compare/v0.13.0...v0.13.1) (2026-12-04)


### Bug fixes

* The move grade shows on the board while playing ([#82](https://github.com/jupiutrera/open-chess/issues/82)) ([1f55c79](https://github.com/jupiutrera/open-chess/commit/1f55c79fe99547e95c1f26004ea482fc1e789440))

## [0.13.0](https://github.com/jupiutrera/open-chess/compare/v0.12.0...v0.13.0) (2026-12-04)


### Features

* Variant games have the eval bar, move feedback and suggestions ([#81](https://github.com/jupiutrera/open-chess/issues/81)) ([396dc33](https://github.com/jupiutrera/open-chess/commit/396dc33b55c713c91766aad78f3703fee07895bd))


### Bug fixes

* Move feedback during a game matches the game review ([#79](https://github.com/jupiutrera/open-chess/issues/79)) ([a3e9d97](https://github.com/jupiutrera/open-chess/commit/a3e9d97321cc5982324bc4c826366ead9e34b00d))

## [0.12.0](https://github.com/jupiutrera/open-chess/compare/v0.11.0...v0.12.0) (2026-12-04)


### Features

* League and variants are easy to reach, and variant games play like normal games ([#77](https://github.com/jupiutrera/open-chess/issues/77)) ([d04a0b3](https://github.com/jupiutrera/open-chess/commit/d04a0b385a4736b9854c73ef7ed485412b2341df))

## [0.11.0](https://github.com/jupiutrera/open-chess/compare/v0.10.0...v0.11.0) (2026-12-03)


### Features

* Daily goals with a streak and badges, and your last 30 days on the weak spots page ([#70](https://github.com/jupiutrera/open-chess/issues/70)) ([be9b95f](https://github.com/jupiutrera/open-chess/commit/be9b95f92ba7beb0605061caf22cac1f8e5e067e))
* On Android, a game shared from another app opens in the import screen ([#71](https://github.com/jupiutrera/open-chess/issues/71)) ([7b35920](https://github.com/jupiutrera/open-chess/commit/7b35920a6a68cb31905cff017974c4940596744b))
* Your own mistakes come back for review after 1, 3, 7, 14 and 30 days ([#69](https://github.com/jupiutrera/open-chess/issues/69)) ([d4ef829](https://github.com/jupiutrera/open-chess/commit/d4ef829ce40e7c2bdf0fbde904ea91b0dd45ee1d))


### Bug fixes

* A winning move no longer counts in a mistake puzzle when there was a forced mate ([#68](https://github.com/jupiutrera/open-chess/issues/68)) ([a2ddc4f](https://github.com/jupiutrera/open-chess/commit/a2ddc4fe95ec35eca5708deb9c1d7b6fa6524cc5))


### Performance

* The app is ready to work offline a few seconds after the first visit, not a minute ([#64](https://github.com/jupiutrera/open-chess/issues/64)) ([aac2362](https://github.com/jupiutrera/open-chess/commit/aac2362b3a8a008a64462109f15fb017c9393bd2))

## [0.10.0](https://github.com/jupiutrera/open-chess/compare/v0.9.1...v0.10.0) (2026-12-03)


### Features

* The interface is available in Turkish ([#62](https://github.com/jupiutrera/open-chess/issues/62)) ([598bead](https://github.com/jupiutrera/open-chess/commit/598bead9bc52c81a4ab2a28b27251674080db704))

## [0.9.1](https://github.com/jupiutrera/open-chess/compare/v0.9.0...v0.9.1) (2026-11-16)


### Bug fixes

* Variants look like the rest of the app: you pick one of the usual bots by its rating and promote on the board ([#58](https://github.com/jupiutrera/open-chess/issues/58)) ([208fafa](https://github.com/jupiutrera/open-chess/commit/208fafaf4a3ede9488adb816b5571764311e7ae1))

## [0.9.0](https://github.com/jupiutrera/open-chess/compare/v0.8.0...v0.9.0) (2026-11-16)


### Features

* add complete Polish localization ([#52](https://github.com/jupiutrera/open-chess/issues/52)) ([b6e5815](https://github.com/jupiutrera/open-chess/commit/b6e58159571022e74b7978700a96f17a72918fc5))
* Chess variants against their own engine: mini boards, special pieces, uneven armies and other rules ([#55](https://github.com/jupiutrera/open-chess/issues/55)) ([e6ef125](https://github.com/jupiutrera/open-chess/commit/e6ef125075b458de1010c573d2eb27f348df9a30))


### Bug fixes

* A saved game is never replaced without asking, pages open at the top, and smaller fixes while playing ([#56](https://github.com/jupiutrera/open-chess/issues/56)) ([e4beb54](https://github.com/jupiutrera/open-chess/commit/e4beb542b1b8b067a8afb34e4378de8b6dc74b71))
* Reviews survive a clone being built, rare puzzle themes are found at any rating, and PGN imports read more dates and files ([#57](https://github.com/jupiutrera/open-chess/issues/57)) ([576b8a8](https://github.com/jupiutrera/open-chess/commit/576b8a890163ece824fe3876a82d705461dca762))

## [0.8.0](https://github.com/jupiutrera/open-chess/compare/v0.7.0...v0.8.0) (2026-11-03)


### Features

* A league of generated rivals with a rating of its own ([#48](https://github.com/jupiutrera/open-chess/issues/48)) ([4a792c2](https://github.com/jupiutrera/open-chess/commit/4a792c24b6aeee74ce1eb6ecee7de29c7b7f3d1c))
* Exported videos show where to get the app ([#43](https://github.com/jupiutrera/open-chess/issues/43)) ([961e373](https://github.com/jupiutrera/open-chess/commit/961e373ccd73eda7480b725a28577b7cbf902922))
* Several moves can be premoved while the bot thinks ([#46](https://github.com/jupiutrera/open-chess/issues/46)) ([eccc237](https://github.com/jupiutrera/open-chess/commit/eccc237a31db990abb0b396455056c25750d90d0))
* Some bots have a playing style: aggressive, solid, simplifier or tricky ([#47](https://github.com/jupiutrera/open-chess/issues/47)) ([9acffbd](https://github.com/jupiutrera/open-chess/commit/9acffbd351976d0dd883c12adf16c5f1212885ae))

## [0.7.0](https://github.com/jupiutrera/open-chess/compare/v0.6.0...v0.7.0) (2026-10-30)


### Features

* Shared links show a preview, and the app links to its source code ([#40](https://github.com/jupiutrera/open-chess/issues/40)) ([bcfcd47](https://github.com/jupiutrera/open-chess/commit/bcfcd4704f27b7edbf2c22e076f5da9a2360e534))

## [0.6.0](https://github.com/jupiutrera/open-chess/compare/v0.5.0...v0.6.0) (2026-10-30)


### Features

* Clone bots play like any player, from their own games ([#38](https://github.com/jupiutrera/open-chess/issues/38)) ([f0c12c8](https://github.com/jupiutrera/open-chess/commit/f0c12c8dc4e1d0c40aa95f62fc4f53a726029392))
* Four endgame lessons teach the opposition, the square, Lucena and Philidor ([#35](https://github.com/jupiutrera/open-chess/issues/35)) ([ffdfe8d](https://github.com/jupiutrera/open-chess/commit/ffdfe8d1907b2897304131a0b326687022dd2d03))
* Game review explains forks, pins, trapped pieces and back-rank mates ([#34](https://github.com/jupiutrera/open-chess/issues/34)) ([646c264](https://github.com/jupiutrera/open-chess/commit/646c2646c6aaf57ca0b99b55a1cb0b6707899d57))
* Reviewed games export as a vertical video ([#39](https://github.com/jupiutrera/open-chess/issues/39)) ([7d8d0bf](https://github.com/jupiutrera/open-chess/commit/7d8d0bf3023b49f3c6ba19b18a4e19360e6eca20))
* Three new challenges: Mirrorfish, Panicfish and Grudgefish ([#36](https://github.com/jupiutrera/open-chess/issues/36)) ([9388249](https://github.com/jupiutrera/open-chess/commit/938824932418f4a18a81934c86cbd6392a7e3f43))
* Your weak spots: a profile of your mistakes and a weekly puzzle plan ([#37](https://github.com/jupiutrera/open-chess/issues/37)) ([5ec2d2f](https://github.com/jupiutrera/open-chess/commit/5ec2d2f82093cba661e23744383c3b05daff075c))


### Bug fixes

* Bot speech no longer covers the board and the play screen fits without scrolling ([#32](https://github.com/jupiutrera/open-chess/issues/32)) ([dd10071](https://github.com/jupiutrera/open-chess/commit/dd100719f3f5fccfe484cdd9521ea47aa871631f))

## [0.5.0](https://github.com/jupiutrera/open-chess/compare/v0.4.3...v0.5.0) (2026-10-28)


### Features

* A new tactics lesson teaches pins ([#30](https://github.com/jupiutrera/open-chess/issues/30)) ([54ae5a3](https://github.com/jupiutrera/open-chess/commit/54ae5a3017a58071951cee0f14120b2fa97f6dad))

## Changelog

Changes are listed from version 0.4.3 on, written by release-please from the Conventional Commit titles merged into `main`. Earlier versions are on the [releases page](https://github.com/jupiutrera/open-chess/releases).
