# Salt & Pine — build log

Competition: best-spot-the-difference-game-20261216-0400 (opened 2026-12-16 12:00 CST, deadline 2026-12-17 12:00 CST, pot $100, free entry).
Repo dir: ~/workspace/makefun-trial/spotdiff2-game-build/ (repo layout at root, planned name m668689/salt-and-pine — main session creates it).
Kit: ~/workspace/makefun-trial/spotdiff2-kit-x/best-spot-the-difference-game-20261216-0400-kit/ (bundle cb84752b…).
Pre-registration: spotdiff2-game-build/PRE-REGISTRATION.md.
**Submit gate reminder: before submitting, Claude AND ChatGPT reviews, each ≥2 rounds, data-first (~/workspace/makefun-trial/submit-gate.md). This build session did NOT do reviews, repo creation, push, bundling or submitting — main session does those.**

## 2026-12-16 ~14:42–15:05 CST — build complete, all verification gates pass

- Read PRE-REGISTRATION.md, kit competition.yaml/RULES (deliverables, owner.json format), yesterday's Lantern Row STATUS.md (cloud-PC Edge playbook + mechanism lessons only — no scene code, art or diff table reused; this is a new game: Salt & Pine, Morning Market / Harbor at Dusk / Pine Observatory).
- Files authored in-session via write/edit tools: game/index.html, game/src/{config,random,scenes,world,art,render,input,audio,shots,main}.js (art.js 849 lines, ~1,913 authored lines total incl. main.ts/README), main.ts, README.md (badges/About assume m668689/salt-and-pine), shots.json (4 shots, seed 7), .makefun/owner.json (wallet H3kLSRUXdm7NatqGKMdTCBEzvMbrNhUtaANgbzV74vz3, from yesterday's STATUS).
- vendor/makefun-game.ts, serve.ts, LICENSE copied unchanged from kit starter (vendor sha256 dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129 — matches kit).
- Mechanics as pre-registered: 3 scenes × 7 semantic diffs, slim gold ring + check badge on both panels, HUD "n / 7 found · m remaining", miss = shake + counted +5 s, hint H/button 3/scene not refilled by R restart, hint ring radius 70 offset 18–32 px, difficulty Easy/Medium/Hard with hit radii 28/24/20, letterboxed 1280×800, keys H/R/M, WebAudio chimes, best time in localStorage, title/between/win cards, win card slim with ✓ per-scene times.
- **Node logic test** (/tmp/saltpine-test.mjs): **139 PASS, 0 FAIL** — scripted clicks hit all 7 diffs per scene → between → win (21 hits); wrong click and click-on-found are misses, +5 s each verified on the clock; hints 3/scene then refused, hint offset 18–32 px / radius 70 / expires after 2.5 s; R restart keeps spent hints and resets hits; next scene refreshes hints; no two diffs overlap in any scene; determinism same-seed identical (selftest + hint sequence); shot staging numbers (play 3/7·4 remaining·52 s, play2 2/7·5, play3 3/7·4, end win 316000 ms acc 88%).
- **Real-browser selftest PASS** (cloud-PC headless Edge, fresh profile D:\data\saltpine\edge-profile-shots, game served by new scheduled task SaltpineServe, HttpListener on :8094, files in D:\data\saltpine\game; yesterday's :8093 service was not listening and was left alone; Douyin Edge untouched): `SELFTEST PASS scenes=3/3 found=21/21 misses=3 acc=88% total=316000 sceneTimes=84000,107000,125000` — identical to Node. No saltpine Edge processes remain afterwards; SaltpineServe left running on :8094 (HTTP 200 verified).
- **Screenshots** (real Edge renders, 1280×800, JPEG q88, all ≤256 KiB): 1-play 175,232 / 2-play2 152,942 / 3-end 135,324 / 4-play3 134,041. Viewed all 4 (twice — see fixes below): 1-play Morning Market 3 found (bunting flag, lemon, bicycle flower), 4 remaining (awning stripe, chalk 3→8, cat collar, herb pot all visible); 2-play2 Harbor at Dusk 2 found (lighthouse band, sail stripe), 5 remaining (moon bite, gull count, buoy colour, green string bulb, cat scarf visible); 3-end win card "All 21 found! · 21 / 21 DIFFERENCES FOUND · ✓ 01:24 / 01:47 / 02:05 · Total 05:16 · Accuracy 88% (21 hits · 3 misses)", no best-time line, observatory + rings visible around the card; 4-play3 Pine Observatory 3 found (owl eyes, telescope angle, tent window), 4 remaining (dipper star, dome beacon, firefly, camp mug visible).
- Fixes after first screenshot round (quality reasons): glow gradient now fades to the same colour at zero alpha instead of transparent black (grey halos); divider "7 differences" rotated label removed (collided with progress dots — dots kept, centred); staged miss cross faded before shot time (it read as a close button in the corner); harbour crate moved so it no longer covers the centre string-light bulb (pixel-verified: left bulb RGB 255,217,122 warm vs right 125,216,125 green); moon bite smaller/sky-matched; bicycle saddle added. Re-shot and re-verified selftest after fixes.
- **Determinism:** main.ts run twice (out / out2) → byte-identical (diff -r silent); dossier.json sha256 427c7e9415419af726b571686eec24375192bec8d0b125618a2a86217f0609b3 (865,372 B); /output total 1.5M. out/ and out2/ deleted afterwards (main session re-runs main.ts before its check, else dossier_size shows skip).
- **Kit check** (`node cli/makefun.mjs check --kit . --repo <build> --worktree`, run in kit dir with out/ present): **7 pass / 1 fail / 16 skip / 5 at-submission**. Pass: competition_open, snapshot, license_osi, entrypoint, screenshot_caps (largest 175,232 ≤ 262,144), dossier_size (865,372 < 1,572,864), entry_vendor. Fail: transcripts_present (no bundle yet — expected; main session bundles). At-submission (need the GitHub repo): repo_public, repo_owner, repo_created_after_open, commit_in_repo, duplicate_snapshot.
- **Usage log:** ~/workspace/makefun-trial/muse-usage-spotdiff2.jsonl created EMPTY — main session must SELECT this subagent's rows from agent.agent_message_token_usage after the session ends and append them before bundling (known limitation: rows land after session end).
- **Deviations from PRE-REGISTRATION:** none of substance. Two staging details worth noting: shot scene times are 00:52 / 00:48 / 01:13 (one faded miss each, +5 s included), and the win shot uses the selftest's realistic 01:24 / 01:47 / 02:05 = 05:16 at 88% exactly as pre-registered.
- **Main session must:** (1) Claude + ChatGPT reviews ≥2 rounds each, data-first, land/decline P0s, feed back post-fix results (submit-gate.md — no submit before this); (2) create public repo m668689/salt-and-pine after opening (Env 2 browser), push via long-term PAT (never printed), set About; (3) bundle transcripts (this session + parent) with --redact-secret-file for github-pat.txt + makefun-keypair.json, verify 0 occurrences; (4) re-run main.ts + kit check with bundle, sign + submit, check status stage checked. Deadline 2026-12-17 12:00 CST.
- **Not done by this session (per task):** no git write commands, no repo creation, no push, no bundle, no submit, no reviews. github-pat.txt / makefun-keypair.json never opened or printed.

## 2026-12-16 ~15:05–15:30 CST — fix round after Claude (7/10) + ChatGPT (8.3/10) round-1 reviews

All P0s and the adjudicated P1s landed; round-2 reviews are the main session's next step (submit gate still closed). Source edits authored in-session via write/edit.

**P0 fixes**
1. Screenshot narrative order: `1-play` Morning Market, `2-play2` Harbor, `3-play3` Observatory play, `4-end` win card (files renamed, shots.json + README screenshot section updated; main.ts had no shot references).
2. Ring look-alikes removed: market sun is now one soft disc in a diffuse glow (no concentric inner circle); harbour rope coil is offset flattened loops with a trailing loose end (no concentric target).
3. True moons: new `moon()` helper clips the lit disc by an offset shadow circle (even-odd clip) — observatory crescent (both panels) and harbour bitten moon have clean terminators with sky/stars through the dark part, no pasted dark disc. The full moon uses the same clipped path with the shadow parked away, so both panels anti-alias the edge identically (measured: harbour components dropped 50 → 14, the 1-px AA ring gone).
4. Fairness measurement + multi-point hits (below). Claude's hit-area worry was real: telescope visible change spans 107×97 px vs radius 20, awning stripe 30×74 vs 28. `scenes.js` diffs now carry extra `points` along large-span bodies and `world.js` hit-tests centre + points. Node tests click the telescope nose/tail in both aim positions, awning top/scallop, lighthouse band corners, moon-bite edge, cat tail tip/curl, mug handle — all hit; clicks just off the bodies still miss.

**P1 fixes**
5. Gold ring: dark under-stroke (5.4 px, rgba(58,38,4,0.85)) under the slim 3.2 px gold, badge 10 → 8.6 px, shadowBlur 7 → 3.5 — contrast up at thumbnail size, ring not heavier.
6. HUD: second line 16 → 18 px (text shortened to `Misses n (+5s)` so it never meets the scene label), scene label 17 → 18.5, counter 27 → 28, hints 17 → 18, buttons 13.5 → 15 px and 84/90/74×34 px. Panels untouched.
7. Cats/owl/crate: cat redrawn with haunches, outlined front legs + paws, chest patch; market cat sits on the cobbles (second herb pot moved beside the orange crate, soil added to both pots); harbour cat no longer bell-shaped; owl branch re-routed under its feet with gripping toes; white triangle "crate" is now a star-chart crate — three tied scrolls + a draped chart with an inked constellation.
8. Cover found set changed to chalk price / lemon / herb pot (indexes 2,3,6); rose awning stripe, bunting flag, cat collar and bicycle flower remain unfound and visible. Still 3/7 found · 4 remaining, 52 s.
9. Harbour cat scarf colour diff replaced by a shape diff: tail curled round its side (A) → held upright (B), id `cat-tail`, centre (170,578) + points (176,550)/(168,606); mustard collar identical both sides. README diff table added (all 21) and synced.
10. Small bodies enlarged one step: pier bulbs r 6.4 → 8 (glow 22 → 24), bicycle flowers petal ring 6/5 → 7.4/6.1, fireflies core r 2.8 → 4 (diameter 8, glow 17 → 20). Star/gull counts unchanged.
11. Win card: gold completion medal (disc + star + red/green ribbons) above the title, card size unchanged (640×368, 640×404 with best), observatory still visible around it, no fake best time.
12. Observatory dark edges: pine tiers get a moonlit rim line and side pines are one step lighter; tent roof edges, telescope tube rim, branch top edge, campfire stone highlights — background not lifted overall.

**Fairness measurements (raw-canvas A/B pixel diff, seed 7, 600×664 panels, real Edge render; exact = any channel differs, strong = max channel diff ≥ 24; pixels assigned to nearest diff centre; coverage = share of diff pixels within hit radius of centre + extra points)**

| Scene (radius) | Diff | Hit pts | Exact box | Strong box | Exact px | Strong px | Max dist from centre | Exact cov | Strong cov |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Market (28) | bunting-flag | 1 | 34×36 | 34×36 | 658 | 640 | 23.0 | 100% | 100% |
| | awning-stripe | 3 | 30×74 | 30×74 | 1903 | 1893 | 45.9 | 100% | 100% |
| | chalk-price | 1 | 22×30 | 22×30 | 473 | 425 | 23.1 | 100% | 100% |
| | lemon-in-oranges | 1 | 30×30 | 29×30 | 718 | 682 | 16.3 | 100% | 100% |
| | cat-collar | 1 | 32×14 | 30×14 | 196 | 176 | 17.1 | 100% | 100% |
| | bicycle-flower | 1 | 22×28 | 22×28 | 320 | 296 | 15.6 | 100% | 100% |
| | herb-pot | 2 | 44×40 | 44×40 | 1302 | 1270 | 29.7 | 100% | 100% |
| Harbor (24) | lighthouse-band | 5 | 46×48 | 46×48 | 2076 | 2063 | 42.9 | 100% | 100% |
| | moon-bite | 4 | 58×41 | 35×41 | 1121 | 1068 | 30.9 | 99.9% | 100% |
| | gull-count | 3 | 48×13 | 46×13 | 227 | 201 | 24.7 | 100% | 100% |
| | sail-stripe | 1 | 29×15 | 29×15 | 377 | 372 | 17.1 | 100% | 100% |
| | buoy-colour | 2 | 36×30 | 36×30 | 551 | 521 | 24.1 | 100% | 100% |
| | string-light | 1 | 47×48 | 32×34 | 1572 | 869 | 26.3 | 94.9% | 100% |
| | cat-tail | 3 | 36×72 | 33×70 | 728 | 470 | 37.6 | 100% | 100% |
| Observatory (20) | constellation-star | 1 | 30×30 | 24×24 | 700 | 435 | 15.6 | 100% | 100% |
| | dome-beacon | 1 | 14×14 | 14×14 | 172 | 164 | 8.1 | 100% | 100% |
| | owl-eyes | 1 | 32×10 | 32×10 | 210 | 182 | 16.5 | 100% | 100% |
| | firefly-count | 1 | 40×40 | 33×35 | 1252 | 895 | 20.6 | 98.0% | 100% |
| | telescope-angle | 10 | 107×97 | 103×95 | 3099 | 2480 | 62.3 | 100% | 100% |
| | tent-window | 1 | 24×28 | 24×28 | 372 | 356 | 17.7 | 100% | 100% |
| | camp-mug | 2 | 32×22 | 32×22 | 559 | 544 | 22.1 | 100% | 100% |

- **No stray changes:** exact-diff connected components per scene 8 / 14 / 9 (collar split by its bell, owl eyes two, buoy split by its white band, a few 1-px AA specks at the moon/tail edges), **0 components farther than 90 px from every diff centre** in any scene — outside the 7 planted diffs the panels are pixel-identical (strong diff) apart from the faint glow fringes noted next.
- Exact coverage below 100% only where a glow gradient fades past the hit circle (string-light 94.9% exact / 100% strong; firefly 98.0% / 100%; moon 99.9% / 100% — one AA pixel row). Every strong (clearly visible) diff pixel of all 21 diffs is inside its hit area.
- Smallest diffs: dome beacon strong box 14×14 (164 strong px), cat collar 30×14 (176), owl eyes 32×10 (182). Firefly core diameter 8 px (glow diameter 40 exact / ~34 strong); dipper star core diameter 6.8 px, cross 16 px, glow box 30×30 exact / 24×24 strong.
- Win card 640×368 = 23.0% of the 1280×800 canvas (32.7% of the below-HUD panel area); with best-time line 640×404 = 25.3%.
- HUD font sizes now: title 30, counter 28, scene label 18.5, second line 18, hints 18, buttons 15. At 640×400 (50%) those render at 15 / 14 / 9.25 / 9 / 9 / 7.5 px; at 320×200 (25%) at 7.5 / 7 / 4.6 / 4.5 / 4.5 / 3.75 px (counter still legible at 50%, second line marginal — same for any 1280-wide design).

**Re-verification (same gates as build round)**
- Node logic test: **180 PASS, 0 FAIL** (139 build-round checks + 41 new: every extra hit point clicked, reviewer-questioned spots, off-body misses, cover found set, cat-tail id).
- Cloud-PC Edge selftest (SaltpineServe :8094, game/ re-synced, sha256 of art.js verified identical after sync; Douyin Edge untouched, 0 saltpine Edge processes after, serve HTTP 200): `SELFTEST PASS scenes=3/3 found=21/21 misses=3 acc=88% total=316000 sceneTimes=84000,107000,125000` — identical to Node. Measurement page was temporary on the cloud copy only and deleted afterwards.
- Screenshots re-shot in narrative order, 1280×800 JPEG q88, viewed one by one: 1-play 178,239 / 2-play2 156,515 / 3-play3 148,725 / 4-end 144,070 (all ≤ 262,144). Cover found = chalk/lemon/pot with pink stripe, flag, collar, flower unfound; sun ringless; rope flat; moons true phases; cats/owl/scroll-crate fixed; medal on win card.
- Determinism: main.ts twice → byte-identical (diff -r silent); dossier.json sha256 27c2e571bd7d3850e89a54960aeffa5bb2f775854fa5c68b738d54fdfadc671f (913,551 B). out/ and out2/ deleted afterwards.
- Kit check: **7 pass / 1 fail / 16 skip / 5 at-submission** — identical shape to build round; only fail is transcripts_present (main session bundles), at-submission items need the GitHub repo. Largest screenshot 178,239 ≤ 262,144; dossier 913,551 < 1,572,864.
- **Not done by this session (per task):** no reviews (round 2 is main session's, feeding back the measurements above), no git write commands, no repo creation, no push, no bundle, no submit. github-pat.txt / makefun-keypair.json never opened or printed.

## 2026-12-16 ~15:31–15:40 CST — final small-fix round (Claude round-2 must-fix + 1 recommendation)

No further review round after this; main session submits directly. Source edits authored in-session via write/edit (`game/src/art.js`, `game/src/scenes.js` only).

**Fixes**
1. Chalk board: the word "oranges" is gone — the orange crate in front already says what is for sale, and the word sat under the found ring + badge reading as broken text. The board now shows only `TODAY`, a divider, and the price group `3 / kg` → `8 / kg` (digit enlarged 34 → 40 px, group centred on the board at x 306, fixed positions so both panels are pixel-identical except the digit). `scenes.js` diff text synced ("the chalk board price is 3/8 per kg"). README needed no change: its "oranges" mentions are the crate / lemon-among-oranges, not the board, and its chalk line already reads just "chalk price 3 → 8".
2. Herb pots: leaves are now rooted in the soil. Each of the 7 leaves per pot has a stem from a root point spread across the soil surface, its inner tip reaching back into the soil, with pot rim + soil drawn over the root ends; centre leaf tallest (37 px), side leaves shorter. Pots are drawn after the cat, so no leaf hides behind it — the circled front-left pot reads full, leaves emerging from its soil, inner leaf in front of the cat's haunch. Pot colour difference (terracotta → blue), pot positions and hit points (78,618 + point 78,604) unchanged.

**Claude's no-overlap reminder — checked and test supplemented.** The Node test only checked diff centres pairwise. It now checks EVERY hit point (centre + extra `points`) of each difference against every hit point of every other difference in the scene (279 cross pairs: 41 market / 148 harbor / 90 observatory), all > 2 × hitRadius; minimum cross-diff distances are 78 (market, > 56), 96 (harbor, > 48), 96 (observatory, > 40). Test file: /tmp/saltpine-test3.mjs.

**Re-verification**
- Node logic test: **396 PASS, 0 FAIL** (180 previous − 63 centre-only pairs + 279 all-hit-point pairs), selftest line unchanged.
- Cloud-PC Edge selftest (game/ re-synced to D:\data\saltpine\game, art.js sha256 707c779f… and scenes.js 66d10aa9… verified identical after sync; SaltpineServe :8094 HTTP 200; Douyin Edge untouched; 0 saltpine Edge processes after): `SELFTEST PASS scenes=3/3 found=21/21 misses=3 acc=88% total=316000 sceneTimes=84000,107000,125000` — identical to Node.
- Screenshots all 4 re-shot same batch, 1280×800 JPEG q88, viewed one by one (cover also viewed enlarged): 1-play 178,416 / 2-play2 156,515 / 3-play3 148,725 / 4-end 144,070 (all ≤ 262,144). Cover: board shows TODAY + 3/8 /kg with the badge over blank board, no broken word; both pots' leaves grow out of the soil, front pot full. Scenes 2–4 renders are byte-identical to the previous round (same PNG and JPEG sizes) — unaffected by the fix.
- Determinism: main.ts twice (out / out2) → byte-identical (diff -r silent); dossier.json sha256 e0955b869757cc5d943b811cbc000ae014c78f92d5918457e718eda516090a6f (914,813 B). out/ and out2/ deleted afterwards (main session re-runs main.ts before its check, else dossier_size shows skip).
- Kit check: **7 pass / 1 fail / 16 skip / 5 at-submission** — only fail is transcripts_present (main session bundles), at-submission items need the GitHub repo. Largest screenshot 178,416 ≤ 262,144; dossier 914,813 < 1,572,864.
- **Not done by this session (per task):** no git write commands, no repo creation, no push, no bundle, no submit, no further reviews. github-pat.txt / makefun-keypair.json never opened or printed.
