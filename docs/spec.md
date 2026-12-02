# E-Moto Check — Design Spec (v1)

*Working title. Author: Cy. ATLS 4519 Generative AI final project. Presentation: December 2, 2026.*
*Spec approved section by section in planning chat, October 28, 2026.*

Scope and the definition of done now live in `loop/ACTIVE/3_DELIVERABLE.md`. This spec describes how the app is built.

## 1. Purpose

Parents are buying high-powered electric two-wheelers ("e-motos") for their kids, believing they are e-bikes. Many are legally motorcycles: they need registration, a license and insurance, and kids can't legally ride them. The law hasn't caught up and enforcement is uneven, so parents have no easy way to get a straight answer.

E-Moto Check gives a parent who is **about to buy** a bike a clear, sourced verdict on whether it's legal for their kid, where it can be ridden, what's realistically enforced and what they're risking. The voice is a calm parent who did the homework, not a lawyer.

The goal is to solve a real problem and help people, not primarily to build a business.

## 2. Scope

**v1 user:** parents, at the before-buying moment.

**In scope for v1**
- Input: a bike product link, a model name **or screenshots of a listing** (Facebook Marketplace and similar sites hide listings behind a login), plus the kid's age and the US state. (Added Nov 4.)
- Coverage: set by each loop's deliverable (loop 1: Colorado, California and New Jersey). Each state's data is labeled verified or unverified.
- Output: a single verdict card (Section 5).

**Out of scope for v1** (now on the Later list in `loop/ACTIVE/6_NEXT-STEP.md`)
- Police mode, or any user other than parents
- Parents whose kid already rides, or who are dealing with a ticket or crash
- City and county rules below state level
- Naming specific legal bikes as alternatives
- Accounts, saved results, sharing

## 3. Architecture

Five parts. The parent only sees the first one.

```
Parent → [1 Page] → [2 Bike reader (AI)] → [4 Classifier (code)] ← [3 Law table (data)]
                                                   ↓
                                    [5 Verdict writer (AI)] → [1 Page: verdict card]
```

**Core rule: the legal call is made by plain code (the classifier), never by the AI.** The AI reads messy product pages and writes in a human voice. It does not decide what the law says.

### 3.1 Page
A single form with three inputs (bike link or model name, kid's age, state) and a verdict card as the result. It also shows loading and error states.

### 3.2 Bike reader (AI)
- The server fetches the product page, reduces it to text and asks Claude to extract the specs into a fixed structure (Section 4.2).
- If the input is a model name, or the page can't be read, the reader looks the bike up in the catalog (`data/catalog.json`).
- Where the page and catalog both have the bike, the catalog values win and any mismatch is noted.
- The reader never invents a value. Unlisted specs go into `missing`.
- **Screenshots (added Nov 4):** the parent can upload up to 4 listing screenshots. Claude reads the text and photos directly. It names the model the listing *claims* and, separately, the model the *photos* look like; if they disagree, the result says so and walks the parent through finding the frame serial.
- **Signs of modification (added Nov 4):** the reader lists any mods the listing mentions or shows (controller, battery voltage, "tuned", "does 60"), each with a plain explanation of what that kind of change usually does (general info, labeled as such) and whether it can raise speed/power. Reported as *signs*, never proof, and never change the specs used by the classifier.
- **Off-road only (added Nov 4, changed Nov 27 and Nov 29):** if the maker (catalog) or the listing says a bike that isn't an e-bike is sold for off-road use only, the classifier puts it in the state's off-highway category and gives the "Off-road only" verdict: never on streets, public trails and land only with the state's off-highway registration, private land with permission. That holds for a bike without working pedals, and for one past the e-bike limits whose pedals were bolted on (Cy, Nov 29: pedals don't make it a bicycle). A pedal bike within the e-bike limits stays an e-bike, whatever its maker calls it. The maker's word beats the listing's, and a "street legal" claim the maker contradicts is shown as a mismatch. A pedal-less bike whose off-road status nobody states gets the same "Off-road only" answer when the listing's photos or title show a dirt-bike build (`dirt_bike_build`, with `build_evidence` naming what was seen: knobby tires, motocross bodywork, no headlight, mirrors or plate; Cy, Dec 1: "illegal unless off-road"). The AI only reports the build; the classifier decides. If it shows road equipment, or the build can't be told, it stays "can't confirm," never a street "Yes." A maker or seller who says street legal still wins over the build.
- **A throttle with a pedal-assist-only speed (added Nov 29, Cy's ruling):** a bike whose throttle works in a mode faster than any throttle class allows (a 28 mph "Class 3" setting that keeps the throttle on) fits no e-bike class, because Colorado's Class 3 helps only while the rider pedals. It isn't an e-bike, and the reason says so in plain words.

### 3.3 Law table (data)
`data/laws.json`: one entry per state (Section 4.1), built by `scripts/build-laws.ts` from the checked drafts in `data/law-drafts/`. Every fact carries a source URL and, for a state built from a checked draft, the exact sentence it comes from. Each state has a `verified` flag, set only as the Constitution's "What verified means" describes.

### 3.4 Classifier (code, no AI)
Takes the bike specs, kid's age and state row, and returns the vehicle's legal category, the verdict, plain-language reasons, the where-to-ride grid and any missing facts (Section 4.3).

**Classification uses the highest speed the bike can reach across any mode** (street, off-road, unlocked), not the advertised street-mode speed. If the two differ, the result flags it.

Same inputs always give the same output.

### 3.5 Verdict writer (AI)
Turns the classifier result, plus that state's enforcement notes, into the parent-voice explanation. It may only use facts passed to it. It does not choose the verdict; the headline comes from the classifier.

## 4. Data

### 4.1 Law table entry (`data/laws.json`)
Every fact is stored as `{ "value": ..., "source": "<url>", "quotes": [{ "text", "url", "section" }], "condition": "..." }`. `source` is the primary URL. `quotes` holds the exact sentences (required on every fact with a value when the entry has `drafted_from`). `condition` is short parent-facing words shown with the value, such as "unless the town bans it."

- `state`, `verified` (true/false), `verified_date`, `verified_by`, `drafted_from` (the checked draft it was built from), `law_as_of`
- `ebike_classes`: for each class the state recognizes, the max motor power, max assisted speed, whether a throttle is allowed and the minimum rider age
- `ebike_classes[].helmet`: who must wear one
- `moped`: the definition (speed/power limits) and requirements (registration, license, insurance, minimum age, helmet)
- `motorcycle`: requirements (registration, license, insurance, minimum age, permit age, helmet)
- `off_highway`: the state's off-highway category: its name and defining sentences, whether registration is needed for public land and trails (and its plain name), and the minimum age
- `where_allowed`: for each of the six categories (the five below plus `off_highway`), whether it's allowed on streets, bike lanes, bike paths, trails and private land, each with its condition
- `pending_changes`: laws that have passed but not started: what changes, the start date, what it affects, the exact sentences
- `enforcement_notes`: a list of `{ text, source, date }` from news and local police statements, **labeled as reporting, not law**

### 4.2 Bike specs (bike reader output)
- `model`, `source` (`page` / `catalog` / `both`)
- `motor_watts` (nominal rating; peak recorded separately if listed)
- `max_speed_mph` (highest across all modes), `advertised_speed_mph`, `unlockable` (true/false)
- `has_pedals`, `has_throttle`, `weight_lbs`
- `missing`: list of specs that couldn't be found

### 4.3 Classifier result
- `category`: e.g. `ebike_class_1`, `ebike_class_2`, `ebike_class_3`, `moped`, `motorcycle`, `off_highway`
- `verdict`: exactly one of `legal`, `legal_with_registration`, `off_road_only`, `private_land_only`, `not_legal`, `cannot_determine`
- `reasons`: plain-language list, each pointing to the spec and the law fact that drove it
- `age_ok`, `where_ride` grid, `where_conditions` (the condition or unknown behind each row: no bare "Yes" or "Unknown"), `unlock_flag`, `missing_facts`

### 4.3a Fit note (response field `fit_note`)
`{ title, text }` or null. See Section 5, item 0.

### 4.4 Catalog (`data/catalog.json`)
Every model in the test set, with specs the Clerk recorded from the maker's own pages, each with its exact text (`quotes`), plus `maker_sites` and `model_years`. "Off-road use only" is quoted from one of the maker's sites, or from a maker document (an owner's manual) that the maker's site links (`quotes[].linked_from`). Built by `scripts/catalog-from-clerk.ts` from the Clerk's batches; a model with no maker source the Clerk could verify isn't added. It is a check on the bike reader, not a list of recommendations.

## 5. Verdict card

From top to bottom (changed Nov 27 for loop 1's checks 5 to 7):

0. **Fit for a kid** (Dec 1, check 8), only when the bike's highest speed in any mode, or its rated motor, is past every e-bike class the state has: "A poor choice for a kid," with the number that decides it and the state's limit. Written by code (`lib/fitForKid.ts`) from the specs and the law entry's e-bike limits, never the AI. Unknown specs never trigger it. It isn't a legal call; the headline below still comes from the classifier.
1. **Headline:** one of the verdicts (*Legal for your kid* / *Legal only with registration and a license* / *Off-road only* / *Private land only* / *Not legal for your kid*), or *Couldn't determine*. Plus one plain sentence of why, from law and specs only.
2. **Top speed:** the highest speed in any mode, and the advertised speed when it's lower.
3. **The legal takeaway:** what this bike legally is in the state, with the deciding specs and limits; then where they can ride it (streets, bike lanes, bike paths, trails, private land), each row Yes, No or Not sure with its condition. Never police or news reporting.
4. **The real read:** enforcement notes and what the family is risking, labeled as reporting, not law.
5. **Signs of modification**, when there are any.
6. **Your next step** (written by code from the law entry, never the AI): what it would take to make this bike legal, the type of bike that would be legal for this kid with words to search for, and the questions to ask the seller. For a plain "legal," only the seller questions ("Before you buy").
7. **Fine print:** the verified or unverified badge, the date the law is as of, sources named by statute section, the specs read (missing ones flagged), the line *Assumes your kid has no motorcycle license or permit.* and a short "not legal advice" line.

Tone: direct and calm, no scare tactics, no legalese.

## 6. Error handling

| Situation | What the tool does |
|---|---|
| Link can't be read (blocked, timeout) | Says so plainly and asks for the model name; checks the catalog. Never guesses specs. |
| Specs missing | Names the missing spec and why it matters. If the verdict needs it, returns `cannot_determine`. |
| Not an electric two-wheeler | Says the tool only covers electric two-wheelers. |
| State data incomplete | Returns `cannot_determine` with what's missing and who to ask (e.g. the state DMV). |
| AI service unavailable | "Try again in a minute." No partial verdict. |
| AI text contradicts the classifier | A consistency check rejects the text and regenerates it once. If it fails again, show the classifier result with a plain template explanation. |

## 7. Testing

1. **Classifier:** unit tests written before the code (test-driven). Each verified state gets cases covering every verdict, age edge cases and an unlockable bike.
2. **Law table:** a validation script fails if any state is missing a required field or any fact lacks a source. It runs with the tests.
3. **Bike reader:** about 10 saved product pages as fixtures; extracted specs must match hand-read values, including unlock detection.
4. **Verdict writer:** the automatic consistency check, plus a set of about 10 scenarios Cy reads before each demo.
5. **Real parents:** 3–5 parents (via Nextdoor/Facebook) use it unassisted. Key question: *"Did this change what you'd buy?"*

## 8. Definition of done

Moved. Loop 0's definition of done, with each check's status when it closed, is in `loop/ARCHIVE/loop-00_v1-build/3_DELIVERABLE.md`. The current loop's definition of done is in `loop/ACTIVE/3_DELIVERABLE.md`. New ideas go under Later in `loop/ACTIVE/6_NEXT-STEP.md`.

## 9. Stack

- **Next.js** (TypeScript, App Router, Tailwind CSS), hosted on **Vercel**, auto-deployed from GitHub
- **Claude via the Anthropic API** for the bike reader and verdict writer. The API key lives only in Vercel environment variables, never in the repo or the browser.
- **Vitest** for tests
- Data as JSON files in the repo, with every change versioned in git

### Project layout
```
app/page.tsx             form + verdict card
app/api/check/route.ts   server endpoint: runs the pipeline
lib/types.ts             shared data shapes (law entry, bike specs, classifier result)
lib/bikeReader.ts
lib/classifier.ts
lib/verdictWriter.ts
lib/consistencyCheck.ts
data/laws.json
data/catalog.json
scripts/validate-laws.ts
tests/                   classifier, law table, bike reader (with fixtures/)
docs/spec.md, docs/handoffs/
loop/                    the loop docs (ACTIVE, ARCHIVE, WORK.md)
CLAUDE.md
```

## 10. Decisions still to make

- **States to hand-verify:** Colorado, New Jersey, California (decided Nov 3).
- **Final product name.** Not needed for building; needed before the presentation.

## Reporting beside the answer (added Dec 1, 2026; doc 3 checks 16 and 17)

- `data/reported-specs.json`: what reviewers and riders report a catalog model really does (top speed, with the condition, such as "once unlocked"). Each report keeps its exact sentence, link, outlet and the day the sentence was found on the page. Matched to the bike by catalog model name (`lib/reporting.ts`). Shown in the verdict block as "What reviewers report it really does," labeled as reporting. **Never read by the classifier**: the legal call still goes by the maker's numbers and the law.
- `data/best-read.json`: Frameline's best read per state for a pedal bike the classifier put past the e-bike limits (moped / low-power scooter or motorcycle). Written from news and consumer reporting in that state, with each source's exact sentence. Shown under "What's actually happening?" as "Frameline's best read," labeled as not law and not a promise.
- Both ride along in the check response as `reported` and `best_read`.

