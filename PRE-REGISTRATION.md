# Pre-registration — Salt & Pine （盐与松找不同）

Competition: best-spot-the-difference-game-20261216-0400 (opened 2026-12-16 12:00 CST, deadline 2026-12-17 12:00 CST, pot $100, top 50 paid, free entry).
Written 2026-12-16 ~14:45 CST, BEFORE any build or result is seen. Decisions fixed in advance; deviations recorded with a concrete quality reason.

This is a NEW entry for a NEW daily competition, not a resubmission of yesterday's Lantern Row: new name, new scenes, new art, new differences, new repo (m668689/salt-and-pine, created after opening). Yesterday's v2 lessons are baked in from the start (slim rings, lighting parity, realistic staged times, difficulty ramp, miss penalty, offset hint pulse, letterbox, clear HUD).

## Game
**Salt & Pine** — spot the difference. Three procedurally drawn canvas-2D scenes, 7 planted differences each, zero external assets. Two near-identical panels side by side; click a difference to mark it on both panels; counter of remaining; timer; accuracy; hints; win screen.

## Scenes
1. **Morning Market （晨市）** Easy — striped awnings, crates of oranges/apples, hanging scale, cat under a stall, bunting flags, chalk price board, bicycle wheel, potted herbs.
2. **Harbor at Dusk （暮港）** Medium — lighthouse with beam, three sailboats, buoys, gulls, crates and barrels on the pier, string lights, moon rising, cat on a bollard.
3. **Pine Observatory （松间天文台）** Hard — small domed observatory among pines, telescope silhouette, star field, owl on a branch, campfire, tent, fireflies, crescent moon.

## Differences (7 per scene, semantic object-level, fair but not obvious)
Named object changes with a defined hit radius (28/24/20 px by scene difficulty): e.g. flag colour in a row, one fruit count in a crate, price-board digit, boat sail stripe, gull count, buoy colour, owl eyes open/closed, telescope angle, star missing in a constellation, firefly count. Lighting/glow drawn identically in both panels (no halo-only diffs); no disappearance-only diffs where a detail change works; each diff's hit point sits on its object; no two diffs overlap.

## Mechanics
- Click a difference → slim gold ring + small check badge on BOTH panels, chime; counter decrements; HUD "n / 7 found · m remaining".
- Wrong click → soft shake, miss counted, +5 s time penalty, accuracy tracked.
- Hint (H or button, 3 per scene, not refilled by restart) → ~70 px ring offset from one unfound difference pulses.
- Timer per scene and total; scene complete → next; all 3 → win screen (total time, accuracy, per-scene times with ✓ marks, best time in localStorage).
- Keys: H hint, R restart scene, M mute. Mouse click to mark. No network; static files only.
- Canvas 1280×800, letterboxed (no stretch), clicks mapped via getBoundingClientRect. Deterministic given seed.

## Screenshots (4, 1280×800 JPEG q88, each ≤256 KiB, real renders, seed fixed)
- 1-play (cover): Morning Market mid-hunt, 3 found (rings both panels), 4 unfound, "3 / 7 found · 4 remaining".
- 2-play2: Harbor at Dusk mid-hunt, 2 found, 5 remaining.
- 3-end: win screen, realistic times (e.g. 01:24 / 01:47 / 02:05, total ~5:16), accuracy ~88%, scene ✓ marks, scene visible around a slim card, no stale best-time line.
- 4-play3: Pine Observatory mid-hunt, 3 found, 4 remaining.

## Submission gates (any gate failing = do not submit)
1. Submit-gate (~/workspace/makefun-trial/submit-gate.md): Claude AND ChatGPT reviews, each ≥2 rounds, data-first (brief + screenshots + key source excerpts + measured test results), P0s landed or explicitly declined, post-fix results fed back for confirmation. No submit before this.
2. Node logic test: scripted clicks hit all 7 diffs per scene → win; misses counted +5 s; hints 3/scene then refused; restart keeps hints; determinism same-seed identical.
3. Cloud-PC Edge real-browser selftest PASS (?selftest=1 auto-plays all scenes to win, identical numbers to Node).
4. Screenshots real renders, viewed by builder, each ≤256 KiB.
5. main.ts run twice → byte-identical output (dossier.json).
6. Kit check passes (except at-submission repo items before repo exists).
7. Repo m668689/salt-and-pine public MIT created after opening (Env 2 browser); push via long-term PAT (never printed); About set.
8. Transcript bundle: main session usage only per user rule, --redact-secret-file for github-pat.txt + makefun-keypair.json, verify 0 occurrences; signed submit; status stage checked, all pass.

## Targets
- Build + verify this afternoon; auxiliary reviews before any submit; v1 today (2026-12-16) evening at latest, well before 2026-12-17 12:00 CST deadline.
- After v1: only a substantive P0 improvement justifies v2 (no version spam).
