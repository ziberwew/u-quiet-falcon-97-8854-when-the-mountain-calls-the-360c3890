# Call of the Nine Saddles — an ASCII roguelike

[![make.fun competition](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890.svg)](https://make.fun/competitions/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![rank](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/ziberwew/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/rank.svg)](https://make.fun/competitions/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![reward](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/ziberwew/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/reward.svg)](https://make.fun/competitions/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)

A seeded mountain pass of **9 connected regions**, one `@` adventurer on
keyboard turns, and exactly **one quest per seed** — recover the relic, break
the curse, or drive out the beast — with a true clue, gear that gates danger,
and a pass that changes on the way back. Death ends the run with an outcome
report. Built for the make.fun bounty
[When the Mountain Calls: The ASCII Roguelike](https://make.fun/competitions/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890).

## What's inside

- **9 named regions** on one legible ASCII map (numbered 1–9, tinted), seeded
  trails, crags, pines, rivers and chasms.
- **20 gear items, 6 pack slots**: crampons/lantern/rope/salt/cloak open ice,
  dark, chasm, curse and wind gates; choosing gear is choosing risk.
- **18 foe kinds** with telegraphed intents (POUNCE / GRAZE / HOWL). Every
  ordinary encounter is a stance choice — PRESS / BRACE / SLIP AWAY / USE GEAR —
  priced by terrain, intent and carried gear, with predictions shown.
- **Wind Ledger**: an honest 3-turn weather forecast (gust, whiteout, thaw)
  that really moves, hides and bites.
- **Anchors & the changed return**: set up to 3 anchors outbound; after the
  quest, avalanche seals the middle trail, the river rises, foes migrate —
  red tiles mark what changed — and you must still reach `E` alive.
- **4 shrines**, warmth/supplies pressure, score and outcome report.

## Play

Open `game/index.html` in a desktop browser (offline, no network), or serve
the folder with any static server. Move with WASD/arrows, bump a foe to fight,
`1–4` choose a stance, `G` take gear, `A` set an anchor, `.` wait, `R` new
run, `N` new seed. Add `?seed=YOUR-SEED` for a specific pass.

## Structure

`game/src/` is split by job: `rng.js` (seeded randomness), `data.js`
(regions/gear/foes/quests), `world.js` (pass generation + return transform),
`combat.js` (intent × stance encounters), `weather.js` (Wind Ledger),
`render.js` (map + panel), `input.js` (keyboard), `shots.js` (screenshot
staging), `main.js` (run orchestration). `main.ts` hands the entry in:
copies `game/` + `screenshots/` to `/output` and writes `dossier.json` with
the vendored make.fun library.

ASCII art and code: Freya (@wew-ziber), original — no external assets.
MIT licensed; see `LICENSE`.
