# Batch A: things I'm unsure about, and where maker pages disagree

## Where two of the maker's own pages disagree

1. **E Ride Pro SS 2.0, top speed.** The product page says 55 mph. The Pro S / Pro SS 2.0 owner's manual (linked from eridepro.com's User Manual page) says "TOP SPEED: 62MPH (100KM/H)" under "Main Specs of Pro SS 2.0". I recorded 62 as max_speed_mph because the rule is the highest speed the maker gives. Someone should confirm.
2. **E Ride Pro SS 2.0, weight.** Product page: 152 lbs. Manual: 139 lb (63 kg). I recorded 152.
3. **E Ride Pro SS 2.0, rated power.** Product page: "5 KW Rated". The manual says "RATED POWER: 5,000W (6KW)", which disagrees with itself. I recorded 5000.
4. **Yozma IN 10, peak power.** The product page says 2600 W peak in three places (spec table, comparison table, FAQ). The site-wide FAQ page says "1200W rated / 3000W peak". I recorded 2600. Both agree on 1200 W rated.
5. **Yozma IN 10, motor type.** The product page body text says "mid-drive motor". Both FAQ answers say "direct drive". This doesn't change any field, but it shows the pages weren't written together.
6. **Yozma IN 10, mode speeds.** The FAQ gives 18 / 24 / 40 mph. A chart image (not text) shows 19 / 25 / 40 mph. The headline "28-40 Mph" top speed is never explained.
7. **Sur-Ron Light Bee X NA 2026, riding modes.** The web page says "S mode/E mode". The manual's parameter list says "SPORTS + ECO mode", but its handlebar-controls section says the switch "toggles between SPORT, ECO and DAILY riding modes".
8. **Sur-Ron Light Bee X NA 2026, top speed.** The web page says 50 mph and the manual says 80 km/h (49.7 mph). That's only rounding, not a real conflict.

## What I'm unsure about

- **Talaria XXX/X3 and Talaria Sting R MX4: nothing recorded.** I could not find any website I can verify as Talaria's own. Many shop sites claim to be "official" or "Talaria USA" (talaria.us.com, talaria.cn.com, talariacn.com, talariaebikebrand.com, talariae-bike.com, talariausa.us.com and others), and their specs and prices differ. talaria.com is an unrelated company, and talaria.com.cn didn't load. Press says Luna Cycle is the US importer, but I found no Talaria-owned page naming Luna, so the rules ruled it out. Cy needs to decide.
- **Segway Dirt eBike X260: nothing recorded.** Segway has removed it from its US sites. The old store URL redirects to the Xaber 300 page (titled "The Evolution of X260"), the old segway.com dirt-ebike spec pages redirect to the home page, other old URLs return 404, and the old-data host that held the X260 page and manual didn't load. I didn't use archive copies or retailer pages.
- **Some quotes come from PDFs, read a non-standard way.** The off-road-only lines for Sur-Ron, E Ride Pro and MotoTec, plus Sur-Ron's rated power, Sur-Ron's throttle text, E Ride Pro's modes and 62 mph, and MotoTec's nominal/peak watts all come from owner's-manual PDFs that the maker's own site links to. get_page_text can't read a PDF, so I loaded each PDF into the browser's memory and decoded its text layer with JavaScript. Nothing was saved to disk. Those quotes are marked "via" in the JSON. Known artifacts:
  - Sur-Ron's manual lists table labels and values in separate runs. I paired "Rated power" with "4000w" by position and checked the pairing against numbers that also appear on the web page. They all matched.
  - E Ride Pro's and MotoTec's manuals have stray spaces from letter-spaced text ("“ ECO ”", "off - road", "o n public roads", "YEA RS"). I kept them as extracted.
  - Sur-Ron's quote contains the PDF ligature "ﬀ" in "oﬀ-road".
- **Yozma's FAQ answers** (rated watts, mode speeds, age) sit in collapsed accordions and in a tabbed FAQ page that get_page_text didn't show. I read them from the page's own FAQ data with JavaScript. The spec-table rows (weight, "Road: Off-Road Only", "2600W Peak") did come from get_page_text after I opened the Specification tab.
- **Spec-table rows.** Where a page shows a label and a value as separate cells, I wrote the quote as "Label: value" (for example "Curb Weight: 130lb"), following the prompt's example format.
- **"Maximum Power" treated as peak** (Sur-Ron Light Bee X: 10kW; Hyper Bee: 8kW). Sur-Ron's home page calls the equivalent 2025 figure "Peak Power", so I think this is right, but I've flagged it.
- **has_pedals is null for every e-moto.** Sur-Ron and E Ride Pro text names foot pegs and never pedals. 79Bike, MotoTec and Hyper Bee only show foot pegs in photos. Yozma's text actually uses the word "pedals" ("Right Pedals*1" in the box, "install ... pedals"), which almost certainly means foot pegs. No maker says "no pedals", so I didn't set false.
- **advertised_speed_mph rule I used.** If the maker gives one top speed and no per-mode speeds, I used that one figure (Sur-Ron Light Bee X 50, Hyper Bee 40, 79Bike 56). If the maker gives several mode speeds without naming the default (MotoTec 25/37/50, Yozma 18/24/40), or says the default mode is slower without giving its speed (E Ride Pro: default Eco), I left it null. If Cy wants advertised to mean strictly "the default mode's speed", the three single-figure ones should become null too.
- **unlockable** is true only for E Ride Pro: the manual says the bike defaults to Eco and that Sport raises top speed. MotoTec (25/37/50 switch plus a Bluetooth adapter that adjusts "top speed") and Yozma (three modes plus a FarDriver Bluetooth programming dongle with no description) lean true, but the makers never name the default speed or say the bike can exceed the advertised figure, so they're null.
- **off_road_only is null for 79Bike and Hyper Bee.** Both are marketed as off-road dirt bikes with off-road tires, but neither site has text saying off-road only or not street legal. The Hyper Bee page's marketing is mostly images.
- **Sur-Ron Hyper Bee "youth model".** Nothing in the page text says youth or gives an age. The page names no model year either; the menu calls it "Hyper Bee X 2026". Both Hyper Bee manuals are image-only PDFs, so I couldn't read them.
- **Sur-Ron "current US model".** I recorded the "Light Bee X NA 2026". Sur-Ron also sells a next-generation "Light Bee 2 X NA" (24kW peak, 55.92 mph, 143.3 lb), and listings may call it a Light Bee X. It's not in the catalog entry.
- **MotoTec** also sells a "72v 7000w Pro", so a listing that just says "72v Pro" could be either bike.
- **79Bike** has a peak figure only (10KW PEAK); there's no rated power anywhere on its site. Its has_throttle quote comes from the warranty's component list for all 79BIKE dirt motorcycles, not a Falcon-Pro-specific page.

## Browser housekeeping

- Read only. No sign-ins, carts, chats or forms. I declined optional cookies on surron.com ("Disagree") and store.segway.com ("Essential only"). I only clicked menus, tabs, FAQ accordions and "More Info"/"Detail" links.
- Another session was sharing the same Chrome, and my tab group got reset twice. Three tabs I opened early could not be closed by me because they dropped out of my group, so they may still be open: one on surron.com, one last used on eridepro.com, and one blank tab. My last tab was closed.
