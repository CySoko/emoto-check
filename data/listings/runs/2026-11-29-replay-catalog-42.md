# Replay with the 42-model catalog, Nov 29, 2026

The "before" run's recorded bike reads went back through today's reader merge, Colorado law, classifier and the rebuilt catalog (42 models from Clerk batches A to E in `data/catalog-clerk/`), as a 16-year-old in Colorado, with `scripts/replay-run.ts`. No AI and no API calls. Rows 1–21 only; the second listing batch (rows 22–40) has no recorded reads yet and needs a live run. Rows are in `2026-11-29-replay-catalog-42.csv`.

| Bar | Target | Before (live) | 16-model catalog (Nov 27) | 42-model catalog |
|---|---|---|---|---|
| Wrong "legal" verdicts | 0 | 5 | 0 | 0 |
| Correct machine class | 95% or more | 8 of 21 | 11 of 21 | 13 of 21 |
| Mislabeled listings caught | 95% or more | 5 of 7 | 6 of 7 | 6 of 7 |
| "Can't confirm" | 12% or less | 7 of 21 | 9 of 21 | 7 of 21 |

What changed: rows 2 and 21 (Talaria XXX/X3) now get "Off-road only", from talaria.cn and the US distributor it names.

Still "can't confirm":

- Row 3, 79Bike Falcon Pro: the maker never says "off-road use only".
- Rows 9 and 18, Sur-Ron Hyper Bee: its off-road wording is inside images.
- Rows 13–15, Scott, Rad and Trek: a throttle never stated either way, or a motor figure above 750 W that isn't labeled rated or peak. The Nov 29 rule (an unlabeled figure of 750 W or less counts as rated) needs batch B re-run to apply to these.
- Row 17, Super73 Z Adventure: other app modes with no stated speed, and a controller swap.
