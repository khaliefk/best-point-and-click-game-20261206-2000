# Mara and the Sunken Bell

A point-and-click game about a dead pier lantern, a bell that lost its voice, and a dawn ferry coming down a dark channel.

Mara, a lantern-keeper's apprentice at a floating night market, has one rising tide to fix both. The lantern needs a dry wick and oil. The bell needs its brass clapper, lost under the pier. Pak Ranu the ferryman holds the dry matches, and he remembers what Mara tells him, including the things that are not true.

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/khaliefk/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/khaliefk/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

Bounty: [Make the best point and click game on make.fun](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

## How to play

- Click to walk. Click glowing spots to use them; the cursor names the verb first.
- Click an inventory object to hold it, then click where it belongs.
- WASD or arrow keys walk, E interacts with the nearest hotspot, 1-6 hold objects, Esc closes talk, H asks for a hint, R restarts.
- The tide meter rises in real time, and wrong guesses cost tide. Light the lantern, fit the clapper, ring the bell before the meter fills.

## Run it

Serve the game folder with any static server, or:

```
node serve.ts
```

Then open the printed localhost address. The entry hand-in program is `main.ts`:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/` plain static files, no build step, no network requests, no libraries. Everything is drawn with canvas paths and sounded with WebAudio oscillators.
- `game/src/` one job per file: `config`, `state`, `scenes`, `dialogue`, `inventory`, `input`, `audio`, `characters`, `render`, `ui`, `shots`, `main`.
- `screenshots/` real renders of the game in a headless browser.
- `vendor/makefun-game.ts` the make.fun kit library, unchanged.

MIT licensed. See `LICENSE`.
