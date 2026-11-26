*Frozen: loop 0's decision log, archived Nov 26, 2026. New decisions go in `loop/ACTIVE/5_LEARNINGS.md`.*

# Decision log

One line per decision: date, what, why. Newest at the bottom. "Later" items are ideas parked until after Dec 2.

## 2026-10-28 (planning chat)
- Pivot to an e-moto parent-safety tool, solo project. Why: real problem, personal stake.
- v1 user is **parents**, not police. Why: reachable for testing within 5 weeks; lower stakes than an enforcement tool.
- Built around the **before-buying** moment. Why: the point where a parent can still change the outcome.
- Covers **all US states**, with each state labeled verified or unverified. Why: broad reach; the labels keep it honest.
- Output is a **clear verdict**, not open chat. Why: parents deciding a purchase want an answer.
- Parent **pastes a link or model name**. Why: matches reality (the kid sends a link).
- **Hybrid approach**: sourced 50-state law table plus AI reading the bike page, with a small catalog as a check. Why: consistent, provable answers without hand-researching everything.
- **Legal call made by code, not AI.** Why: same inputs give the same answer; testable; defensible in the presentation.
- Classify by **max unlockable speed**. Why: the advertised street mode is the loophole that puts kids on unregistered motorcycles.
- Added a **"Couldn't determine"** outcome. Why: an honest non-answer beats a forced wrong one.
- Alternatives **describe the bike type**, no named models in v1. Why: avoids looking like ads and accidentally recommending a purchase.
- Stack: **Next.js on Vercel**. Why: room to grow past the class; terminal Claude is strong at it.
- Definition of done locked (spec Section 8).

## 2026-10-29
- Switched from JavaScript to **TypeScript** (the installer's recommended default). Why: this project depends on exact data shapes (law rows, bike specs, verdicts), and type checking catches mistakes in them before the code runs; it's also what terminal Claude writes best for Next.js.

## 2026-11-03
- Spec approved for building.
- Hand-verify **New Jersey and California** with Colorado. Why: NJ has the newest e-moto registration law; CA is the largest market. The same bike can get three different verdicts, which makes a strong demo.
- Verdict card states **"assumes no motorcycle license or permit."** Why: 15–16-year-olds are the core riders, and a permit changes the answer; v1 doesn't handle it, so it says so.

## 2026-11-04 (brainstorm + voice session)
- Distribution: parents reach the tool through **schools, police and shops**, starting with a Boulder High contact. Why: parents don't go looking until it costs them; people who already have this conversation can hand them the link.
- Parent's first motivation is **safety, then liability**. The card leads with the bike's real top speed vs. what it's advertised as. Why: that gap is the thing only this tool catches, and it's what both teen riders showed (labeled ~34 mph, ridden at 50+).
- **Screenshot upload** added as an input. Why: Marketplace listings are login-walled, so links won't load. The AI reads the image directly, so no retyping.
- **Text-vs-photo model check.** If the listing names one model and the photos show another, say so and walk the parent to the frame serial instead of guessing.
- **Signs of modification** flagged from listing text/photos, reported as signs not proof. Don't assume every bike is modified.
- **Seller questions** on every result: mods, replaced parts, paperwork.
- Evaluation plan: run ~20 real listings through plain ChatGPT and through E-Moto Check; count how often each identifies the bike as a motorcycle and catches the speed gap / model mismatch.
- Law data: **Colorado and California drafted and sourced, both unverified**. New Jersey held back until Cy reads the statute (docs/handoffs/nj-todo.md). Why: NJ's 2026 tiers don't fit 3 classes and summaries disagree.
- Schema: moped speed cap and e-bike wattage cap can be "none"; e-bike tiers can require registration/license and carry the state's own label. Why: Colorado's low-power scooter has no speed cap; NJ e-bikes need registration.
- Classifier answers even without the nominal wattage when moped vs. motorcycle gives the same answer for this kid. Why: most listings give only peak watts, and for kids under 16 both tiers are "private land only."

- 2026-11-04: **20 checks per visitor per hour** (by IP, kept in server memory). Why: the site is public and each check costs a few cents. Best effort only; the Anthropic spend limit is the hard cap. A shared store (e.g. Upstash Redis) would make it exact.

- 2026-11-04: AI calls use **structured outputs** (`output_config.format` JSON schema) instead of a forced tool. Why: Claude 5.5 models reject forced `tool_choice` (first live test failed with a 400).

- 2026-11-04 (after first live test): **Bikes sold "off-road only" are off-highway vehicles** → "Private land only" at any age, never "register it." Why: the first live Sur-Ron result would have told a 17-year-old's parent to register a bike Colorado won't road-title (Vickery). Law table gains `off_road.street_legal` (sourced).
- **Pedals vs. footpegs:** catalog now carries sourced "no pedals" for Sur-Ron and Talaria (catalog beats the photo read), and the reader is told footpegs aren't pedals. Why: the first live test said the Sur-Ron had pedals.
- **Modifications explained:** each sign of modification now says what that kind of change usually does, labeled as general info, with a "Can raise speed" tag. Speed questions to the seller only for power/speed mods. Why: Cy asked; a "how fast now?" question about brakes made no sense.
- **Shorter card:** enforcement limited to the 2–3 most relevant notes; explanation sections capped at ~3 sentences; near-duplicate seller questions dropped.

## Later
- Police mode
- Kid-already-rides and something-happened moments
- City and county rules (Cy wants explicit local rules, pulled live with citations, not a generic "local rules may be stricter")
- Live web search to keep the law table current (keep the sourced table as the backbone)
- Spec-based classification for unknown knockoffs is in v1 via listing specs; a bigger catalog later
- Share button / browser extension instead of screenshots
- Safety data (crash stats, gear) once a solid source exists
- License/permit-aware verdicts for older teens
- Named legal bike suggestions
- Accounts and saved results
