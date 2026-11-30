# Frameline (repo: emoto-check)

A web tool that gives parents a clear, sourced verdict on whether an electric two-wheeler they're about to buy is legal for their kid in their state. ATLS 4519 final project, solo, presenting Dec 2, 2026.

This project runs in loops (see `loop/ACTIVE/0_LOOP-MAP.md`). The docs in `loop/ACTIVE` are the one copy of the project's goals, rules and current state.

## Where things live

The repo's `main` branch is the one copy of everything except Cy's raw uploads. Go straight to the path below; don't search Drive or the Claude Project for anything listed here. If newer work sits on a branch that isn't merged yet, `6_NEXT-STEP.md` names the branch.

| What | Where |
|---|---|
| Goals, rules and current state | `loop/ACTIVE/` (docs 0 to 6); closed loops in `loop/ARCHIVE/` |
| What parent sessions and other work taught us | `loop/ACTIVE/5_LEARNINGS.md` |
| What's next, Cy's to-dos, questions for Cy | `loop/ACTIVE/6_NEXT-STEP.md` |
| The app | `app/`, `lib/`, `scripts/`, `tests/`; how it's built in `docs/spec.md`; the live site deploys from `main` |
| Law the app uses | `data/laws.json`, built by `npm run build-laws` from the checked drafts in `data/law-drafts/` |
| Bike specs the app uses | `data/catalog.json`, built by `scripts/catalog-from-clerk.ts` from the Clerk's batches in `data/catalog-clerk/` |
| Test listings and their labels | `data/listings/`: one CSV per batch, `labels.csv` (the answer key), `runs/` (scored runs) |
| Prompts for Chrome sessions (Clerk, law checks, listing searches) | `docs/chrome-prompts.md`; briefs in `docs/handoffs/` |
| Build plans | `docs/superpowers/plans/` |
| UI references and Cy's notes on them | `docs/ui-references.md` |

Outside the repo, on purpose:
- **INBOX** (a folder in Cy's Google Drive, inside the Frameline folder) is only the drop box for new raw material: parent-session notes, screenshots, recordings, listing links and law links. It stays in Drive because adding things from a phone is easy there. Each session sorts what's new into the repo (Open, step 4) and logs it in the INBOX notes doc. After that, the repo copy is the current one.
- The **Parent session guide** is in Drive's Frameline folder, and each session's full notes stay in INBOX. What they change goes into `5_LEARNINGS.md` and `6_NEXT-STEP.md`.
- **Research** (interviews, legal research, pitch work) stays in the Claude Project and is pulled in only when a task needs it.

## Every session

**Open.** Before anything else:
1. Read `loop/ACTIVE` 0 to 6 in order: `0_LOOP-MAP.md`, `1_CONSTITUTION.md`, `2_STANDING-LESSONS.md`, `3_DELIVERABLE.md`, `4_WHO-I-AM.md`, `5_LEARNINGS.md`, `6_NEXT-STEP.md`.
2. If `3_DELIVERABLE.md` or `4_WHO-I-AM.md` is missing, stop before any app work and write it with Cy. Never invent a deliverable or a cast. Still do step 4.
3. Restate the deliverable and the next action in two sentences. Flag any contradiction between the docs before working.
4. Read new items in INBOX (see Where things live). Sort each one into the repo: new listings into `data/listings/`; law links into `5_LEARNINGS.md` until a law watch list exists; parent-session notes into `5_LEARNINGS.md` as lessons and into `6_NEXT-STEP.md` as the changes to make. Log each item under "Sorted" in the INBOX notes doc. If Google Drive isn't reachable, note that in `6_NEXT-STEP.md` and carry on.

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
