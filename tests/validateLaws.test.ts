import { expect, test } from 'vitest';
import { validateLaws } from '@/lib/validateLaws';
import { makeSampleLaw } from './fixtures/law-co-sample';
import laws from '@/data/laws.json';

test('accepts a complete entry', () => {
  const r = validateLaws([makeSampleLaw()]);
  expect(r.errors).toEqual([]);
  expect(r.coverage).toEqual({ states: 1, verified: 0 });
});

test('flags a fact with no source', () => {
  const l = makeSampleLaw();
  l.motorcycle.min_age.source = '';
  const errs = validateLaws([l]).errors;
  expect(errs.some((e) => e.includes('ZZ') && e.includes('motorcycle.min_age.source'))).toBe(true);
});

test('flags a missing required field', () => {
  const l = makeSampleLaw() as unknown as Record<string, unknown>;
  delete l.moped;
  const errs = validateLaws([l]).errors;
  expect(errs.some((e) => e.includes('ZZ') && e.includes('moped'))).toBe(true);
});

test('flags a missing off_road section', () => {
  const l = makeSampleLaw() as unknown as Record<string, unknown>;
  delete l.off_road;
  expect(validateLaws([l]).errors.some((e) => e.includes('off_road'))).toBe(true);
});

test('flags verified without a date', () => {
  const l = makeSampleLaw();
  l.verified = true;
  expect(validateLaws([l]).errors.length).toBeGreaterThan(0);
});

test('flags duplicate states', () => {
  expect(validateLaws([makeSampleLaw(), makeSampleLaw()]).errors.length).toBeGreaterThan(0);
});

test('accepts null values with a source', () => {
  const l = makeSampleLaw();
  l.motorcycle.min_age.value = null;
  expect(validateLaws([l]).errors).toEqual([]);
});

test('real data passes', () => {
  expect(validateLaws(laws).errors).toEqual([]);
});
