# Frameline (repo: emoto-check)

A web tool that gives parents a clear, sourced verdict on whether an electric two-wheeler they're about to buy is legal for their kid in their state. ATLS 4519 final project, solo, presenting Dec 2, 2026.

This project runs in loops (see `loop/ACTIVE/0_LOOP-MAP.md`). The docs in `loop/ACTIVE` are the one copy of the project's goals, rules and current state.

## Every session

**Open.** Before anything else:
1. Read `loop/ACTIVE` 0 to 6 in order: `0_LOOP-MAP.md`, `1_CONSTITUTION.md`, `2_STANDING-LESSONS.md`, `3_DELIVERABLE.md`, `4_WHO-I-AM.md`, `5_LEARNINGS.md`, `6_NEXT-STEP.md`.
2. If `3_DELIVERABLE.md` or `4_WHO-I-AM.md` is missing, stop before any app work and write it with Cy. Never invent a deliverable or a cast. Still do step 4.
3. Restate the deliverable and the next action in two sentences. Flag any contradiction between the docs before working.
4. Read new items in the INBOX folder in Cy's Google Drive (inside the Frameline folder). Sort each one into the listing set, the law watch list or `5_LEARNINGS.md`, and log it under "Sorted" in the INBOX notes doc. Until the listing set and the law watch list exist, log new listings and law links in `5_LEARNINGS.md` and list them in `6_NEXT-STEP.md`. If Google Drive isn't reachable, note that in `6_NEXT-STEP.md` and carry on.

Exception: A Critic or verification session starts fresh and reads only `1_CONSTITUTION.md`, `3_DELIVERABLE.md` and the work it is checking (for a law check, the state's entry and its sources). It skips the rest of this routine, so the builder's notes can't steer it. A Clerk session (doc 4) is the same: it reads only its prompt from `docs/chrome-prompts.md` and the official or maker pages it records from, never the repo's data, labels or loop docs.

**During.**
- Never edit `1_CONSTITUTION.md` or `2_STANDING-LESSONS.md` during a loop. They change only at a loop close, with Cy's ruling.
- Edit `3_DELIVERABLE.md` only after Cy has confirmed the change.
- Append to `5_LEARNINGS.md` as things are learned, not at the end. Format: next time do X instead of Y, because Z. Proposed amendments to the Constitution go there too.
- On any conflict with doc 1 or doc 3, stop and raise it with Cy. Never quietly resolve it.

**Session end.** Rewrite `6_NEXT-STEP.md` for a reader with zero memory: what's done, exactly where work stopped, the next action, and what's ahead. Carry forward Later, Cy's to-dos and Questions for interviews unless Cy has closed them.

**Read `docs/spec.md` before changing the app.** It describes how the app is built.

Also follow @AGENTS.md (Next.js version rules from the installer).

## Rules that never bend
- **The legal call is made by `lib/classifier.ts` (plain code), never by the AI.** The AI only reads product pages and writes the explanation.
- Classify by the **highest speed the bike can reach in any mode**, not the advertised speed.
- Every fact in `data/laws.json` and `data/catalog.json` needs a source URL. Never invent a law fact or a bike spec. If something's unknown, it goes in `missing` and the verdict may be `cannot_determine`.
- Enforcement notes are reporting, not law, and must be labeled that way in the UI.
- The Anthropic API key lives only in environment variables. Never commit it or send it to the browser.
- Scope is set by `loop/ACTIVE/3_DELIVERABLE.md`. New ideas go under Later in `6_NEXT-STEP.md`.

## Stack
Next.js (TypeScript, App Router, Tailwind) on Vercel · Anthropic API · Vitest · JSON data files

The data shapes in `lib/types.ts` mirror spec Section 4. Change the spec and the types together.

## Commands
- `npm run dev`: run locally
- `npm test`: run tests
- `npm run validate-laws`: check the law table for missing fields or sources

## Workflow
- Classifier changes are test-first: write or update the test, then the code.
- After any decision that changes the design, add a dated line to `loop/ACTIVE/5_LEARNINGS.md`.
- Commit in small steps with clear messages.
