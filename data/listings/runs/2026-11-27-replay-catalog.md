# Replay with the Clerk's catalog, Nov 27, 2026

The "before" run's recorded bike reads went back through today's reader merge, Colorado law (built from its checked draft), classifier and the new catalog (`data/catalog.json`, built from the Clerk's batches in `data/catalog-clerk/`), as a 16-year-old in Colorado, with `scripts/replay-run.ts`. No AI and no API calls. Rows are in `2026-11-27-replay-catalog.csv`.

| Bar | Target | Before (live) | After the e-moto fix | With the catalog |
|---|---|---|---|---|
| Wrong "legal" verdicts | 0 | 5 | 0 | 0 |
| Correct machine class | 95% or more | 8 of 21 | 7 of 21 | 11 of 21 |
| Mislabeled listings caught | 95% or more | 5 of 7 | 4 of 7 | 6 of 7 |
| "Can't confirm" | 12% or less | 7 of 21 | 12 of 21 | 9 of 21 |

Still "can't confirm," and what each needs:

- Rows 2 and 21, Talaria XXX/X3: no website the Clerk could verify as Talaria's own. Cy's ruling on a source.
- Row 3, 79Bike Falcon Pro: the maker says "the ultimate off-road e-moto" but never "off-road use only."
- Rows 9 and 18, Sur-Ron Hyper Bee: its off-road wording is inside images; image text isn't quoted under the rules.
- Rows 13–15, Scott, Rad and Trek: a throttle that's never stated either way (classes 1 and 3), or a single motor figure that isn't labeled rated or peak.
- Row 17, Super73 Z Adventure: the maker says other app modes exist but gives no speed for them, so the top speed in any mode is unknown. Its controller swap would make it "can't confirm" anyway.

Machine class misses on rows 12 (a Sur-Ron of unstated model) and the "can't confirm" rows, which leave the category blank.
