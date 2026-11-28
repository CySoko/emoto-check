# Next Step

*Rewritten at the end of every session, for a reader with zero memory. Last updated Nov 27, 2026, evening, after the e-moto fix shipped.*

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

## Where work stopped

The build branch is `loop-1-ship`, merged into `main` up to the replay commit and live.

Waiting on the catalog (Part 1, Task 5). Two Clerk agents are gathering maker specs from prompt 4 in `docs/chrome-prompts.md`, batch A (e-motos) and batch B (pedal bikes), read-only in Cy's Chrome. They write `/home/claude/clerk-output/batch-A.json` and `batch-B.json` in the cloud workspace. They kept stopping on per-tool permission prompts. That folder lives only in the session that started them: if it ended before they landed, rerun prompt 4 (each batch in a fresh Claude in Chrome conversation) and paste the results into the session.

Ready for when the batches land:
- `scripts/catalog-from-clerk.ts` (not yet committed) turns them into `data/catalog.json` entries.
- `tests/catalogData.test.ts` (not yet committed) fails until every test-set model is in the catalog with its maker's exact text.

## Next action

1. When both batches are in: `npx tsx scripts/catalog-from-clerk.ts <batch-A.json> <batch-B.json>`. Then run `npm test` (including `tests/catalogData.test.ts`) and `npx tsx scripts/replay-run.ts data/listings/runs/<date>-replay.csv`. Ship to `main` only if wrong "legal" stays 0.
2. Before merging, check each new spec against the labels. Raise with Cy:
   - any pedal bike the maker sells "off-road only" (rows 10 and 17 are labeled "registration and a license");
   - every item in the Clerk's `questions_for_cy`;
   - any quote marked "via WebFetch," which needs a word-for-word check.
3. With Cy's OK on API use, run a live check through his Chrome on the live site. Use the link rows (1–5, 10, 18–20) with the JavaScript `fetch` to `/api/check` that the before run used. Do it before parent sessions 2 and 3.
4. Then Cy runs parent sessions 2 and 3 (check 15), at least one with a parent outside the family. Use listings whose models are in the catalog, and run the guide as written (see the Nov 26 learnings).

## Questions for Cy

- **Check 8 vs. the second real-parent bar.** Check 8 puts everything but the verdict, next step and legal takeaway behind "show more," which would hide the real read that the bar "Tells the legal takeaway from the real read" needs parents to see. Which wins, or should the real read count as part of what comes first?
- **New Jersey's e-motos.** Ruling 1 in the New Jersey draft maps pedal-less e-motos to motorcycle. Check 3 asks for each state's off-highway answer. Which applies to an off-road-only e-moto in New Jersey? Needed before Task 9.
- **The live check:** OK to spend about 9 checks on your API key?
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

- Approve the Clerk agents' browser prompts (or choose "always allow" for Claude in Chrome).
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
