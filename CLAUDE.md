# E-Moto Check

A web tool that gives parents a clear, sourced verdict on whether an electric two-wheeler they're about to buy is legal for their kid in their state. ATLS 4519 final project, solo, presenting Dec 2, 2026.

**Read `docs/spec.md` before making changes.** Check `docs/decisions.md` for recent changes and anything marked "later."

Also follow @AGENTS.md (Next.js version rules from the installer).

## Rules that never bend
- **The legal call is made by `lib/classifier.ts` (plain code), never by the AI.** The AI only reads product pages and writes the explanation.
- Classify by the **highest speed the bike can reach in any mode**, not the advertised speed.
- Every fact in `data/laws.json` and `data/catalog.json` needs a source URL. Never invent a law fact or a bike spec. If something's unknown, it goes in `missing` and the verdict may be `cannot_determine`.
- Enforcement notes are reporting, not law, and must be labeled that way in the UI.
- The Anthropic API key lives only in environment variables. Never commit it or send it to the browser.
- v1 scope is fixed (spec Sections 2 and 8). New ideas go in `docs/decisions.md` as "later."

## Stack
Next.js (TypeScript, App Router, Tailwind) on Vercel · Anthropic API · Vitest · JSON data files

The data shapes in `lib/types.ts` mirror spec Section 4. Change the spec and the types together.

## Commands
- `npm run dev`: run locally
- `npm test`: run tests
- `npm run validate-laws`: check the law table for missing fields or sources

## Workflow
- Classifier changes are test-first: write or update the test, then the code.
- After any decision that changes the design, add a dated line to `docs/decisions.md`.
- Commit in small steps with clear messages.
