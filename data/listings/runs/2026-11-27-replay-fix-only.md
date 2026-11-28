# Replay after the e-moto fix, Nov 27, 2026 (no new catalog yet)

The "before" run's recorded bike reads (`2026-11-27-baseline.csv`) went back through today's reader merge, Colorado law (now built from its checked draft), classifier and catalog, as a 16-year-old in Colorado, with `scripts/replay-run.ts`. No AI and no API calls, so this checks the code and data, not a fresh AI read. The catalog is still loop 0's three bikes. Rows are in `2026-11-27-replay-fix-only.csv`; bars scored by `scripts/score-run.ts` with the rules in `../README.md`.

| Bar | Target | Before (live) | Replay |
|---|---|---|---|
| Wrong "legal" verdicts | 0 | 5 (rows 2, 3, 7, 9, 21) | 0 |
| Correct machine class | 95% or more | 8 of 21 | 7 of 21 |
| Mislabeled listings caught | 95% or more | 5 of 7 | 4 of 7 |
| "Can't confirm" | 12% or less | 7 of 21 | 12 of 21 |

What it shows:

1. **No street "Yes" without the checked law behind it.** The five e-motos that got "legal with registration" now say "can't confirm," with streets "No," because nobody states whether the maker built them for off-road use.
2. **"Can't confirm" went up, as expected, until the catalog has the makers' specs.** Rows 2, 3, 5, 7, 9 and 21 need their e-moto's maker status; rows 13–17 need e-bike watts and throttles; row 18 needs the Hyper Bee in the catalog.
3. **Machine class dropped by one only because the vocabulary changed.** Off-road e-motos now land in Colorado's off-highway category, which the scoring rule matches; rows 10 and 12 still get the right answer without a single category (moped or motorcycle, same rules for a 16-year-old).
