# Clerk batches for the catalog

The Clerk's maker-spec batches (prompt 4 in `docs/chrome-prompts.md`), saved exactly as they came back, with the Clerk's own notes. `data/catalog.json` is built from them by `scripts/catalog-from-clerk.ts`, which adds canonical names and the spellings sellers use, merges variants that agree on every deciding fact, and skips any model with no maker source the Clerk could verify. The app doesn't read these files.

| File | Batch | Run |
|---|---|---|
| `2026-11-27-batch-A.json`, `-notes.md` | A: e-motos | Nov 27, a fresh agent reading maker pages in Cy's Chrome, read-only |
| `2026-11-27-batch-B.json`, `-notes.md` | B: bikes with pedals | Nov 27, same |
| `2026-11-29-batch-C.json`, `-notes.md` | C: e-motos from listing batch 2, and Talaria again | Nov 29, a fresh agent in Cy's Chrome, read-only; stopped by a server restart and resumed |
| `2026-11-29-batch-D.json`, `-notes.md` | D: bikes with pedals from listing batch 2 | Nov 29, same |
| `2026-11-29-batch-E.json`, `-notes.md` | E: kids' electric dirt bikes and common e-bikes | Nov 29, same |

Batches C to E ran under the rules as changed on Nov 29 (prompt 4). Each batch's `questions_for_cy` were answered by the builder under Cy's Nov 29 go-ahead or left for Cy (see `loop/ACTIVE/5_LEARNINGS.md` and `6_NEXT-STEP.md`).
