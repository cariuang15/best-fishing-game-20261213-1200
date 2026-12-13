# Build report — Senja di Dermaga (Dusk at the Jetty)

Entry for make.fun `best-fishing-game-20261213-1200` ($100, 50 paid
places, deadline 14 Dec 2026 19:00 WIB). Account @warisan, GitHub
cariuang15 only. Anchor run from this repo before the first file
write, 13 Dec 2026 19:27 WIB. Dani approved passing this bounty's
security flag at 19:26 WIB (this bounty only).

## Kit

- Fresh kit downloaded to a file first (site level 198), extracted to
  a separate directory; all 24 kit files verified against kit.json
  hashes, 0 mismatches.
- `vendor/makefun-game.ts`, `main.ts`, `serve.ts` copied unchanged.

## What was built

A complete original fishing game, all art drawn in code, all sound
synthesised in WebAudio, no libraries, no network:

- **Cast** — hold SPACE/mouse to charge power with an oscillating
  meter, release to throw; deeper water holds rarer fish.
- **Bite** — a fish shadow swims to the bobber; press inside the
  0.95s window when it dives.
- **Reel** — tension-needle fight: hold to reel, release to ease,
  keep the needle in the green; slack loses the fish, red snaps.
- **Eight species** with rarity, weight ranges and coin prices, up
  to the glowing Lantern Leviathan; every catch weighed, counted in
  the HUD and sold.
- **Jetty shop** (keys 1/2/3): Bamboo Rod+, Glow Bait, Jetty Lamp.
- **Catch log** itemises the day by species, total kg, best catch,
  coins and a verdict against the 900-coin goal.
- Painted dusk scene: gradient sky, sun glitter, hills, pagoda,
  birds, jetty, lantern, angler, ambient fish, ripples, particles.

## Local checks

- Node simulation: 30 scripted casts → 30 caught, 2,082 coins,
  summary and shop purchase verified.
- Headless Chromium screenshots (1280×720 JPEG, 105–113 KiB):
  title, deep cast waiting, Leviathan tension fight, catch log.
- `MAKEFUN_OUTPUT_DIR` run: dossier 634,472 bytes (cap 1,572,864),
  no refusal. `grep` over `game/`: no `http`.
