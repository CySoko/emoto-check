# Frameline North Star (archived)

*Frozen copy of the "Frameline — North Star" Google Doc as it stood on Nov 19, 2026. Passages marked [Suggested Nov 19: ...] were pending suggestions at that point. Cy ruled on them on Nov 26, 2026, when this doc became `loop/ACTIVE/1_CONSTITUTION.md` (see its amendment log).*

As of Nov 9, 2026 · Cy

## How this doc works

This is the fixed target. Every overnight run compares the work against it, and no run is allowed to edit it. Only Cy changes it, by hand, and every change gets a line in the changelog at the bottom.

It describes outcomes, not features. It says what a parent should walk away with, not how the site gets them there. That leaves the loop free to find a better way to get there without changing the goal.

The docs below it in the system (rubric, working docs, run log, question queue, test listings) can all change. This one can't. [Suggested Nov 19: Class grading criteria (the ATLS 4519 rubric, deck and demo) live in a separate deliverables doc, not here. The loop builds for the parent, not the grader.]

Current status: draft, untested. No parent has used Frameline or been interviewed yet. Sections marked Untested guess are things to test, not facts to build toward. The overnight loop stays off until Cy has watched parents use the tool and updated this status.

The non-negotiables and "What Frameline is never" are values, not guesses. They apply now.

## What Frameline is

Frameline tells a parent what an electric bike or e-moto really is before they buy it for their kid. The parent pastes a listing link or a bike name. Frameline gives a realistic answer: what the law says, what's actually happening and enforced, and what you're risking. It talks like another parent or an educated adult rider, not a cop or a salesperson.

The laws can't keep up with these machines, and sellers often call a motorcycle an "e-bike." Frameline closes that gap at the one moment a parent can still change the outcome: before the money changes hands.

Untested guess: that a before-buying moment exists for parents. See "Who it's for."

## Who it's for

Untested guess. Everything here about parents is secondhand. The Vickery sales manager said 9 out of 10 buyers are buying for their kids, but also that kids lie to their parents about buying these bikes. Decision rule, set before testing: if fewer than 2 of 5 parents looked anything up before a bike showed up, this section changes to the after-purchase moment ("it's already in the garage, now what?").

The user is a parent in any US state who is about to buy, or has just been asked to buy, a high-powered electric two-wheeler for their kid. They aren't a gearhead. They may not know the difference between a Class 2 e-bike and a Sur-Ron.

They find Frameline through someone they already trust: a school, a police officer, a bike shop or another parent. Safety gets them to click, and liability is what makes them stop and think.

Police, schools and insurers are later audiences. v1 is built for the parent.

## What the best version does

These are the outcomes every run is measured against. Each one should be checkable from the outside.

Untested guess. These come from interviews with riders, a dealer, a shop and insurers. No parent has confirmed them yet, and outcome 8 is the least supported. [Suggested Nov 19: Outcomes 9 and 10 were added after checking the doc against the class reference, and no interview backs them yet.]

- Identifies the machine correctly from a messy listing. It reads the make, model, motor power, top speed and whether it has working pedals. It does this even when the seller mislabels it, leaves things out or uses slang.
- Catches the seller's framing. When a listing says "e-bike," "street legal" or "no license needed" and the specs say otherwise, Frameline says so plainly.
- Gives a clear verdict for the parent's state. It says where the kid can legally ride it (street, bike path, off-road only, nowhere), and what the law requires (age, license, registration, insurance).
- Separates the law from what actually happens. It says what's on the books, what's actually enforced, and what usually happens when a kid gets stopped.
- Names the risk in a parent's terms. That means injury, impound, fines, and who's liable if the kid hurts someone.
- Shows its work. Every legal claim links to a source, and the parent can see which facts are verified.
- Is fast and easy. A parent can paste a link and get an answer in under a minute, with no account and no jargon.
- Is worth passing on. A school counselor, a police officer or a shop owner would send it to a parent without hesitating.
- [Suggested Nov 19: Is honest about how sure it is. The parent can see which parts of the answer are verified and which are Frameline's best read, and can flag a wrong answer in one tap. A flag goes to Cy as a question, not back into the loop as a fix.]
- [Suggested Nov 19: Leaves the parent with a next step. When the answer is "not legal here" or "can't confirm," the parent gets something to do: how to bring it up with their kid, a legal option that fits what the kid wanted (like a Class 2 or 3 e-bike, or an off-road park), or what it would take to make this one legal.]

## Non-negotiables

A run that breaks one of these fails, no matter what else it improved.

- Never call something legal when unsure. If the machine or the law is unclear, the verdict says "can't confirm" and explains why. A wrong "legal" is the worst thing Frameline can say.
- Never present an unverified law as fact. A state row that hasn't been checked against the actual statute is shown as unverified.
- Never make up a source. Every link has to load and say what Frameline claims it says.
- Don't preach and don't sell. It doesn't scare parents, shame riders or push a product. Cy loves riding, and the tone should show it.
- It's information, not legal advice, and it says so once, plainly.
- When the system is confused, it asks Cy. It never guesses to keep a test passing.
- [Suggested Nov 19: The law comes from the verified table, never from the model. The AI reads the listing and works out what the machine is. Everything Frameline says about the law comes from the sourced state table. If the table doesn't cover it, the answer is "can't confirm," not the model's best guess.]
- [Suggested Nov 19: Never trade sourcing or consistency for sounding smarter. A parent could paste the same listing into ChatGPT for free. Frameline is only worth using if every answer is sourced, comes out the same every time and catches what the seller got wrong. A change that makes the answer sound better but loses any of those fails.]

## What Frameline is never

- Not a marketplace, and it doesn't take a cut of sales.
- Not a stolen-bike registry or theft tool.
- Not anti-e-moto. The goal is safer streets, not fewer riders.
- Not a replacement for a lawyer, the DMV or the police.
- [Suggested Nov 19: Not a way to watch or track kids. It only asks for what the answer needs, like the state and the kid's age, and doesn't keep anything that identifies the kid.]

## Quality bars (proposed, Cy sets the final numbers)

These turn the outcomes into pass/fail numbers that the test listings are scored against. They're starting points only. Set them before the first run, not after seeing results.

| Measure | Proposed bar | Why it matters |
|---|---|---|
| Wrong "legal" verdicts | 0 | The one error that can get a kid hurt |
| Correct machine class from listing | 90% or more | Everything downstream depends on it |
| Mislabeled listings caught | 95% or more | This is the core value |
| "Can't confirm" rate | 15% or less | Higher means the tool is dodging instead of answering |
| Same answer on a re-run | 95% or more | A tool that flips its answer can't be trusted |
| Legal claims with a working source | 100% | Non-negotiable |
| States with a verified law row | 50 of 50 | Unverified rows are allowed but flagged |

## [Suggested Nov 19: Real-parent bars (proposed, Cy sets the final numbers)]

[Suggested Nov 19: The table above scores test listings. These bars are scored from watched sessions with real parents, so the loop can't score them on its own. Set the numbers before the first session, not after.]

[Suggested Nov 19: Untested guess. No parent session has happened yet.]

- [Suggested Nov 19: Says the verdict back. At least 4 of 5 parents can explain the answer in their own words after one read.]
- [Suggested Nov 19: Notices when Frameline isn't sure. At least 4 of 5 parents can point to which parts of the answer are verified and which aren't. This tests outcome 9.]
- [Suggested Nov 19: Finds a next step without help. At least 4 of 5 parents know what they'd do next after reading the answer. This tests outcome 10.]
- [Suggested Nov 19: Would pass it on. At least 3 of 5 parents say they'd send it to another parent. This tests outcome 8, the weakest guess.]

## Changelog

| Date | Change | Why |
|---|---|---|
| 2026-11-09 | Marked as untested; loop stays off until parent testing | No parent interviews yet |
| 2026-11-09 | First draft | Starting point for the overnight loop |
