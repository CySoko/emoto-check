# Decision log

One line per decision: date, what, why. Newest at the bottom. "Later" items are ideas parked until after Dec 2.

## 2026-10-28 (planning chat)
- Pivot to an e-moto parent-safety tool, solo project. Why: real problem, personal stake.
- v1 user is **parents**, not police. Why: reachable for testing within 5 weeks; lower stakes than an enforcement tool.
- Built around the **before-buying** moment. Why: the point where a parent can still change the outcome.
- Covers **all US states**, with each state labeled verified or unverified. Why: broad reach; the labels keep it honest.
- Output is a **clear verdict**, not open chat. Why: parents deciding a purchase want an answer.
- Parent **pastes a link or model name**. Why: matches reality (the kid sends a link).
- **Hybrid approach**: sourced 50-state law table plus AI reading the bike page, with a small catalog as a check. Why: consistent, provable answers without hand-researching everything.
- **Legal call made by code, not AI.** Why: same inputs give the same answer; testable; defensible in the presentation.
- Classify by **max unlockable speed**. Why: the advertised street mode is the loophole that puts kids on unregistered motorcycles.
- Added a **"Couldn't determine"** outcome. Why: an honest non-answer beats a forced wrong one.
- Alternatives **describe the bike type**, no named models in v1. Why: avoids looking like ads and accidentally recommending a purchase.
- Stack: **Next.js on Vercel**. Why: room to grow past the class; terminal Claude is strong at it.
- Definition of done locked (spec Section 8).

## 2026-10-29
- Switched from JavaScript to **TypeScript** (the installer's recommended default). Why: this project depends on exact data shapes (law rows, bike specs, verdicts), and type checking catches mistakes in them before the code runs; it's also what terminal Claude writes best for Next.js.

## Later
- Police mode
- Kid-already-rides and something-happened moments
- City and county rules
- Named legal bike suggestions
- Accounts and saved results
