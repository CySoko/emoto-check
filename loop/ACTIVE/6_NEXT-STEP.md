# Next Step

*Rewritten at the end of every session, for a reader with zero memory. Last updated Dec 2, 2026, on branch `co-verified-2026-12-02` (Colorado verified).*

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
  - **All of it merged to `main` and live.** 273 tests passing.
- [x] **Nov 29 (live run):** listing batch 2 went through the live site, 18 of 19 rows (row 36 had sold). Links went in as links; Facebook and OfferUp listings went in as screenshots through the form. Against the proposed labels: wrong "legal" 0, machine class 8 of 18, mislabeled caught 3 of 5, "can't confirm" 9 of 18. Details: `data/listings/runs/2026-11-29-live-batch2.md`. Data and docs only; no code changed.
- [x] **Dec 1 (labels):** Cy confirmed rows 22–40 (row 35: option A). Every label in the set is now confirmed (check 13).
- [x] **Dec 1 (dirt-bike ruling):** a pedal-less e-moto built like a dirt bike gets "Off-road only" even when nobody says so. The reader now reports `dirt_bike_build` with `build_evidence`; the classifier uses it. Test-first; tested on rows 22, 23, 37, 39 live — no wrong "legal" verdicts.
- [x] **Dec 1 (checks 16 and 17):** reported specs for 9 catalog models and Frameline's best read for an over-the-cutoff pedal bike in CO, CA and NJ, every quote checked on its page. 285 tests pass.
- [x] **Dec 1 (law re-check):** the Nov 27 re-checks ran for Colorado, California and New Jersey. Results and proposals: `data/law-drafts/RECHECK-2026-12-01.md`. Not a clean fresh session (read docs 5 and 6 first). No state is marked verified yet.
- [x] **Dec 1 (ui-fix):** All 8 answer-page items from the Nov 29 spec fixed. Verification badge (Constitution rule 2). Full-width answer page. Redesigned blue verdict block, two-column desktop layout, options box, enforcement, risk box. 276 tests pass, build clean.
- [x] **Dec 1 (fix):** `lib/ai.ts` changed from `client.messages.create` to `client.beta.messages.create` — the structured-outputs beta header was missing, causing all AI calls to return 503.
- [x] **Dec 1 (merge):** both `ui-fix` and `law-recheck-2026-12-01` merged to `main` and pushed. Vercel deploying.
- [x] **Dec 2 (Colorado verified):** Cy ruled the Dec 1 re-check counts and reviewed CO rulings 6–15 (in the draft's `rulings.reviewed_by_cy_2026_12_02`). The draft's new `verification` block marks Colorado verified by Cy on 2026-12-02; `coloradoFromDraft` reads it (test-first). `laws.json` rebuilt: 2 states, 1 verified. 289 tests pass. Chrome prompt 5 written for rulings 11 and 13.

## Where work stopped

Colorado's sign-off is done on branch `co-verified-2026-12-02`, pushed for a Vercel preview. Not merged to `main` yet: Cy checks the preview first (the Colorado answer page should show "Verified by Frameline · Dec 2, 2026"; a California answer should still say "Not verified yet").

The production build couldn't run in the sandbox (Google Fonts unreachable), so the Vercel preview is the build check. `tsc` reports `LayoutProps` missing in `app/layout.tsx`; that predates this branch and is a type Next generates during its build.

## Next action

0. **Confirm Vercel is live** at `https://emoto-check.vercel.app` and the answer page looks right on mobile and desktop.
1. **Merge `co-verified-2026-12-02`** once Cy has checked the preview.
1a. **Run Chrome prompt 5** (Colorado rulings 11 and 13). For each DIRECT or CLOSE answer, Cy rules; the fact goes into the CO draft with its sentences, gets a fresh check, and Colorado's `verification` is re-signed. Until then those cells stay `missing`.
1b. **California and New Jersey to verified.** First build their whole entries from their drafts (Part 2, check 1): today `build-laws.ts` takes only CA's off-highway part, and NJ isn't in `laws.json` despite the Dec 1 merge message. Then Cy rules on the items at the end of `data/law-drafts/RECHECK-2026-12-01.md` (CA rulings 2–12, eMoto age and helmet, SB 1167; NJ ruling 8 and 39:3-13(d)) and whether the Dec 1 re-check counts for them.
2. **Run rows 22, 23, 27, 28, 31 and 39 live on the deployed site** (Facebook/OfferUp rows need screenshots) to see the dirt-bike change in production. Row 37 already confirmed legal_with_registration with best_read.
3. **Reported specs for the other 33 catalog models**, from reviews that tested the bike (`5_LEARNINGS`, Dec 1).
4. **Catalog gaps the run found**, for the next Clerk pass:
   - Talaria Sting R MX4: only its weight is sourced.
   - Super73 S2, Elby S2 and Ride1Up Revv 1: no watts or top speed.
   - Arctic Leopard XE Pro S: no off-road status.
   - Sur-Ron Ultra Bee: one entry mixes three model years.
5. **Re-run Clerk batch B with the Nov 29 rules.** An unlabeled motor figure of 750 W or less now counts as rated, so Rad, Scott and Trek (rows 13–15) may leave "can't confirm".
6. **Parent sessions 2 and 3** (check 15), at least one with a parent outside the family. Any listing works now; a Talaria gets the off-road answer.

## Questions for Cy

- **The Clerk's open questions from batches C to E, left for later:** separate entries for other versions (Tuttio's Soleil01 trims, Talaria's Sting Pro MX, Sur-Ron's Ultra Bee R road version, Ride1Up's Revv1 DRT and EVO, Aventon's Sinch 2.5); a field for the maker's minimum rider age (Super73 and Lectric say 16+, Ride1Up 18+); how to store a lower-bound speed such as Ride1Up's "28+".
- **Check 8 vs. the second real-parent bar.** Check 8 puts everything but the verdict, next step and legal takeaway behind "show more," which would hide the real read that the bar "Tells the legal takeaway from the real read" needs parents to see. Which wins, or should the real read count as part of what comes first?
- **New Jersey's e-motos.** Ruling 1 in the New Jersey draft maps pedal-less e-motos to motorcycle; check 3 asks for each state's off-highway answer. Which applies to an off-road-only e-moto in New Jersey? Needed before Task 9.
- **California and New Jersey verified:** the re-checks are done (Dec 1). What's left is your rulings, listed at the end of `data/law-drafts/RECHECK-2026-12-01.md`, after their full entries are built (next action 1b).
- **Sur-Ron Light Bee X label:** catalog has `off_road_only: true`, so it gets `off_road_only`, not `not_legal`. The label in `labels.csv` says `not_legal`. Both mean "can't ride on the street" — but the label should be updated if `off_road_only` is the right category for Cy.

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
- Optional: delete the merged branches `loop-setup`, `loop-1-ship`, `listings-batch-2`, `batch-2`, `ui-fix` and `law-recheck-2026-12-01` on GitHub.

## Questions for interviews

- Dealers: "Would you send parents to Frameline, and why?"

## Listings for the listing set

The labeled listing set lives in `data/listings/` (see its README): 40 listings in two batches. All 40 labels are confirmed.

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
- Dec 2 (Cy, ruling 10): when the seller's required disclosure label isn't good enough to go by, the answer page says so
- Dec 2 (Cy, ruling 14): call Colorado's low-power scooter "Frameline's moped class" on the page (today's wording is "moped / low-power scooter")
