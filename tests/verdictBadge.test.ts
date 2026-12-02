import { describe, expect, test } from 'vitest';
import { lawBadge } from '@/lib/lawBadge';
import laws from '@/data/laws.json';
import type { StateLaw } from '@/lib/types';

describe('lawBadge', () => {
  test('verified state returns verified', () => {
    expect(lawBadge(true)).toBe('verified');
  });

  test('unverified state returns unverified', () => {
    expect(lawBadge(false)).toBe('unverified');
  });

  // Constitution rule 2: an unverified state must always show the label — never nothing.
  test('every unverified entry in laws.json produces the unverified badge', () => {
    const unverified = (laws as StateLaw[]).filter((l) => !l.verified);
    // Confirm we are exercising at least one state (all current states are unverified)
    expect(unverified.length).toBeGreaterThan(0);
    for (const law of unverified) {
      expect(lawBadge(law.verified)).toBe('unverified');
    }
  });
});
