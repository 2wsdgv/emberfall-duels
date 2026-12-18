# Emberfall Duels

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/2wsdgv/emberfall-duels/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/2wsdgv/emberfall-duels/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

An original, complete card battler that plays offline in a desktop browser.
Built for the make.fun bounty "Make the best card game"
(best-card-game-20261218-0000).

## Play

Open `game/index.html` in a desktop browser — no server, no network, no
dependencies. Or serve the folder with any static file server.

- Click a glowing card in your hand to play it (creatures join your board,
  spells resolve immediately).
- Click one of your ready (green-glowing) creatures, then click an enemy
  creature or the enemy hero to attack. Guard creatures must be attacked
  first.
- Keys `1`–`7` play hand cards, `E` / `Enter` ends the turn, `R` restarts.
- Energy grows by 1 each round (max 10) and refills; you draw a card each
  turn. First hero to 0 Health loses. The AI opponent, Vex, plays greedy
  value trades and guards its hero.

Four suits — Flame ♠, Tide ♥, Bloom ♣, Void ♦ — 14 original cards with
costs, attack/health, rarity frames and flavour text. All art is CSS
gradients and typography; all names, text and sounds (none) are original.

## Layout

- `game/index.html` — the whole UI (inline CSS/JS, classic scripts so it
  also runs from `file://`)
- `game/src/logic.js` — pure game rules, shared by the browser and tests
- `tests/logic.test.mjs` — rule tests: `node tests/logic.test.mjs`
- `main.ts` + `vendor/makefun-game.ts` — make.fun kit entry point; builds
  `dossier.json` from `game/` and `screenshots/`
  (`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`)
- `screenshots/` — title, mid-game table, clash targeting, victory
- `SUBMISSION.md` — what is ready and what is still needed to enter
- `BUILD_LOG.md` — build record for transcript bundling

## License

MIT — see `LICENSE`. `vendor/makefun-game.ts` is copied unchanged from the
official make.fun kit (sha256 verified against the kit manifest).
