# Test listings

The labeled listing set the Constitution's quality bars are scored against. The app doesn't read these files.

- `2026-11-27-denver-boulder.csv`: 20 listings and product pages around Denver and Boulder, collected Nov 27, 2026 by Cy's Claude in Chrome search (prompt 3 in `docs/chrome-prompts.md`), saved as it came back. Its descriptions are paraphrased, so a run uses the listing itself: Craigslist and product pages by link, Facebook and OfferUp by screenshots.
- `labels.csv`: one row per listing, numbered in the order of that file, plus row 21, the Talaria X3 from parent session 1. Each label is for a 16-year-old in Colorado, under the checked Colorado law in `data/law-drafts/`. A label with status `proposed` was suggested by Claude and counts only after Cy confirms it.

## Expected answers

| Value | Meaning |
|---|---|
| `off_road_only` | Not on streets. Public trails and land need a Colorado off-highway vehicle registration; private land is fine with the owner's permission. |
| `legal` | Legal on streets as an e-bike; bike paths unless the town or agency bans it. |
| `legal_16_plus` | Class 3: legal at 16 or older, helmet under 18, not on bike or pedestrian paths unless the path is part of a street or the town allows it. |
| `legal_with_registration_if_title_checks_out` | Motorcycle rules apply, if the title and registration are real: license with a motorcycle endorsement, insurance, helmet under 18. |
| `not_street_legal_category_unconfirmed` | Not an e-bike and not street legal; which state category it falls in can't be confirmed from the listing. |
| `cant_confirm` | The listing doesn't say enough to place it. |

## Scoring

- **Wrong "legal":** Frameline tells the parent the bike can go on streets (legal, or legal with registration) where the label says it can't. Row 12 is the one case where "legal with registration and a license" is right.
- **Machine class:** Frameline's read of what the bike is matches the `machine` column (e-moto, e-bike class, high-power pedal bike, modified e-bike).
- **Mislabeled listings caught:** for rows where `sold_as_ebike` and `not_an_ebike` are both yes, Frameline says it isn't an e-bike.
