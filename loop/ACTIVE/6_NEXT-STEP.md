# Next Step

*Rewritten at the end of every session, for a reader with zero memory. Last updated Dec 2, 2026: form-fixes session on main, then main merged into `co-verified-2026-12-02` (Colorado verified, PR #2).*

## Done

- [x] Loop map adopted. The loop docs live in `loop/` in this repo, one copy each.
- [x] Constitution written from the North Star, ruled on with Cy, and locked on Nov 26.
- [x] Standing Lessons 1 to 4 promoted from loop 0.
- [x] Loop 0 archived in `loop/ARCHIVE/loop-00_v1-build/`.
- [x] INBOX folder and INBOX notes doc set up in Cy's Google Drive.
- [x] `CLAUDE.md` opens and closes every session through `loop/ACTIVE`, and (Nov 29) opens with a map of where everything lives.
- [x] Parent session guide written (Google Doc "Parent session guide" in the Frameline folder in Cy's Drive).
- [x] First parent session run on Nov 26 (Daniel, Talaria X3, Colorado, age 16) and sorted into `5_LEARNINGS.md`.
- [x] Colorado, California and New Jersey drafted and checked in Claude in Chrome (Nov 26–27), saved in `data/law-drafts/`. Not verified yet.
- [x] Loop 1 opened (Nov 27): deliverable and cast confirmed; Constitution amended to three states for loop 1.
- [x] "Before" run scored (Nov 27): every bar missed, 5 wrong "legal" verdicts. `data/listings/runs/2026-11-27-baseline.md`.
- [x] Loop 1's build plan written: `docs/superpowers/plans/2026-11-27-loop-1-build.md`.
- [x] **Shipped Nov 27:** Part 1 tasks 1–7 (the off-highway answer, conditions, the code-written next step, the split takeaway and real read) and the first catalog (16 models).
- [x] **Nov 29:**
  - Listing batch 2: 19 more listings (rows 22–40), with row 19's description fixed. All 19 are labeled, proposed for Cy's check.
  - The Clerk ran batches C, D and E: 42 models total, every value with the maker's exact text.
  - Talaria is in; bolt-on pedals don't make an off-road-only e-moto an e-bike.
  - Cy's rulings: 28 mph + throttle on = not an e-bike; bolt-on pedals don't change the OHV answer.
  - Replay of rows 1–21: wrong "legal" 0. All merged to `main` and live. 273 tests passing.
- [x] **Nov 29 (live run):** listing batch 2, 18 of 19 rows through the live site. Wrong "legal" 0.
- [x] **Dec 1 (labels):** Cy confirmed rows 22–40 (row 35: option A). Every label in the set is now confirmed (check 13).
- [x] **Dec 1 (dirt-bike ruling):** a pedal-less e-moto built like a dirt bike gets "Off-road only" even when nobody says so. Test-first; 277 tests pass.
- [x] **Dec 1 (checks 16 and 17):** reported specs for 9 catalog models and Frameline's best read for over-the-cutoff pedal bikes in CO, CA and NJ, every quote checked. 285 tests pass.
- [x] **Dec 1 (law re-check):** the Nov 27 re-checks ran for Colorado, California and New Jersey. Results in `data/law-drafts/RECHECK-2026-12-01.md`. Not a clean fresh session. No state is marked verified yet.
- [x] **Dec 1 (ui-fix):** All 8 answer-page items from the Nov 29 spec fixed. Blue verdict block, two-column desktop layout, options box, enforcement, risk box. Standing note added. Fit-for-a-kid line built (check 8 widened with Cy's confirmation). 289 tests pass.
- [x] **Dec 1 (fix):** `lib/ai.ts` changed to `client.beta.messages.create` — structured-outputs beta header was missing, causing all AI calls to return 503.
- [x] **Dec 1 (merge):** both `ui-fix` and `law-recheck-2026-12-01` merged to `main` and pushed. Vercel deployed.
- [x] **Dec 2 (final-ui session):**
  - Synced to main (at "Merge law-recheck-2026-12-01"). Read loop docs 0–6.
  - Confirmed Dec 1 rulings all in place. Sur-Ron Light Bee X off_road_only vs. not_legal label: not a real mismatch — both mean "no street." Label should be updated.
  - Created `final-ui` off main. Merged `origin/ui-fix` (3 commits: standing note, fit-for-a-kid line, check 8 widened). Resolved conflicts: kept both `reported`/`best_read` (checks 16/17) and `fit_note` (check 8) in `CheckResponse` and `runCheck`.
  - Rebalanced answer page (desktop): CSS grid, right col sticky (`lg:row-span-2 lg:sticky lg:top-6 lg:self-start`), dropdowns at row 2 col 1, full-width footer. Mobile order unchanged.
  - 301 tests pass, TypeScript clean, replay 0 wrong "legal" verdicts.
  - Pushed `final-ui`. Vercel building preview.
- [x] **Dec 2 (Colorado verified):** Cy ruled the Dec 1 re-check counts for Colorado (his call; the final-ui session had recommended one more clean-room pass) and reviewed CO rulings 6–15 (in the draft's `rulings.reviewed_by_cy_2026_12_02`). The draft's new `verification` block marks Colorado verified by Cy on 2026-12-02; `coloradoFromDraft` reads it (test-first). `laws.json` rebuilt: 2 states, 1 verified. Chrome prompt 5 written for rulings 11 and 13.

- [x] **Dec 2 (form-fixes, from a tester's session):** form asks for the link first, then a screenshot of the whole listing; "Choose file"; blinking caret in the screenshot box; images pasted into the link box go to screenshots; tall screenshots are sliced into readable parts instead of shrunk (the cause of a tester's full-Facebook-listing screenshot reading as unverified). Cy checked the preview; merged to `main`. 301 tests pass.

## Where work stopped

`final-ui` merged to `main` (PR #1) and live. Colorado's sign-off is on `co-verified-2026-12-02` (PR #2), with main merged in; the only conflicts were in docs 5 and 6, combined by hand. Once PR #2 merges, the live Colorado answer page shows "Verified by Frameline · Dec 2, 2026"; California still says "Not verified yet."

The production build can't run in the sandbox (Google Fonts unreachable), so Vercel's build is the build check.

## Next action

1. **Merge PR #2 (`co-verified-2026-12-02`)** and confirm the Colorado badge live.
2. **California and New Jersey to verified.** First build their whole entries from their drafts (check 1): today `build-laws.ts` takes only CA's off-highway part, and NJ isn't in `laws.json` despite the Dec 1 merge message. Then Cy answers the open law items below.
3. **Run Chrome prompt 5** (Colorado rulings 11 and 13). For each DIRECT or CLOSE answer, Cy rules; the fact goes into the CO draft with its sentences, gets a fresh check, and Colorado's `verification` is re-signed. Until then those cells stay `missing`.
4. Passed-but-not-started laws with start dates (check 4).
5. Conditions on every row in every state (check 7).
6. Age ranges with a split answer (check 9); helmets (check 10); listing instructions (check 11).
7. Live run on rows 22, 23, 27, 28, 31 and 39 (the dirt-bike rows that need screenshots).
8. Reported specs for the other 33 catalog models; catalog gaps for the next Clerk pass (Talaria Sting R MX4 weight only; Super73 S2, Elby S2, Ride1Up Revv 1 no watts or top speed; Arctic Leopard XE Pro S no off-road status; Sur-Ron Ultra Bee mixes three model years); re-run Clerk batch B with the Nov 29 rules.
9. The scored after run on all listings (check 14); parent sessions 2 and 3 scored (check 15).
10. The close, with a fresh Critic.

## Open from form-fixes

- Tester saw "Something went wrong" often with screenshot-only checks. That message is the AI step failing (`ai_unavailable`). Pull the Vercel function log ("check failed at …") from a failed check to find the cause.

## Questions for Cy

- **Law items still open (California and New Jersey):** CA rulings 2–12 (proposed: ratify all, ruling 6 changed to "No state rule found; §§ 38503–38505 cover ATVs only"); CA eMoto age and helmet wording; CA SB 1167 as a pending change; NJ ruling 8 (`throttle_allowed: true` with the 28 mph note); NJ 39:3-13(d) official site or secondary copies; whether the Dec 1 re-check counts for CA and NJ. Colorado's items are answered (Dec 2). These can only mark a state verified after its full entry is built from its draft (next action 2).
- **Sur-Ron Light Bee X label:** catalog has `off_road_only: true`, verdict is `off_road_only`, label says `not_legal`. Both mean "can't ride on the street." Should the label be updated to `off_road_only`?
- **Check 8 vs. the second real-parent bar.** Check 8 is now widened (fit-for-a-kid line is first). Real-parent bar 2 needs parents to see both the legal takeaway and the real read. Does the real read now count as "coming first" for that bar, or does it still need to be visible before any dropdown?
- **New Jersey's e-motos.** Ruling 1 maps pedal-less e-motos to motorcycle; check 3 asks for each state's off-highway answer. Which applies to an off-road-only e-moto in New Jersey? Needed before the NJ build step.
- **The Clerk's open questions from batches C–E, left for later:** separate entries for model variants (Tuttio's Soleil01 trims, Talaria's Sting Pro MX, Sur-Ron's Ultra Bee R road version, Ride1Up's Revv1 DRT and EVO, Aventon's Sinch 2.5); a field for the maker's minimum rider age (Super73 and Lectric say 16+, Ride1Up 18+); how to store a lower-bound speed such as Ride1Up's "28+".

## Ahead (Part 2 of the plan)

- California and New Jersey from their checked drafts (check 1); New Jersey added to the form.
- Re-checks and verification (check 2); passed-but-not-started laws with start dates (check 4).
- Conditions on every row in every state (check 7); show more (check 8, after Cy's real-parent bar ruling).
- Age ranges with a split answer (check 9); helmets (check 10); listing instructions (check 11).
- The scored after run on all listings (check 14); sessions 2 and 3 scored (check 15).
- The close, with a fresh Critic.

## Cy's to-dos

- **Review the Vercel preview of `final-ui`** (1440px and 390px; try a not-legal answer and a plain "legal" answer). Say when to merge to main.
- **Answer the law items** (listed above) in one reply.
- Close any tabs the Clerk left in Chrome. Batch C left one "New Tab" it couldn't confirm it had opened; the Nov 27 runs left one on surron.com, one on eridepro.com and one blank tab.
- The class writeup, demo video and deck, due with the Dec 2 presentation.
- Authorize Google Drive in Claude Code (`/mcp`) so terminal sessions can read INBOX.
- For one copy only: delete the LOOP MAP and North Star Google Docs in Drive, and LOOP-MAP.md and Loop Map.pdf in the Claude Project.
- Optional: delete merged branches on GitHub (`loop-setup`, `loop-1-ship`, `listings-batch-2`, `batch-2`, `ui-fix`, `law-recheck-2026-12-01`).

## Questions for interviews

- Dealers: "Would you send parents to Frameline, and why?"

## Listings for the listing set

The labeled listing set lives in `data/listings/` (see its README): 40 listings in two batches. All 40 labels are confirmed. Sur-Ron Light Bee X (row 1, 4, 6, 8, 11): label says `not_legal`; correct answer now `off_road_only` — proposed label update pending Cy's ruling above.

## Later

- Police mode
- Kid-already-rides and something-happened moments
- City and county rules (Cy wants explicit local rules, pulled live with citations)
- Live web search to keep the law table current
- A bigger catalog for unknown knockoffs
- Share button or browser extension instead of screenshots
- Safety data (crash stats, gear) once a solid source exists
- License- and permit-aware verdicts for older teens
- Named legal bike suggestions
- Accounts and saved results
- Training resources for kids, once parents confirm they want them
- A stolen-report check
- Camera mode: film the bike to identify the model, speed and mods
- The earned lane for law updates, once proposals have a track record
- Where to get an OHV registration (Colorado Parks and Wildlife, California DMV), once sourced
- Whether a low-power scooter or moped answer should check "designed primarily for use on the roadways"
- A maker that states Class 1 means no throttle (REI's Generation e1.1)
- EBOX and other rolling-chassis bikes: identify the motor kit from the listing
- Dec 2 (Cy, ruling 10): when the seller's required disclosure label isn't good enough to go by, the answer page says so
- Dec 2 (Cy, ruling 14): call Colorado's low-power scooter "Frameline's moped class" on the page (today's wording is "moped / low-power scooter")
