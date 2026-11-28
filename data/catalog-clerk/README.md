# Clerk batches for the catalog

The Clerk's maker-spec batches (prompt 4 in `docs/chrome-prompts.md`), saved exactly as they came back, with the Clerk's own notes. `data/catalog.json` is built from them by `scripts/catalog-from-clerk.ts`, which adds canonical names and the spellings sellers use, merges variants that agree on every deciding fact, and skips any model with no maker source the Clerk could verify. The app doesn't read these files.

| File | Batch | Run |
|---|---|---|
| `2026-11-27-batch-A.json`, `-notes.md` | A: e-motos | Nov 27, a fresh agent reading maker pages in Cy's Chrome, read-only |
| `2026-11-27-batch-B.json`, `-notes.md` | B: bikes with pedals | Nov 27, same |

Each batch's `questions_for_cy` and the notes' open rule questions wait for Cy's rulings (see `loop/ACTIVE/6_NEXT-STEP.md`).
