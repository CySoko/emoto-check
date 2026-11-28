import { expect, test } from 'vitest';
import { HEADLINES } from '@/lib/headlines';

test('fixed headline text per verdict', () => {
  expect(HEADLINES.legal).toBe('Legal for your kid');
  expect(HEADLINES.legal_with_registration).toBe('Legal only with registration and a license');
  expect(HEADLINES.private_land_only).toBe('Private land only');
  expect(HEADLINES.not_legal).toBe('Not legal for your kid');
  expect(HEADLINES.cannot_determine).toBe("Couldn't determine");
  expect(HEADLINES.off_road_only).toBe('Off-road only');
});
