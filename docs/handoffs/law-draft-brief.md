# Brief: drafting a state law entry (`data/laws.json`)

Works in Claude, Gemini or any research tool. Paste this brief plus `lib/types.ts` (`StateLaw`).

Rules
- Every fact is `{ "value": ..., "source": "<url>" }`. The URL must be the page the value was read from: statute, DMV, legislature, or a police / city page quoting the statute. Prefer the statute.
- If the source doesn't say, `"value": null` (shows as "Unknown" / leads to "Couldn't determine"). Never fill from memory.
- `moped.max_speed_mph` / `ebike_classes[].max_watts` may be `"none"` when the definition sets no cap (cite the definition).
- E-bike tiers that need registration or a license: set `registration_required` / `license_required` on that class, and `label` to the state's own name.
- `enforcement_notes`: dated news or police statements only; they're shown as reporting, not law.
- New entries are `"verified": false`. Only Cy sets `true`, after checking every fact against its source.
- Run `npm run validate-laws` and `npm test` after every batch.
