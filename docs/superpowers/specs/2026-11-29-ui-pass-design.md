# UI Pass Design — Frameline
*Decided: Cy, Nov 29, 2026. First of two sessions.*

## Context

This session does the full visual and structural overhaul. Session 2 brings the age-range logic and a live example answer. The design direction is "C, bold": heavy wide type, lots of white, a few colors each with one job.

---

## Implementation plan

### Session scope
- Branch: `ui-pass` off `main`
- Do NOT build: age-range logic, live AI pipeline integration (stubs only)
- Must finish: look, home page, answer card, desktop layout, passing tests, working build

### Order of work

1. **Global setup** — Archivo font (next/font/google, wdth axis), color tokens in CSS, type scale classes
2. **Stubs** — `lib/types.ts`, `lib/classifier.ts`, `lib/nextStep.ts`, `lib/headlines.ts`; data files; Vitest config
3. **Utility functions** — `lib/splitSentences.ts`, `lib/detectDevice.ts`, `lib/ageFromRange.ts`, `lib/getBadge.ts`, `lib/extractPastedImages.ts` (pure functions, testable)
4. **Components** — `UploadArea`, `ScreenshotHelp`, `AgeControl`, `StateSelect`, `CheckForm` (home), then all answer-card sub-components
5. **Pages + API** — `app/page.tsx` (server shell), `app/components/HomeClient.tsx` (client), `app/api/check/route.ts` (mock response)
6. **Tests** — age-choice, sentence-split, badge-choice, device-detection, paste-handling
7. **Docs** — spec sections 3.1, 5, 10; decisions.md; superpowers docs

### Not-legal mock scenario (drives answer-card dev)
Talaria Sting R · 14-year-old · Colorado · `not_legal` / `motorcycle` · unlockable · no pedals · 45 mph max

---

## Typography

Font: **Archivo**, variable (wght 100–900, wdth 75–125), via `next/font/google` with `axes: ['wdth']`.

| Role | Size (phone/desktop) | Weight | Width | Line-height | Tracking |
|---|---|---|---|---|---|
| Verdict headline | 62px / 84px | 850 | 112% | 0.92 | -0.03em |
| Home question | 36px / 60px | 850 | 108% | 0.98 | — |
| Section heading | 25px / 28px | 800 | 108% | 1.12 | — |
| Sub-heading | 19–20px | 750 | — | — | — |
| Body | 16px / 17px | — | — | 1.55 | — |
| Secondary | 14–15px | — | — | — | — |
| Wordmark | 21px / 24px | 850 | 118% | 1.14 | — |

Rules: sentence case everywhere. No all-caps, no arrows on buttons, no shadows, no colored left borders.

---

## Colors (one job each)

| Token | Hex | Job |
|---|---|---|
| Ink | `#15171C` | All text |
| White | `#FFFFFF` | Page background |
| Fog | `#F1F2F5` | Input boxes, dropdown rows, chips |
| Slate | `#5A6070` | Secondary text |
| Divider | `#E6E7EB` | Dividers |
| Blue (`frame`) | `#3D2BFF` | Frameline's voice: verdict block, "Check this bike" button, selected age, links |
| Green | `#0E7A4E` | What you can do: options box, "Yes" labels |
| Green tint | `#E6F5EC` | Options box background |
| Red | `#C8231A` | Risk: "What you're risking" box, "No" labels, mismatch alert, form errors |
| Red tint | `#FFEDEA` | Risk box background, "No" label background |
| Gold | `#F2A900` | Only the "Verified by Frameline" badge |

"Not sure" / "Not verified yet": 1.5px dashed outline, ink on white or white on blue.
Accessibility: contrast ≥ 4.5:1, tap targets ≥ 44px, visible focus states.

---

## Shapes and layout

- Box corners: 24px (phone), 28px (desktop)
- Buttons/inputs: 14–18px radius
- Pills: fully round
- Page padding: 24px (phone)
- Desktop: 1200px max-width column, 48px side padding
- Section spacing: ~40px

---

## Home page (phone, top to bottom)

1. Wordmark
2. Headline: "Is that 'e-bike' really a motorcycle?" + subhead
3. Fog form box:
   - "Add screenshots" button (white, 2px ink border, image icon) with upload instructions
   - "Or paste a link, or type the bike's name" + text field
   - Steps from Facebook Marketplace / OfferUp (check 11)
   - "How do I take a screenshot?" sheet (device picker: iPhone, iPad, Android, Mac, Windows, Chromebook)
4. Age segmented control: "7 to 14" / "15 to 17" / "18 or older" — selected = blue; sends youngest in range
5. State select — unverified shows "Colorado (not verified yet)"; verified shows gold badge
6. "Check this bike" button — blue, 60px tall; loading text: "Checking… this takes about 15 seconds"

Desktop: two columns. Left: question (60px) + intro. Right: form (max 600px). Upload area becomes 148px drop zone.

---

## Answer card (phone, top to bottom)

1. Header: wordmark + "Check another bike" link
2. Blue verdict block (white text): context line, verdict headline + why, speed line, badge
3. Mismatch alert (red tint, only when flagged)
4. Green "What are your options?" box — two parts side by side on desktop
   - Make-it-legal section (title varies by verdict)
   - "Or look for a bike made for the street" + search-word chips
   - For `legal` verdict: becomes "Before you buy" with seller questions instead
5. "What is it, legally?"
6. "Where can they ride it?" — 5 places with ✓/✕/? pills
7. "What's actually happening?" — enforcement, labeled as reporting
8. Red "What you're risking" box — always open, bullets if safe to split
9. Dropdowns (closed by default): modifications, seller questions, specs read, sources
10. Footer: disclaimer + "Check another bike" outline button

Desktop: verdict block full-width; below: left column (options, what-it-is, where-ride) + right ~360px (enforcement, risk box, dropdowns, footer note).

---

## Decisions logged (Nov 29)

See `docs/superpowers/5_LEARNINGS.md`.
