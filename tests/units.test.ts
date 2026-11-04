import { expect, test } from 'vitest';
import { kmhToMph, kgToLbs } from '@/lib/units';
test('kmh → mph', () => expect(kmhToMph(72)).toBe(44.7));
test('kg → lbs', () => expect(kgToLbs(30)).toBe(66.1));
