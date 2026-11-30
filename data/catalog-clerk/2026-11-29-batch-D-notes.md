# Batch D: what I wasn't sure about, and where the maker's own pages disagree

The Clerk's own notes, saved as they came back on Nov 29, 2026 (batch D: bikes with pedals from listing batch 2, plus common ones). The run was interrupted once by a server restart and resumed from its saved transcript. The JSON came wrapped in a ```json fence, which was removed, and "&amp;" and "&gt;" were turned back into "&" and ">".

Things I'm unsure about, and places where the maker's own pages disagree:

- **Ride1Up Revv 1 has several current versions.** The FS page says it's no longer made, and the HT link now opens the DRT page. I recorded the original Revv 1 from the FS page.
  - **Motor watts:** the maker's 2023 comparison blog says "Motor 1000W (1500w Peak)" for the FS. The same post later says "1000W Bafang Rear Hub (1500W in Off-Road Mode)". The new EVO page says 750W. No product page gives a rated figure, so motor_watts is null. Bafang's own page for the motor loaded with no values.
  - **Top speed:** the product page headline says "28 mph (+)", but the default is 20 mph. Off-Road mode is only ever "28+", "more than 28mph" or "north of 28 mph", never a number.
  - **Manual quotes:** "Off-Road" and "e-bike" came out of the PDF text layer as "Off - Road" and "e - bike". I wrote them without the extra spaces.
- **SUPER73.**
  - **Weights disagree between page and handbook:** S2 Laguna page 67 lbs vs. its handbook 70 lbs. ZX page 62 lbs vs. handbook 63 lbs. S2 SE page 71 lbs vs. 73 lbs in the handbook, which is for the S2 Core and says SE/LE trims vary slightly.
  - **Top speed left null:** every SUPER73 page says app pairings after 1 Jan 2025 can only use Class 2. That means other modes exist, but no S2 or ZX page gives their speeds. So I left top speed and unlockable null even though the only stated speed is 20 mph.
  - **Plain S2:** the S2 and S2 Core pages now redirect, so most of that entry is null.
  - **Pages I couldn't read:** one support article needed a sign-in, so I skipped it. The ZX handbook had no usable text layer, so I read its pages from screenshots.
- **Lectric XP4.** The product page says "TOP SPEED 28 mph" and "Class 1, 2, or 3". The manual says it ships as Class 2 at 20 mph. The weight is given only without the battery: 62 lbs, plus a 9 lb battery for the 750 or 7 lb for the 500.
- **Lectric XP 3.0.** All its product pages are gone, so the weight is unknown. The manual's speed-limit setting lists "32: Class 2, 100: Class 3" with no units, while the class table says Class 3 is 28 mph. That looks odd, and I didn't infer anything from it.
- **Solé e-24.** The same page says both "57 LBS" (spec list) and "only 55 lbs" (feature tile). The spec list also says "UL2771" where the rest of the page says UL 2271. No throttle is named anywhere.
- **Elby S2.** elbybike.com shows an error page. I used elbymobility.com because the S2 manual names it, and its Instagram (unverified) links there too. The S2 product page is a 404, and the manual is a scan, so I read it from screenshots. The only speed text gives two generic limits (25/45 km/h), so speed is null.
- **REI Generation e1.1.** The product page now redirects to a category page. I used REI's own newsroom post and its "First Look" article instead.
- **How I read the PDFs.** Where via says pdf_text, I pulled the PDF's text layer with a small script in the browser. Curly quotes, apostrophes and hyphen spacing may differ slightly from the printed page.
- **Cookies and tabs.** I chose Reject All on Ride1Up and Opt out of all on SUPER73. I only read pages and submitted no forms. My tab is closed.
