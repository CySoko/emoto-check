# Next Step

*Rewritten at the end of every session, for a reader with zero memory. Last updated Dec 2, 2026, form-fixes session.*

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

- [x] **Dec 2 (form-fixes, from a tester's session):** form asks for the link first, then a screenshot of the whole listing; "Choose file"; blinking caret in the screenshot box; images pasted into the link box go to screenshots; tall screenshots are sliced into readable parts instead of shrunk (the cause of a tester's full-Facebook-listing screenshot reading as unverified). Cy checked the preview; merged to `main`. 301 tests pass.

## Where work stopped

`final-ui` pushed to origin. Vercel is building the preview.

Replay of rows 1–21 (the only automated replay; rows 22–40 need a live run):

| Bar | Target | Result |
|---|---|---|
| Wrong "legal" verdicts | 0 | **0** ✅ |
| Correct machine class | 95%+ | 13 of 21 (62%) — existing gap, not new |
| Mislabeled listings caught | 95%+ | 6 of 7 (86%) — existing gap |
| "Can't confirm" | 12% or less | 33% — existing gap |

No new wrong "legal" verdicts introduced.

Law items listed in this session for Cy's ruling (see below). No state marked verified, no `build-laws` run.

## Next action

**Cy reviews the Vercel preview of `final-ui`** (laptop at 1440px and phone at 390px, with a not-legal answer and a plain "legal" answer), then says yes or no to merge.

**Cy answers the law items** (listed in this session's output). Once answered:
1. Write the rulings into `data/law-drafts/` (CO 6–15, CA 2–12 + eMoto wording + SB 1167 pending change, NJ ruling 8 + decision on 39:3-13(d)).
2. Run one more clean-room re-check for each state (fresh session, no loop docs, only the draft and the statute pages).
3. Mark the states verified in `data/laws.json` and run `npm run build-laws`.

After verification:
4. CA and NJ built from their checked drafts (check 1); NJ added to the form.
5. Passed-but-not-started laws with start dates (check 4).
6. Conditions on every row in every state (check 7); show more (check 8, resolved by ui-fix).
7. Age ranges with a split answer (check 9); helmets (check 10); listing instructions (check 11).
8. Live run on rows 22, 23, 27, 28, 31 and 39 (the dirt-bike rows that need screenshots).
9. The scored after run on all listings (check 14); parent sessions 2 and 3 scored (check 15).
10. The close, with a fresh Critic.

## Open from form-fixes

- Tester saw "Something went wrong" often with screenshot-only checks. That message is the AI step failing (`ai_unavailable`). Pull the Vercel function log ("check failed at …") from a failed check to find the cause.

## Questions for Cy

- **Law items (answered in one reply):**
  - CO rulings 6–15: proposed answer is ratify all 10. Do you?
  - CA rulings 2–12: proposed ratify all, except ruling 6 — change "unknown" to "No state rule found; §§ 38503–38505 cover ATVs only." Do you agree?
  - CA eMoto age and helmet: use "No state rule found; §§ 38503–38505 cover ATVs only. Parks and land managers may set their own." Yes or no?
  - CA SB 1167: add as a pending change (moped requires motorcycle permit from Jan 1, 2027). Yes or no?
  - NJ ruling 8: accept `throttle_allowed: true` with the note "a throttle doesn't change the category; over 28 mph on motor power it isn't a motorized bicycle." Yes or no?
  - NJ 39:3-13(d): accept Justia 2023 + MVC manual as sufficient for this secondary fact, or require the official site? (Recommendation: require the official site for a full pass; accept secondary sources only if you're comfortable with the residual risk on this one fact, which doesn't directly drive a verdict.)
  - Does the Dec 1 re-check count? (Recommendation: no — it read loop docs 5 and 6 first. One more clean-room pass needed per the Constitution.)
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
