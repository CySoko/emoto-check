# New Jersey: not in laws.json yet (read the statute first)

Why it's not drafted: NJ's 2026 law (S4834/A6235, P.L.2025 c.285, signed 2026-01-19, enforced from 2026-07-19) doesn't map onto 3 classes, and the secondary sources disagree on details. The plan says read the law itself.

What's known so far (Cranbury Twp Police Nixle alert, 2026-06-27: https://nixle.us/HER7Z)
- Low-speed electric bicycle: pedals, assist only while pedaling, up to 20 mph. Registration required, license required (17+: driver license; 15–16: moped license class F), insurance not required. No wattage stated.
- Motorized bicycle: pedals, electric assist or throttle up to 28 mph (throttle-only up to 15 mph). Registration, license and insurance required.
- Under 15: may not operate either.
- Electric motorized bicycle: pedals, motor capable of more than 28 mph (FirstService summary) — treated like a motorcycle?

How to model it once confirmed
- ebike class 1 → `label: "low-speed electric bicycle"`, 20 mph, throttle false, `max_watts: "none"`, min_age 15, registration + license true.
- ebike class 2 → `label: "motorized bicycle"`, 28 mph, throttle true, `max_watts: "none"`, min_age 15, registration + license true.
- No class 3.
- Still needed from the statute: the moped tier for no-pedal bikes (or confirm there isn't one → set moped caps so nothing fits), motorcycle license minimum age (17?), and where each may ride.
