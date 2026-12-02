import { expect, test } from 'vitest';
import { bestReadFor, reportedFor, type BestReads, type ReportedEntry } from '@/lib/reporting';
import { makeSpecs } from './fixtures/specs';
import reportedData from '@/data/reported-specs.json';
import bestReadData from '@/data/best-read.json';
import type { ClassifierResult } from '@/lib/types';

const reported: ReportedEntry[] = [
  { model: 'Sur-Ron Light Bee X', reports: [{ summary: '45–50 mph once unlocked', top_mph: 50, quote: 'q', url: 'https://example.com/a', source: 'Cycle News', kind: 'review', date: null, checked: '2026-12-01' }] },
];
const bestReads: BestReads = { CO: { over_cutoff: { text: 'Best read.', sources: [{ source: 'News', url: 'https://example.com/b', date: '2026-06-01', quote: 'q', checked: '2026-12-01' }] } } };

const result = (o: Partial<ClassifierResult> = {}): ClassifierResult => ({
  category: 'ebike_class_2', verdict: 'legal', reasons: [], age_ok: true,
  where_ride: { streets: true, bike_lanes: null, bike_paths: true, trails: null, private_land: true },
  where_conditions: { streets: null, bike_lanes: null, bike_paths: null, trails: null, private_land: null },
  unlock_flag: false, missing_facts: [], ...o,
});

// Check 16: reported specs sit beside the maker's numbers; they never feed the classifier.
test('reported specs are found by catalog model name, ignoring case and punctuation', () => {
  expect(reportedFor('sur ron light bee x', reported)).toHaveLength(1);
  expect(reportedFor('Sur-Ron Light Bee X', reported)[0].source).toBe('Cycle News');
});

test('no reported specs for an unknown model', () => {
  expect(reportedFor('Mystery Bike 3000', reported)).toEqual([]);
});

// Check 17: a pedal bike over the cutoff gets the state's best read; nothing else does.
test('pedal bike over the cutoff (moped or motorcycle) gets the best read', () => {
  const r = bestReadFor('CO', makeSpecs({ has_pedals: true }), result({ category: 'motorcycle', verdict: 'legal_with_registration' }), bestReads);
  expect(r?.text).toBe('Best read.');
  expect(r?.sources).toHaveLength(1);
  expect(bestReadFor('CO', makeSpecs({ has_pedals: true }), result({ category: 'moped', verdict: 'legal_with_registration' }), bestReads)).not.toBeNull();
});

test('a real e-bike, a pedal-less e-moto, an unknown state or a cannot-confirm gets no best read', () => {
  expect(bestReadFor('CO', makeSpecs({ has_pedals: true }), result(), bestReads)).toBeNull();
  expect(bestReadFor('CO', makeSpecs({ has_pedals: false }), result({ category: 'motorcycle' }), bestReads)).toBeNull();
  expect(bestReadFor('ZZ', makeSpecs({ has_pedals: true }), result({ category: 'motorcycle' }), bestReads)).toBeNull();
  expect(bestReadFor('CO', makeSpecs({ has_pedals: true }), result({ category: null, verdict: 'cannot_determine' }), bestReads)).toBeNull();
});

// The real data: every report and best-read source has a quote, an https source and a check date (rule 2).
test('every reported spec and best-read source carries its quote, link and check date', () => {
  for (const e of reportedData as ReportedEntry[])
    for (const r of e.reports) {
      expect(r.quote.length, e.model).toBeGreaterThan(10);
      expect(r.url, e.model).toMatch(/^https:\/\//);
      expect(r.checked, e.model).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(typeof r.top_mph).toBe('number');
    }
  const br = bestReadData as unknown as BestReads;
  for (const st of ['CO', 'CA', 'NJ']) {
    const b = br[st]!.over_cutoff!;
    expect(b.text.length).toBeGreaterThan(20);
    expect(b.sources.length).toBeGreaterThanOrEqual(2);
    for (const s of b.sources) {
      expect(s.url).toMatch(/^https:\/\//);
      expect(s.quote.length).toBeGreaterThan(10);
    }
  }
});

test('every reported model is a catalog model', async () => {
  const catalog = (await import('@/data/catalog.json')).default as { model: string }[];
  const names = new Set(catalog.map((c) => c.model));
  for (const e of reportedData as ReportedEntry[]) expect(names.has(e.model), e.model).toBe(true);
});
