# Next Step

*Rewritten at the end of every session, for a reader with zero memory. Last updated Nov 27, 2026, after the "before" run.*

## Done

- [x] Loop map adopted. The loop docs live in `loop/` in this repo, one copy each.
- [x] Constitution written from the North Star, ruled on with Cy, and locked on Nov 26.
- [x] Standing Lessons 1 to 4 promoted from loop 0.
- [x] Loop 0 archived in `loop/ARCHIVE/loop-00_v1-build/`.
- [x] INBOX folder and INBOX notes doc set up in Cy's Google Drive.
- [x] `CLAUDE.md` opens and closes every session through `loop/ACTIVE`.
- [x] Setup merged into `main` on Nov 26.
- [x] Parent session guide written (Google Doc "Parent session guide" in the Frameline folder in Cy's Drive).
- [x] First parent session run on Nov 26: Daniel, on the live site, with a Talaria X3 Facebook listing, Colorado, age 16. Cy's source notes (transcript, handwritten notes, screenshots) are the Google Doc "Daniel Sokolov Prototype 1 Interview" in the Frameline folder. The consolidated write-up is the Google Doc "Parent session 1: Daniel (Nov 26)" in INBOX.
- [x] Session 1 sorted into `5_LEARNINGS.md` (the entries marked "parent session 1") and logged under Sorted in the INBOX notes doc.
- [x] Colorado, California and New Jersey drafted and then checked in separate Claude in Chrome sessions (Nov 26–27), with Cy's rulings. Saved verbatim in `data/law-drafts/`. Not verified yet; see the Nov 27 entries in `5_LEARNINGS.md`.
- [x] 20 test listings collected around Denver and Boulder (Nov 27) and saved in `data/listings/` with session 1's X3; all 21 labels confirmed by Cy.
- [x] Loop 1 opened (Nov 27): deliverable and cast confirmed by Cy; Constitution amended to three states for loop 1.
- [x] "Before" run done and scored (Nov 27): all 21 listings through the live site as a 16-year-old in Colorado. Every bar missed, including 5 wrong "legal" verdicts (6 before Cy's row 10 ruling). Results are in `data/listings/runs/2026-11-27-baseline.md` and `.csv`.

## Where work stopped

Loop 1 is open: `3_DELIVERABLE.md` and `4_WHO-I-AM.md` are confirmed by Cy, and loop 1 covers Colorado, California and New Jersey.

The "before" run is scored. It showed two causes behind most of the misses:
- A pedal-less e-moto whose off-road status Frameline doesn't know falls through to "legal with registration," with streets "Yes."
- E-bikes come back "can't confirm" whenever the listing leaves out motor watts.

The rest of the state of play:
- The app hasn't changed since Nov 4.
- The checked law drafts are in `data/law-drafts/` but not yet in `data/laws.json`.
- The test set is in `data/listings/`, with all 21 labels confirmed by Cy.
- There's no Anthropic API key in the cloud workspace, so runs go through the site in Cy's Chrome or on his laptop.

## Next action

Plan the build for loop 1's checks with the writing-plans skill. Start where the run points:
1. An unknown off-road status must never reach a street "Yes" (check 3, rule 1).
2. The catalog needs the maker's specs for every model in the test set (check 12).

Then:
- Put the law into `data/laws.json`, with exact sentences and an off-highway category.
- Make the session 1 fixes.
- Write a scoring script, so the "after" run scores itself against `labels.csv`.

Settled by Cy on Nov 27: a pedal bike over the e-bike cutoff (rows 10 and 17) gets "registration and a license." The answer shows that condition and never a bare "Yes."

Also still open:
- Hold parent sessions 2 and 3 until the e-moto answer follows the checked law.
- Before any state is marked verified: the re-checks in `5_LEARNINGS.md` (Nov 27) and Cy's review of the rulings he delegated.
- Session 1's open questions are in `5_LEARNINGS.md`.

## Cy's to-dos

- The class writeup, demo video and deck, due with the Dec 2 presentation.
- Authorize Google Drive in Claude Code (`/mcp`) so sessions can read INBOX.
- For one copy only: delete the LOOP MAP and North Star Google Docs in Drive, and LOOP-MAP.md and Loop Map.pdf in the Claude Project.
- Optional: delete the old `loop-setup` branch on GitHub. It's already merged.

## Questions for interviews

- Dealers: "Would you send parents to Frameline, and why?"

## Listings for the listing set

The labeled listing set now lives in `data/listings/` (see its README). Session 1's Talaria X3 is row 21. New listings go there; labels count once Cy confirms them.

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
