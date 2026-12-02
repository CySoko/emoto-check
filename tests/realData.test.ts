// Classifier runs against the REAL (still unverified) law + catalog data.
// Expected verdicts written from reading the cited sources, before running.
import { expect, test } from 'vitest';
import { classify } from '@/lib/classifier';
import { validateLaws } from '@/lib/validateLaws';
import laws from '@/data/laws.json';
import catalog from '@/data/catalog.json';
import type { CatalogEntry, StateLaw } from '@/lib/types';
import { readBike } from '@/lib/bikeReader';
import { fitForKid } from '@/lib/fitForKid';

const law = (s: string) => (laws as StateLaw[]).find((l) => l.state === s)!;
const specsFor = async (name: string) => {
  const r = await readBike({ bike: name }, { extract: async () => { throw new Error('no AI'); }, fetchText: async () => null, catalog: catalog as CatalogEntry[] });
  if (!r.ok) throw new Error(r.error);
  return r.specs;
};

test('law table is valid', () => expect(validateLaws(laws).errors).toEqual([]));

test('every catalog fact has a source', () => {
  for (const e of catalog as CatalogEntry[]) for (const f of Object.values(e.specs)) expect(f.source).toMatch(/^http/);
});

// Nov 27: pedal-less e-motos sold off-road only get each state's off-highway answer (check 3).
test('CO: E Ride Pro SS 2.0 for a 14-year-old → off-road only (the maker: "for off-road use only"), flags its faster Sport mode', async () => {
  const r = classify(await specsFor('E Ride Pro SS 2.0'), 14, law('CO'));
  expect(r.verdict).toBe('off_road_only');
  expect(r.category).toBe('off_highway'); // an off-highway vehicle under C.R.S. 33-14.5-101(3), not a low-power scooter
  expect(r.unlock_flag).toBe(true);
});

// Nov 29: talaria.cn names Luna Cycles as Talaria's US distributor, and Luna says "Off-road use only. For riders 16+."
test('CO: Talaria X3 for a 16-year-old → off-road only (its US distributor: "Off-road use only")', async () => {
  const r = classify(await specsFor('Talaria X3'), 16, law('CO'));
  expect(r.verdict).toBe('off_road_only');
  expect(r.category).toBe('off_highway');
  expect(r.where_ride.streets).toBe(false);
  expect(r.where_ride.trails).toBe(true);
});

test('CO: Sur-Ron Light Bee X for a 17-year-old → off-road only: no streets, trails with an OHV registration', async () => {
  const r = classify(await specsFor('surron light bee x'), 17, law('CO'));
  expect(r.verdict).toBe('off_road_only');
  expect(r.where_ride.streets).toBe(false);
  expect(r.where_ride.trails).toBe(true);
  expect(r.where_conditions.trails).toMatch(/OHV registration/);
});

test('CA: Sur-Ron Light Bee X for a 15-year-old → off-road only (an eMoto, Veh. Code § 436.1)', async () => {
  const r = classify(await specsFor('Sur-Ron Light Bee X'), 15, law('CA'));
  expect(r.category).toBe('off_highway');
  expect(r.verdict).toBe('off_road_only');
  expect(r.where_ride.streets).toBe(false);
});

// Nov 27: Super73's own page gives 750 W nominal and 20 mph in Class 2 mode, says other app modes exist
// (locked for app pairings after Jan 1, 2025) and gives no speed for them. Highest speed unknown → can't confirm.
test("CO: Super73-R → can't confirm until the maker's other modes have a top speed", async () => {
  const r = classify(await specsFor('Super73 R'), 14, law('CO'));
  expect(r.verdict).toBe('cannot_determine');
  expect(r.missing_facts).toContain('max_speed_mph');
});

// Dec 1 (Cy; check 8): row 10 scored right but led with "legal with registration." The answer
// now opens with the fit-for-a-kid line; a real Class 1 or 2 e-bike gets none.
test('CO: Nireeka Spectrx (catalog: 50 mph) → "A poor choice for a kid", by its speed against Colorado\'s 28 mph', async () => {
  const f = fitForKid(await specsFor('Nireeka Spectrx'), law('CO'))!;
  expect(f.title).toBe('A poor choice for a kid');
  expect(f.text).toBe('It can reach 50 mph. The fastest e-bike Colorado allows tops out at 28 mph, so whatever the listing calls it, this is closer to a motorcycle than a bicycle.');
});
