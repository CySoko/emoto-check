# Loop System Setup Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Finish setting up Frameline's loop system in the repo: lock the Constitution, promote loop 0's lessons, archive loop 0, and make every Claude Code session open and close through `loop/ACTIVE`.

**Architecture:** Docs-only change on branch `loop-setup`. The loop docs live in `loop/ACTIVE` (one copy each), closed loops in `loop/ARCHIVE`, and the app is the rest of the repo. `CLAUDE.md` carries the open/session-end routine so sessions follow the loop map without remembering it. Loop 1's deliverable (doc 3) and cast (doc 4) are written with Cy after this plan, not in it.

**Tech Stack:** Markdown, git. No app code.

**Spec:** `loop/ACTIVE/1_CONSTITUTION.md` (especially "How this project runs") and `loop/ACTIVE/0_LOOP-MAP.md`.

## Global Constraints

- One copy of each loop doc, under `loop/`. No duplicates elsewhere in the repo.
- File names exactly: `0_LOOP-MAP.md`, `1_CONSTITUTION.md`, `2_STANDING-LESSONS.md`, `3_DELIVERABLE.md`, `4_WHO-I-AM.md`, `5_LEARNINGS.md`, `6_NEXT-STEP.md`. Archive folder: `loop/ARCHIVE/loop-00_v1-build/`.
- The Constitution and Standing Lessons are never edited during a loop. Changes happen only at a loop close, with Cy's ruling.
- Lessons use the loop map's format: next time do X instead of Y, because Z.
- No changes under `app/`, `lib/`, `data/`, `tests/` or `scripts/`.

## Review Focus

1. A session can't reach Google Drive, so it can't read INBOX: it should note that in `6_NEXT-STEP.md` and carry on, never stop. (Task 3 check.)
2. A session opens while `3_DELIVERABLE.md` doesn't exist yet: it should stop and ask Cy, never invent a deliverable. (Task 3 check.)
3. Stale pointers to `docs/decisions.md` or spec section 8 after the move: none should remain outside the archive. (Task 2 check.)
4. A session edits `1_CONSTITUTION.md` or `2_STANDING-LESSONS.md` mid-loop: `CLAUDE.md` must forbid it in plain words. (Task 3 check.)
5. The Next.js version rule from `AGENTS.md` gets lost in the `CLAUDE.md` rewrite: the `@AGENTS.md` line must stay. (Task 3 check.)

---

### Task 1: Lock the Constitution and write Standing Lessons

**Files:**
- Modify: `loop/ACTIVE/1_CONSTITUTION.md` (status line under the title; amendment log 2026-11-26 row)
- Create: `loop/ACTIVE/2_STANDING-LESSONS.md`

**Interfaces:**
- Produces: `2_STANDING-LESSONS.md` with four numbered lessons, read by every session at open (Task 3).

- [ ] **Step 1: Set the status line** to `*Doc 1 of the Frameline loop system. Owner: Cy. Status: locked Nov 26, 2026. Changes happen only at a loop close.*` and append `Locked by Cy.` to the 2026-11-26 amendment log row.
- [ ] **Step 2: Write `2_STANDING-LESSONS.md`**: a one-paragraph header (what the doc is, read-only during a loop, grows at close), then the four lessons Cy approved on Nov 26, each tagged "From loop 0":
  1. Draft law facts from the statute, legislature or DMV page itself, instead of summaries or AI research, because New Jersey's summaries disagreed with each other and the Gemini research cited cases and rulings that didn't exist.
  2. Test changes against real listings, not only unit tests, because the first live test caught two wrong answers the unit tests passed: a Sur-Ron's footpegs read as pedals, and "register it" for a bike Colorado won't allow on the road.
  3. When a sourced catalog spec and the AI's read of a photo disagree, use the catalog, because the photo read is what mistook footpegs for pedals.
  4. Get structured AI output with a JSON schema (`output_config.format`), not a forced tool call, because Claude 5.5 models reject forced tool calls and the first live test failed with a 400.
- [ ] **Step 3: Verify**
  Run: `grep -c "^[0-9]\. " loop/ACTIVE/2_STANDING-LESSONS.md && grep -n "Status: locked" loop/ACTIVE/1_CONSTITUTION.md`
  Expected: `4`, then one matching line.
- [ ] **Step 4: Commit** `git add loop/ACTIVE && git commit -m "Lock the Constitution; promote loop 0 lessons"`

### Task 2: Archive loop 0

**Files:**
- Create: `loop/ARCHIVE/loop-00_v1-build/README.md`
- Create: `loop/ARCHIVE/loop-00_v1-build/3_DELIVERABLE.md`
- Move: `docs/decisions.md` → `loop/ARCHIVE/loop-00_v1-build/5_LEARNINGS.md` (git mv, then a two-line frozen note at the top)
- Create: `loop/ARCHIVE/loop-00_v1-build/north-star.md`
- Modify: `docs/spec.md` (top note; section 8)

**Interfaces:**
- Consumes: nothing from Task 1.
- Produces: the "Later" list from the archived decisions log, which Task 3 copies into `6_NEXT-STEP.md`.

- [ ] **Step 1: README.md**: loop 0 was the first build (Oct 28 to Nov 4, 2026), run before the loop map existed, closed on Nov 26 when the map was adopted. It had no cast (doc 4). Lists the files here and points to the v1 plan at `docs/superpowers/plans/2026-11-03-emoto-check-v1.md`, which stays where it is.
- [ ] **Step 2: 3_DELIVERABLE.md**: spec sections 2 (scope) and 8 (definition of done) copied as they stood, plus each section 8 check's status at close: only "Deployed live on Vercel" was done; 2 of 50 states drafted (CO, CA, neither verified), 3 of 10 to 15 catalog bikes, no parents yet.
- [ ] **Step 3: Move the decisions log** with `git mv` and add at the top: "Frozen: loop 0's decision log, archived Nov 26, 2026. New decisions go in `loop/ACTIVE/5_LEARNINGS.md`."
- [ ] **Step 4: north-star.md**: the North Star Google Doc's text as of Nov 19, 2026, with the eight pending suggestions marked as such, and a note that Cy ruled on them on Nov 26 (see the Constitution's amendment log).
- [ ] **Step 5: spec.md**: add under the title "Scope and the definition of done now live in `loop/ACTIVE/3_DELIVERABLE.md`. This spec describes how the app is built." Replace section 8's body with a pointer to the archived loop 0 deliverable and the active one.
- [ ] **Step 6: Verify**
  Run: `grep -rn "docs/decisions.md" --include=*.md . | grep -v "loop/ARCHIVE" ; test -f loop/ARCHIVE/loop-00_v1-build/5_LEARNINGS.md && echo moved`
  Expected: only `CLAUDE.md` lines (fixed in Task 3), then `moved`.
- [ ] **Step 7: Commit** `git add -A docs loop && git commit -m "Archive loop 0: deliverable, decisions log, North Star"`

### Task 3: Session routine in CLAUDE.md, and the rolling docs

**Files:**
- Modify: `CLAUDE.md`
- Create: `loop/ACTIVE/5_LEARNINGS.md`
- Create: `loop/ACTIVE/6_NEXT-STEP.md`

**Interfaces:**
- Consumes: `2_STANDING-LESSONS.md` (Task 1); the "Later" list (Task 2).

- [ ] **Step 1: CLAUDE.md**: retitle to "Frameline (repo: emoto-check)". Add at the top, before everything else:
  - **Open:** read `loop/ACTIVE` 0 to 6 in order; restate the deliverable and next action in two sentences; flag any contradiction between docs before working. If `3_DELIVERABLE.md` is missing, stop and ask Cy to write it. Then read new items in the Google Drive INBOX and sort them; if Drive isn't reachable, note it in `6_NEXT-STEP.md` and carry on.
  - **During:** never edit `1_CONSTITUTION.md` or `2_STANDING-LESSONS.md`; edit `3_DELIVERABLE.md` only after Cy confirms; append to `5_LEARNINGS.md` as things are learned; on any conflict with doc 1 or 3, stop and raise it.
  - **Session end:** rewrite `6_NEXT-STEP.md` for a reader with zero memory.
  Keep "Rules that never bend", "Stack", "Commands" and the `@AGENTS.md` line. Change `docs/decisions.md` references to `loop/ACTIVE/5_LEARNINGS.md`, and "v1 scope is fixed (spec Sections 2 and 8)" to "Scope is set by `loop/ACTIVE/3_DELIVERABLE.md`. New ideas go under Later in `6_NEXT-STEP.md`."
- [ ] **Step 2: 5_LEARNINGS.md**: header (append-only, format line from the loop map, proposed amendments go here) and an empty "Loop 1" section.
- [ ] **Step 3: 6_NEXT-STEP.md**: Done (setup items, checked); Where work stopped; Next action: write loop 1's deliverable with Cy, starting from these candidates: 20 states drafted, sourced and watched, with CO, NJ and CA verified; labeled listing set and nightly scoring; the law watch's automatic lane; age ranges 7–14, 15–17 and 18+ with split answers when a state cutoff falls inside a range; easier listing input (brainstorm first); "The legal takeaway" and "The real read" on the results page; at least 3 real parent sessions; the class writeup, demo video and deck. Cy's to-dos: authorize Google Drive in Claude Code with `/mcp`; delete leftover copies (LOOP MAP Google Doc, North Star Google Doc, Project copies) if wanted; open and merge the PR. Questions for interviews: ask a dealer "Would you send parents to Frameline, and why?" Later: the archived "Later" list plus city and county rules, training resources, a stolen-report check, camera mode, and the earned lane for law updates.
- [ ] **Step 4: Verify**
  Run: `grep -n "loop/ACTIVE" CLAUDE.md | head; grep -n "@AGENTS.md" CLAUDE.md; grep -in "never edit" CLAUDE.md; grep -n "missing, stop" CLAUDE.md; grep -n "isn't reachable" CLAUDE.md; grep -rn "docs/decisions.md" CLAUDE.md docs/spec.md; git diff --stat main -- app lib data tests scripts`
  Expected: routine lines present; the `@AGENTS.md`, never-edit, missing-deliverable and Drive-unreachable lines each present; no `docs/decisions.md` hits; an empty diff for app code.
- [ ] **Step 5: Commit and push** `git add -A && git commit -m "Session routine in CLAUDE.md; learnings and next-step docs" && git -c push.negotiate=true push`
