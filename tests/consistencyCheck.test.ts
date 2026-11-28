import { expect, test } from 'vitest';
import { isConsistent } from '@/lib/consistencyCheck';
import type { Explanation } from '@/lib/types';

const exp = (o: Partial<Explanation> = {}): Explanation => ({
  why: 'It goes 50 mph and has no pedals.', what_it_is: 'A motorcycle under state law.', enforcement: 'Police have impounded some.',
  risks: 'Tickets and impound.', alternative: 'A Class 1 e-bike.', seller_questions: ['Any modifications?'], ...o,
});

test('accepts a clean explanation', () => expect(isConsistent(exp(), 'not_legal')).toBe(true));
test("rejects another verdict's headline", () => expect(isConsistent(exp({ risks: 'In short: Legal for your kid.' }), 'not_legal')).toBe(false));
test('rejects "is legal" for a non-legal verdict', () => expect(isConsistent(exp({ what_it_is: "Good news, it's street legal." }), 'private_land_only')).toBe(false));
test('allows "is legal" phrasing on a legal verdict', () => expect(isConsistent(exp({ what_it_is: 'It is legal as a Class 1.', alternative: null }), 'legal')).toBe(true));
test('rejects alternative on a legal verdict', () => expect(isConsistent(exp(), 'legal')).toBe(false));

// Nov 27 (check 6): police and news reporting never appear in the legal takeaway (why, what_it_is).
test('rejects reporting in the legal takeaway (what_it_is)', () =>
  expect(isConsistent(exp({ what_it_is: 'Colorado Springs police say these are not legal on public roads.' }), 'off_road_only')).toBe(false));
test('rejects reporting in the line under the headline (why)', () =>
  expect(isConsistent(exp({ why: 'Sheriff deputies have been ticketing riders on these.' }), 'off_road_only')).toBe(false));
test('allows reporting in the real read (enforcement)', () =>
  expect(isConsistent(exp({ enforcement: 'Colorado Springs police say these are not legal on public roads; that is reporting, not law.', alternative: null }), 'off_road_only')).toBe(true));
test('rejects an off-road answer that calls it street legal', () =>
  expect(isConsistent(exp({ what_it_is: 'It is street legal once registered.' }), 'off_road_only')).toBe(false));
test('accepts an off-road answer that says where it can go', () =>
  expect(isConsistent(exp({ what_it_is: 'It counts as an off-highway vehicle: trails with an OHV registration, or private land with permission.' }), 'off_road_only')).toBe(true));
test('an off-road answer may say where it is legal to ride', () => {
  expect(isConsistent(exp({ what_it_is: "It's legal on OHV trails with a registration, and it is legal to ride on private land with permission.", alternative: null }), 'off_road_only')).toBe(true);
});
