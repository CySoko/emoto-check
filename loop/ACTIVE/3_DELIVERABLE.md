# Deliverable: loop 1

*Doc 3 of the Frameline loop system. Confirmed by Cy on Nov 27, 2026; checks 16 and 17 added Dec 1 and check 8 widened Dec 1, all with Cy's confirmation. Changes only after Cy confirms them.*

## What loop 1 makes

The Dec 2 version of Frameline: right about the law in Colorado, California and New Jersey, giving the answer Parent 1 needed, and proven on real listings and two more parents. Loop 1 runs from Nov 27 to the Dec 2 presentation.

## Why this step

Parent session 1 (Nov 26) showed three gaps: the answer ended without a next step, the law and the police reporting read as one, and the fact the parent wanted most, the top speed, was missing. Loop 0's law came from city, sheriff and blog pages. The checked drafts for the three states come from statutes, legislatures and DMVs, and under them the X3 answer Parent 1 saw ("legal only with registration and a license," streets "Yes") was probably a wrong "legal." Fixing that comes first.

## Done means

**Law**

1. Colorado, California and New Jersey in `data/laws.json` come from the checked drafts in `data/law-drafts/`, every fact with its exact sentence. No city, sheriff or blog page backs a law fact.
2. All three are marked verified: the re-checks listed in `5_LEARNINGS.md` (Nov 27) pass in a fresh session, and Cy has ruled on every flag, including the rulings he delegated. A state that isn't verified shows "unverified."
3. A pedal-less e-moto built for off-road use gets each state's off-highway answer (where it can ride, what plate or registration, ages), not "street legal with registration."
4. Laws that have passed but haven't started show with their start dates when they affect the bike.

**The answer**

5. Every answer that isn't a plain "legal" ends with a next step: what it would take to make this bike legal, and the type of bike that would be legal for this kid, with words to search for.
6. "The legal takeaway" and "The real read" are separate sections, and police or news reporting never appears in the takeaway.
7. The where-to-ride table has no bare "Unknown" or "Yes": each row says its condition or what's unknown.
8. The verdict, the next step and the legal takeaway come first; the rest sits behind "show more." When a bike's specs are past every e-bike class the state has (its highest speed in any mode, or its rated motor), the answer opens with a plain line, ahead of the verdict, that it's a poor choice for a kid and why. Plain code writes it from the specs and the state's e-bike limits, never the AI, and unknown specs never trigger it. *(Added Dec 1 with Cy's confirmation, after row 10.)*
9. The parent picks an age range (7–14, 15–17 or 18+), and the answer splits when a state's age cutoff falls inside the range.
10. The answer says who has to wear a helmet.
11. Step-by-step instructions for getting a Facebook or OfferUp listing in are shown before the parent starts.
16. For a model in the catalog, the answer shows what riders and reviewers report it really does (top speed, and power where reported), each with its source and labeled as reporting, beside the maker's numbers. *(Added Dec 1, confirmed by Cy.)*
17. When a pedal bike is over the e-bike cutoff, the real read adds one line labeled as Frameline's best read, drawn from consumer and news reporting in that state, with its sources. *(Added Dec 1, ruled by Cy.)*

**Proof**

12. Every model in the test set is in `data/catalog.json` with sourced specs, the Talaria X3 included, and "off-road use only" comes from the manufacturer.
13. Every label in `data/listings/labels.csv` is confirmed by Cy.
14. One scored run on that set meets these quality bars: wrong "legal" verdicts 0, correct machine class 95% or more, mislabeled listings caught 95% or more, "can't confirm" 12% or less, and legal claims with a working source 100%.
15. Two more parent sessions on the new version, at least one with a parent outside the family, scored against the real-parent bars.

## Not in loop 1

- The other 17 states.
- ZIP code and county rules (on the Later list).
- The nightly scoring schedule and the law watch. So the 24-hour law check and "same answer on a re-run" aren't measured in loop 1, and loop 1 builds no automatic changes: the proposed amendment on unattended law updates waits for loop 1's close.
- Named bike suggestions, police mode and camera mode.
- A public launch.
- Cy's class writeup, demo video and deck. They're his, outside the loop.
