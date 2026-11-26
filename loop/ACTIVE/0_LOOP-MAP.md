# LOOP MAP

Instructions for running a project in loops. This page arrives alongside the project's own material. It fixes the skeleton and leaves the rest to be decided with the project.
A **loop** = one deliverable, built across one or more conversations, that ends by carrying its lessons forward.

## 0. How to read this map

**Fixed** (the same in every project): the seven docs, their locks, the open/work/close cycle, stop-and-raise on conflict, and the promotion of lessons at close.
**Decided with the project** (never assumed from this page): everything marked ◆. Before loop 1, read the project material, work through section 5 with the owner, and record the answers in the Constitution under *How this project runs*. Revisit them at every close.

If this map and the project's needs pull apart, say so and propose the adaptation. Do not force the project into the map, and do not quietly bend the map.

## 1. Structure

```
PROJECT/
├── ACTIVE/                      ← drag this folder in. Nothing else.
│   ├── 0_LOOP-MAP.md            this page · the rules of the system
│   ├── 1_CONSTITUTION.md        FOREVER  · locked
│   ├── 2_STANDING-LESSONS.md    FOREVER  · locked during a loop, grows at close
│   ├── 3_DELIVERABLE.md         PER LOOP · locked unless discussed + confirmed
│   ├── 4_WHO-I-AM.md            PER LOOP · set at open
│   ├── 5_LEARNINGS.md           PER LOOP · append-only
│   └── 6_NEXT-STEP.md           ROLLING  · rewritten every session
├── ARCHIVE/
│   └── loop-01_name/            frozen 3, 4, 5 from each closed loop
└── WORK/                        ◆ the actual output, or a pointer to where it lives
```

## 2. What each doc holds, and who may change it

| Doc | Holds | During a loop |
|---|---|---|
| 1 Constitution | Vision · why · by whom · problem · project statement · brand identity · the beautiful edge case · the hollow win (passes every check, betrays the project) · rules **ranked** so collisions have a winner · *How this project runs* (the ◆ decisions) · amendment log | **Never edited.** Tensions go to 5 as proposed amendments. |
| 2 Standing Lessons | Lessons promoted from past loops. Each one a behavior change. | Read-only. |
| 3 Deliverable | What this loop makes · why this step · what done looks like to the last detail, as yes/no checks · non-goals | **Edited only after** it is raised, discussed, and confirmed by the owner. Raising is encouraged. |
| 4 Who I Am | ◆ The identities this loop needs (as few as will do the job, up to 10), each defined by what it protects and what it refuses to ship · one named lead · one is always the Critic | Fixed once the loop opens. |
| 5 Learnings | Mistakes · what worked · what evolved and why · decisions made · proposed amendments | Append freely. Format: *next time do X instead of Y, because Z.* |
| 6 Next Step | Done (checked) · exactly where work stopped · the next action · loops ahead | Rewritten at the end of every session, for a reader with zero memory. |

◆ How deep each doc goes is set by the project. A weekend build and a multi-year product do not need the same Constitution.

## 3. The cycle

**SETUP** (once, before loop 1) — Read the project material. Work through section 5 with the owner. Write 1, including *How this project runs*.
**OPEN** — Read 0 → 6 in order. Restate the deliverable and the next action in two sentences. Flag any contradiction between docs *before* working.
**WORK** — Build in WORK/. Append to 5 as things are learned, not at the end. On any conflict with 1 or 3: **stop and raise it. Never quietly resolve it.**
**SESSION END** — Rewrite 6. Nothing else is required.
**CLOSE** (deliverable passes its checks) — Critic verifies each check against 3 and 1 → promote the few lessons that change future behavior into 2 → owner rules on proposed amendments and revisits the ◆ decisions → move 3, 4, 5 to ARCHIVE/ → write the next 3, then the next 4.

## 4. Delegation: the principle

One principle is fixed: **spend intelligence where mistakes compound; save it where work is checkable.** An upstream error (wrong vision, wrong spec) poisons everything after it. A downstream error is caught in one look.

◆ How that principle becomes a setup is decided with the project: which models, how many tiers, or a single model for everything. As a starting point to argue with, not a ruling:

| Kind of work | Leans toward |
|---|---|
| Judgment: writing or amending 1 and 3 · contradiction calls · the Critic's review · choosing which lessons get promoted · direction decisions | The most capable model available |
| Execution inside a clear spec: building, drafting, appending to 5, rewriting 6 | A strong everyday model |
| Mechanical and easy to verify: formatting, archiving, extracting, summarizing long material | The cheapest model that passes the check |

Two rules hold whatever the setup: the **Critic is never weaker than the builder** and reviews in a fresh conversation with only 1, 3, and the work; and a model that **fails the same check twice** hands the task up, not sideways.

## 5. Decide with the project ◆

Open questions. Answer them from the project material, with the owner, and record each answer with its reason.

**Delegation**
- Is the budget or the volume large enough that splitting work across models pays for the coordination it adds?
- Which parts of this project are judgment, and which are checkable? Where would one mistake cost the most?
- Does one model end to end serve this project better than a split?

**Layered intelligence** (cheap models read wide, expensive models read narrow)
- Is there more material than one conversation can hold well?
- Is the same material read again and again across loops?
- Would a layer be a habit (who reads what) or software (a pipeline)? What is the cheapest form that works?

**Ingestion engine**
- What must be read before work can start, how large is it, and how often does it change?
- Is it already structured, or does it need extracting and organizing first?
- Has the same manual step been repeated enough to know what to automate?
- Is the engine part of the deliverable, or only scaffolding for building it?

**Shape of the loop**
- How many identities does this work need, and which ones?
- Where does the work live, and what does the ACTIVE folder point to?
- How large is one loop for this project: a day, a week, a milestone?
- Which parts of this map does the project need to adapt, and why?

Signals worth weighing in either direction: building too early automates guesses; building too late means paying an expensive model to do a cheap model's reading.

## 6. Drawings

### A. How the docs feed each other

```
FOREVER                   PER LOOP                  ROLLING
┌────────────────────┐    ┌────────────────────┐    ┌────────────────────┐
│ 1 CONSTITUTION     │───▶│ 3 DELIVERABLE      │    │ 6 NEXT-STEP        │
│ locked             │    │ locked unless      │    │ rewritten every    │
│                    │    │ confirmed          │    │ session            │
└────────────────────┘    └─────────┬──────────┘    └─────────▲──────────┘
                                    │ casts                   │ state
                          ┌─────────▼──────────┐    ┌─────────┴──────────┐
                          │ 4 WHO I AM         │───▶│ WORK/              │
                          │ a cast + a lead    │    │ the build          │
                          └────────────────────┘    └─────────┬──────────┘
                                                              │ lessons
┌────────────────────┐    ┌────────────────────┐              │
│ 2 STANDING LESSONS │◀───│ 5 LEARNINGS        │◀─────────────┘
│ grows at close     │    │ append-only        │
└────────────────────┘    └────────────────────┘
      promoted at close         then archived
```

1 governs 3. 3 casts 4. 4 does the work. The work writes 5 and 6. At close, the best of 5 becomes 2, and 2 is read at the start of every later loop. That last arrow is the learning in the loop.

### B. One loop, start to finish

```
   ┌─────────────┐
   │ SETUP       │  once per project: section 5, then write 1
   └──────┬──────┘
          ▼
   ┌─────────────┐
   │ OPEN        │  read 0→6 · restate the goal · flag conflicts first
   └──────┬──────┘
          ▼
   ┌─────────────┐   conflict with 1 or 3    ┌──────────────────────────┐
   │ WORK        │──────────────────────────▶│ STOP · raise with owner  │
   │ build in    │                           │ 3: edit only if confirmed│
   │ WORK/       │◀──────────────────────────│ 1: park in 5 until close │
   └──────┬──────┘          resume           └──────────────────────────┘
          ▼
   ┌─────────────┐
   │ SESSION END │  rewrite 6 for a reader with zero memory
   └──────┬──────┘
          ▼
   every check in 3 passes? ── no ──▶ new conversation, back to OPEN
          │ yes
          ▼
   ┌─────────────┐  1  Critic verifies the work against 3 and 1
   │ CLOSE       │  2  promote the lessons that change behavior: 5 → 2
   │             │  3  owner rules on amendments, revisits ◆ decisions
   │             │  4  move 3, 4, 5 to ARCHIVE/loop-NN_name/
   └──────┬──────┘  5  write the next 3, then the next 4
          ▼
   next loop ──▶ OPEN
```

### C. Routing a task (the default shape, if the project chooses to split models)

```
                        a task arrives
                              │
          does it judge the work, set direction,
              or touch doc 1 or doc 3?
               │ yes                    │ no
               ▼                        ▼
        ┌────────────┐    can it be fully written as a checklist?
        │ most       │          │ no                  │ yes
        │ capable    │          ▼                     ▼
        └────────────┘    ┌────────────┐        ┌────────────┐
               ▲          │ everyday   │        │ cheapest   │
               │          └─────┬──────┘        └─────┬──────┘
               │                │                     │
               └── hand up ─────┴◀──── hand up ───────┘
                    (fails the same check twice)
```
