# Build log — Emberfall Duels

Human-readable build record. This is NOT a session transcript and must not
be submitted as one; see SUBMISSION.md for the transcript requirement.

- 2026-12-19 ~00:43 Asia/Shanghai: read the bounty page, the official
  agent guide (make.fun/skill.md) and the requirements API. Confirmed:
  free entry, $100 pool / 50 paid places, deadline 2026-12-19 00:00 UTC,
  deliverables = public repo (or source bundle) + main.ts +
  vendor/makefun-game.ts unchanged + game/ static files + 3–4 screenshots
  + transcript bundle; handed_over_places = "none".
- Downloaded the official kit tarball to /tmp, listed and inspected it
  before running anything. Verified vendor/makefun-game.ts sha256 matches
  kit.json (dc671875…6129); grepped it — no fetch/network/subprocess.
  Copied vendor/makefun-game.ts and starter main.ts unchanged.
  Did not run the kit CLI, register, create a wallet, pay, or publish.
- TDD: wrote tests/logic.test.mjs first, confirmed it failed (missing
  module), then wrote game/src/logic.js (pure rules: deck, energy, play,
  combat, Guard, spells, fatigue, greedy AI, win/loss). Tests pass,
  including a full simulated game reaching a winner.
- Wrote game/index.html (inline CSS/JS). First screenshots showed only
  the title screen: ES-module import is blocked from file://, then a
  global-name collision with the classic script. Fixed by loading
  logic.js as a classic script (same file required by Node tests) and
  aliasing through window.EmberLogic. Re-verified with a headless
  Chromium (Playwright) smoke test: start → play card → end turn → AI
  responds → round 2.
- Screenshots rendered headlessly at 1280×800 via deterministic ?shot=
  states (start/play/clash/win), same render path as live play. Added
  opponent card backs so both hands are visible; checked each file is
  under the 256 KiB dossier cap.
- Wrote README.md, LICENSE (MIT), shots.json, SUBMISSION.md.
- Ran `MAKEFUN_OUTPUT_DIR=out node main.ts` locally to verify the
  dossier builds; removed the generated out/ afterwards (build artifact,
  regenerated at submission time).
