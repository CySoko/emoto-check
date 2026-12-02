# Claude in Chrome prompts

Prompts Cy pastes into Claude in Chrome. Written Nov 26, 2026, for loop 1's first three states (Colorado, California, New Jersey) and the first listing search. Reuse them for later states by changing the STATE line and adding a "Where to start" entry.

## How to run them

1. **Draft a state.** Open a new Claude in Chrome conversation and paste prompt 1. Run it once per state, changing the first line each time.
2. **Check the draft.** Open another new conversation (the check must not see the drafting session) and paste prompt 2 with the draft's JSON at the bottom.
3. **Find listings.** Paste prompt 3 in a new conversation.
4. **Get maker specs for the catalog.** Paste prompt 4 in a new conversation, once per batch (A, then B in another new conversation). This is the Clerk's job in loop 1's cast.
5. Paste each result into the Claude Code session, or save it as a doc in INBOX.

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

## Prompt 4: maker specs for the catalog (Clerk, one batch per conversation)

Written Nov 27, 2026, for loop 1's check 12: every model in the test set in `data/catalog.json` with sourced specs, and "off-road use only" from the manufacturer. Run each batch in its own new conversation.

Changed Nov 29, 2026: batches C to E added (the models in listing batch 2, plus common models parents are likely to meet), and the Clerk's open rule questions settled by the builder under Cy's go-ahead ("use your best judgement and we can correct later"). Cy may change any of them: rule 4 (unlabeled watts), rules 11 to 14 (finding a brand's own site, maker PDFs, pedals, spec-only dialogs), and the `via` field in the output.

```
BATCH: A

You're the Clerk for Frameline, a site that tells parents whether an electric bike or e-moto in a listing is legal for their kid. Frameline decides from a catalog of each model's specs, so every spec you record has to come from the bike's maker, word for word. A wrong spec can get a kid hurt, so being right matters more than being complete. Do only the batch named on the first line.

Batch A (electric dirt bikes and e-motos)
1. Sur-Ron Light Bee X (the current US model; say what changed between model years)
2. Talaria XXX, also sold as the Talaria X3
3. 79Bike Falcon Pro
4. E Ride Pro SS 2.0 (also listed as "E Ride Pro 2.0 SS")
5. MotoTec 72V 5000W electric dirt bike (find the MotoTec model with that battery and motor; sellers may call it the "72v Pro")
6. Segway Dirt eBike X260
7. Sur-Ron Hyper Bee (youth model)
8. Yozma IN 10
9. Talaria Sting R MX4

Batch B (bikes with pedals)
1. Nireeka Spectrx
2. Scott Strike eRide (the US models; say which motor each uses)
3. Rad Power Bikes RadRover (the current RadRover 6 Plus; say how older RadRovers differ if the maker shows it)
4. Trek Allant+ 8s
5. Macfox X1S
6. Super73 Z Adventure Series
7. Super73-R

Batch C (e-motos from the second listing batch)
1. Talaria XXX, also sold as the Talaria X3 (see rule 11 for finding Talaria's own site)
2. Talaria Sting R MX4
3. Sur-Ron Ultra Bee (the current US model; say what changed between model years)
4. Arctic Leopard XE Pro S (sellers say "20kW"; say which XE versions the maker sells)
5. EBOX 3.0 MX electric dirt bike (find its maker; sellers write "EBOX 3" or "EBOX 3.0 MX")
6. Yozma IN 10 Pro (say how it differs from the IN 10)
7. E Ride Pro Mini R (sellers also write "E Ride Pro Mini"; say whether the maker sells those as one bike)
8. Tuttio Soleil01 electric dirt bike (sellers write "Soleil 01 GB")

Batch D (bikes with pedals from the second listing batch)
1. Ride1Up Revv 1 (record every mode the maker describes, including any off-road mode)
2. Super73-S2 and Super73-S2 SE (two entries if the maker sells them as different bikes)
3. Super73-ZX
4. Lectric XP4 (the 750 W version; say how the other XP4 versions differ)
5. Lectric XP 3.0
6. Solé e-24 (Sole Bicycles)
7. Elby S2 (Elby Bike)
8. REI Co-op Generation e1.1 (REI is the maker; its own product page counts)

Batch E (kids' electric dirt bikes and common e-bikes)
1. Razor MX650 Dirt Rocket
2. Razor MX500 Dirt Rocket
3. Coleman EVB200 electric mini bike (sellers write "Colman"; find the maker)
4. Aventon Sinch.2
5. Aventon Aventure.2
6. Ariel Rider Grizzly
7. Engwe EP-2 Pro
8. Jasion: the dirt-bike-style model with 24-inch wheels and full suspension, if Jasion's own site sells one (a seller called it a "Patrol"). If there isn't one, record nothing and say so.

Rules
1. Maker sources only: the brand's own website, or a US distributor that the brand's own site names as its official US distributor. For a motor's rated watts, the motor maker's own page (Bosch, Shimano and so on) is fine when the bike maker names the motor. Never use dealers, retailers, Amazon, review sites, blogs, YouTube, forums, Reddit, Wikipedia or AI summaries, even when they're easier to find.
2. For every value, copy the exact text it comes from, word for word: a sentence, or a spec-table row such as "Max Speed: 47 mph". Give the page URL.
3. Not found means null, listed under "missing". Never fill a value from memory, from another model or year, or from a photo. If only a photo shows something (foot pegs, pedals, a plate), leave the value null and describe the photo in the note.
4. Watts: motor_watts is the rated, nominal or continuous power only. Peak power goes in peak_watts. If a page gives a number without saying which it is: at 750 W or less, record it as motor_watts and write "not labeled rated or peak; rated power can't be above it" in the note; above 750 W, put it in the note and leave both null.
5. Speed: list every top speed the maker gives, by mode (eco, sport, off-road, unlocked, an app setting), in the note. max_speed_mph is the highest of them. advertised_speed_mph is the speed the maker gives for the default, street or e-bike-class mode. Convert km/h to mph (divide by 1.609, one decimal) and keep the original in the quote.
6. unlockable is true when the maker describes a mode, setting, key, app or "off-road mode" that goes faster than the default.
7. off_road_only is true only when the maker's own words say the bike is for off-road use only, not street legal, or not for public roads. It's false only when the maker says the bike is street legal or road-registrable in the US. Otherwise it's null. Quote the exact words either way.
8. class_stated (bikes with pedals only): the e-bike class the maker says it is (1, 2 or 3). Put any mode that goes past that class in the note.
9. If the brand sells different US and non-US versions (for example a European street version), record the US version and say so.
10. Read only. Don't sign in, add to cart, start a chat, sign up for anything or submit a form. Decline optional cookies. If a page won't load, say so and move on; don't swap in an unofficial page.
11. When several sites claim to be a brand's official site, the brand's own site is the one its verified social media profile links to, or the one its own manual or packaging names. Use social media only to find the site, never as a source of specs. If you can't verify any site, record nothing for that model and say why.
12. A PDF counts when the maker's own site links to it (a manual, a spec sheet). Read its text layer if you can and set "via" to "pdf_text"; if you can only read it in a screenshot, copy the words exactly and set "via" to "screenshot". Put "linked from <the maker page's URL>" in the note.
13. has_pedals is true when the maker's spec list has a Pedals or Crankset row, or its text says the bike has pedals (not foot pegs called "pedals"). It's false when the maker's text names foot pegs or footrests and its spec list has no Pedals or Crankset row; quote the foot-peg words and write "no pedals or crankset listed" in the note. A spec list with no throttle line still leaves has_throttle null.
14. You may open a tab, accordion or dialog that only shows the maker's specs (a "Full specs" button, say). Never open one that asks for information, signs you up or adds to cart.

Output
One JSON array, one object per model, where every F is {"value": ..., "url": "", "quote": "exact text", "note": "", "via": ""}. Leave "via" empty for text read straight from the page; otherwise say how you read it (page_dom, read_page, pdf_text, screenshot). If it's too long for one reply, split it into parts and say "continued".

[{"model": "", "maker": "", "maker_sites": [""], "model_years": "", "names_the_maker_uses": [""],
  "specs": {"motor_watts": F, "peak_watts": F, "max_speed_mph": F, "advertised_speed_mph": F, "unlockable": F,
            "has_pedals": F, "has_throttle": F, "weight_lbs": F, "off_road_only": F, "class_stated": F},
  "missing": [], "questions_for_cy": []}]

After the JSON, list in plain words anything you weren't sure about, and anywhere two of the maker's own pages disagree.
```

## Prompt 5: find the official sentence for one rule (Colorado bike lanes and paths, Dec 2)

Written Dec 2, 2026, for Colorado rulings 11 and 13. Cy believes the answers; the job is to find the sentence or report that there isn't one. Reuse it for another rule by changing the questions and the "where to look" list. A result graded DIRECT or CLOSE can become a fact once Cy rules on it; anything weaker stays `missing`.

```
You're researching Colorado law for Frameline, a site that tells parents whether an electric bike or e-moto is legal for their kid. Cy, who runs Frameline, believes the answers below are true. Your job is to find the exact official sentence that proves each one, or to report honestly that there isn't one. Don't bend a sentence to fit. A clear "not found" is a useful answer.

Today is December 2, 2026. Only law in force today counts.

THE QUESTIONS
Q1. Is it illegal to ride a motorcycle (or any motor vehicle) in a bicycle lane in Colorado?
Q2. Can class 1, 2 or 3 electric bikes ride in a bicycle lane in Colorado? (Colorado's term is "electrical assisted bicycle.")
Q3. Is it illegal to ride a low-power scooter (Colorado's moped-type category) on a bike path or pedestrian path in Colorado?
Q4 (bonus). Is it illegal to ride a motorcycle on a bike path or pedestrian path in Colorado?

WHAT WE ALREADY HAVE (don't stop at this; find something stronger)
C.R.S. 42-1-102(10.3): "Bicycle lane" means a portion of the roadway that has been designated by striping, signage, or pavement markings for the exclusive use of bicyclists and other authorized users of bicycle lanes. This only shows that bike lanes are for "authorized users." It doesn't say who those users are.

WHERE TO LOOK
- Colorado Revised Statutes, Title 42: the free LexisNexis access linked from leg.colorado.gov (Cy already accepted its terms). Start with 42-4-1007, 42-4-714, 42-4-1412, 42-4-109, 42-4-111, 42-4-1503, 42-4-117 and the definitions in 42-1-102 (look for "bike path," "bike or pedestrian path," "authorized user").
- leg.colorado.gov bill texts and summaries (for example HB19-1221 and SB20-061).
- dmv.colorado.gov pages and the official Colorado motorcycle operator manual.
- codot.gov, including the Model Traffic Code (only as a lead: it's a model for towns, not state law).
You can use Justia, FindLaw, public.law, city, county or sheriff pages to find section numbers. Never cite them. Always open the official page and quote from there.

Watch for near-misses. For example, 42-4-117(3) bans EPAMDs (Segway-type devices) from bike and pedestrian paths. That's a different vehicle, so it doesn't answer Q3. Report a near-miss like that as context, not as the answer.

HOW TO GRADE EACH ANSWER
- DIRECT: one official sentence says it outright.
- CLOSE: two or three official sentences that together leave no reasonable room. For example, a sentence limiting bike lanes to named users, plus one showing motorcycles aren't among them.
- INFERENCE: you need an assumption the sentences don't state. Say what the assumption is.
- NOT FOUND: say what you searched.
Also report any official sentence that points the other way, such as a local option ("a local authority may...") or an exception.

RULES
Quotes must be word for word, copied from the page. Read only: don't sign in, submit anything or accept new terms. If a page won't load, say so and move on.

OUTPUT
First, one JSON block:
{"state": "CO", "searched_on": "2026-12-02", "answers": [
  {"question": "Q1", "grade": "DIRECT|CLOSE|INFERENCE|NOT FOUND",
   "proposed_value": "prohibited | allowed | allowed_unless_locally_prohibited | prohibited_unless_locally_permitted | not found",
   "quotes": [{"quote": "...", "url": "...", "section": "C.R.S. ..."}],
   "why": "one line on how the quotes prove the value",
   "assumption": "only for INFERENCE",
   "against": [{"quote": "...", "url": "...", "section": "..."}],
   "searched": ["sections and pages you checked"]}
]}
Then, in plain words, for each question: what you found, how sure you are, and anything Cy should know before ruling.
```
