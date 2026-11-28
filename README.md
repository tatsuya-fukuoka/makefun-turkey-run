# Gobble Getaway

A turkey escape game for the browser. It's the week before Thanksgiving, and one turkey has decided not to be dinner.

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/tatsuya-fukuoka/makefun-turkey-run/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/tatsuya-fukuoka/makefun-turkey-run/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

## Goal

Run for the fence at the far end of the farm before the farmer catches you. Reach it and you escape. If the farmer closes the gap, you end up on the platter.

## How to play

| Action | Keyboard | Pointer / touch |
| --- | --- | --- |
| Jump | `Space`, `W` or `Up` | Press anywhere |
| Duck | `S` or `Down` (hold) | Hold the lower strip of the screen, or use the right button |
| Confirm / start | `Space` or `Enter` | Click |
| Pause | `P` or `Esc` | |
| Mute | `M` | |
| Restart | `R` | |

- **The farmer** is always behind you, and he creeps closer the farther you run. Every stumble lets him gain ground. Once he gets close enough he lunges.
- **Ovens** are big and sit on the ground. Jump over them.
- **Knives** come in two kinds. Upright ones stick out of the ground, so jump them. Flying knives sweep by at about waist height and move faster, so duck under them.
- **Corn** is on the path. Grab it to push the farmer back.
- After a hit you're briefly invulnerable, so you get a moment to recover.

## Run it locally

You need Node 22. There are no dependencies and no build step.

**Play it.** Serve the `game/` folder statically:

```sh
node serve.ts            # then open http://localhost:8080
node serve.ts --port 3000
```

Any other static server pointed at `game/` works too, for example `python3 -m http.server -d game`.

**Hand it in.** `main.ts` copies `game/` and `screenshots/` into the output directory and writes `dossier.json`. Set `MAKEFUN_OUTPUT_DIR` to choose where it goes (the default is `/output`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/`: the game itself (plain ES modules and canvas, no libraries, no network requests)
- `screenshots/`: cover and gameplay screenshots
- `main.ts`: the hand-in program
- `serve.ts`: a small static server for local play
- `vendor/`: the make.fun helper used by `main.ts`

## License

See [LICENSE](LICENSE).
