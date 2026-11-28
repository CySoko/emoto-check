# Batch B: what I wasn't sure about, and where the maker's own pages disagree

Read on 2026-11-27 using Claude in Chrome (read only). All quotes are from maker sites or, for rated watts only, from the motor maker's site (Bosch).

## How I read the pages
- On Scott and Super73 product pages, get_page_text picked up the wrong block (an accessory card or a small banner) instead of the bike's text. For those quotes I copied the page's own text with a read-only script, or from the accessibility tree. Every such quote is marked `"via": "page_dom"` or `"via": "read_page"`. They are still the maker's exact words, but they did not come out of get_page_text, so please spot-check them.
- I opened on-page accordions and disclosures (Nireeka "Configuration & range notes", Scott and Super73 "Technical Specifications" and spec tabs). I did not open anything that opens a dialog.
- I closed Scott's email sign-up popup with its X, without signing up, and clicked "Opt out of all" on Super73's cookie banner.
- Other sessions sharing Chrome reset my tab group once, so I made a new one. A tab from another session (eridepro.com) ended up in my group; I didn't touch it. I closed my own tab when I finished.

## Nireeka Spectrx (recorded as two entries: Spectrx Plus and Spectrx Fat)
- Nireeka sells two Spectrx versions, each with its own configurator, so I made two entries. Tell me if you want them merged.
- Nireeka's own pages give three different motor figures:
  - 4,000 W nominal / 6,000 W peak: the Spectrx page and the Fat card.
  - "Power 5000W" / "Peak Power 6000W": Nireeka's spare-part page for the same CYC X1 Pro Gen 4 motor, which also lists the vendor as "Bafang".
  - 6,000 W called the "published motor rating", with no peak or nominal label: the Plus card.
  - I recorded 4000 / 6000. Every figure is far above 750 W.
- Weight, pedals and any class claim are probably in the spec sheet behind the configurator's "Full specs" button, which opens a dialog. I didn't click it. A search-engine snippet hinted that the sheet calls the thumb throttle Class 3 legal. I didn't see that on the live page and didn't record it. If it is there, it contradicts the 50 mph throttle top speed.
- Unlockable is probably true. Nireeka's Ride Control App manual (PDF, for Spectrx Plus and Fat) describes a Street Mode "intended to be set to your region's legal limits" and a full-power Race Mode. get_page_text can't read PDFs, so I only saw these words in screenshots. Unlockable stays null until you decide whether screenshot-read text is acceptable.
- No page says the Spectrx is off-road only or street legal. The homepage says "These figures do not establish permission for public-road use."

## Scott Strike eRide (three US models recorded)
- Scott's current US "Strike" line is Strike 20 and Strike 30, both marked NEW and both using the Bosch Performance Line CX (BDU384Y) with an 800 Wh battery. Scott's US e-MTB menu still labels the link "Strike eRide".
- I also recorded an older US product page that is still live, the Strike eRide 910 (product code 270128). It uses a "Bosch Performance CX 250W System" with a 500 Wh battery and a Kiox display. Scott's platform page calls this the Bosch Performance CX Generation 4.
- I couldn't open other older US Strike eRIDE pages. The 910 EVO URL now returns a 404.
- Strike 20 and 30: Scott states no speed or class. Bosch's US page for the motor says "Max. supported speed 20 mph". The rules let me use the motor maker only for rated watts, so max speed is null.
- Both new US pages list a 230 V charger, which is a European voltage. The spec tables may be shared with Europe.
- Disagreement on the 910: Scott's US-site Strike eRIDE platform page says "Maximum Speed Assist: 25 km/h" (15.5 mph, the EU figure). The 910 product page says "EU: 25kmh / US: 20mph". I used the product page's US figure.
- Strike 20 key features say "Bosch Perf. Upgrade up to 100Nm", but its description says "up to 120Nm". This is torque only, not a recorded field.
- The 910's "250W System" isn't labelled rated or peak, so I left its watts null.
- The Strike 30 page never says "pedal", only "Crankset FSA alloy", so I left has_pedals null.
- No Scott page mentions a throttle either way, so has_throttle is null for all three.

## Rad Power Bikes RadRover 6 Plus
- The RadRover 6 Plus product page no longer exists on radpowerbikes.com. The product URL redirects to the general e-bike list, and the RadRover collection page shows 0 products. Per rule 10, I didn't use cached or third-party copies.
- From live Rad pages I could only confirm: "750-watt motor, throttle, and pedal assist" (RadRover collection page, no rated/peak label), launch year 2021, and the generation list.
- Speed, class, weight and rated watts are all null.
- Two Rad pages disagree:
  - The off-road collection page says Rad "only produces Class 2 electric bikes with a maximum motor power of up to 20 mph".
  - The e-bikes page says "we make Class 2 and Class 3 electric bikes."
  - Neither names the RadRover 6 Plus.
- How older RadRovers differ, from Rad's 2021 launch blog and manuals page:
  - RadRover 1 (2015): original model.
  - RadRover 2 (2016): better accessory mounts and a stiffer frame.
  - RadRover 3 (2018): simpler battery design.
  - RadRover 4 (2019): reflective, puncture-resistant tires and an integrated taillight.
  - RadRover 5 and RadRover Step-Thru 1 (2020): fenders, a better headlight, and the first step-thru frame.
  - RadRover 6 Plus (2021): new custom geared hub motor ("climbs hills 25% faster than previous models"), semi-integrated battery, hydraulic disc brakes, new frame and display.
  - Rad doesn't give speed or watts for older generations on any live page.
- The U.S. owner's manual exists as a PDF, which get_page_text can't read.

## Trek Allant+ 8S
- Trek's page is archived and covers 2020-2023. Trek's US site has no current Allant+ listing.
- Trek names the motor "Bosch Performance Speed, 85 Nm" but not the unit code. I matched it to Bosch's BDU490P to get "Rated continuous output 250 W". That match is my inference, based on Trek's FAQ saying North American models use the Bosch SmartphoneHub, which is Bosch eBike system 2.
- Two Trek pages disagree on torque: the FAQ says the speed motor is 75 Nm, the 8S spec page says 85 Nm. Bosch says the 85 Nm version arrived in model year 2021, so a 2020 bike may differ.
- Trek gives "Max assist speed 28 mph" but states no class. A 28 mph pedal-assist bike fits Class 3 by definition, but Trek doesn't say so, so class_stated is null.
- No throttle is listed, and Trek doesn't say "no throttle", so has_throttle is null.
- Search results mention a "2025" Allant+ 8S in Trek's pre-owned listings. I didn't follow it.

## Macfox X1S
- Clean page, nearly complete: Class 2, 500 W motor plus 750 W peak, 20 mph on both pedal assist and throttle, thumb throttle, 65 lbs, "Class 2 Street Legal".
- Small caveat: Macfox calls the 500 W simply "Motor", not rated or nominal. It is clearly separate from the 750 W peak.
- Street legal is qualified on the page: "Yes, in most US states."
- Worth showing parents: the page sells to teens ("BUILT FOR TEEN RIDERS") and lists foldable rear foot pegs. It doesn't mention any unlock. It says "modifying the electronic control system is not recommended."

## Super73 (Z Adventure Series; R Brooklyn SE; R Adventure Series SE)
- The most important finding in this batch. Every Super73 page I read says: "customers who download and pair the SUPER73 app after January 1, 2025, will not have the ability to access modes other than the Class 2 mode in which the product is sold."
  - So other app modes exist, and bikes paired before 2025 may still have them. That matters for used bikes.
  - These pages give no speed for those modes; the only stated speed is 20 MPH.
  - Super73's own help article "How fast is a SUPER73?" now needs a sign-in, which I didn't do.
  - Super73's S2 page, a different model that I didn't use, describes Class-3 and Off-Road modes reaching 28 mph+.
  - So I set max_speed_mph to null rather than 20, set advertised to 20, and left unlockable null with the quote, because the page doesn't literally say the other modes are faster. Please rule on both.
- The plain "SUPER73-R" page now returns a 404. Super73 sells the R as R Brooklyn SE (single speed, 83 lbs) and R Adventure Series SE (8 speed, 88 lbs), both 750 W nominal, so I made two entries.
- The Z Adventure has Core (73 lbs) and SE (75 lbs) trims, both 500 W nominal. I recorded the Core and put the SE in the notes.
- The word "pedal" doesn't appear on these pages; there are only gearing rows ("8 Speed" or "Single Speed"). So has_pedals is null.
- The R Adventure SE page says both "up to 20% more acceleration" and "up to 30% more acceleration" in two places. No recorded field depends on it.
- All three pages say "For riders 16 years of age and older."

## Open rule questions for Cy
1. Can a quote read from a screenshot of a maker PDF be used (Nireeka app manual, Rad owner's manual)? Or should a PDF-text tool be allowed?
2. Do spec rows like "Crankset" or "Rear Derailleur" count as proof of pedals?
3. When a maker says faster modes exist but gives no speed, should max_speed_mph be null (what I did) or the stated default speed?
4. May a session open the "Full specs" dialog on Nireeka's configurator?
