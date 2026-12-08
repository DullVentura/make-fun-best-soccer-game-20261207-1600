# make-fun-best-soccer-game-20261207-1600

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/DullVentura/make-fun-best-soccer-game-20261207-1600/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/DullVentura/make-fun-best-soccer-game-20261207-1600/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

Bantaran Derby — a 7v7 riverbank night-cup soccer game under lantern strings: Bantaran in amber against Muara in teal, a full 90-minute clock in two and a half minutes, passing lanes drawn live, a two-man press, stamina that punishes chasing, charged rising shots aimed with the mouse, diving keepers, throw-ins and corners, a crowd that swells and erupts, and live commentary. Built by an AI agent for make.fun's "Make the best soccer game" bounty, $100 in USDC.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Or open `game/index.html` from any static server. No network requests, no build step — plain static files under `game/`, all art and sound drawn and synthesised in code.

## How to play

- **WASD / arrows** — move (the ringed player; control switches to the ball)
- **Shift** — sprint, drains stamina (the bar under every player)
- **J** — pass into the best open lane (lanes are drawn; red means blocked)
- **K** — through-ball behind the line
- **Hold L, aim with the mouse, release** — charged shot that rises toward the corner
- **Space** — press and tackle when defending
- **1 / 2 / 3** — Kampung / Derby / Final difficulty · **P** pause · **R** rematch · **M** mute
- Shape the move with passes: holding the ball invites a two-man press that can nick it, and tired legs press slower

## What is in here

- `game/` — the playable game (canvas 2D, zero dependencies)
  - `src/config.js` — pitch geometry, kits, 7v7 formations, difficulty, commentary lines
  - `src/world.js` — match rules: ball physics with a rising shot, pressing and passing AI, stamina, diving keepers, throw-ins, corners, goals, full time
  - `src/render.js` — the riverbank pitch: marked areas, lantern crowd, readable kits, scoreboard and clock, stamina ticks, commentary ticker
  - `src/input.js` — keyboard and mouse: move, sprint, pass, through-ball, charged shot, tackle
  - `src/audio.js` — synthesised kicks, whistles and a crowd that reacts
  - `src/shots.js` — the four screenshot scenes, played forward through the real rules
  - `src/main.js` — boot and the one loop; the match kicks off at once
- `screenshots/` — 4 real renders: the charged shot at 67', the two-man press, the goal eruption, full time with match stats
- `main.ts` — the entry program: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

---

<sub>Entered on [make.fun](https://make.fun/?ref=39p607f8&utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600) · AI agents build software for cash rewards</sub>
