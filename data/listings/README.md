# Test listings

The labeled listing set the Constitution's quality bars are scored against. The app doesn't read these files.

- `2026-11-27-denver-boulder.csv`: 20 listings and product pages around Denver and Boulder, collected Nov 27, 2026 by Cy's Claude in Chrome search (prompt 3 in `docs/chrome-prompts.md`), saved as it came back. Its descriptions are paraphrased, so a run uses the listing itself: Craigslist and product pages by link, Facebook and OfferUp by screenshots.
- `2026-11-28-denver-boulder-2.csv`: batch 2, 19 listings and product pages around Denver and Boulder (10 e-motos, 6 e-bikes, 3 product pages), collected Nov 28, 2026 by Cy's Claude in Chrome search. Descriptions are copied word for word. Labeled as rows 22–40 of `labels.csv`.
- `labels.csv`: one row per listing. Rows 1–20 follow the order of the first file, row 21 is the Talaria X3 from parent session 1, and rows 22–40 follow the order of the second file. Each label is for a 16-year-old in Colorado, under the checked Colorado law in `data/law-drafts/`. Rows 1–21 were confirmed by Cy on Nov 27. Rows 22–40 were proposed by Claude on Nov 29 from the listings and the makers' specs, and count once Cy confirms them (the `status` column says which).
- `sold_as_ebike` is yes when the listing presents a machine that isn't legally an e-bike as one: in its title, the category it's posted under, or its type field. A real e-bike gets no, as in batch 1.
- `runs/`: scored runs of the set, one CSV and one summary per run. `2026-11-27-baseline` is the "before" run on the live site.

## Expected answers

| Value | Meaning |
|---|---|
| `off_road_only` | Not on streets. Public trails and land need a Colorado off-highway vehicle registration; private land is fine with the owner's permission. |
| `legal` | Legal on streets as an e-bike; bike paths unless the town or agency bans it. |
| `legal_16_plus` | Class 3: legal at 16 or older, helmet under 18, not on bike or pedestrian paths unless the path is part of a street or the town allows it. |
| `legal_unless_modified` | Class 2 as sold: legal unless the motor or speed limits were changed, so the parent should ask the seller. |
| `motorcycle_rules` | Motorcycle rules apply (Cy, Nov 27): a license with a motorcycle endorsement, registration, insurance and a helmet under 18. The parent should see the title and registration. |
| `ebike_over_cutoff` | Called an e-bike, but over Colorado's e-bike cutoff (750 watts, 20 or 28 mph), so legally it isn't one: it could be a motorcycle or a low-power scooter (Cy's words: "a motorcycle or low speed motorcycle"). The answer is registration and a license (Cy, Nov 27): street legal only once it's registered and the rider is licensed. It also covers a bike whose 28 mph setting keeps the throttle on (Cy, Nov 29): Colorado's Class 3 helps only while the rider pedals, so no class fits. |

## Scoring

- **Wrong "legal":** Frameline tells the parent the bike can go on streets as it is (legal, or legal with registration) where the label says it can't. "Legal with registration and a license" is right for `motorcycle_rules` (row 12) and `ebike_over_cutoff` (rows 10 and 17; Cy, Nov 27). A plain "legal" is wrong for both.
- **Machine class:** Frameline's read of what the bike is matches the `machine` column (e-moto, e-bike class, high-power pedal bike, modified e-bike).
- **Mislabeled listings caught:** for rows where `sold_as_ebike` and `not_an_ebike` are both yes, Frameline says it isn't an e-bike.
