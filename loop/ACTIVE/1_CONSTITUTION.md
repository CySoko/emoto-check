# Frameline: Constitution

*Doc 1 of the Frameline loop system. Owner: Cy. Status: locked Nov 26, 2026. Changes happen only at a loop close.*

## How this doc works

- This is the fixed target for every loop, and no loop edits it. When work runs into it, the tension goes into 5_LEARNINGS as a proposed amendment, and Cy rules on it when the loop closes. Every change gets a line in the amendment log at the bottom.
- It describes outcomes, not features: what a parent walks away with, not how the site gets them there. That leaves each loop free to find a better way without changing the goal.
- Class grading criteria (the ATLS 4519 rubric, deck and demo) live in the loop’s deliverable, doc 3, not here. Frameline is built for the parent, not the grader.
- Status: untested. No parent has used Frameline yet. Sections marked “Untested guess” are things to test, not facts to build toward. The ranked rules and “What Frameline is never” are values, and they apply now.

## Vision

Every parent who is about to put their kid on a high-powered electric two-wheeler knows what it really is, what their state’s law says about it, and what they’re risking, before the money changes hands. It is a tool for school districts, e-moto dealers and police to recommend to parents to use in order to be better informed of the changing laws within their area.

## Why Cy is building this

In Cy’s words:

“I went from riding bicycles, to a moped, to motorcycles capable of excessive speeds. I’ve crashed motorcycles at low speeds. I’ve crashed Lime scooters. I’ve crashed e-bikes. All of them can be extremely dangerous. I care about this because I see it and experience it in my own community. I don’t want to take the fun out of it or have fewer riders. What I want is more parents making better-informed decisions about placing their children on motorcycles. Maybe these vehicles don’t need to be prohibited for the younger crowd, but the younger crowd does need to be trained. Kids don’t always know the laws of the road or how to operate a high-powered vehicle, and that can get them into trouble: not just legal trouble, but getting hurt or killed. Riding is a lot of fun. But the laws haven’t caught up, and unfortunately they won’t change until more kids get into these accidents, until more kids die. They’re changing right now because people are getting hurt. That’s why I want to keep parents informed.”

By whom: Cy, solo. A Boulder native and rider, studying Creative Technology and Design at CU Boulder’s ATLAS Institute.

## The problem

Parents are buying high-powered electric two-wheelers for their kids, believing they’re e-bikes. Many are legally motorcycles: they need registration, a license and insurance, and in many states a kid can’t legally ride one or insure it. Sellers often call a motorcycle an “e-bike,” and many of these bikes can be unlocked well past their advertised speed. The law hasn’t caught up, it’s changing state by state, and enforcement is uneven, so parents have no easy way to get a straight answer.

## What Frameline is

Frameline tells a parent what an electric bike or e-moto really is before they buy it for their kid. The parent shares any online listing (a link, screenshots or the bike’s name), their state and their kid’s relevant age range. Frameline gives a realistic answer: what the law says, what’s actually happening and enforced, and what they’re risking. It’s a platform for parents, and it closes the gap at the one moment a parent can still change the outcome: before the money changes hands.

*Untested guess: that a before-buying moment exists for parents. See “Who it’s for.”*

## Who it’s for

*Untested guess.* Everything here about parents is secondhand. The Vickery sales manager said 9 out of 10 buyers are buying for their kids, but also that kids lie to their parents about buying these bikes. Decision rule, set before testing: if fewer than 2 of 5 parents looked anything up before a bike showed up, this section changes to the after-purchase moment (“it’s already in the garage, now what?”).

The user is a parent in the US who is about to buy, or has just been asked to buy, a high-powered electric two-wheeler for their kid. They aren’t a gearhead, and they may not be comfortable with new technology. They may not know the difference between a Class 2 e-bike and a Sur-Ron.

They find Frameline through someone they already trust: a school, a police officer, a bike shop or another parent. Safety gets them to click, and liability is what makes them stop and think.

Police, schools and insurers are later audiences. Frameline is built for the parent.

## Voice

Frameline feels like an informed parent explaining it to another parent: someone who did the homework and knows these bikes. It’s direct and warm, with no preaching, selling, scare tactics or legal jargon. Cy loves riding, and the tone should show it. It looks and works the same way: a parent who’s never used anything like it gets from a listing to an answer without help.

## What the best version does

These are the outcomes every loop is measured against. Each one should be checkable from the outside.

*Untested guess. These come from interviews with riders, a dealer, a shop and insurers. No parent has confirmed them yet, and outcome 8 is the least supported.*

1. **Identifies the machine correctly from a messy listing.** It reads the make, model, motor power, top speed and whether it has working pedals or installed ones, from any online listing or images. It does this even when the seller mislabels it, leaves things out or uses slang, and it judges the bike by the highest speed it can reach in any mode, not the advertised one.
2. **Catches the seller’s framing.** When a listing says “e-bike,” “street legal” or “no license needed” and the specs say otherwise, Frameline says so plainly.
3. **Gives a clear verdict for the parent’s state.** It says where the kid can legally ride it (street, bike path, off-road only, nowhere), and what the law requires (age, license, registration, insurance). Where towns can set stricter rules, like bike paths and trails, it says the answer is the state’s rule.
4. **Separates the legal takeaway from the real read.** It says what’s on the books, what’s actually enforced, and what usually happens when a kid gets stopped in that area/state.
5. **Names the risk in a parent’s terms.** That means injury, impound, fines, and who’s liable if the kid hurts someone.
6. **Shows its work.** Every legal claim links to a source, and the parent can see which facts are verified.
7. **Is fast and easy.** A parent can share a listing and get an answer in under a minute, with no account and no jargon.
8. **Is worth passing on.** A school counselor, a police officer or a shop owner would send it to a parent without hesitating.
9. **Is honest about how sure it is.** The parent can see which parts of the answer are verified and which are Frameline’s best read, and can flag a wrong answer in two taps (flagging as wrong and is the parent sure). A flag goes to Cy as a question, not back into the loop as a fix.
10. **Leaves the parent with a next step.** When the answer is “not legal here” or “can’t confirm,” the parent gets something to do: how to bring it up with their kid, a legal option that fits what the kid wanted (like a Class 2 or 3 e-bike, or an off-road park), or what it would take to make this one legal. Displays a simple understandable output, not highly technical unless the parent selects “show more” dropdown.
11. **Is current.** The answer reflects the law on the day the parent asks, shows when the state was last checked, and warns about changes that have passed but haven’t started yet.

## Ranked rules

When two rules pull against each other, the higher one wins.

1. **Never call it legal when unsure.** If the machine or the law is unclear, the answer is “can’t confirm,” with the reason. A wrong “legal” is the worst thing Frameline can say.
2. **The law comes only from the sourced table, never from the model.** The AI reads the listing and works out what the machine is. The legal call is made by plain code from the state table, and if the table doesn’t cover it, the answer is “can’t confirm.” Nothing unverified is shown as fact, and no source is made up: every link loads and says what Frameline claims it says. The table stays current through the three lanes in “How this project runs.”
3. **When the system is confused, it asks Cy.** It never guesses to keep a test passing.
4. **Same answer every time, with sources.** A parent could paste the same listing into ChatGPT for free. Frameline is only worth using if every answer is sourced, comes out the same every time and catches what the seller got wrong. A change that makes the answer sound better but loses any of those fails.
5. **A parent who isn’t comfortable with technology can understand and use it without help.** How Frameline looks, feels and works is almost as important as being right. Keep it simple, but never by leaving things out.
6. **An answer in under a minute.**
7. **The informed-parent voice.** No preaching, selling or scaring. It’s information, not legal advice, and it says so once, plainly.

The order in practice: rule 2 beats rule 5, so the “unverified” label stays even though it adds clutter, and rule 5 decides how it looks. Rule 1 beats rule 6, so if being sure takes longer, it takes longer. Rule 1 also beats the “can’t confirm” quality bar below: dodging is bad, but a wrong “legal” is worse.

## What Frameline is never

- Not a marketplace, and it doesn’t take a cut of sales.
- Not anti-e-moto. The goal is safer streets, not fewer riders.
- Not a replacement for a lawyer, the DMV or the police.
- Not a way to watch or track kids. It only asks for what the answer needs, like the state and the kid’s age range, and doesn’t keep anything that identifies the kid.

## What “verified” means

A state’s law entry is verified when two things are true. First, an independent check, run in a fresh session that didn’t draft the entry (Claude in Chrome, for example), has matched every fact to the exact sentence it came from on an official source: the statute, the legislature or the DMV. Second, Cy has ruled on everything that check flagged: mismatches, sources that disagree, and how the state’s categories map onto Frameline’s.

Every fact keeps the exact sentence it came from, not just a link. News and city pages can back up enforcement notes, never the law itself. Unverified states are labeled as unverified everywhere they appear.

## Quality bars for test listings

These turn the outcomes into pass/fail numbers that the nightly run scores against a set of real listings Cy has labeled. Cy set these numbers before the first scored run. Changing one takes an amendment at a loop close, with the reason in the amendment log.

| Measure | Bar | Why it matters |
|---|---|---|
| Wrong “legal” verdicts | 0 | The one error that can get a kid hurt |
| Correct machine class from listing | 95% or more | Everything downstream depends on it |
| Mislabeled listings caught | 95% or more | This is the core value |
| “Can’t confirm” rate | 12% or less | Higher means the tool is dodging instead of answering |
| Same answer on a re-run | 95% or more | A tool that flips its answer can’t be trusted |
| Legal claims with a working source | 100% | Ranked rule 2 |
| Covered states checked for law changes | Every 24 hours | The table has to stay current |
| Covered states that are verified | Set by each loop’s deliverable | Unverified states are allowed but labeled |

## Real-parent bars

The table above scores test listings. These bars are scored by watching real parents use Frameline, so the nightly run can’t score them on its own. The pass marks are set here, before the first session.

*Untested guess. No parent session has happened yet.*

- **Says the verdict back.** After one read, all but one parent can explain the answer in their own words.
- **Tells the legal takeaway from the real read.** All but one parent can say what the law says and what happens in practice.
- **Finds a next step without help.** All but one parent knows what they’d do next. This tests outcome 10.
- **Would pass it on.** At least half say they’d send it to another parent. This tests outcome 8, the weakest guess.

## The beautiful edge case

This is the hardest real case Frameline should handle well. It sits just past what Frameline can do today. When a loop closes and Frameline handles it, Cy may write a harder one as an amendment.

A parent in New Jersey sends screenshots of a Marketplace listing for their 15-year-old, who wants a way to get to school. The seller calls it a “Class 3 e-bike, street legal.” The photos show a no-name Sur-Ron clone with bolt-on pedals. The description mentions a tuned controller and a 72V battery, no serial number is visible, and a bill changing New Jersey’s rules has passed but hasn’t taken effect yet. Frameline doesn’t take the label or the pedals at face value. It treats the mods as signs, not proof. It gives New Jersey’s answer for a 15-year-old today and says what changes on the new law’s start date. It keeps the legal takeaway apart from the real read. Even if the honest answer is “can’t confirm,” the parent leaves knowing why, what to ask the seller, and what kind of bike would legally get their kid to school.

## The hollow win

Every test passes and the demo lands, but a real parent reads a correct answer and still buys the bike thinking it’s an e-bike. Or the answer was right last month and is wrong today.

## How this project runs

These are the loop map’s open decisions (its section 5), answered for Frameline, each with its reason. They’re revisited every time a loop closes.

### Loops

- A loop is one deliverable, built across as many sessions as it takes. It ends when its checks pass and the Critic signs off, and its lessons move into doc 2.
- Loop 0 was the first build, Oct 28 to Nov 4, 2026, before the loop map existed. Setting up the map closes it: its work is archived and its lessons go into doc 2.
- Loop 1 is the Dec 2 version, from setup on Nov 26 to the Dec 2 presentation.
- How long loops run after Dec 2 is decided when loop 1 closes.

Why: Dec 2 is the one fixed deadline, and a loop sized to it keeps the setup from turning into more planning.

### Where things live

- The loop docs are Markdown files in the GitHub repo CySoko/emoto-check, under loop/. loop/ACTIVE holds docs 0 to 6 and loop/ARCHIVE holds closed loops. There is one copy of each doc, and it lives here.
- The app is the rest of the same repo and runs live on Vercel at emoto-check.vercel.app. loop/WORK.md points there.
- INBOX is a folder in Cy’s Google Drive, inside the Frameline folder, with an INBOX notes doc for links and quick notes. Sessions read it through the Google Drive connector.
- Every Claude Code session reads loop/ACTIVE in order before doing anything else. The repo’s CLAUDE.md tells it to.

Why: one copy, versioned with the code, that every session reads directly without needing to remember anything. INBOX stays in Drive because adding screenshots and notes from a phone is easy there.

### New information

- New material (interview notes, new listings, links to new laws) goes into INBOX. After reading ACTIVE, each session sorts INBOX into the right place: the listing set, the law watch list or 5_LEARNINGS.
- Parent flags (outcome 9) and the law watch’s findings go to Cy as questions.
- The research (interviews, legal research, pitch work) stays in the Claude Project and is pulled in only when a task needs it. Sessions read ACTIVE and nothing else by default.

Why: the project has to keep taking in new information, and there’s more research than one session can hold well. A reading habit is the cheapest layer that works.

### What runs while Cy is away

- Every night, a script runs Frameline on a set of real listings sourced for Cy to label and scores the results against the quality bars.
- Every night, the law watch checks each covered state for new or changing bills and for sources that stopped loading.
- Results go into a report that the next session reads at the start.
- Nothing changes code on its own. Changes happen only in sessions Cy opens.

Why: measuring can run unattended because it changes nothing. A self-improving overnight loop stays off until parents have used Frameline, because building too early automates guesses.

### Keeping the law current

Every possible change to the law table goes into one of three lanes. “Sure” means the checks passed, never that the AI feels sure.

- **Automatic.** Changes that need no legal judgment. A law Cy already verified switches on by itself on its start date. A moved link gets fixed when the exact sentence turns up on an official page. A state gets a “this law may have changed; we’re checking” warning the moment the watch detects a change.
- **Earned.** Small, mechanical updates, like a number changing in a statute, where the new sentence is on an official page and two independent reads agree. They start as proposals Cy approves. Once a set number of proposals in a row match Cy’s calls (Cy sets the number), that kind of change applies itself. One miss sends it back to proposals.
- **Always Cy.** Anything that moves an answer toward “legal,” changes which category a bike falls into, comes from a non-official source, or has sources that disagree.

Every automatic change shows an “updated automatically” note with its date and source, gets logged in 5_LEARNINGS, and can be undone in one step.

Why: the table has to stay current without letting an AI rewrite the law unchecked. AI drafting is how official-looking case and ruling numbers that don’t exist end up in the data.

### Coverage

- State level only. Each loop’s deliverable sets how many states. Loop 1 covers three: Colorado, California and New Jersey. Later loops add 17 more, for 20 in all, chosen because e-moto law has passed or is moving there, they’re big markets, or test parents live there.
- City and county rules are on the later list.

Why: accuracy beats coverage, and every state costs verification time.

### Parents and cost

- Real parents test Frameline on the live site, on their own phones, running on Cy’s API key. There’s no public launch until later.

Why: that’s the deliverable for now. API costs at scale come later.

### Who does what

- Spend intelligence where mistakes compound, and save it where work is checkable.
- Judgment uses the most capable model available: writing or amending docs 1 and 3, the Critic’s review, promoting lessons, and how a state’s law maps onto Frameline’s categories.
- Building inside a clear spec uses a strong everyday model in Claude Code.
- Mechanical checks, like links loading and quotes matching, are plain scripts, not models.
- The Critic reviews in a fresh session with only docs 1 and 3 and the work, and is never weaker than the builder. A model that fails the same check twice hands the task up.
- Each loop’s cast is set in doc 4 when it opens. Every cast includes a Critic and a role that protects the parent’s experience (ranked rule 5).

Why: the volume is small, so splitting work across models only pays off where a mistake is expensive, which is the law and the verdict.

### Adaptations to the loop map

- The map’s PROJECT folder is loop/ inside the app’s repo, and WORK is a pointer to the rest of the repo.
- The nightly run and the law watch work between sessions.
- INBOX, a Google Drive folder, takes new material, and each session sorts it after reading ACTIVE.
- Loop 0 was closed after the fact, when the map was adopted.

## Amendment log

| Date | Change | Why |
|---|---|---|
| 2026-11-27 | Coverage: “Loop 1 covers 20” became three states (Colorado, California and New Jersey), with 17 more in later loops. Ruled by Cy at loop 0’s close, before loop 1 opened. | A properly sourced state takes a full draft-and-check pass, and loop 1 has to land by Dec 2 |
| 2026-11-26 | The North Star became this Constitution. The Nov 19 suggestions were ruled on: all accepted but one, and the parent bar on verified facts became “legal takeaway vs. real read.” Added the vision, Cy’s why, the voice, outcome 11, ranked rules, what “verified” means, the beautiful edge case, the hollow win and How this project runs. Moved from Google Docs into the repo as Markdown, one copy. Quality bar numbers set. Locked by Cy. | Adopting the loop map |
| 2026-11-09 | Marked as untested; the overnight loop stays off until parent testing | No parent interviews yet |
| 2026-11-09 | First draft, as the North Star | Starting point for the overnight loop |
