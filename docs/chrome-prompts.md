# Claude in Chrome prompts

Prompts Cy pastes into Claude in Chrome. Written Nov 26, 2026, for loop 1's first three states (Colorado, California, New Jersey) and the first listing search. Reuse them for later states by changing the STATE line and adding a "Where to start" entry.

## How to run them

1. **Draft a state.** Open a new Claude in Chrome conversation and paste prompt 1. Run it once per state, changing the first line each time.
2. **Check the draft.** Open another new conversation (the check must not see the drafting session) and paste prompt 2 with the draft's JSON at the bottom.
3. **Find listings.** Paste prompt 3 in a new conversation.
4. Paste each result into the Claude Code session, or save it as a doc in INBOX.

A state counts as verified only after the check passes and Cy has ruled on every flag (Constitution, "What verified means"). The results go into `data/laws.json` only once loop 1's deliverable and cast are written.

## Prompt 1: draft one state's law entry

```
STATE: Colorado

You're drafting one state's law entry for Frameline, a site that tells parents whether an electric bike or an e-moto (a Sur-Ron or Talaria-style electric dirt bike) is legal for their kid in their state. A separate session will check every fact you write against its source. A wrong fact can get a kid hurt, so being right matters more than being complete.

Rules
1. Official sources only: the state's statutes, the state legislature's site (including bill text and its official summaries) or the state DMV. Colorado: leg.colorado.gov, the free statute site it links to, and dmv.colorado.gov. California: leginfo.legislature.ca.gov and dmv.ca.gov. New Jersey: njleg.state.nj.us and nj.gov/mvc.
2. Never use news, city, county, sheriff or police pages, law firms, blogs, Justia, FindLaw, LegiScan, Wikipedia, manufacturers or AI summaries, even when they're easier to find. Skip enforcement and news entirely: this is only what the law says.
3. For every fact, copy the exact sentence it comes from, word for word, with the page URL and the section number.
4. Keep "not found" apart from "no rule". If you can't find a fact, set its value to null and list it under "missing". Only record that the law sets no rule (for example, no minimum age) when an official sentence shows it, such as an age limit written for a different class; quote that sentence and explain in the note.
5. Give the law in force today, November 26, 2026. A law that has passed but hasn't started goes under "pending_changes" with its start date. Record the "current through" date the statute site shows.
6. Map the state's own categories onto Frameline's five: e-bike class 1, class 2, class 3, moped (the state's in-between category, whatever it's called, such as a low-power scooter or a motorized bicycle) and motorcycle. Quote the definition behind each mapping.
7. If a rule depends on a condition (the road's speed limit, a local ordinance, posted signs), put the condition in the note.
8. Read only. Don't sign in or submit anything. If a page won't load, say so and move on; don't swap in an unofficial page.

Where to start
- Colorado: Colorado Revised Statutes, Title 42 (Vehicles and Traffic): the definitions, the e-bike rules, low-power scooters, motorcycle licensing and registration, insurance and helmets. Check for 2025 and 2026 changes.
- California: the Vehicle Code: electric bicycle definitions and classes, where e-bikes may ride, the class 3 limits, motorized bicycles and mopeds, motorcycles (M1 and M2 licenses), registration, insurance and helmets. Check for 2025 and 2026 bills on e-motos.
- New Jersey: Title 39 (Motor Vehicles and Traffic Regulation): the definitions (low-speed electric bicycle, motorized bicycle, motorcycle), the 2026 law that brought e-bikes and e-motos under registration (my notes say it was signed January 19, 2026 and enforced from July 19, 2026; confirm both on official pages), and the MVC's registration guidance.

Facts to find
- E-bike classes 1, 2 and 3, each: the state's name for it, max motor watts ("none" if there's no cap), max assisted speed in mph, whether a throttle is allowed, minimum rider age (0 if none), registration required, license required, and who must wear a helmet ("everyone", "under 18" and so on, or "not required").
- Moped: the state's name for it, top speed cap, power cap as written (watts, cc or horsepower), registration, license, insurance, minimum age, helmet.
- Motorcycle: registration, license, insurance, minimum age for a license, minimum age for a learner's permit, helmet.
- Where each of the five may ride: streets, bike lanes, bike paths and multi-use paths, trails, and private land with the owner's permission. When state law doesn't decide it (trails are often up to land managers), set null and write "not set by state law" in the note.
- Bikes sold "for off-road use only": can one be registered for the street?

Output
Return this JSON object, filled in, where every F is {"value": ..., "source": "URL", "section": "...", "quote": "exact sentence", "note": "..."}. If it's too long for one reply, split it into parts and say "continued".

{"state": "", "state_name": "", "checked_on": "2026-11-26", "statute_current_through": "",
 "ebike_classes": [
  {"class": 1, "label": F, "max_watts": F, "max_assisted_speed_mph": F, "throttle_allowed": F, "min_age": F, "registration_required": F, "license_required": F, "helmet": F},
  {"class": 2, ...same fields},
  {"class": 3, ...same fields}],
 "moped": {"label": F, "max_speed_mph": F, "max_power": F, "registration_required": F, "license_required": F, "insurance_required": F, "min_age": F, "helmet": F},
 "motorcycle": {"registration_required": F, "license_required": F, "insurance_required": F, "min_age": F, "permit_min_age": F, "helmet": F},
 "where_allowed": {
  "ebike_class_1": {"streets": F, "bike_lanes": F, "bike_paths": F, "trails": F, "private_land": F},
  "ebike_class_2": {...same}, "ebike_class_3": {...same}, "moped": {...same}, "motorcycle": {...same}},
 "off_road": {"street_legal": F},
 "pending_changes": [{"what": "", "starts": "YYYY-MM-DD", "source": "", "quote": ""}],
 "missing": [],
 "questions_for_cy": []}

After the JSON, list in plain words anything you weren't sure about and anywhere two official sources disagree.
```

## Prompt 2: check a drafted state (new conversation)

```
You're checking a draft of one state's law entry for Frameline, a site that tells parents whether an electric bike or e-moto is legal for their kid. You didn't write the draft. Treat every fact as unproven.

Frameline's standard, from its Constitution: "A state's law entry is verified when two things are true. First, an independent check, run in a fresh session that didn't draft the entry (Claude in Chrome, for example), has matched every fact to the exact sentence it came from on an official source: the statute, the legislature or the DMV. Second, Cy has ruled on everything that check flagged: mismatches, sources that disagree, and how the state's categories map onto Frameline's."

You are the first part. For every fact in the draft below, open its source URL and mark it PASS only if all of these hold:
1. The page is official: the state's statutes, the state legislature's site or the state DMV or MVC. News, city, county, sheriff, police, law-firm, blog and legal-research pages fail.
2. The quoted sentence is on that page, word for word.
3. The value follows from that sentence without a stretch.
4. The rule is in force today, November 26, 2026: not repealed, not amended, not waiting on a start date. A rule that hasn't started belongs under pending_changes.
Otherwise mark it FLAG with a one-line reason. Also flag every category mapping (for example, "low-power scooter" to moped) for Cy to confirm, and any "no rule" or "not set by state law" claim that a page you opened contradicts.

Don't fix or rewrite facts, and don't go looking for better sources: that's Cy's call. Read only; don't sign in or submit anything.

Output: first a table with one row per fact: field | value | PASS or FLAG | reason. Then the flags again as a numbered list of questions for Cy, most serious first. A flag that could turn a "not legal" answer into "legal" is the most serious kind.

Draft:
[paste the JSON here]
```

## Prompt 3: find listings for the test set

```
You're collecting real listings to test Frameline, a site that tells parents whether an electric bike or e-moto in a listing is legal for their kid. These listings become the test set Frameline is scored against.

Where: Facebook Marketplace (I'm signed in), OfferUp and Craigslist, around Denver and Boulder, Colorado, plus a few product pages from brand or bike-shop websites.

Find 15 to 20 listings in this mix:
- 8 to 10 electric dirt bikes or e-motos, especially ones sold as "e-bikes": Sur-Ron, Talaria (including the X3), E Ride Pro, Segway, 79Bike and no-name clones.
- 2 or 3 with bolt-on pedals, a "Class 3" or "street legal" claim, or mods (a 72V battery, a new controller, "unlocked").
- 4 or 5 real Class 1, 2 or 3 e-bikes.
- 2 or 3 product pages from a brand or bike shop.
Skip duplicates and listings with no description.

Read only. Don't message sellers, don't click Message, Buy, Make offer or Save, and don't write down seller names or anything from their profiles.

For each listing, give:
1. Site and link
2. Title, price, city, and when it was listed
3. The full description, copied word for word
4. What the photos show: pedals or foot pegs, a license plate or plate bracket, lights or mirrors, visible mods, kids' size
5. The claims it makes: class, top speed, watts, battery voltage, "street legal", "off-road only", "unlocked"
6. Brand and model as written, and your best guess at the real model (say if you're unsure)
7. One line on why it's a useful test
8. Whether the photos matter (pedals, mods, plate), so I should screenshot them

End with a count of which brands and models showed up most.
```
