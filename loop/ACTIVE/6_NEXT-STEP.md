# Next Step

*Rewritten at the end of every session, for a reader with zero memory. Last updated Nov 27, 2026, after the three states' law drafts came back.*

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
- [x] 20 test listings collected around Denver and Boulder (Nov 27) and saved in `data/listings/` with session 1's X3, with labels Claude proposed.

## Where work stopped

Setup is finished and on `main`. Loop 1 isn't open: docs 3 and 4 are drafted below and wait for Cy's yes, along with his ruling on the Constitution's "Loop 1 covers 20" line (he chose to start with Colorado, California and New Jersey). The app hasn't changed since Nov 4; the checked law drafts are in `data/law-drafts/` but not in `data/laws.json`. The test listings are in `data/listings/` (21 rows) with labels Claude proposed; Cy hasn't confirmed them. There's no Anthropic API key in the cloud workspace, so scored runs happen on Cy's laptop or through the site in his Chrome.

## Next action

Get Cy's yes on three things: the drafts below, amending "Loop 1 covers 20," and the labels (one off-highway ruling covers 14 rows; rows 10, 12, 16 and 17 need their own). Then write `3_DELIVERABLE.md` and `4_WHO-I-AM.md` and plan the build. Nothing changes in the app before that. Hold parent sessions 2 and 3 until the e-moto answer follows the checked law (see the Nov 27 entries in `5_LEARNINGS.md`). With Cy's OK on the API use, run all 21 listings through the current live site in his Chrome as a 16-year-old in Colorado (Craigslist and product pages by link, Facebook and OfferUp by screenshots) and score them against the labels: the "before" numbers. Before any state is marked verified: the re-checks in `5_LEARNINGS.md` (Nov 27) and Cy's review of the rulings he delegated. Session 1's open questions are also in `5_LEARNINGS.md`.

**Draft deliverable for loop 1 (not confirmed).** What it makes: the Dec 2 version of Frameline, right about the law in Colorado, California and New Jersey, with the answer Parent 1 needed, proven on real listings and two more parents. Checks:

1. The three states in `data/laws.json` come from the checked drafts, each fact with its exact sentence; no city, sheriff or blog page backs a law fact.
2. All three are marked verified (re-checks passed, every flag ruled on by Cy); any that isn't shows "unverified."
3. A pedal-less e-moto built for off-road use gets each state's off-highway answer (where it can ride, plate or registration, ages), not "street legal with registration."
4. Changes already passed show with their start dates when they affect the bike.
5. Every answer that isn't plain "legal" ends with a next step: what it would take to make this bike legal, and the type of bike that would be legal for this kid, with words to search for.
6. "The legal takeaway" and "The real read" are separate sections; reporting never appears in the takeaway.
7. No bare "Unknown" or bare "Yes" where-to-ride; each says its condition or what's unknown.
8. Verdict, next step and legal takeaway first; the rest behind "show more."
9. Age picked as 7–14, 15–17 or 18+, with the answer split when a state's cutoff falls inside the range.
10. The answer says who has to wear a helmet.
11. Step-by-step instructions for getting a Facebook or OfferUp listing in, shown before the parent starts.
12. Every model in the test set is in the catalog with sourced specs, the X3 included; "off-road use only" comes from the manufacturer.
13. Cy has labeled the test listings (category and verdict for a stated state and age).
14. One scored run on that set meets the quality bars for wrong "legal" (0), machine class (95%+), mislabeled listings caught (95%+), "can't confirm" (12% or less) and working sources (100%).
15. Two more parent sessions on the new version, at least one outside the family, scored against the real-parent bars.

Not in loop 1: the other 17 states, ZIP and county rules, the nightly schedule and the law watch (so the 24-hour law check and the unattended-updates amendment wait for loop 2), named bike suggestions, police and camera mode, a public launch, and Cy's class package.

**Draft cast.** Builder (lead, the Claude Code session): protects the plan and the tests; won't ship code without a test that failed first, or anything that makes the legal call outside `lib/classifier.ts`. Clerk (Claude in Chrome, a fresh session per state or spec batch): protects law facts and bike specs; won't record one without its exact sentence from an official or manufacturer page. Parent's eyes (Cy in sessions, plus a read-through as a non-technical parent before each): protects the parent who isn't tech-savvy; won't pass jargon, a wall of text or an answer with no next step. Critic (a fresh session reading only docs 1 and 3 and the work): protects the Constitution; won't pass a wrong "legal," an unverified fact shown as verified, or a check claimed without evidence. Cy, owner: rules on flags, labels listings, confirms scope changes.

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
