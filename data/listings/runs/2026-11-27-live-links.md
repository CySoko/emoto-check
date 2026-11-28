# Live check of the link listings, Nov 27, 2026 (after the e-moto fix and the catalog shipped)

The nine link rows of `../labels.csv` (Craigslist, maker and dealer pages: rows 1–5, 10 and 18–20) went through the live site (emoto-check.vercel.app, `main` at `70689b9`) as a parent of a 16-year-old in Colorado, with Cy's OK. They were sent from his Chrome to `/api/check` the way the form sends them: nine checks on his API key, 8 to 10 seconds each. Row 1 also went through the form once, to see the answer page as a parent would. Screenshot rows (Facebook and OfferUp) weren't re-run; they need the full after run (check 14). Rows are in `2026-11-27-live-links.csv` (a blank cell is a value not captured); bars scored by `scripts/score-run.ts`.

| Bar | Target | Before (same 9 rows) | Live now |
|---|---|---|---|
| Wrong "legal" verdicts | 0 | 2 (rows 2, 3) | 0 |
| Correct machine class | 95% or more | 4 of 9 | 6 of 9 |
| Mislabeled listings caught | 95% or more | 2 of 3 | 3 of 3 |
| "Can't confirm" | 12% or less | 2 of 9 (rows 5, 18) | 3 of 9 (rows 2, 3, 18) |

What it shows:

1. **The fresh AI reads agree with the replay.** Every row got the answer the replay predicted, and no AI explanation fell back to the template, so the new consistency check passed the AI's text every time.
2. **The off-road answer comes from the maker now.** Rows 1, 4, 5, 19 and 20 are "Off-road only," citing C.R.S. 33-14.5-101, -102 and -108. Row 5 (the E Ride Pro filed under bicycles) is now caught as not an e-bike.
3. **"Can't confirm" is honest, and fixable only by rulings or sources:** the Talaria (row 2) has no verifiable maker site, the 79Bike's maker never says "off-road use only" (row 3), and the Hyper Bee's off-road wording is in images (row 18).
4. **The page reads as designed:** verdict, top speed, the legal takeaway with a condition on every row, the real read labeled as reporting, then the next step with a legal bike type and search words.
