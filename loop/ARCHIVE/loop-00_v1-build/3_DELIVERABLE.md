# Loop 0 deliverable (frozen)

Loop 0's scope and definition of done, copied from `docs/spec.md` sections 2 and 8 as they stood (approved Oct 28 and Nov 3, 2026), with each check's status when loop 0 closed on Nov 26, 2026.

## Scope (spec section 2)

**v1 user:** parents, at the before-buying moment.

**In scope for v1**
- Input: a bike product link, a model name **or screenshots of a listing** (Facebook Marketplace and similar sites hide listings behind a login), plus the kid's age and the US state. (Added Nov 4.)
- Coverage: all 50 US states. Each state's data is labeled verified or unverified.
- Output: a single verdict card (Section 5).

**Out of scope for v1** (logged as "later" in `docs/decisions.md`, now `5_LEARNINGS.md` in this folder)
- Police mode, or any user other than parents
- Parents whose kid already rides, or who are dealing with a ticket or crash
- City and county rules below state level
- Naming specific legal bikes as alternatives
- Accounts, saved results, sharing

## Definition of done (spec section 8), with status at close

- [ ] Colorado plus two more states hand-verified, with passing classifier tests. **Not done:** Colorado and California were drafted, neither verified. New Jersey was held back until the statute was read.
- [ ] All 50 states drafted and sourced, unverified ones labeled. **Not done:** 2 of 50 drafted (Colorado, California).
- [ ] 10–15 bikes in the catalog. **Not done:** 3 bikes (Sur-Ron Light Bee X, Talaria Sting R MX4, Super73-R).
- [ ] At least 3 real parents have used it. **Not done:** no parent sessions yet.
- [x] Deployed live on Vercel. **Done:** emoto-check.vercel.app, deployed from `main`.

One of five checks passed. Loop 0 closed because the loop map was adopted, not because its checks passed. The unfinished checks carry into loop 1's deliverable in a new form (20 states instead of 50).
