# Next Step

*Rewritten at the end of every session, for a reader with zero memory. Last updated Dec 1, 2026, about 10 pm, after building checks 16 and 17.*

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
  - The Clerk ran batches C, D and E: the new listings' models plus common ones (Aventon, Lectric, Razor, Engwe, Ariel Rider, Super73 ZX), and Talaria again. The catalog is now 42 models, every value with the maker's exact text (219 quotes, all checked against the Clerk's output).
  - Talaria is in: talaria.cn calls itself Talaria's only official site and names Luna Cycles as its US distributor. A Talaria X3 now gets "Off-road only".
  - The builder settled the Clerk's open rule questions under Cy's go-ahead (prompt 4, `5_LEARNINGS.md` Nov 29).
  - Cy's rulings: a 28 mph setting that keeps the throttle on isn't an e-bike (registration and a license, with the reason in plain words). Bolt-on pedals don't make an off-road-only e-moto an e-bike. Both are in the classifier, test-first.
  - Replay of rows 1–21: wrong "legal" 0, machine class 13 of 21, mislabeled caught 6 of 7, "can't confirm" 7 of 21 (`data/listings/runs/2026-11-29-replay-catalog-42.md`).
  - UI references and Cy's notes on them saved in `docs/ui-references.md`.
  - **All of it merged to `main` and live.** 273 tests pass.
- [x] **Nov 29 (live run):** listing batch 2 went through the live site, 18 of 19 rows (row 36 had sold). Links went in as links; Facebook and OfferUp listings went in as screenshots through the form. Against the proposed labels: wrong "legal" 0, machine class 8 of 18, mislabeled caught 3 of 5, "can't confirm" 9 of 18. Details: `data/listings/runs/2026-11-29-live-batch2.md`. Data and docs only; no code changed.

- [x] **Dec 1 (labels):** Cy confirmed rows 22–40 (row 35: option A). Every label in the set is now confirmed (check 13).
- [x] **Dec 1 (dirt-bike ruling, on branch `law-recheck-2026-12-01`, not merged):** a pedal-less e-moto built like a dirt bike gets "Off-road only" even when nobody says so. Tests pass; not yet run on real listings.
- [x] **Dec 1 (checks 16 and 17, on branch `law-recheck-2026-12-01`, not merged):** reported specs for 9 catalog models and Frameline's best read for an over-the-cutoff pedal bike in CO, CA and NJ, every quote checked on its page. 285 tests pass.
- [x] **Dec 1 (law re-check):** the Nov 27 re-checks ran for Colorado, California and New Jersey. Results and proposals: `data/law-drafts/RECHECK-2026-12-01.md`. The drafts haven't been edited, and no state is marked verified yet.

## Where work stopped

**Law (Dec 1):** every re-check passed, except New Jersey 39:3-13(d), which is confirmed only in secondary copies. What's left to mark the three states verified is Cy's: the rulings listed at the end of `RECHECK-2026-12-01.md`, then apply them to the drafts and rebuild `data/laws.json`.


Everything is on `main`; there is no unmerged branch. The 19 new labels (rows 22–40 of `data/listings/labels.csv`) have status "proposed" and count once Cy confirms them.

The live run of rows 22–40 is done, scored against those proposed labels. It found no wrong "legal," but it misses the other three bars. Two causes cover most of the misses:

- Six pedal-less e-motos get "can't confirm" with streets "No" where the labels say off-road only (rows 22, 23, 27, 28, 31 and 39). No maker, dealer or seller calls them "off-road only," and the classifier needs those words.
- Three pedal bikes have no maker watts or speed in the catalog (rows 32, 33 and 35).

Row 24's answer ("registration and a license," streets "Yes" once registered) is right only under its proposed label. INBOX had nothing new.

## Next action

0a. **Push and merge branch `law-recheck-2026-12-01` (Cy's OK), check the Vercel build, then run rows 22, 23, 27, 28, 31 and 39 live, plus one over-the-cutoff pedal bike (row 32, 36 or 37) to see the best read** to see the dirt-bike change on real listings. Live runs need the API key, so they go through the deployed site or Cy's machine.
0b. **Reported specs for the other 33 catalog models**, from reviews that tested the bike (5_LEARNINGS, Dec 1).
0. **Cy rules on the law items** at the end of `data/law-drafts/RECHECK-2026-12-01.md`: CO rulings 6–15; CA rulings 2–12, eMoto age and helmet, and SB 1167's moped permit change; NJ ruling 8 and 39:3-13(d); and whether this session counts as the fresh re-check. Then write the rulings into the drafts, mark them verified and run `npm run build-laws`.
1. ~~Cy checks the 19 proposed labels~~ (done Dec 1). Old note:, rows 22–40 of `data/listings/labels.csv`. Row 35 needs his ruling (below). Row 24 matters most now. It's a Jasion "Electric Dirt Bike" with pedals and no plate or lights, and the seller says it tops 40 mph. The live answer, "registration and a license" with streets "Yes" once registered, is right under its proposed over-the-cutoff label. If Cy calls it an off-road build, that answer is a wrong "legal."
2. ~~Cy rules on e-motos that nobody calls "off-road only."~~ (ruled Dec 1: dirt-bike build means off-road only). Old note: This is the live run's biggest gap. The labels follow his Nov 27 ruling: a pedal-less e-moto built for off-road use is an off-highway vehicle. The classifier gives that answer only when a maker, dealer or seller says "off-road only." The question: should such a bike get the off-highway answer from what the listing shows (dirt-bike build, no lights or plate), or stay "can't confirm" with streets "No"? It covers 6 of the 9 "can't confirm" rows. Any change is made test-first and re-run live.
3. **Catalog gaps the run found**, for the next Clerk pass (with batch B below):
   - Talaria Sting R MX4: only its weight is sourced.
   - Super73 S2, Elby S2 and Ride1Up Revv 1: no watts or top speed.
   - Arctic Leopard XE Pro S: no off-road status.
   - Sur-Ron Ultra Bee: one entry mixes three model years.
4. **Re-run Clerk batch B with the Nov 29 rules.** An unlabeled motor figure of 750 W or less now counts as rated, so Rad, Scott and Trek (rows 13–15) may leave "can't confirm".
5. **Parent sessions 2 and 3** (check 15), at least one with a parent outside the family. Any listing works now; a Talaria gets the off-road answer.
6. **The UI pass**, when Cy asks: rewrite the UI prompt using `docs/ui-references.md`, then run it in a terminal session on a branch.
7. Then Part 2 of the plan.

## Questions for Cy

- ~~**Reported specs in loop 1?**~~ Yes (Cy, Dec 1): built now as check 16, plus check 17 for the best read. Old note: Proposed check 16 for doc 3: "For a model in the catalog, the answer shows what riders and reviewers report it really does (top speed, and power where reported), each with its source and labeled as reporting, beside the maker's numbers." Needs Cy's yes before doc 3 changes, and his call on whether it's before or after the Dec 2 demo.

- ~~**Row 35, a used Super73 S2.**~~ Ruled Dec 1: option A. Super73 says bikes paired with its app before Jan 1, 2025 can reach modes beyond Class 2, but never says how fast. Label it "ask the seller" (legal unless modified, as proposed) or "not an e-bike" under the Nov 29 ruling?
- **The Clerk's open questions from batches C to E, left for later:** separate entries for other versions (Tuttio's Soleil01 trims, Talaria's Sting Pro MX, Sur-Ron's Ultra Bee R road version, Ride1Up's Revv1 DRT and EVO, Aventon's Sinch 2.5); a field for the maker's minimum rider age (Super73 and Lectric say 16+, Ride1Up 18+); how to store a lower-bound speed such as Ride1Up's "28+".
- **Check 8 vs. the second real-parent bar.** Check 8 puts everything but the verdict, next step and legal takeaway behind "show more," which would hide the real read that the bar "Tells the legal takeaway from the real read" needs parents to see. Which wins, or should the real read count as part of what comes first?
- **New Jersey's e-motos.** Ruling 1 in the New Jersey draft maps pedal-less e-motos to motorcycle; check 3 asks for each state's off-highway answer. Which applies to an off-road-only e-moto in New Jersey? Needed before Task 9.
- **Before any state is marked verified:** the re-checks are done (Dec 1). What's left is your rulings, listed at the end of `data/law-drafts/RECHECK-2026-12-01.md`.
- Session 1's open questions are in `5_LEARNINGS.md`.

## Ahead (Part 2 of the plan)

- California and New Jersey from their checked drafts (check 1); New Jersey added to the form.
- Re-checks and verification (check 2); passed-but-not-started laws with start dates (check 4).
- Conditions on every row in every state (check 7); show more (check 8, after Cy's ruling).
- Age ranges with a split answer (check 9); helmets (check 10); listing instructions (check 11).
- The scored after run on all listings (check 14); sessions 2 and 3 scored (check 15).
- The close, with a fresh Critic.

## Cy's to-dos

- Close any tabs the Clerk left in Chrome. Batch C left one "New Tab" it couldn't confirm it had opened; the Nov 27 runs left one on surron.com, one on eridepro.com and one blank tab.
- The class writeup, demo video and deck, due with the Dec 2 presentation.
- Authorize Google Drive in Claude Code (`/mcp`) so terminal sessions can read INBOX.
- For one copy only: delete the LOOP MAP and North Star Google Docs in Drive, and LOOP-MAP.md and Loop Map.pdf in the Claude Project.
- Optional: delete the merged branches `loop-setup`, `loop-1-ship`, `listings-batch-2` and `batch-2` on GitHub.

## Questions for interviews

- Dealers: "Would you send parents to Frameline, and why?"

## Listings for the listing set

The labeled listing set lives in `data/listings/` (see its README): 40 listings in two batches. Rows 1–21 are confirmed; rows 22–40 are proposed. New listings go there; labels count once Cy confirms them.

## Later


- Police mode
- Kid-already-rides and something-happened moments
- City and county rules (Cy wants explicit local rules, pulled live with citations, not a generic "local rules may be stricter")
- Live web search to keep the law table current (keep the sourced table as the backbone)
- A bigger catalog for unknown knockoffs (listing specs already cover them)
- Share button or browser extension instead of screenshots
- Safety data (crash stats, gear) once a solid source exists
- License- and permit-aware verdicts for older teens
- Named legal bike suggestions
- Accounts and saved results
- Training resources for kids, once parents confirm they want them
- A stolen-report check (a "no report found" result must never read as "not stolen")
- Camera mode: film the bike to identify the model, speed and mods (also useful to police)
- The earned lane for law updates, once proposals have a track record
- Where to get an OHV registration (Colorado Parks and Wildlife, California DMV), once it's sourced
- Whether a low-power scooter or moped answer should check "designed primarily for use on the roadways" before it applies
- A maker that states Class 1 means no throttle (REI's Generation e1.1 is "can't confirm" only because no page names the throttle)
- EBOX and other rolling-chassis bikes: identify the motor kit from the listing
