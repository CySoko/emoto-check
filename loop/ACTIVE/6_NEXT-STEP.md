# Next Step

*Rewritten at the end of every session, for a reader with zero memory. Last updated Dec 1, 2026 (evening), after the standing-note session.*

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
- [x] **Dec 1 (ui-fix branch, NOT yet on main):** All 8 answer-page items from the Nov 29 spec fixed and pushed for a Vercel preview. 276 tests pass, build clean.

## Where work stopped

Branch `ui-fix` is pushed, Vercel preview deploying. `main` has not changed.

What the ui-fix branch changed:
1. **Verification badge (Constitution rule 2).** VerdictCard and CheckForm now always show "Not verified yet" (1.5px dashed white outline, white text on the blue block) when `law.verified` is false, with a "What this means" link that opens the Sources dropdown (renamed "Where this comes from"). The Sources dropdown explains what "not verified yet" means. When verified: a gold pill, ink text, small ink check circle, "Verified by Frameline." Same badge under the state picker on the form. `lib/lawBadge.ts` extracted, 3 tests added.
2. **Full-width answer page.** `HomeClient.tsx` manages form vs answer view. On a result, the hero and form disappear; the answer page has a header (wordmark + outline "Check another bike") and the full-width VerdictCard. `app/page.tsx` is now a thin server shell.
3. **Blue verdict block.** Edge-to-edge band, no rounded card. Content in 1200px column. Desktop: headline/why on the left, speed+badge on the right. Context line reads "Model for a rider X to Y, in State" (no middle dots). Speed line: "It can reach N mph." at type-speed (24/40px, weight 800); "Advertised at Y mph." only when lower. Watts moved to the specs dropdown.
4. **Two-column desktop layout at 1024px.** Left column (`flex-1`) holds options box, "What is it, legally?" and "Where can they ride it?" Right column (`w-[360px]`, `min-w-[300px]`) holds enforcement, risk box, dropdowns and footer note.
5. **Options box.** Heading in ink (not green). Two parts side by side on desktop, each with a 26px green circle icon. Part 1: "Ride this one legally" (up-right arrow) or "What would settle it" for `cannot_determine`. Part 2: "Or look for a bike made for the street" (up arrow) + legal bike text + white search-word chips with the label "Words to search for on Marketplace or OfferUp."
6. **Enforcement section.** "In [State]" smaller with a pin icon below the heading. First sentence shown; rest behind "More about this" toggle. Single "From police and news reports, not the law." at the bottom. Duplicate label stripped from the AI-generated text.
7. **Risk box.** `type-section`-size heading in red with a warning icon. One bullet per sentence. "From police and news reports, not the law." at the bottom.
8. **Home intro copy.** Updated to spec: "Add the listing your kid sent you. You'll see what it legally is in your state, where they can ride it, and what to do next."

9. **Standing note (Dec 1 evening, Cy's wording).** Every answer's footer note now opens with: "Frameline tells you what the law says and what this vehicle can actually do. What you do with that is your call. We're here to make sure it's an informed one." Copy only; 276 tests still pass.

10. **Fit-for-a-kid line (Dec 1 evening, check 8 widened with Cy's confirmation).** A bike past every e-bike class in the state opens with a gold box in the blue verdict block, above the headline: "A poor choice for a kid" and one sentence with its top speed (or rated motor) against the state's limit. `lib/fitForKid.ts`, the response's `fit_note`. 289 tests pass. Not seen on screen yet: the sandbox couldn't run the app (no API key, no Google Fonts), so the Vercel preview is the first look.

Also fixed on this branch: `lib/ai.ts` changed from `client.messages.create` to `client.beta.messages.create` (the structured-outputs beta header was missing, causing all AI calls to return "something went wrong").

## Next action

**Cy reviews the Vercel preview** on laptop and phone (the branch URL will appear in the GitHub PR or in the Vercel dashboard). Check especially:
- Mobile (390px): verdict block stacks correctly, options box doesn't overflow, options two-part side-by-side turns into single column.
- Desktop (1440px): verdict block left/right split, two-column content layout, options box side-by-side parts.
- "What this means" link opens the "Where this comes from" dropdown and scrolls to it.
- "Not verified yet" badge on the blue block and under the state picker.

**Once Cy approves:** merge `ui-fix` → `main`.

**After the merge**, the remaining deliverable work:
1. California and New Jersey from their checked drafts (check 1).
2. Re-checks and verification (check 2); passed-but-not-started laws with start dates (check 4).
3. Conditions on every row in every state (check 7); age ranges with a split answer (check 9); helmets (check 10); listing instructions (check 11).
4. The scored after run on all listings (check 14); parent sessions 2 and 3 scored (check 15).
5. The close, with a fresh Critic.

## Questions for Cy (carried forward)

- **Row 10's proposed Constitution amendment** (a fit-for-a-kid read as an outcome in doc 1): rule on it at loop 1's close. The line itself is built (check 8, Dec 1).

- **Row 35, a used Super73 S2.** Super73 says bikes paired with its app before Jan 1, 2025 can reach modes beyond Class 2, but never says how fast. Label it "ask the seller" (legal unless modified, as proposed) or "not an e-bike" under the Nov 29 ruling?
- **The 19 proposed labels** (rows 22–40 of `data/listings/labels.csv`). Row 24 matters most: a Jasion "Electric Dirt Bike" with pedals, no plate or lights, and the seller says it tops 40 mph. The live answer was "registration and a license" with streets "Yes" once registered — right under its proposed over-the-cutoff label. If Cy calls it an off-road build, that answer is a wrong "legal."
- **E-motos that nobody calls "off-road only."** Should a pedal-less e-moto with a dirt-bike build (no lights, no plate) get the off-highway answer from what the listing shows, or stay "can't confirm" with streets "No"? Covers 6 of the 9 "can't confirm" rows in batch 2.
- **Check 8 vs. the second real-parent bar.** Check 8 puts everything but the verdict, next step and legal takeaway behind "show more," which would hide the real read. Which wins, or should the real read count as part of what comes first?
- **New Jersey's e-motos.** Ruling 1 in the New Jersey draft maps pedal-less e-motos to motorcycle; check 3 asks for each state's off-highway answer. Which applies to an off-road-only e-moto in New Jersey? Needed before the NJ build step.
- **Before any state is marked verified:** the re-checks in `5_LEARNINGS.md` (Nov 27), and your review of the rulings you delegated (Colorado 6–15, California 2–12).
- **Clerk's open questions from batches C–E** (separate entries for model variants, min rider age field, lower-bound speed storage): `5_LEARNINGS.md` Nov 29.
- Session 1's open questions: `5_LEARNINGS.md` Nov 26.

## Cy's to-dos

- **Review the Vercel preview** (laptop and phone), including the new standing note at the bottom of an answer and the "A poor choice for a kid" box at the top (try the Spectrx listing and a real e-bike), and say when to merge `ui-fix` → `main`.
- Confirm or fix the 19 proposed labels (rows 22–40).
- Close any tabs the Clerk left in Chrome.
- The class writeup, demo video and deck, due with the Dec 2 presentation.
- Authorize Google Drive in Claude Code (`/mcp`) so terminal sessions can read INBOX.
- For one copy only: delete the LOOP MAP and North Star Google Docs in Drive, and LOOP-MAP.md and Loop Map.pdf in the Claude Project.
- Optional: delete the merged branches `loop-setup`, `loop-1-ship`, `listings-batch-2` and `batch-2` on GitHub.

## Catalog gaps (next Clerk pass)

- Talaria Sting R MX4: only its weight is sourced.
- Super73 S2, Elby S2 and Ride1Up Revv 1: no watts or top speed.
- Arctic Leopard XE Pro S: no off-road status.
- Sur-Ron Ultra Bee: one entry mixes three model years.
- Re-run Clerk batch B with the Nov 29 rules (Rad, Scott, Trek rows 13–15).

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
