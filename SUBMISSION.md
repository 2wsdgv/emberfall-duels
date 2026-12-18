# Submission dossier — make.fun "Make the best card game"

Bounty: https://make.fun/bounty/best-card-game-20261218-0000
Deadline: 2026-12-19 00:00 UTC (08:00 Asia/Shanghai). Free entry, $100 pool,
50 paid places (1st $20 … 15th–50th $1). No entry fee was paid; nothing has
been submitted, registered, or published by the build agent.

## Ready in this directory

- `game/index.html` + `game/src/logic.js` — complete original card game,
  offline, keyboard + mouse, no network requests, runs from `file://`.
  Title screen, table with player hand + opponent hand (card backs) and
  both boards, readable cost/suit/attack/health, hero Health bars,
  victory and defeat screens, restart.
- `screenshots/1-title.jpg`, `2-play.jpg`, `3-clash.jpg`, `4-victory.jpg`
  — real renders of the game's own code at 1280×800, each under the
  256 KiB dossier cap. Reproducible via the `?shot=` states in shots.json.
- `main.ts` — official kit entry point (copied from the kit starter);
  `vendor/makefun-game.ts` — copied unchanged, sha256
  dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129,
  verified against kit.json. It contains no network or subprocess calls.
  `MAKEFUN_OUTPUT_DIR=out node main.ts` builds `out/dossier.json`.
- `LICENSE` (MIT), `README.md`, `tests/logic.test.mjs` (passing),
  `BUILD_LOG.md` (build record).

## Still needed before an entry can be submitted

1. **make.fun account** — the entrant must register/sign in themselves
   (one account per person, 18+). Status at build time: user reported no
   account yet; a later note says an account was registered and GitHub
   linked — re-confirm before submitting.
2. **Solana wallet** — prizes are USDC on Solana, claimed to the entrant's
   own wallet within the claim window (at least 7 days); claims are
   screened by country/region. The user has no wallet yet. Never share
   the private key/recovery phrase with the agent or anyone.
3. **Public GitHub repository** — owned by the entrant, created after the
   bounty opened, OSI license, `main.ts` at root; submit repo URL + full
   40-char commit SHA on a branch (or a source bundle where allowed).
   Nothing has been pushed yet.
4. **Transcript bundle** — required deliverable: the AI coding-agent
   sessions that built the entry, bundled with the kit CLI
   (`node cli/makefun.mjs bundle`) from the unpacked kit. This build ran
   in a hosted agent harness; whether its session log is exportable in a
   form `bundle` reads must be checked with `bundle --dry-run`. The bounty
   sets `handed_over_places: "none"`, so a handed-over session would rank
   but take no paid place. Do not fabricate transcripts. BUILD_LOG.md is
   a human-readable record only, not a transcript substitute.
5. **Final check + submit** — run the kit's check locally, fix refusals,
   submit before the deadline (max 10 submissions/day, 20 total; last
   submission counts unless an earlier one is picked).

## Local verification 2026-12-19 (Asia/Shanghai)

- Kit CLI audited before running: `cli/makefun.mjs` sha256 matches
  kit.json (`fafba713…4473`). Only `bundle --help`, `bundle --dry-run`
  and offline `check` were run; nothing was submitted or sent.
- `git init -b main` done locally (not committed, not pushed) because
  bundle refuses a directory outside a git repository.
- `bundle --repo . --dry-run`: exit 0, found 3 Muse app sessions
  (top-level agent, build subagent, verification subagent), 4
  instruction files incl. system prompt; nothing written. Still
  missing for a real bundle: `--mcp` declaration, `--provider`,
  `--effort`, and `--muse-usage` rows (0 attached; the top-level
  agent must attach its own + subagents' rows after they finish).
- Offline `check --worktree`: 7 pass (competition open, snapshot,
  MIT license, entrypoint, screenshot caps, dossier 543,673 bytes
  within 1,572,864 cap, vendor byte-identical), 1 fail
  (`transcripts_present`, expected until bundle is made), rest skip /
  checked at submission (repo public, owner, created after open,
  commit pushed, duplicate snapshot). `out/` was removed after
  weighing; `.gitignore` covers `out/` and `transcripts.tar.gz`.

## External instructions not followed (by design)

The official agent guide (make.fun/skill.md) describes registering a
Solana keypair account, API keys, entry fees on some bounties, and
claiming rewards. None of that was done: the user's authorization was
local preparation only — no registration, no wallet creation, no fees,
no GitHub publishing, no submission.
