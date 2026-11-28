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

test('flags a missing off_highway section', () => {
  const l = makeSampleLaw() as unknown as Record<string, unknown>;
  delete l.off_highway;
  expect(validateLaws([l]).errors.some((e) => e.includes('off_highway'))).toBe(true);
});

test('flags a missing off_highway where-to-ride row', () => {
  const l = makeSampleLaw() as unknown as { where_allowed: Record<string, unknown> };
  delete l.where_allowed.off_highway;
  expect(validateLaws([l]).errors.some((e) => e.includes('where_allowed.off_highway'))).toBe(true);
});

test('an entry built from a checked draft needs the exact sentence on every fact with a value', () => {
  const l = makeSampleLaw();
  l.drafted_from = 'data/law-drafts/ZZ-test.json';
  const errs = validateLaws([l]).errors;
  expect(errs.some((e) => e.includes('motorcycle.min_age') && e.includes('needs its exact sentence'))).toBe(true);
});

test('a drafted entry passes once every fact with a value keeps its sentence', () => {
  const l = makeSampleLaw();
  l.drafted_from = 'data/law-drafts/ZZ-test.json';
  const quoteAll = (node: unknown): void => {
    if (Array.isArray(node)) node.forEach(quoteAll);
    else if (node && typeof node === 'object') {
      const o = node as Record<string, unknown>;
      if ('value' in o && 'source' in o) {
        if (o.value != null) o.quotes = [{ text: 'A test sentence.', url: String(o.source), section: 'T-1' }];
        return;
      }
      Object.values(o).forEach(quoteAll);
    }
  };
  quoteAll(l);
  expect(validateLaws([l]).errors).toEqual([]);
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
