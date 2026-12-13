# Senja di Dermaga — Dusk at the Jetty

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/cariuang15/best-fishing-game-20261213-1200/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/cariuang15/best-fishing-game-20261213-1200/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

One dusk on a wooden jetty, made for the make.fun bounty
**best-fishing-game-20261213-1200** ($100, 50 paid places). Eight fish
worth chasing — from mudskippers to the Lantern Leviathan — in a
three-minute sunset session: cast deep, strike the bite, fight the
tension needle, sell every catch at the jetty shop, and read what the
day was worth in the catch log.

## Play

Serve it locally, then open http://localhost:8080:

```
node serve.ts
```

- **Cast** — hold SPACE or mouse to charge power (shallow → deep),
  release to throw. Deeper water holds rarer, heavier fish.
- **Strike** — press the instant the bobber dives and the "!" flashes.
- **Reel** — hold to reel in, release to ease off; keep the tension
  needle in the green. Slack loses the fish, red snaps the line.
- **Shop** — keys 1/2/3 buy Bamboo Rod+ (wider green), Glow Bait
  (rarer fish, faster bites), Jetty Lamp (+45s of dusk).
- **Log** — L opens the catch log any time; it also ends the day.
- P pause · M mute · R fish another dusk.

Every catch is weighed, counted in the HUD, sold for coins, and
itemised by species in the end-of-day log with the day's best catch
and a verdict against the 900-coin goal.

`?shot=title|cast|reel|log&seed=20261213` stages a screenshot scene;
`shots.json` lists the four entry screenshots.

## How it is built

Plain static files, no libraries, no network requests, all art drawn
and all sound synthesised in code:

- `game/src/world.js` — pure simulation: cast physics, bite timing,
  tension reeling, species/rarity table, shop, day timer, catch log
- `game/src/render.js` — painted dusk: gradient sky, sun glitter on
  water, hills, pagoda, jetty, angler, fish with rarity glow, HUD
- `game/src/config.js` — species, prices, upgrades, constants
- `game/src/input.js`, `audio.js`, `shots.js`, `random.js`, `main.js`
- `main.ts` / `serve.ts` / `vendor/makefun-game.ts` — kit hand-in

Screenshots show the title over the dusk jetty, a deep cast with a
fish shadow closing on the bobber, a Lantern Leviathan tension
fight, and the end-of-day catch log. See `BUILD-REPORT.md` for the
local verification record.
