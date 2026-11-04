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
