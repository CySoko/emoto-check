# E-Moto Check v1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. If those skills aren't installed, work one task at a time: read the task, follow its steps in order, run the checks, commit, stop.

**Goal:** A live web page where a parent pastes an e-moto link or model name, enters their kid's age and state, and gets a sourced verdict card on whether it's legal for that kid.

**Architecture:** A Next.js page posts to one server route. The route runs a fixed pipeline: the bike reader (AI) turns a link or name into specs, the classifier (plain code) checks the specs against that state's row in a JSON law table, and the verdict writer (AI) explains the classifier's result in a parent's voice. A consistency check stops the AI from contradicting the code.

**Tech Stack:** Next.js 16 (App Router, TypeScript, Tailwind 4), `@anthropic-ai/sdk`, Vitest, `tsx` for scripts, JSON data files. Hosted on Vercel.

**Spec:** `docs/spec.md`. Read it before Task 1. The plan argues from it.

## Global Constraints

- The legal call is made only by `lib/classifier.ts`. AI code never sets `category` or `verdict`.
- Classify by the highest speed the bike can reach in any mode (`max_speed_mph`), never `advertised_speed_mph`.
- Every fact in `data/laws.json` and `data/catalog.json` is `{ "value": ..., "source": "<url>" }`. Unknown is `"value": null`, which leads to `cannot_determine`. Never invent a value.
- `min_age` of `0` means "no minimum age." `null` means unknown.
- The kid is assumed to hold **no motorcycle license or permit**. The card says so.
- Enforcement notes are labeled in the UI as news and local reporting, not law.
- `ANTHROPIC_API_KEY` is read only in server code (`lib/ai.ts`). Never import `lib/ai.ts` from a client component. Never commit `.env*`.
- This is Next.js 16. Before writing a route handler, page or config, read the matching guide in `node_modules/next/dist/docs/` (see `AGENTS.md`).
- Headline text is fixed, exactly:
  - `legal` → "Legal for your kid"
  - `legal_with_registration` → "Legal only with registration and a license"
  - `private_land_only` → "Private land only"
  - `not_legal` → "Not legal for your kid"
  - `cannot_determine` → "Couldn't determine"
- v1 scope is fixed. New ideas go in `docs/decisions.md` under "Later."

## Review Focus

1. **Peak-only motor ratings.** Listings often say "3000W peak" with no nominal rating. That goes in `peak_watts`; `motor_watts` stays null, and the verdict is `cannot_determine` with "motor_watts" missing. Never treat peak as nominal. *(Test in Task 4.)*
2. **Speeds in km/h.** Many import listings use km/h. The reader converts to mph in code, not by trusting the AI's arithmetic. *(Test in Task 4.)*
3. **Model names typed loosely.** "surron light bee x," "Sur-Ron LightBee X" and "SUR RON Light Bee-X" must all match the same catalog entry. *(Test in Task 4.)*
4. **Junk or empty pages.** A page that loads but is mostly script, a login wall or under 200 characters of text is treated as unreadable, not passed to the AI to guess from. *(Test in Task 4.)*
5. **Bad age input.** Ages that are blank, decimals, negative or above 25 get a clear 400 error, not a verdict. *(Test in Task 6.)*

---

## File structure

```
lib/types.ts             all shared data shapes (Task 1)
lib/headlines.ts         fixed headline text per verdict (Task 1)
lib/validateLaws.ts      law-table checker, pure function (Task 2)
scripts/validate-laws.ts CLI wrapper for the checker (Task 2)
lib/classifier.ts        the legal call (Task 3)
lib/catalog.ts           catalog lookup + name normalizing (Task 4)
lib/pageText.ts          fetch a product page, reduce to text (Task 4)
lib/units.ts             km/h → mph, etc. (Task 4)
lib/bikeReader.ts        link/name → BikeSpecs (Task 4)
lib/ai.ts                the only file that talks to Anthropic (Task 4)
lib/verdictWriter.ts     ClassifierResult → explanation (Task 5)
lib/consistencyCheck.ts  rejects AI text that contradicts the verdict (Task 5)
lib/checkPipeline.ts     runs the whole flow, no HTTP (Task 6)
app/api/check/route.ts   thin HTTP wrapper over the pipeline (Task 6)
app/page.tsx             form (Task 7)
app/components/VerdictCard.tsx (Task 7)
data/laws.json, data/catalog.json (Tasks 2, 8)
tests/…                  one test file per lib file; fixtures in tests/fixtures/
```

AI-calling functions take an injected `ai` dependency so unit tests never hit the network.

---

### Task 0: Record the Nov 3 decisions and set up tests

**Files:**
- Modify: `docs/spec.md` (Section 5 item 7; Section 10)
- Modify: `docs/decisions.md`
- Modify: `package.json`
- Create: `vitest.config.ts`, `tests/smoke.test.ts`

- [ ] **Step 1: Update the spec.** In Section 5, item 7 (Fine print), add "the line *Assumes your kid has no motorcycle license or permit.*" In Section 10, replace the first bullet with "**States to hand-verify:** Colorado, New Jersey, California (decided Nov 3)."

- [ ] **Step 2: Log the decisions.** Add a `## 2026-11-03` section above `## Later` in `docs/decisions.md`:
  - Spec approved for building.
  - Hand-verify **New Jersey and California** with Colorado. Why: NJ has the newest e-moto registration law; CA is the largest market. The same bike can get three different verdicts, which makes a strong demo.
  - Verdict card states **"assumes no motorcycle license or permit."** Why: 15–16-year-olds are the core riders, and a permit changes the answer; v1 doesn't handle it, so it says so.
  
  Add "License/permit-aware verdicts for older teens" under Later.

- [ ] **Step 3: Install test tooling.**

Run: `npm install -D vitest tsx` then `npm install @anthropic-ai/sdk`

- [ ] **Step 4: Configure.** Add to `package.json` scripts: `"test": "vitest run"`, `"test:watch": "vitest"`, `"validate-laws": "tsx scripts/validate-laws.ts"`. Create `vitest.config.ts` that resolves the `@/` alias to the project root (matching `tsconfig.json`'s `paths`) and includes `tests/**/*.test.ts`.

- [ ] **Step 5: Smoke test.** `tests/smoke.test.ts`: `expect(1 + 1).toBe(2)`.

Run: `npm test` → Expected: 1 passed.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "chore: set up Vitest; record Nov 3 decisions (NJ+CA, no-license assumption)"
```

---

### Task 1: Shared types and headlines

**Files:**
- Create: `lib/types.ts`, `lib/headlines.ts`
- Test: `tests/headlines.test.ts`

**Interfaces:**
- Produces: every type below, used by all later tasks. `HEADLINES: Record<Verdict, string>`.

- [ ] **Step 1: Write `lib/types.ts`** exactly with these shapes (they mirror spec Section 4):

```ts
export type Fact<T> = { value: T | null; source: string };

export type Category = 'ebike_class_1' | 'ebike_class_2' | 'ebike_class_3' | 'moped' | 'motorcycle';
export type Verdict = 'legal' | 'legal_with_registration' | 'private_land_only' | 'not_legal' | 'cannot_determine';
export type Place = 'streets' | 'bike_lanes' | 'bike_paths' | 'trails' | 'private_land';
export const PLACES: Place[] = ['streets', 'bike_lanes', 'bike_paths', 'trails', 'private_land'];

export interface EbikeClassRule {
  class: 1 | 2 | 3;
  max_watts: Fact<number>;
  max_assisted_speed_mph: Fact<number>;
  throttle_allowed: Fact<boolean>;
  min_age: Fact<number>;            // 0 = no minimum
}

export interface StateLaw {
  state: string;                    // two-letter code, e.g. "CO"
  state_name: string;
  verified: boolean;
  verified_date: string | null;     // ISO date
  verified_by: string | null;
  ebike_classes: EbikeClassRule[];
  moped: {
    max_speed_mph: Fact<number>;
    max_watts: Fact<number>;
    registration_required: Fact<boolean>;
    license_required: Fact<boolean>;
    min_age: Fact<number>;
  };
  motorcycle: {
    registration_required: Fact<boolean>;
    license_required: Fact<boolean>;
    insurance_required: Fact<boolean>;
    min_age: Fact<number>;
  };
  where_allowed: Record<Category, Record<Place, Fact<boolean>>>;
  enforcement_notes: { text: string; source: string; date: string }[];
}

export interface BikeSpecs {
  model: string;
  source: 'page' | 'catalog' | 'both';
  is_electric_two_wheeler: boolean;
  motor_watts: number | null;       // nominal only
  peak_watts: number | null;
  max_speed_mph: number | null;     // highest across all modes
  advertised_speed_mph: number | null;
  unlockable: boolean | null;
  has_pedals: boolean | null;
  has_throttle: boolean | null;
  weight_lbs: number | null;
  missing: string[];                // spec field names not found
  mismatches: string[];             // page vs catalog disagreements, plain text
}

export interface Reason { text: string; spec: string; law_source: string | null }

export interface ClassifierResult {
  category: Category | null;
  verdict: Verdict;
  reasons: Reason[];
  age_ok: boolean | null;
  where_ride: Record<Place, boolean | null>;
  unlock_flag: boolean;
  missing_facts: string[];          // missing bike specs and law fact paths
}

export interface CatalogEntry {
  model: string;
  aliases: string[];
  specs: {
    motor_watts: Fact<number>; peak_watts: Fact<number>;
    max_speed_mph: Fact<number>; advertised_speed_mph: Fact<number>;
    unlockable: Fact<boolean>; has_pedals: Fact<boolean>;
    has_throttle: Fact<boolean>; weight_lbs: Fact<number>;
  };
}

export interface Explanation {
  why: string;            // one plain sentence under the headline
  what_it_is: string;
  enforcement: string;
  risks: string;
  alternative: string | null;   // only when verdict is not 'legal'
}
```

- [ ] **Step 2: Write the failing test** `tests/headlines.test.ts`: for each of the five verdicts, `HEADLINES[v]` equals the exact strings in Global Constraints.

- [ ] **Step 3: Run** `npm test` → FAIL (module not found).

- [ ] **Step 4: Implement** `lib/headlines.ts` exporting `HEADLINES: Record<Verdict, string>`.

- [ ] **Step 5: Run** `npm test` → PASS. Also `npx tsc --noEmit` → no errors.

- [ ] **Step 6: Commit** `feat: shared data types and fixed headlines`

---

### Task 2: Law table checker

**Files:**
- Create: `lib/validateLaws.ts`, `scripts/validate-laws.ts`, `data/laws.json` (contents `[]`)
- Test: `tests/validateLaws.test.ts`, fixture `tests/fixtures/law-co-sample.ts`

**Interfaces:**
- Consumes: `StateLaw` (Task 1)
- Produces: `validateLaws(data: unknown): { errors: string[]; coverage: { states: number; verified: number } }`. Also exports `sampleLaw` from the fixture for Tasks 3, 5 and 6.

- [ ] **Step 1: Write the fixture** `tests/fixtures/law-co-sample.ts` exporting `sampleLaw: StateLaw`, a *made-up* state "ZZ" (`state_name: "Testland"`) with every source `https://example.test/...`. Values: classes 1/2/3 with max_watts 750, speeds 20/20/28, throttle false/true/false, min_age 0/0/16; moped max_speed 30, max_watts 4476, registration true, license true, min_age 16; motorcycle registration/license/insurance true, min_age 16; ebike classes allowed everywhere; moped and motorcycle allowed on streets and private_land only; one enforcement note. Mark it clearly as fake test data, never real law.

- [ ] **Step 2: Write failing tests:**
  - `accepts a complete entry`: `validateLaws([sampleLaw]).errors` is `[]`, coverage `{ states: 1, verified: 0 }`.
  - `flags a fact with no source`: blank one `source` → an error string containing `"ZZ"` and the field path `"motorcycle.min_age.source"`.
  - `flags a missing required field`: delete `moped` → error contains `"ZZ"` and `"moped"`.
  - `flags verified without a date`: `verified: true, verified_date: null` → error.
  - `flags duplicate states`: two `"ZZ"` entries → error.
  - `accepts null values with a source`: `min_age.value = null` → no error (unknown is allowed; the classifier handles it).
  - `real data passes`: `import laws from '@/data/laws.json'`; `validateLaws(laws).errors` is `[]`.

- [ ] **Step 3: Run** `npm test` → FAIL.

- [ ] **Step 4: Implement** `validateLaws`. Walk every `Fact` (any object with `value` and `source` keys) and require a non-empty `source` that starts with `http`. Error strings are `"<STATE>: <path>: <problem>"`.

- [ ] **Step 5: Implement** `scripts/validate-laws.ts`: read `data/laws.json`, print errors and coverage ("12 states, 3 verified"), exit 1 if any errors.

- [ ] **Step 6: Run** `npm test` and `npm run validate-laws` → both pass ("0 states, 0 verified").

- [ ] **Step 7: Commit** `feat: law table checker`

---

### Task 3: Classifier (the legal call)

**Files:**
- Create: `lib/classifier.ts`
- Test: `tests/classifier.test.ts` (uses `sampleLaw`)

**Interfaces:**
- Consumes: `BikeSpecs`, `StateLaw`, `ClassifierResult` (Task 1)
- Produces: `classify(specs: BikeSpecs, kidAge: number, law: StateLaw): ClassifierResult`

The rules, in order. This is the algorithm, so it's written out:

1. **Required specs.** If `max_speed_mph` or `motor_watts` is null → `cannot_determine`, with those names in `missing_facts`, `category: null`.
2. **E-bike check.** For classes in order 1, 2, 3: the bike fits if `has_pedals === true`, `motor_watts <= max_watts`, `max_speed_mph <= max_assisted_speed_mph`, and (`has_throttle === false` or `throttle_allowed === true`). If `has_pedals` or `has_throttle` is null *and* the bike would fit some class on watts and speed alone → `cannot_determine` (missing those names). Any law fact needed for a comparison that is null → `cannot_determine`, with its path (e.g. `"ebike_classes[1].max_watts"`) in `missing_facts`. The first class that fits sets `category`.
3. **Moped check** (if not an e-bike): fits if `max_speed_mph <= moped.max_speed_mph` and `motor_watts <= moped.max_watts`. Otherwise `motorcycle`.
4. **Verdict.**
   - E-bike: `age_ok = kidAge >= min_age`. OK → `legal`; else `not_legal`.
   - Moped or motorcycle: if neither `registration_required` nor `license_required` is true and age is OK → `legal`. Else if age OK → `legal_with_registration`. Else → `private_land_only`.
   - Any needed law fact null → `cannot_determine`.
5. **Where to ride.** From `law.where_allowed[category]`. If the verdict is `private_land_only` or `not_legal`, every public place is `false` (private_land keeps the table value). Null facts stay null.
6. **Unlock flag.** `unlockable === true`, or both speeds known and `max_speed_mph > advertised_speed_mph`.
7. **Reasons.** At least one `Reason` per decision taken (category, age, registration), each naming the spec and the law `source` that drove it.

- [ ] **Step 1: Write failing tests** (all against `sampleLaw`, building specs with a small `makeSpecs(overrides)` helper):
  - `class 2 e-bike, 12-year-old → legal, ebike_class_2` (750W, 20 mph, pedals, throttle)
  - `class 3, 15-year-old → not_legal` (750W, 28 mph, pedals, no throttle; min_age 16) and public `where_ride` all false
  - `class 3, 16-year-old → legal`
  - `unlockable bike classifies by max speed`: advertised 20, max 47, 2000W → `motorcycle`, `unlock_flag: true`
  - `motorcycle, 14-year-old → private_land_only`, `where_ride.private_land === true`, `streets === false`
  - `motorcycle, 17-year-old → legal_with_registration`
  - `moped: 1500W, 28 mph, no pedals → moped`
  - `missing max speed → cannot_determine` with `"max_speed_mph"` in `missing_facts`
  - `pedals unknown on a would-be e-bike → cannot_determine` with `"has_pedals"`
  - `null law fact → cannot_determine` with `"motorcycle.min_age"`
  - `same input twice gives deep-equal output`
  - `every reason on a legal result has a law_source`

- [ ] **Step 2: Run** `npm test -- classifier` → FAIL.

- [ ] **Step 3: Implement** `classify` per the rules above.

- [ ] **Step 4: Run** `npm test` → all PASS.

- [ ] **Step 5: Commit** `feat: classifier makes the legal call from specs + law table`

---

### Task 4: Bike reader

**Files:**
- Create: `lib/units.ts`, `lib/catalog.ts`, `lib/pageText.ts`, `lib/ai.ts`, `lib/bikeReader.ts`, `data/catalog.json` (start with **one** real, hand-checked bike so the code path is exercised; Task 8 fills the rest)
- Test: `tests/units.test.ts`, `tests/catalog.test.ts`, `tests/pageText.test.ts`, `tests/bikeReader.test.ts`, fixtures `tests/fixtures/pages/*.html`

**Interfaces:**
- Consumes: `BikeSpecs`, `CatalogEntry` (Task 1)
- Produces:
  - `kmhToMph(kmh: number): number` and `kgToLbs(kg: number): number` (both rounded to 1 decimal)
  - `normalizeModelName(s: string): string`, `findInCatalog(name: string, catalog: CatalogEntry[]): CatalogEntry | null`
  - `pageToText(html: string): string | null` and `fetchPageText(url: string): Promise<string | null>`
  - `type AiExtract = (pageText: string) => Promise<RawExtraction>` where `RawExtraction` is the AI's raw output: `{ is_electric_two_wheeler, model, motor_watts, peak_watts, speeds: { value: number; unit: 'mph' | 'kmh'; mode: string }[], advertised_speed: { value, unit } | null, unlockable, has_pedals, has_throttle, weight: { value, unit: 'lb' | 'kg' } | null }`, with nulls allowed throughout
  - `readBike(input: string, deps: { extract: AiExtract; fetchText: (url: string) => Promise<string | null>; catalog: CatalogEntry[] }): Promise<ReadResult>` where `type ReadResult = { ok: true; specs: BikeSpecs } | { ok: false; error: 'unreadable_link' | 'not_in_catalog' | 'not_ebike' }`
  - `lib/ai.ts` exports `extractSpecs: AiExtract` and (for Task 5) `writeExplanation`, plus model constants `READER_MODEL = 'claude-haiku-5-5'` and `WRITER_MODEL = 'claude-sonnet-5-5'`. Confirm current model IDs at docs.claude.com before first use.

- [ ] **Step 1: Write failing tests.**
  - units: `kmhToMph(72) === 44.7`; `kgToLbs(30) === 66.1`.
  - catalog: `normalizeModelName` lowercases and drops spaces, hyphens and punctuation; `findInCatalog` matches the model and every alias for "surron light bee x", "Sur-Ron LightBee X", "SUR RON Light Bee-X" *(Review Focus 3)*; unknown → `null`.
  - pageText: strips `<script>`, `<style>`, tags and collapses whitespace; truncates to 30,000 characters; returns `null` under 200 characters of text *(Review Focus 4)*.
  - bikeReader (with a fake `extract` and `fetchText`):
    - `URL input → specs from page, source 'page'`
    - `speeds: [{20 mph street}, {72 kmh off-road}] → max_speed_mph 44.7, advertised 20, unlock_flag-ready` *(Review Focus 2)*
    - `peak only: motor_watts null, peak_watts 3000 → "motor_watts" in missing` *(Review Focus 1)*
    - `fetchText returns null and no catalog match → { ok: false, error: 'unreadable_link' }`
    - `model name in catalog → source 'catalog'`, no `extract` call
    - `model name not in catalog → 'not_in_catalog'`
    - `page and catalog both match → source 'both', catalog values win, mismatch text recorded`
    - `is_electric_two_wheeler false → 'not_ebike'`

- [ ] **Step 2: Run** `npm test` → FAIL.

- [ ] **Step 3: Implement** units, catalog, pageText (`fetchPageText` uses `fetch` with a 10-second `AbortSignal.timeout`, a normal browser `User-Agent`, and returns `null` on any non-200 or error).

- [ ] **Step 4: Implement** `readBike`. Input is a URL if it parses with `new URL()` and starts with `http`. Convert units in code. `max_speed_mph` = highest converted speed; `advertised_speed_mph` = converted `advertised_speed`. Any null spec name goes in `missing`. Never fill a null from a guess.

- [ ] **Step 5: Implement** `lib/ai.ts` `extractSpecs` with the Anthropic SDK using **tool use with a JSON schema** matching `RawExtraction`, so the output is structured. The system prompt says: extract only what the page states; null if not stated; peak ratings go in `peak_watts`, never `motor_watts`; list every speed and its mode; set `unlockable` true if the page mentions an off-road, unlocked or "race" mode. No unit tests for this file (it's the network boundary).

- [ ] **Step 6: Run** `npm test` → PASS. `npx tsc --noEmit` → clean.

- [ ] **Step 7: Commit** `feat: bike reader turns links and model names into specs`

---

### Task 5: Verdict writer and consistency check

**Files:**
- Create: `lib/consistencyCheck.ts`, `lib/verdictWriter.ts`; add `writeExplanation` to `lib/ai.ts`
- Test: `tests/consistencyCheck.test.ts`, `tests/verdictWriter.test.ts`

**Interfaces:**
- Consumes: `ClassifierResult`, `StateLaw`, `BikeSpecs`, `Explanation`, `HEADLINES`
- Produces:
  - `isConsistent(exp: Explanation, verdict: Verdict): boolean`
  - `type AiWrite = (input: WriterInput) => Promise<Explanation>` where `WriterInput = { specs: BikeSpecs; result: ClassifierResult; law: StateLaw; kidAge: number }`
  - `explain(input: WriterInput, write: AiWrite): Promise<{ explanation: Explanation; fallback: boolean }>`
  - `templateExplanation(input: WriterInput): Explanation`

- [ ] **Step 1: Write failing tests.**
  - consistency: rejects any text containing another verdict's headline (case-insensitive); for any verdict other than `legal`, rejects text matching `/\b(is|it's|it is)\s+(street[- ]?)?legal\b/i`; accepts a clean explanation; rejects `alternative` set when verdict is `legal`.
  - verdictWriter: `explain` returns the first output when consistent (`fallback: false`); when the first is inconsistent, calls `write` a second time; when both are inconsistent, returns `templateExplanation` with `fallback: true`; when `write` throws, the error propagates (the route turns it into "try again").
  - template: built only from `result.reasons` and law facts; for `not_legal`, `alternative` describes the legal type using the state's class numbers ("a Class 1 or 2 e-bike: pedals, 750W or less, tops out at 20 mph").

- [ ] **Step 2: Run** → FAIL. **Step 3: Implement** both files. **Step 4: Run** → PASS.

- [ ] **Step 5: Implement** `writeExplanation` in `lib/ai.ts`: tool use returning `Explanation`. The prompt passes only `WriterInput` as JSON and says: you are a calm parent who did the homework; use only facts given; do not state the verdict (the page shows it); label enforcement as reporting; no scare tactics, no legalese; `alternative` describes a bike *type*, never a named model.

- [ ] **Step 6: Commit** `feat: verdict writer with consistency check and template fallback`

---

### Task 6: The pipeline and the API route

**Files:**
- Create: `lib/checkPipeline.ts`, `app/api/check/route.ts`
- Test: `tests/checkPipeline.test.ts`

**Interfaces:**
- Consumes: `readBike`, `classify`, `explain`, `validateLaws` types
- Produces:
  - `runCheck(body: unknown, deps): Promise<CheckResponse>` where
    `type CheckResponse = { status: 200; body: { specs: BikeSpecs; result: ClassifierResult; explanation: Explanation; fallback: boolean; law: { state_name: string; verified: boolean; sources: string[] } } } | { status: 400 | 422 | 503; body: { error: { code: 'bad_input' | 'unknown_state' | 'unreadable_link' | 'not_in_catalog' | 'not_ebike' | 'ai_unavailable'; message: string } } }`
  - `POST /api/check` with JSON `{ bike: string; age: number; state: string }`, returning `runCheck`'s status and body.

Messages are plain parent language:
- `unreadable_link`: "We couldn't read that page. Try typing the bike's brand and model instead."
- `not_in_catalog`: "We don't have specs for that model yet. Try pasting a link to the product page."
- `not_ebike`: "This tool only covers electric two-wheelers like e-bikes and e-motos."
- `ai_unavailable`: "Something went wrong on our end. Try again in a minute."

- [ ] **Step 1: Write failing tests** (fake deps):
  - `happy path returns 200 with all parts`
  - `age "14.5", -3, 26, "" and missing → 400 bad_input` *(Review Focus 5)*; `age 14 as a string "14" → accepted`
  - `bike blank or over 2,000 chars → 400`
  - `state not in laws.json → 400 unknown_state`
  - `reader errors map to 422 with the messages above`
  - `explain throws → 503 ai_unavailable`, and no partial verdict in the body
  - `cannot_determine still returns 200` (the card shows it)
  - `sources` lists every unique law source used in `result.reasons`

- [ ] **Step 2: Run** → FAIL. **Step 3: Implement** `runCheck`. **Step 4: Run** → PASS.

- [ ] **Step 5: Implement** the route as a thin wrapper that passes real deps (`extractSpecs`, `fetchPageText`, catalog and laws JSON, `writeExplanation`). Check the Next 16 route-handler guide in `node_modules/next/dist/docs/` first.

- [ ] **Step 6: Manual check.** Create `.env.local` with `ANTHROPIC_API_KEY=...` (from console.anthropic.com). Run `npm run dev`, then:

```bash
curl -s -X POST localhost:3000/api/check -H 'content-type: application/json' \
  -d '{"bike":"<model in catalog>","age":14,"state":"ZZ"}'
```

Expected: `unknown_state` until Task 8 adds real states (ZZ is test-only). That proves the route runs. Confirm `git status` doesn't show `.env.local`.

- [ ] **Step 7: Commit** `feat: /api/check runs the full pipeline`

---

### Task 7: The page and the verdict card

**Files:**
- Modify: `app/page.tsx` (replace the starter page), `app/layout.tsx` (title "E-Moto Check", description)
- Create: `app/components/VerdictCard.tsx`, `lib/states.ts` (50 states + DC: code and name)

**Interfaces:**
- Consumes: `POST /api/check` and its `CheckResponse` body; `HEADLINES`
- Produces: the finished UI

- [ ] **Step 1: Build the form** (client component): text input "Paste a link or type the bike's brand and model"; number input "Your kid's age"; state dropdown from `lib/states.ts`; "Check this bike" button. Disable while loading and show "Checking…". Show `error.message` inline on errors.

- [ ] **Step 2: Build `VerdictCard`** with the seven sections in spec Section 5, in order:
  1. `HEADLINES[result.verdict]` + `explanation.why`
  2. `explanation.what_it_is`; if `unlock_flag`, a callout: "Advertised as {advertised} mph, unlocks to {max} mph."
  3. A five-row yes/no grid from `result.where_ride` (null shows "Unknown")
  4. "What's actually enforced", with the label "From news and local reports, not law" and `explanation.enforcement`
  5. "What you're risking": `explanation.risks`
  6. "What would work instead": `explanation.alternative`, only if present
  7. Fine print: sources as links; a "Verified" or "Unverified: drafted with AI help, not yet checked by hand" badge; the specs read, with missing ones flagged; mismatches; "Assumes your kid has no motorcycle license or permit."; "This is general information, not legal advice."

  For `cannot_determine`, section 2 lists `missing_facts` in plain words plus "Check with your state DMV."

- [ ] **Step 3: Style** with Tailwind: one column, readable on a phone, a verdict color per headline (green legal, amber registration, gray private land, red not legal, neutral couldn't determine), never color alone (the headline text carries the meaning).

- [ ] **Step 4: Check** `npm run build` → succeeds. `npm run lint` → clean.

- [ ] **Step 5: Manual check.** Temporarily copy `sampleLaw` into `data/laws.json` as "ZZ", add "ZZ: Testland" to the dropdown, and run a check in the browser for each verdict type. Then **remove ZZ from both before committing**. Fake law must never ship.

- [ ] **Step 6: Commit** `feat: form and verdict card`

---

### Task 8: Real data (Cy-led research)

This task is research, not code. Terminal Claude can draft; Cy verifies.

**Files:**
- Modify: `data/laws.json`, `data/catalog.json`
- Create: `docs/handoffs/law-draft-brief.md`
- Test: `tests/realData.test.ts`

- [ ] **Step 1: Write the brief** `docs/handoffs/law-draft-brief.md`: the `StateLaw` shape, the rule that every value needs the statute or official DMV URL, `null` when the source doesn't say, and that enforcement notes need a dated news or police source. This brief works in Claude, Gemini or any research tool.

- [ ] **Step 2: Colorado, New Jersey, California.** Draft each, then Cy checks every fact against its source by hand and sets `verified: true`, `verified_date`, `verified_by: "Cy"`. NJ's 2026 e-moto registration law is the key fact; read the law itself, not a summary.

- [ ] **Step 3: Classifier tests on real states.** In `tests/realData.test.ts`, for each verified state, run one bike per verdict through `classify` using the real entry. Expected verdicts come from Cy's reading of the law, written down *before* running the test.

- [ ] **Step 4: Remaining 47 states + DC.** Draft in batches of about 10 with the brief, `verified: false`. Run `npm run validate-laws` after each batch.

- [ ] **Step 5: Catalog to 10–15 bikes.** Mix true e-bikes and e-motos (Sur-Ron, Talaria, Super73 and similar), each spec sourced from the manufacturer page.

- [ ] **Step 6: Check.** `npm run validate-laws` → "51 states, 3 verified", no errors. `npm test` → pass.

- [ ] **Step 7: Commit per batch**, e.g. `data: add verified CO law entry`.

---

### Task 9: Ship and test with parents

- [ ] **Step 1:** Vercel → project → Settings → Environment Variables → add `ANTHROPIC_API_KEY` (Production and Preview). Set a monthly spend limit in the Anthropic console.
- [ ] **Step 2:** Push. Run a check on emoto-check.vercel.app for one bike in each verified state.
- [ ] **Step 3:** Before each demo, run the ~10 reader scenarios and ~10 verdict scenarios by hand (spec Section 7.3–7.4); note any failures in `docs/decisions.md`.
- [ ] **Step 4:** 3–5 parents use it unassisted (Nextdoor/Facebook). Ask: "Did this change what you'd buy?" Record answers in `docs/handoffs/parent-tests.md`.
- [ ] **Step 5:** Tick every box in spec Section 8.
