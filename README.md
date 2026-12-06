# point-and-click-game

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/chipgaodn/point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/chipgaodn/point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**The Last Lighthouse** is a complete point and click game: Pip, the lighthouse keeper's apprentice, must light the great lamp before the ship *Gull* reaches the rocks in the storm. Three rooms, a cat guarding the oil can, a storm lantern for the dark stairs, a brass key for the lamp room door — and a five-minute clock ticking in the HUD. Entry for the [make.fun bounty best-point-and-click-game-20261206-2000](https://make.fun/competitions/best-point-and-click-game-20261206-2000): make the best point and click game.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080

- Click a thing — Pip walks to it and uses it; hover to see what it is
- Click an item in your pockets, then click where to use it (fish on the cat, key on the door, oil and matches on the lamp)
- Click two items together to combine them (matches + storm lantern)
- Click the floor to walk somewhere · Space or click — start / play again · P or Esc — pause

## How it plays

The cottage: talk to old Bram (he remembers what you have done), take the matches from the mantel and a smoked fish from the bucket, feed Mischief the cat to uncover the oil can. The spiral stair: take the storm lantern, light it with a match, and find the brass key glinting on a step in its light. The lamp room: unlock the door, pour the oil, strike a match, turn the lens crank — and the beam sweeps out to sea. Let the clock hit 0:00 and the *Gull* strikes the rocks. A practiced run wins with minutes to spare; a first run reading every line is a race.

## Layout

`game/index.html` is the page; `game/src/` is the game, one job per file (config.js tuning, rooms, hotspots and Bram's lines, random.js seeded RNG, world.js the walk, the inventory, the puzzle chain and the ship's clock, render.js all drawing, the rooms, the character and the panels, input.js mouse + keyboard, shots.js screenshot scenes played through the real rules, main.js the loop). `main.ts` hands the game in (copies `game/` and `screenshots/`, writes `dossier.json` with the vendored make.fun library). `vendor/makefun-game.ts` is the kit's library, unchanged.

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
