# Next Step

*Rewritten at the end of every session, for a reader with zero memory. Last updated Dec 2, 2026: `final-polish` merged to main and deployed.*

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
- [x] **Dec 2 (final-ui):** Rebalanced answer page (desktop): CSS grid, right col sticky, dropdowns at row 2, full-width footer. 301 tests pass, replay 0 wrong "legal". Merged to main (PR #1).
- [x] **Dec 2 (Colorado verified):** Cy ruled the Dec 1 re-check counts for Colorado. Draft's `verification` block marks Colorado verified by Cy on 2026-12-02. `laws.json` rebuilt: 2 states, 1 verified. Merged to main (PR #2).
- [x] **Dec 2 (form-fixes):** form asks for link first, then screenshot; tall screenshots sliced; paste caret; images pasted into link box go to screenshots. Merged to main.
- [x] **Dec 2 (API key):** `lib/ai.ts` reads `ANTHROPIC_API_KEY2` as fallback. Merged to main (PR #3).
- [x] **Dec 2 (final-polish, this session):**
  - Branch `final-polish` off main (at "Merge PR #3: read the API key from ANTHROPIC_API_KEY2").
  - **Change 1:** paste-caret hidden by default (`opacity: 0`), visible only while the screenshot box has focus (`.group:focus .paste-caret`). Keeps the reduced-motion rule.
  - **Change 2:** loading animation replaces the form panel while a check runs. Three bike silhouettes (e-moto, moto-style e-bike, pedal e-bike) cycle every 3 s on a scrolling dashed ground line. Four timed status steps (0 s / 3 s / 7 s / 10 s); the last step holds until the response arrives. On error, the form reappears with all inputs intact (hidden, not unmounted). `aria-live="polite"` on steps; `aria-hidden` on the stage; `prefers-reduced-motion` stops all animation. Timing line: "This can take up to 30 seconds."
  - 302 tests pass. `npm run build` clean. Replay unchanged (wrong "legal" 0).
  - Timed 4 checks on Vercel preview: Craigslist link 16–25 s, name only 15–17 s.
  - Pushed `final-polish`. Vercel preview: `https://emoto-check-git-final-polish-soko11.vercel.app`
  - **Change 3:** Hero restyle — animated stoplight with dark housing, hoods on each lamp, dim/lit colors with glow, tinted row highlights cycling every 1.7 s. Warm off-white (`#F7F4EE`) hero background, red pill on "motorcycle?". Responsive lamp sizing (50→38 px below 600 px). `prefers-reduced-motion` shows all lamps lit, no cycling. All styles inline (Tailwind v4 wasn't applying custom `.fl-*` CSS classes). Removed 63 lines of dead `.fl-*` CSS from `globals.css`.
  - Merged `final-polish` to main and pushed. 302 tests pass.
- [x] **Dec 2 (stoplight-spacing):** Stoplight housing lamps were bunched at top with empty black space at bottom. Replaced fixed `gap` with `justify-content: space-evenly` so lamps distribute over full housing height aligned to their rows. Symmetric 14 px vertical padding clears the top hood arc. Verified at desktop and mobile. Merged to main.

## Where work stopped

All `final-polish` changes plus the stoplight spacing fix are merged to `main` and deployed.

## Next action

1. Continue with the remaining loop 1 work (see Ahead below).

## Open from form-fixes

- Tester saw "Something went wrong" often with screenshot-only checks. That message is the AI step failing (`ai_unavailable`). Pull the Vercel function log ("check failed at ...") from a failed check to find the cause.

## Questions for Cy

- **Law items still open (California and New Jersey):** CA rulings 2-12 (proposed: ratify all, ruling 6 changed to "No state rule found"); CA eMoto age and helmet wording; CA SB 1167 as a pending change; NJ ruling 8 (`throttle_allowed: true` with the 28 mph note); NJ 39:3-13(d) official site or secondary copies; whether the Dec 1 re-check counts for CA and NJ. Colorado's items are answered (Dec 2). These can only mark a state verified after its full entry is built from its draft.
- **Sur-Ron Light Bee X label:** catalog has `off_road_only: true`, verdict is `off_road_only`, label says `not_legal`. Both mean "can't ride on the street." Should the label be updated to `off_road_only`?
- **Check 8 vs. the second real-parent bar.** Check 8 is now widened (fit-for-a-kid line is first). Real-parent bar 2 needs parents to see both the legal takeaway and the real read. Does the real read now count as "coming first" for that bar, or does it still need to be visible before any dropdown?
- **New Jersey's e-motos.** Ruling 1 maps pedal-less e-motos to motorcycle; check 3 asks for each state's off-highway answer. Which applies to an off-road-only e-moto in New Jersey? Needed before the NJ build step.
- **The Clerk's open questions from batches C-E, left for later:** separate entries for model variants; a field for the maker's minimum rider age; how to store a lower-bound speed such as Ride1Up's "28+".

## Ahead (Part 2 of the plan)

- California and New Jersey from their checked drafts (check 1); New Jersey added to the form.
- Re-checks and verification (check 2); passed-but-not-started laws with start dates (check 4).
- Conditions on every row in every state (check 7); show more (check 8, after Cy's real-parent bar ruling).
- Age ranges with a split answer (check 9); helmets (check 10); listing instructions (check 11).
- The scored after run on all listings (check 14); sessions 2 and 3 scored (check 15).
- The close, with a fresh Critic.

## Cy's to-dos

- **Answer the law items** (listed above) in one reply.
- Close any tabs the Clerk left in Chrome.
- The class writeup, demo video and deck, due with the Dec 2 presentation.
- Authorize Google Drive in Claude Code (`/mcp`) so terminal sessions can read INBOX.
- For one copy only: delete the LOOP MAP and North Star Google Docs in Drive, and LOOP-MAP.md and Loop Map.pdf in the Claude Project.
- Optional: delete merged branches on GitHub (`loop-setup`, `loop-1-ship`, `listings-batch-2`, `batch-2`, `ui-fix`, `law-recheck-2026-12-01`, `co-verified-2026-12-02`, `final-ui`, `form-fixes-2026-12-02`, `api-key-fallback`, `final-polish`, `stoplight-spacing`).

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
