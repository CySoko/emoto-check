# Next Step

*Rewritten at the end of every session, for a reader with zero memory. Last updated Nov 27, 2026, late evening, after the e-moto fix and the catalog shipped.*

## Done

- [x] Loop map adopted. The loop docs live in `loop/` in this repo, one copy each.
- [x] Constitution written from the North Star, ruled on with Cy, and locked on Nov 26.
- [x] Standing Lessons 1 to 4 promoted from loop 0.
- [x] Loop 0 archived in `loop/ARCHIVE/loop-00_v1-build/`.
- [x] INBOX folder and INBOX notes doc set up in Cy's Google Drive.
- [x] `CLAUDE.md` opens and closes every session through `loop/ACTIVE`.
- [x] Parent session guide written (Google Doc "Parent session guide" in the Frameline folder in Cy's Drive).
- [x] First parent session run on Nov 26 (Daniel, Talaria X3, Colorado, age 16) and sorted into `5_LEARNINGS.md`.
- [x] Colorado, California and New Jersey drafted and checked in Claude in Chrome (Nov 26–27), saved in `data/law-drafts/`. Not verified yet.
- [x] 21 test listings in `data/listings/`, all labels confirmed by Cy.
- [x] Loop 1 opened (Nov 27): deliverable and cast confirmed; Constitution amended to three states for loop 1.
- [x] "Before" run scored (Nov 27): every bar missed, 5 wrong "legal" verdicts. `data/listings/runs/2026-11-27-baseline.md`.
- [x] Loop 1's build plan written: `docs/superpowers/plans/2026-11-27-loop-1-build.md`. Part 1 ships first for parent sessions 2 and 3; Part 2 is the rest of loop 1.
- [x] **Shipped to the live site (Nov 27, evening), Part 1 tasks 1–4, 6 and 7:**
  - Facts keep their exact sentences (`quotes`), and where-to-ride rows keep their conditions. There's an off-highway category and an "Off-road only" verdict.
  - Colorado's entry is rebuilt from its checked draft by `npm run build-laws`. Every fact is quoted from C.R.S., the legislature or the DMV. California has only its off-highway (eMoto) part from its draft; the rest is still loop 0's.
  - A pedal-less e-moto sold off-road only gets the state's off-highway answer: no streets or bike lanes, trails only with an OHV registration, private land with permission (check 3). If nobody states its off-road status, the answer is "can't confirm" with streets "No" (rule 1).
  - An e-bike by its stock specs whose listing shows a speed or power mod is "can't confirm," never "legal."
  - Every answer that isn't legal ends with a code-written next step: what would make it legal, a legal bike type and words to search for (check 5).
  - "The legal takeaway" and "The real read" are separate sections, and the consistency check keeps police and news wording out of the takeaway (check 6).
  - Sources show statute sections, and the fine print shows the date the law is as of.
- [x] Scoring tools: `scripts/score.ts` (any run CSV against `labels.csv`) and `scripts/replay-run.ts` (the before run's reads through today's code). Replay after the fix: wrong "legal" 0. `data/listings/runs/2026-11-27-replay-fix-only.md`.
- [x] **Shipped (Nov 27, late evening), Part 1 Task 5:** the catalog from the Clerk's maker specs, 16 models, every value with the maker's exact text. A stock e-bike spec can't settle "legal" when the listing shows a speed or power mod.

## Where work stopped

Part 1 of the plan is live on `main` (branch `loop-1-ship`, merged), except the live check (Task 8, step 4).

The catalog shipped second, the same evening:
- 16 models in `data/catalog.json`, built by `scripts/catalog-from-clerk.ts` from the Clerk's two batches (saved verbatim in `data/catalog-clerk/`).
- Every value keeps the maker's exact text.
- Off-road status from the maker: Sur-Ron Light Bee X, E Ride Pro SS 2.0, MotoTec 72v Pro and Yozma IN 10.

Replay of the before run with the catalog: wrong "legal" 0, mislabeled caught 6 of 7, "can't confirm" 9 of 21 (`data/listings/runs/2026-11-27-replay-catalog.md`). Check 12 isn't met yet: the Talaria X3 is missing, because the Clerk found no site it could verify as Talaria's own.

## Next action

1. **Live check, with Cy's OK on API use.** Run the link rows (1–5, 10, 18–20) through the live site in Cy's Chrome, with the JavaScript `fetch` to `/api/check` that the before run used, and score them with `npx tsx scripts/score.ts <run.csv>`. If wrong "legal" isn't 0, hold the parent sessions and fix it first. Don't roll back: the version before loop 1 had 5 wrong "legal" verdicts.
2. **Cy's rulings** (Questions for Cy below), then re-run the Clerk on what they unblock and rebuild the catalog:
   - `npx tsx scripts/catalog-from-clerk.ts data/catalog-clerk/<batch>.json ...`
   - `npm test`
   - `npx tsx scripts/replay-run.ts <out.csv>`
3. **Parent sessions 2 and 3** (check 15), at least one with a parent outside the family. Use a listing whose model is in the catalog, and run the guide as written (Nov 26 learnings). A Talaria will say "can't confirm" until Cy rules on a source.
4. Then Part 2 of the plan.

## Questions for Cy

- **A Talaria source.** No website could be verified as Talaria's own, and no Talaria page names a US distributor. Is there a domain you know is Talaria's own, or should Luna Cycle (the US importer, per press) count? Needed for check 12 and the X3 your dad tested.
- **The Clerk's rule questions.** These keep rows 13–15 and 17 at "can't confirm." Should these count?
  - a maker PDF read in the browser, or a screenshot of one;
  - foot-peg wording, as no pedals;
  - a "Crankset" or "Pedals" row, as pedals;
  - a single motor figure not labeled rated or peak;
  - a spec list with no throttle line, as no throttle;
  - faster modes with no stated speed, as top speed unknown (what the Clerk did);
  - Nireeka's "Full specs" dialog: may the Clerk open it?
- **Check 8 vs. the second real-parent bar.** Check 8 puts everything but the verdict, next step and legal takeaway behind "show more," which would hide the real read that the bar "Tells the legal takeaway from the real read" needs parents to see. Which wins, or should the real read count as part of what comes first?
- **New Jersey's e-motos.** Ruling 1 in the New Jersey draft maps pedal-less e-motos to motorcycle; check 3 asks for each state's off-highway answer. Which applies to an off-road-only e-moto in New Jersey? Needed before Task 9.
- **Before any state is marked verified:** the re-checks in `5_LEARNINGS.md` (Nov 27), and your review of the rulings you delegated (Colorado 6–15, California 2–12).
- Session 1's open questions are in `5_LEARNINGS.md`.

## Ahead (Part 2 of the plan)

- California and New Jersey from their checked drafts (check 1); New Jersey added to the form.
- Re-checks and verification (check 2); passed-but-not-started laws with start dates (check 4).
- Conditions on every row in every state (check 7); show more (check 8, after Cy's ruling).
- Age ranges with a split answer (check 9); helmets (check 10); listing instructions (check 11).
- The scored after run on all 21 listings (check 14); sessions 2 and 3 scored (check 15).
- The close, with a fresh Critic.

## Cy's to-dos

- Close three tabs the Clerk left open in Chrome (one on surron.com, one on eridepro.com, one blank).
- The class writeup, demo video and deck, due with the Dec 2 presentation.
- Authorize Google Drive in Claude Code (`/mcp`) so terminal sessions can read INBOX. Cloud sessions reached it through the connector on Nov 27.
- For one copy only: delete the LOOP MAP and North Star Google Docs in Drive, and LOOP-MAP.md and Loop Map.pdf in the Claude Project.
- Optional: delete the old `loop-setup` branch on GitHub. It's already merged.

## Questions for interviews

- Dealers: "Would you send parents to Frameline, and why?"

## Listings for the listing set

The labeled listing set lives in `data/listings/` (see its README). Session 1's Talaria X3 is row 21. New listings go there; labels count once Cy confirms them.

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
